from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from flask import current_app
from app.utils.ai_helpers import client
import json
import re
import hashlib
import os
import uuid
import requests

from app.utils.file_utils import extract_text, extract_json_from_response
from app.utils.scoring import calculate_overall_score
from app.utils.skill_utils import (
    apply_final_canonical_cleanup,
    canonicalize_skill,
    compare_resume_to_jd_skills,
    compare_resume_to_jd_skills_with_reasons,
    extract_abbreviation_pairs,
    is_valid_skill,
)


OLLAMA_BASE_URL= os.getenv("OLLAMA_BASE_URL")
OPENAI_SKILL_MODEL = os.getenv("OPENAI_SKILL_MODEL", "gpt-4o-mini")

# Bump this when skill-matching or SCORING logic changes so cached records recompute.
KEYWORD_GAPS_VERSION = 4

analysis_bp = Blueprint('analysis', __name__)


def expand_grouped_skill_phrase(skill_text: str, logger=None) -> list:
    """Expand grouped JD phrases into atomic skills.

    Examples:
      - "Programming Languages (Python, C, C++, Java, SQL)" -> ["python", "c", "c++", "java", "sql"]
      - "Frameworks: TensorFlow, PyTorch" -> ["tensorflow", "pytorch"]
      - "Databases (MySQL, PostgreSQL)" -> ["mysql", "postgresql"]

    Returns a list of atomic skill strings (lowercased, stripped). Empty list if no expansion.
    """
    if not skill_text or not isinstance(skill_text, str):
        return []
    text = skill_text.strip()
    if not text:
        return []
    atoms = []

    # Pattern 1: Parenthetical list — "Label (A, B, C)" or "Label (A, B, C)."
    paren = re.search(r"\(([^)]+)\)", text)
    if paren:
        inner = paren.group(1).strip()
        # Split by comma, respect potential commas inside skill names (e.g. "C++")
        parts = re.split(r",\s*", inner)
        for p in parts:
            p = p.strip().strip(".").strip()
            if p:
                atoms.append(p.lower())
        if atoms and logger:
            logger.info("[JD_GROUP_EXPANSION] Detected grouped phrase: %s", text[:120])
            logger.info("[JD_GROUP_EXPANSION] Expanded to atomic skills: %s", atoms)

    # Pattern 2: Colon-separated list — "Label: A, B, C"
    if not atoms and ":" in text:
        idx = text.find(":")
        after_colon = text[idx + 1 :].strip()
        if after_colon:
            parts = re.split(r",\s*", after_colon)
            for p in parts:
                p = p.strip().strip(".").strip()
                if p and len(p) > 1:
                    atoms.append(p.lower())
            if atoms and logger:
                logger.info("[JD_GROUP_EXPANSION] Detected colon list: %s", text[:120])
                logger.info("[JD_GROUP_EXPANSION] Expanded to atomic skills: %s", atoms)

    return atoms


def normalize_text(text):
    """Used for JD hashing and other non-skill text normalization."""
    if not text:
        return ""
    text = text.lower().strip()
    text = re.sub(r'[^\w\s+#.-]', ' ', text)
    text = ' '.join(text.split())
    return text

# A helper function to hash file content
def hash_file(file_storage):
    hasher = hashlib.sha256()
    file_storage.seek(0)
    buf = file_storage.read(65536)
    while len(buf) > 0:
        hasher.update(buf)
        buf = file_storage.read(65536)
    file_storage.seek(0)
    return hasher.hexdigest()

# A helper function to hash text
def hash_text(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def _parse_json_from_text(text: str) -> dict:
    json_start = text.find("{")
    json_end = text.rfind("}") + 1
    if json_start != -1 and json_end != -1:
        return json.loads(text[json_start:json_end])
    return json.loads(text)


def _default_analysis_response():
    """Minimal valid analysis structure when LLM JSON is unusable. Score is always computed in Python."""
    return {
        "overall_score": 0,
        "summary": "Analysis could not be fully completed; score is based on JD skill match.",
        "analysis_breakdown": {
            "tailoring": {"score": 0, "feedback": "JD match data used for score.", "details": []},
            "content": {"score": 50, "feedback": "Not evaluated.", "details": []},
            "format": {"score": 50, "feedback": "Not evaluated.", "details": []},
            "sections": {"score": 50, "feedback": "Not evaluated.", "details": []},
            "style": {"score": 50, "feedback": "Not evaluated.", "details": []},
        },
    }


# Number of missing JD skills to show in Tailoring card.
TOP_MISSING_SKILLS_IN_TAILORING = 10


def _normalize_category_scores_from_criteria(analysis_dict, logger=None):
    """Post-process style, format, sections so score matches details[].passed.
    score = max(existing_score, round(100 * passed_count / total_count)).
    Mutates analysis_dict['analysis_breakdown'] in place. Logs original/final per category."""
    breakdown = analysis_dict.get("analysis_breakdown") or {}
    if not isinstance(breakdown, dict):
        return
    for cat in ("style", "format", "sections"):
        cat_data = breakdown.get(cat)
        if not isinstance(cat_data, dict):
            continue
        details = cat_data.get("details") or []
        if not details:
            continue
        total = len(details)
        passed = sum(1 for d in details if isinstance(d, dict) and d.get("passed") is True)
        existing = max(0, min(100, cat_data.get("score", 0)))
        from_criteria = round(100 * passed / total) if total else 0
        new_score = max(existing, from_criteria)
        cat_data["score"] = new_score
        if logger:
            logger.info(
                "[CONSISTENCY] %s: original_llm_score=%s passed_count=%s total_count=%s from_criteria=%s final_score=%s",
                cat, existing, passed, total, from_criteria, new_score,
            )


def _rewrite_tailoring_from_keyword_gaps(analysis_dict, keyword_gaps, logger=None):
    """Replace Tailoring card feedback and details with JD-match-based content.
    Uses jd_skills, present_keywords, missing_keywords. Mutates analysis_dict in place."""
    if not keyword_gaps or not isinstance(keyword_gaps, dict):
        if logger:
            logger.info("[TAILORING_REWRITE] Skipped: no keyword_gaps")
        return
    breakdown = analysis_dict.get("analysis_breakdown") or {}
    if not isinstance(breakdown, dict):
        return
    tailoring = breakdown.get("tailoring")
    if not isinstance(tailoring, dict):
        return
    jd_skills = keyword_gaps.get("jd_skills") or []
    present = keyword_gaps.get("present_keywords") or []
    missing = keyword_gaps.get("missing_keywords") or []
    total_jd = len(jd_skills)
    if total_jd == 0:
        feedback = "No JD skills extracted; Tailoring score is based on other signals."
        details = []
    else:
        matched = len(present)
        ratio = matched / total_jd
        pct = round(ratio * 100)
        feedback = (
            f"JD skill match: {pct}% ({matched} of {total_jd} required skills found in resume)."
        )
        top_missing = missing[:TOP_MISSING_SKILLS_IN_TAILORING]
        if top_missing:
            feedback += " Missing from resume: " + ", ".join(top_missing) + "."
        details = [
            {"criterion": "Required skills match", "passed": ratio >= 0.5, "comment": f"{matched} of {total_jd} required JD skills found in resume."},
            {"criterion": "Missing JD skills", "passed": len(missing) == 0, "comment": f"{len(missing)} skills from the JD are not evidenced in the resume." + (" Top missing: " + ", ".join(top_missing) + "." if top_missing else "")},
        ]
    tailoring["feedback"] = feedback
    tailoring["details"] = details
    if logger:
        logger.info("[TAILORING_REWRITE] Rewrote Tailoring from keyword_gaps: jd_skills=%s present=%s missing=%s", total_jd, len(present), len(missing))


# Fallback markers used to detect cached analyses that must not be served (force recompute).
_FALLBACK_SUMMARY_SUBSTR = "Analysis could not be fully completed; score is based on JD skill match."
_NOT_EVALUATED_FEEDBACK = "Not evaluated."
_DEFAULT_CATEGORY_SCORE = 50


def _is_cached_analysis_valid(analysis_dict: dict) -> tuple:
    """Determine if a cached analysis is valid and complete (not fallback/incomplete).
    Returns (is_valid: bool, reason: str). Only serve cache when is_valid is True.

    Cached analysis is stored in MongoDB db.analyses, field 'latest_analysis';
    lookup by resume_hash + jd_hash. Code path: analyze_resume_route -> find_one -> latest_analysis.
    """
    if not isinstance(analysis_dict, dict):
        return (False, "cached value is not a dict")
    # 1. Stored flags (set when saving after parse)
    if analysis_dict.get("is_fallback") is True:
        return (False, "stored is_fallback=True")
    if analysis_dict.get("parse_failed") is True:
        return (False, "stored parse_failed=True")
    if analysis_dict.get("is_complete") is False:
        return (False, "stored is_complete=False")
    # 2. Fallback summary text
    summary = (analysis_dict.get("summary") or "").strip()
    if _FALLBACK_SUMMARY_SUBSTR in summary:
        return (False, "fallback summary text")
    # 3. Default feedback "Not evaluated." in any category
    breakdown = analysis_dict.get("analysis_breakdown") or {}
    for cat in ("content", "format", "sections", "style"):
        cat_data = breakdown.get(cat) if isinstance(breakdown, dict) else {}
        if isinstance(cat_data, dict) and (cat_data.get("feedback") or "").strip() == _NOT_EVALUATED_FEEDBACK:
            return (False, "default feedback (Not evaluated.) in " + cat)
    # 4. All four categories at default 50 (heuristic for incomplete)
    try:
        scores_50 = 0
        for cat in ("content", "format", "sections", "style"):
            cat_data = breakdown.get(cat) if isinstance(breakdown, dict) else {}
            if isinstance(cat_data, dict) and cat_data.get("score") == _DEFAULT_CATEGORY_SCORE:
                scores_50 += 1
        if scores_50 >= 4:
            return (False, "default scores (50) in content/format/sections/style")
    except Exception:
        pass
    return (True, "ok")


def _repair_json_string(s: str) -> str:
    """Attempt to repair common LLM JSON issues (trailing commas, truncation)."""
    s = s.strip()
    s = re.sub(r",\s*}", "}", s)
    s = re.sub(r",\s*]", "]", s)
    depth = 0
    for i, c in enumerate(s):
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return s[: i + 1]
    return s


def _parse_analysis_llm_response(response_text: str, logger) -> tuple:
    """Parse LLM response for analyze_resume. Returns (result_dict, parse_source).
    parse_source: 'llm' if valid JSON parsed, 'fallback' if default used. Never raises."""
    logger.info("[ANALYZE_PARSE] Raw LLM response length: %s", len(response_text or ""))
    logger.info("[ANALYZE_PARSE] Raw LLM response (first 600 chars): %s", (response_text or "")[:600])

    cleaned = (response_text or "").strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    if cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3].strip()
    cleaned = cleaned.strip()
    logger.info("[ANALYZE_PARSE] Cleaned response (first 500 chars): %s", cleaned[:500])

    try:
        data = json.loads(cleaned)
        if isinstance(data, dict) and "analysis_breakdown" in data:
            logger.info("[ANALYZE_PARSE] JSON parse: success (direct)")
            return (data, "llm")
    except json.JSONDecodeError as e:
        logger.warning("[ANALYZE_PARSE] JSON direct parse failed: %s", str(e))

    json_match = re.search(r"\{", cleaned)
    if json_match:
        start = json_match.start()
        repaired = _repair_json_string(cleaned[start:])
        try:
            data = json.loads(repaired)
            if isinstance(data, dict) and "analysis_breakdown" in data:
                logger.info("[ANALYZE_PARSE] JSON parse: success (regex extract + repair)")
                return (data, "llm")
        except json.JSONDecodeError:
            pass

    try:
        data = _parse_json_from_text(cleaned)
        if isinstance(data, dict) and "analysis_breakdown" in data:
            logger.info("[ANALYZE_PARSE] JSON parse: success (bracket extract)")
            return (data, "llm")
    except Exception:
        pass

    logger.warning("[ANALYZE_PARSE] JSON parse: all attempts failed; using fallback default response")
    return (_default_analysis_response(), "fallback")


GENERIC_EXCLUDE_LIST = (
    "organization, organisation, experience, real, work, team, ability, various, "
    "develop, create, based, using, different, insights, problems, guidance, environment"
)


def _jd_skills_prompt(jd_text: str) -> str:
    return f"""
You are a skill extraction engine for job descriptions.

TASK: Extract ALL actual skills, tools, technologies, qualifications, methods, educational requirements, experience requirements, and concrete soft-skill requirements from the Job Description below.

INCLUDE examples like: Python, R, SQL, Machine Learning, Statistical Modelling, Linear Regression, Logistic Regression, Random Forest, AdaBoost, Cluster Analysis, Predictive Analysis, Multivariate Regression, NLP, CNN, Communication Skills, Team Player.

EXCLUDE generic words like: {GENERIC_EXCLUDE_LIST}.

Be exhaustive. Extract as many valid skills as possible. Do not stop at top examples.

Return ONLY valid JSON with no other text:
{{ "skills": [] }}

JOB DESCRIPTION:
{jd_text}
""".strip()


def _resume_skills_prompt(resume_text: str) -> str:
    return f"""
You are a skill extraction engine for resumes.

TASK: Extract ALL actual skills, tools, technologies, qualifications, methods, educational details, experience evidence, and concrete soft skills from the Resume below.

EXCLUDE generic words like: {GENERIC_EXCLUDE_LIST}.

Be exhaustive. Extract as many valid skills as possible. Do not stop at top examples.

Return ONLY valid JSON with no other text:
{{ "skills": [] }}

RESUME:
{resume_text}
""".strip()


def _enrich_skills_prompt(text: str, extracted_list: list, text_type: str) -> str:
    label = "JOB DESCRIPTION" if text_type == "jd" else "RESUME"
    return f"""
You are a skill extraction engine. We already extracted these skills from the {label}:
{extracted_list}

TASK: List ONLY additional valid skills that appear in the text below but were missed above. Do not repeat any skill already listed. Same rules: actual skills, tools, technologies, qualifications. Exclude generic words ({GENERIC_EXCLUDE_LIST}).

Return ONLY valid JSON:
{{ "skills": [] }}

If nothing to add, return: {{ "skills": [] }}

{label}:
{text[:12000]}
""".strip()


def _canonicalize_skills_llm_prompt(skills_list: list, list_type: str) -> str:
    """Prompt for dedicated LLM canonicalization pass: merge duplicates, abbreviations, plurals, spelling, equivalent phrases."""
    label = "JD" if list_type == "jd" else "RESUME"
    return f"""
You are a skill normalization engine. You will receive a list of extracted skills from a {label}. Your task is to return a single list of CANONICAL skill names only.

RULES:
- Merge duplicates (same skill in different forms).
- Merge abbreviations with full form (e.g. ML and Machine Learning -> one: machine learning).
- Merge plural/singular variants (e.g. random forests, random forest -> random forest).
- Normalize spelling variants (e.g. modeling, modelling -> pick one consistently).
- Merge equivalent phrases (e.g. "cluster analysis" and "clustering" -> one canonical form).
- Keep each skill as a short, standard phrase (e.g. "machine learning", "python", "r", "sql").
- Return ONLY the canonical skill names, no explanations. Preserve case preference: lowercase for most, keep known acronyms like NLP, CNN, AWS if present.
- Do not add new skills not in the list. Only merge and normalize what is given.

Return ONLY valid JSON with no other text:
{{ "skills": [] }}

INPUT SKILLS LIST:
{skills_list}
""".strip()


def canonicalize_skills_with_llm(skills_list: list, list_type: str, logger=None) -> list:
    """Dedicated LLM pass: take extracted skill list, return canonical skill names only (merge duplicates, plurals, spelling, equivalents)."""
    if not skills_list:
        return []
    prompt = _canonicalize_skills_llm_prompt(skills_list[:150], list_type)  # cap input size
    actual_data = json.dumps(skills_list[:150])
    raw = _call_ollama_skills(prompt, actual_data)
    if not raw or not _parse_skills_response(raw):
        raw = _call_openai_skills(prompt)
    canonical = _parse_skills_response(raw)
    if logger:
        logger.info(f"{list_type.upper()} LLM CANONICALIZATION RAW RESPONSE: {raw[:400]}..." if len(raw) > 400 else f"{list_type.upper()} LLM CANONICALIZATION RAW RESPONSE: {raw}")
        logger.info(f"{list_type.upper()} LLM CANONICALIZED SKILLS: {canonical}")
    return list(canonical) if isinstance(canonical, list) else []


def _call_ollama_skills(prompt: str, actual_data: str) -> str:
    if not OLLAMA_BASE_URL:
        return ""
    payload = {
        "model_name": "mistral:7b-instruct",
        "prompt": prompt,
        "actual_data": actual_data,
        "temperature": 0.0,
        "top_p": 0.9,
        "max_tokens": 2500,
        "top_k": 40,
        "repeat_penalty": 1.1,
        "num_ctx": 4000,
        "num_thread": 4,
        "stop": ["\n\n", "Human:"],
        "conversation_history": [],
    }
    try:
        response = requests.post(OLLAMA_BASE_URL, json=payload, timeout=60)
        if response.status_code != 200:
            return ""
        result = response.json()
        if not result.get("success", False):
            return ""
        return (result.get("response") or "").strip()
    except Exception:
        return ""


def _call_openai_skills(prompt: str, system_content: str = "Return only valid JSON. No extra text.") -> str:
    try:
        resp = client.chat.completions.create(
            model=OPENAI_SKILL_MODEL,
            messages=[
                {"role": "system", "content": system_content},
                {"role": "user", "content": prompt},
            ],
            temperature=0,
            max_tokens=2000,
        )
        return (resp.choices[0].message.content or "").strip()
    except Exception:
        return ""


def _parse_skills_response(response_text: str) -> list:
    if not response_text:
        return []
    try:
        data = _parse_json_from_text(response_text)
        if isinstance(data, dict) and "skills" in data:
            skills = data["skills"]
            return list(skills) if isinstance(skills, list) else []
    except (json.JSONDecodeError, TypeError):
        pass
    return []


def extract_skills_with_llm(text: str, text_type: str, logger=None) -> tuple:
    """Extract skills from JD or Resume via LLM. Returns (skills_list, backend_used, raw_response)."""
    if text_type == "jd":
        prompt = _jd_skills_prompt(text)
    else:
        prompt = _resume_skills_prompt(text)
    actual_data = text[:8000]
    raw = _call_ollama_skills(prompt, actual_data)
    backend = "ollama"
    if not raw or not _parse_skills_response(raw):
        raw = _call_openai_skills(prompt)
        backend = "openai"
    skills = _parse_skills_response(raw)
    if not skills and logger:
        logger.info(f"{text_type.upper()} skill parse returned empty; raw response length: {len(raw)}")
    return (skills, backend, raw)


def enrich_skills_with_second_pass(text: str, extracted_skills: list, text_type: str, logger=None) -> list:
    prompt = _enrich_skills_prompt(text, extracted_skills[:80], text_type)
    actual_data = text[:8000]
    raw = _call_ollama_skills(prompt, actual_data)
    if not raw:
        raw = _call_openai_skills(prompt)
    extra = _parse_skills_response(raw)
    merged = list(dict.fromkeys(extracted_skills + extra))
    if logger and extra:
        logger.info(f"{text_type.upper()} second pass added {len(extra)} skills")
    return merged




def _empty_keyword_gaps(extraction_backend: str = "none", skill_match_source: str = "none") -> dict:
    return {
        "jd_skills": [],
        "resume_skills": [],
        "present_keywords": [],
        "missing_keywords": [],
        "matched_qualifications": [],
        "missing_qualifications": [],
        "keyword_gaps_version": KEYWORD_GAPS_VERSION,
        "extraction_backend": extraction_backend,
        "jd_skill_match_ratio": None,
        "skill_match_source": skill_match_source,
    }


def analyze_keyword_gaps_internal(jd_text, resume_text, source: str = "analyze_resume"):
    """Strict skill-based JD vs Resume matching: two extraction passes, normalize, compare in code only.
    Overall score is not calculated solely from keyword overlap.
    source: 'analyze_resume' | 'get_keyword_gaps' for logging (SKILL_MATCH_SOURCE)."""
    logger = current_app.logger
    if not jd_text or not resume_text:
        return _empty_keyword_gaps("none", source or "none")

    try:
        logger.info("[KEYWORD_GAPS] SKILL_MATCH_SOURCE: %s (recomputed)", source or "analyze_resume")
        logger.info("========== SKILL MATCH START ==========")
        logger.info(f"JD text length: {len(jd_text)}")
        logger.info(f"Resume text length: {len(resume_text)}")

        # 1) Two separate extractions: JD skills, Resume skills
        jd_skills_raw, jd_backend, jd_raw_response = extract_skills_with_llm(jd_text, "jd", logger)
        logger.info(f"JD RAW LLM RESPONSE: {jd_raw_response[:500]}..." if len(jd_raw_response) > 500 else f"JD RAW LLM RESPONSE: {jd_raw_response}")

        resume_skills_raw, resume_backend, resume_raw_response = extract_skills_with_llm(resume_text, "resume", logger)
        logger.info(f"RESUME RAW LLM RESPONSE: {resume_raw_response[:500]}..." if len(resume_raw_response) > 500 else f"RESUME RAW LLM RESPONSE: {resume_raw_response}")

        if not isinstance(jd_skills_raw, list):
            jd_skills_raw = []
        if not isinstance(resume_skills_raw, list):
            resume_skills_raw = []

        # Expand grouped JD phrases into atomic skills (e.g. "Programming Languages (Python, C++)" -> python, c++)
        jd_expanded = []
        for s in jd_skills_raw:
            if not s or not isinstance(s, str):
                continue
            atoms = expand_grouped_skill_phrase(s, logger)
            if atoms:
                jd_expanded.extend(atoms)
            else:
                jd_expanded.append(s.strip())
        jd_skills_raw = jd_expanded

        logger.info(f"JD RAW SKILLS (after group expansion): {jd_skills_raw}")
        logger.info(f"RESUME RAW SKILLS: {resume_skills_raw}")

        # Optional second-pass enrichment (improve recall)
        use_second_pass = os.getenv("SKILL_MATCH_SECOND_PASS", "1") == "1"
        if use_second_pass:
            jd_skills_raw = enrich_skills_with_second_pass(jd_text, jd_skills_raw, "jd", logger)
            resume_skills_raw = enrich_skills_with_second_pass(resume_text, resume_skills_raw, "resume", logger)

        # Pipeline: 1) rule-based cleaning, 2) global alias, 3) dynamic abbreviation extraction
        # Extract dynamic abbreviation pairs from JD and resume text (merge; JD preferred on conflict)
        dyn_jd = extract_abbreviation_pairs(jd_text)
        dyn_resume = extract_abbreviation_pairs(resume_text)
        dynamic_aliases = dict(dyn_resume)
        dynamic_aliases.update(dyn_jd)
        logger.info(f"EXTRACTED DYNAMIC ABBREVIATION PAIRS: {dynamic_aliases}")

        # Steps 1–3: rule-based clean → global alias → dynamic aliases (canonicalize_skill)
        jd_after_rule_global_dynamic = []
        seen_jd = set()
        for s in jd_skills_raw:
            if not s or not isinstance(s, str):
                continue
            c = canonicalize_skill(s, dynamic_aliases)
            if c and c not in seen_jd and is_valid_skill(c):
                seen_jd.add(c)
                jd_after_rule_global_dynamic.append(c)
        jd_after_rule_global_dynamic = sorted(seen_jd)

        resume_after_rule_global_dynamic = []
        seen_resume = set()
        for s in resume_skills_raw:
            if not s or not isinstance(s, str):
                continue
            c = canonicalize_skill(s, dynamic_aliases)
            if c and c not in seen_resume and is_valid_skill(c):
                seen_resume.add(c)
                resume_after_rule_global_dynamic.append(c)
        resume_after_rule_global_dynamic = sorted(seen_resume)

        logger.info(f"RAW EXTRACTED SKILLS (after rule-based + global + dynamic): JD={jd_after_rule_global_dynamic}, RESUME={list(resume_after_rule_global_dynamic)}")

        # Step 4: Dedicated LLM canonicalization pass (separate call for JD and for Resume)
        jd_llm_canonical = canonicalize_skills_with_llm(jd_after_rule_global_dynamic, "jd", logger)
        resume_llm_canonical = canonicalize_skills_with_llm(resume_after_rule_global_dynamic, "resume", logger)
        logger.info(f"LLM-CANONICALIZED JD SKILLS: {jd_llm_canonical}")
        logger.info(f"LLM-CANONICALIZED RESUME SKILLS: {resume_llm_canonical}")

        # Final canonical lists: dedupe + validate
        jd_canonical = []
        for s in (jd_llm_canonical or []):
            if not s or not isinstance(s, str):
                continue
            s = str(s).strip().lower()
            if s and s not in jd_canonical and is_valid_skill(s):
                jd_canonical.append(s)
        jd_canonical = sorted(set(jd_canonical))

        resume_canonical = []
        for s in (resume_llm_canonical or []):
            if not s or not isinstance(s, str):
                continue
            s = str(s).strip().lower()
            if s and s not in resume_canonical and is_valid_skill(s):
                resume_canonical.append(s)
        resume_set = set(resume_canonical)
        resume_canonical = sorted(resume_set)

        logger.info(f"FINAL CANONICAL JD SKILLS: {jd_canonical}")
        logger.info(f"FINAL CANONICAL RESUME SKILLS: {resume_canonical}")

        # Step 5: Fuzzy matching only for unresolved leftovers (no fuzzy for 1–2 char skills)
        present_keywords, missing_keywords, match_reasons = compare_resume_to_jd_skills_with_reasons(
            jd_canonical, resume_set, use_fuzzy=True
        )
        logger.info("Match reason 'exact' = matched in final canonical space (includes alias, dynamic abbreviation, or LLM canonicalization). 'fuzzy' = matched via similarity only.")
        for jd_skill, reason in match_reasons:
            logger.info(f"MATCH REASON [{jd_skill}]: {reason}")
        logger.info(f"MATCHED SKILLS: {present_keywords}")
        logger.info(f"MISSING SKILLS: {missing_keywords}")

        # Final canonical output cleanup: compress verbose phrases to standard labels, drop non-skills
        logger.info("BEFORE FINAL COMPRESSION - jd_skills: %s", jd_canonical)
        logger.info("BEFORE FINAL COMPRESSION - resume_skills: %s", resume_canonical)
        logger.info("BEFORE FINAL COMPRESSION - present_keywords: %s", present_keywords)
        logger.info("BEFORE FINAL COMPRESSION - missing_keywords: %s", missing_keywords)

        jd_skills_out = apply_final_canonical_cleanup(jd_canonical)[:80]
        resume_skills_out = apply_final_canonical_cleanup(list(resume_canonical))[:120]
        present_keywords = apply_final_canonical_cleanup(present_keywords)[:40]
        missing_keywords = apply_final_canonical_cleanup(missing_keywords)[:40]

        # Remove overlap: after compression, same label can appear in both lists (e.g. "cluster analysis" missing + "clustering" matched -> both show "clustering"). Keep only in matched.
        present_set = set(present_keywords)
        missing_keywords = [m for m in missing_keywords if m not in present_set][:40]

        # Canonical ratio: matched JD skills / total JD skills (no skill in both matched and missing)
        total_jd = len(jd_skills_out) if jd_skills_out else 0
        matched_count = len(present_keywords)
        jd_skill_match_ratio = (matched_count / total_jd) if total_jd else None

        logger.info("AFTER FINAL COMPRESSION - jd_skills: %s", jd_skills_out)
        logger.info("AFTER FINAL COMPRESSION - resume_skills: %s", resume_skills_out)
        logger.info("AFTER FINAL COMPRESSION - present_keywords: %s", present_keywords)
        logger.info("AFTER FINAL COMPRESSION - missing_keywords: %s", missing_keywords)

        # Cap for UI stability (already applied in apply_final_canonical_cleanup + slice above)

        extraction_backend = jd_backend if jd_backend == resume_backend else f"{jd_backend}+{resume_backend}"
        logger.info("========== SKILL MATCH END ==========")

        return {
            "jd_skills": jd_skills_out,
            "resume_skills": resume_skills_out,
            "present_keywords": present_keywords,
            "missing_keywords": missing_keywords,
            "matched_qualifications": [],
            "missing_qualifications": [],
            "keyword_gaps_version": KEYWORD_GAPS_VERSION,
            "extraction_backend": extraction_backend,
            "jd_skill_match_ratio": jd_skill_match_ratio,
            "skill_match_source": source or "analyze_resume",
        }
    except Exception as e:
        logger.exception(f"Skill match failed: {e}")
        return _empty_keyword_gaps("error", source or "none")

@analysis_bp.route("/analyze_resume", methods=["POST"])
def analyze_resume_route():
    """Analyze resume with or without job description.
    Cached analysis is in MongoDB db.analyses (latest_analysis), keyed by resume_hash+jd_hash.
    Only valid, complete analyses are served from cache; fallback/incomplete force recompute.
    Dev bypass: form param force_recompute=1 or env RESUMAZE_FORCE_RECOMPUTE=1 to skip cache."""
    if 'resume_file' not in request.files:
        return jsonify({"error": "Resume file is required."}), 400
        
    resume_file = request.files['resume_file']
    jd_text = request.form.get('jd_text', '')
    
    old_score_from_form = request.form.get('old_score', type=int)

    db = current_app.db
    analyses_collection = db.analyses
    
    current_resume_hash = hash_file(resume_file)
    normalized_jd = normalize_text(jd_text)
    jd_hash = hash_text(normalized_jd)

    # Dev bypass: force full recompute (skip cache). Query param or env RESUMAZE_FORCE_RECOMPUTE=1.
    _force_val = (request.form.get("force_recompute") or os.environ.get("RESUMAZE_FORCE_RECOMPUTE", "") or "").strip().lower()
    force_recompute_requested = _force_val in ("1", "true", "yes")

    # Cached analysis: MongoDB db.analyses, lookup by resume_hash + jd_hash; payload in latest_analysis.
    existing_record = analyses_collection.find_one({
        "resume_hash": current_resume_hash,
        "jd_hash": jd_hash
    })

    cache_valid = True
    cache_reject_reason = None
    if existing_record:
        analysis_to_return = existing_record["latest_analysis"].copy()
        cache_valid, cache_reject_reason = _is_cached_analysis_valid(analysis_to_return)
        cache_type = "full valid analysis" if cache_valid else ("partial fallback analysis" if "fallback" in (cache_reject_reason or "") or "Not evaluated" in (cache_reject_reason or "") else "failed/incomplete analysis")
        current_app.logger.info(
            "[ANALYZE_CACHE] Cache hit. record_type=%s, is_valid=%s, reason=%s",
            cache_type, cache_valid, cache_reject_reason,
        )
        if force_recompute_requested:
            current_app.logger.info("[ANALYZE_CACHE] Cache bypass requested (dev); forcing full recomputation")
        if cache_valid and not force_recompute_requested:
            resume_text = extract_text(resume_file)
            analysis_to_return["parsed_resume_text"] = resume_text
            analysis_to_return["file_id"] = existing_record.get("file_id")

            # Recompute keyword_gaps when logic version changes (align with get_keyword_gaps freshness).
            record_version = existing_record.get("keyword_gaps_version")
            needs_recompute = (record_version != KEYWORD_GAPS_VERSION) or ("keyword_gaps" not in existing_record)
            current_app.logger.info(
                "[ANALYZE_CACHE] Cached record: keyword_gaps_version=%s (current=%s), needs_recompute=%s",
                record_version, KEYWORD_GAPS_VERSION, needs_recompute,
            )
            if needs_recompute:
                keyword_gaps = analyze_keyword_gaps_internal(jd_text, resume_text, source="analyze_resume")
                new_score = calculate_overall_score(
                    analysis_to_return, keyword_gaps=keyword_gaps, logger=current_app.logger
                )
                analysis_to_return["overall_score"] = new_score
                analysis_to_return["keyword_gaps"] = keyword_gaps
                _rewrite_tailoring_from_keyword_gaps(analysis_to_return, keyword_gaps, logger=current_app.logger)
                analyses_collection.update_one(
                    {"resume_hash": current_resume_hash, "jd_hash": jd_hash},
                    {"$set": {
                        "keyword_gaps": keyword_gaps,
                        "keyword_gaps_version": KEYWORD_GAPS_VERSION,
                        "latest_analysis": analysis_to_return,
                        "latest_score": new_score,
                    }},
                )
                current_app.logger.info("[ANALYZE_CACHE] Keyword gaps recomputed and stored; serving cached analysis (valid)")
            else:
                analysis_to_return["keyword_gaps"] = existing_record.get("keyword_gaps", {})
                current_app.logger.info(
                    "[ANALYZE_CACHE] Serving cached analysis (valid); overall_score=%s (no recompute).",
                    analysis_to_return.get("overall_score"),
                )
            # One response shape: top-level keyword-gap fields + hashes for get_keyword_gaps reuse
            kg = analysis_to_return.get("keyword_gaps") or {}
            analysis_to_return["jd_skills"] = kg.get("jd_skills", [])
            analysis_to_return["resume_skills"] = kg.get("resume_skills", [])
            analysis_to_return["present_keywords"] = kg.get("present_keywords", [])
            analysis_to_return["missing_keywords"] = kg.get("missing_keywords", [])
            analysis_to_return["jd_skill_match_ratio"] = kg.get("jd_skill_match_ratio")
            analysis_to_return["resume_hash"] = current_resume_hash
            analysis_to_return["jd_hash"] = jd_hash
            current_app.logger.info("[KEYWORD_GAPS] Returning from analyze_resume (cached); keyword_gaps reused=%s", not needs_recompute)
            return jsonify(analysis_to_return)
        # Cache rejected or bypass requested: fall through to full recomputation.
        current_app.logger.info(
            "[ANALYZE_CACHE] Cache rejected or bypass; forcing full recomputation. reason=%s",
            "bypass_requested" if force_recompute_requested else cache_reject_reason,
        )

    if not existing_record:
        current_app.logger.info("[ANALYZE_CACHE] Cache miss (no record for resume_hash+jd_hash); running full analysis")

    json_structure = """{"overall_score": 0, "summary": "<string>", "analysis_breakdown": {"tailoring": { "score": <number>, "feedback": "<string>", "details": [{"criterion": "Hard Skills Match", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Soft Skills Match", "passed": <boolean>, "comment": "<string>"}] }, "format": { "score": <number>, "feedback": "<string>", "details": [{"criterion": "File Format & Size", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Resume Length", "passed": <boolean>, "comment": "<string>"}, 
    {"criterion": "Concise Bullet Points", "passed": <boolean>, "comment": "<string>"}] }, "content": { "score": <number>, "feedback": "<string>", "details": [{"criterion": "ATS Parse Rate", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Quantified Impact", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Language Repetition", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Spelling & Grammar", "passed": <boolean>, "comment": "<string>"}] }, "sections": { "score": <number>, "feedback": "<string>",
      "details": [{"criterion": "Contact Information", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Essential Sections", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Personality Statement", "passed": <boolean>, "comment": "<string>"}, {"criterion": "EXPERIENCE", "passed": <boolean>, "comment": "<string>"}] }, "style": { "score": <number>, "feedback": "<string>", "details": [{"criterion": "Design Consistency", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Professional Email", "passed": <boolean>, "comment": "<string>"}, 
      {"criterion": "Active Voice", "passed": <boolean>, "comment": "<string>"}, {"criterion": "Avoids Buzzwords & Clichés", "passed": <boolean>, "comment": "<string>"}] }}}"""
    
    resume_text = extract_text(resume_file)
    
    # Improved prompt — score tightly aligned to JD fit; Tailoring reflects actual JD alignment
    base_prompt = f"""
IMPORTANT: You MUST return ONLY valid JSON in the exact format specified below. Do NOT include any additional text, explanations, or analysis outside of the JSON structure.

You are an expert ATS (Applicant Tracking System) Resume Analyzer. The overall score MUST reflect suitability for THIS specific job description only.

TAILORING MUST REFLECT ACTUAL JD ALIGNMENT:
- Tailoring score must reflect actual alignment with the specific JD. Do not reward general resume quality in Tailoring.
- Missing critical JD skills, methods, tools, or qualifications must reduce Tailoring substantially.
- A polished resume that is poorly aligned to the JD should not receive a high overall score.
- High scores in content, format, sections, or style must not overcompensate for weak JD fit.
- Overall score must reflect suitability for this specific role, not just resume quality in isolation.

CALIBRATION BANDS FOR TAILORING (use strictly):
- 85–100: Exceptional JD fit; most critical requirements clearly present and evidenced
- 70–84: Decent/good fit; some gaps but broadly aligned with JD
- 50–69: Partial fit; several important JD requirements missing
- 30–49: Weak fit; major JD requirements missing
- Below 30: Poor fit / unsuitable for this role

EXPLICIT INSTRUCTION: Do not place a weakly aligned resume in the 70+ range just because it has good formatting or writing. If JD fit is weak, Tailoring must be low.

CRITICAL REQUIREMENTS:
1. Your scores MUST directly reflect the actual content analysis against THIS JD
2. Your feedback MUST be consistent with the scores you assign
3. Be precise: count how many JD requirements are actually present in the resume
4. Analyze the complete resume content
5. You MUST return ONLY valid JSON, no additional text before or after

ANALYSIS FRAMEWORK:

**PART 1: JD FIT (Primary — 50% weight)**

1. **Tailoring Score (50% weight)** — Strictly JD requirement match:
   - Extract ALL key requirements from the JD: hard skills, tools, technologies, certifications, experience level, qualifications, and critical soft skills mentioned in the JD.
   - Count how many of these requirements are ACTUALLY present and evidenced in the resume.
   - Tailoring = based ONLY on this requirement match. Do not reward polish without JD alignment.
   - List SPECIFIC missing JD requirements in feedback.

2. **Content Score (20% weight)**:
   - Does the resume provide RELEVANT evidence for the JD (quantified achievements, role-relevant experience)?
   - Score based on relevance to this role, not generic strength.

**PART 2: UNIVERSAL RESUME QUALITY (Secondary — 30% total)**

3. **Format Score (10% weight)**: ATS compatibility, clear sections, professional layout
4. **Sections Score (10% weight)**: Contact info, summary, experience, skills, education present
5. **Style Score (10% weight)**: Professional language, active voice, no major grammatical errors

SCORING RULES:
- High format/sections/style must NOT compensate for weak JD fit.
- A resume that looks good but does not match the JD must receive a low Tailoring score.
- Each category's score must be consistent with its criteria; if most criteria are passed, the score should reflect that.

Return analysis in this exact JSON format and NOTHING ELSE:
{json_structure}

Job Description:
{jd_text}

Resume Content:
{resume_text[:15000]}

IMPORTANT: Analyze the COMPLETE resume content. Scores must be factually accurate and reflect JD fit first.
"""

    if old_score_from_form is not None:
        prompt = f"""
This is a RE-EVALUATION of an OPTIMIZED resume. The previous score was {old_score_from_form}/100.

IMPORTANT CONTEXT:
- This resume has been OPTIMIZED based on candidate-provided answers to targeted questions
- The resume now includes additional relevant skills, enhanced bullet points, and improved content
- You MUST recognize and reward these improvements in your scoring
- The score should be EQUAL TO OR HIGHER than {old_score_from_form}/100, unless there are critical formatting issues

SCORING GUIDELINES FOR RE-EVALUATION:
1. If new skills were added that match JD requirements → INCREASE tailoring score
2. If bullet points were enhanced with metrics/achievements → INCREASE content score
3. If relevant experience was added → INCREASE tailoring and content scores
4. Maintain or improve format, sections, and style scores
5. Overall score should reflect the improvements made

CRITICAL: Be CONSISTENT with your previous evaluation. If the resume has the same or better content than before, the score should be the same or higher.

{base_prompt}
"""
    elif jd_text:
        prompt = base_prompt
    else:
        return jsonify({"error": "Job description is required for analysis"}), 400
    
    try:
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": prompt,
            "actual_data": resume_text[:15000],
            "temperature": 0.1,
            "top_p": 0.9,
            "max_tokens": 15000,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 15000,
            "stop": ["\n\n", "Human:", "```", "Here is", "Analysis:"],
            "conversation_history": []
        }
            
        response = requests.post(
            OLLAMA_BASE_URL, 
            json=payload
        )

        if response.status_code != 200:
            current_app.logger.error(f"Ollama API error: {response.status_code} - {response.text}")
            return jsonify({"error": f"Ollama API error: {response.text}"}), 500
                
        result = response.json()
            
        # Check if the response contains the expected structure
        if not result.get("success", False):
            return jsonify({"error": f"Ollama API returned unsuccessful response: {result.get('message', 'Unknown error')}"}), 500
                
        response_text = result.get("response", "")

        result_dict, parse_source = _parse_analysis_llm_response(response_text, current_app.logger)
        current_app.logger.info("[ANALYZE_PARSE] Parse source: %s", parse_source)

        # Persist cache-validity flags so we never serve this as valid cache if it was fallback/incomplete
        result_dict["is_fallback"] = (parse_source == "fallback")
        result_dict["is_complete"] = (parse_source == "llm")
        result_dict["parse_failed"] = (parse_source == "fallback")

        # Ensure analysis_breakdown has required keys so calculate_overall_score never fails
        default_breakdown = _default_analysis_response()["analysis_breakdown"]
        if "analysis_breakdown" not in result_dict or not isinstance(result_dict["analysis_breakdown"], dict):
            result_dict["analysis_breakdown"] = dict(default_breakdown)
        else:
            for key in default_breakdown:
                if key not in result_dict["analysis_breakdown"] or not isinstance(result_dict["analysis_breakdown"][key], dict):
                    result_dict["analysis_breakdown"][key] = default_breakdown[key]
                if "score" not in result_dict["analysis_breakdown"][key]:
                    result_dict["analysis_breakdown"][key]["score"] = default_breakdown[key].get("score", 0)

        # Consistency: style, format, sections score = max(LLM score, 100*passed/total) so score matches checkmarks
        _normalize_category_scores_from_criteria(result_dict, logger=current_app.logger)

        # Compute keyword gaps first so score can use strict JD skill-match result
        keyword_gaps = analyze_keyword_gaps_internal(jd_text, resume_text, source="analyze_resume")
        llm_overall = result_dict.get("overall_score")
        result_dict["overall_score"] = calculate_overall_score(
            result_dict, keyword_gaps=keyword_gaps, logger=current_app.logger
        )
        new_score = result_dict["overall_score"]
        current_app.logger.info("SCORE SOURCE: python (never from LLM for final response)")
        current_app.logger.info("Parsed category scores: tailoring=%s content=%s format=%s sections=%s style=%s",
            result_dict["analysis_breakdown"].get("tailoring", {}).get("score"),
            result_dict["analysis_breakdown"].get("content", {}).get("score"),
            result_dict["analysis_breakdown"].get("format", {}).get("score"),
            result_dict["analysis_breakdown"].get("sections", {}).get("score"),
            result_dict["analysis_breakdown"].get("style", {}).get("score"),
        )
        current_app.logger.info("LLM overall_score (ignored): %s -> Final returned score (Python): %s", llm_overall, new_score)

        # Rewrite Tailoring card from keyword_gaps so feedback/details match the (ratio-based) score
        _rewrite_tailoring_from_keyword_gaps(result_dict, keyword_gaps, logger=current_app.logger)
            
        # Score floor protection: Ensure optimized resume score doesn't decrease
        if old_score_from_form is not None:
            old_score = old_score_from_form
            if new_score < old_score:
                score_difference = old_score - new_score
                current_app.logger.warning(
                    f"Re-evaluation score ({new_score}) is lower than previous score ({old_score}). "
                    f"Difference: {score_difference} points. Applying score floor protection."
                )
                    
                # Apply score floor: use the higher of old_score or new_score
                # If new_score is significantly lower (>5 points), it might indicate an issue
                # Otherwise, use old_score as floor to account for AI variability
                if score_difference > 5:
                    # Large decrease - might be legitimate (e.g., formatting broke)
                    # But still protect against small decreases
                    protected_score = max(old_score - 2, new_score)  # Allow max 2 point decrease
                    current_app.logger.info(
                        f"Large score decrease detected. Using protected score: {protected_score} "
                        f"(original: {new_score}, previous: {old_score})"
                    )
                else:
                    # Small decrease - likely AI variability, use old score as floor
                    protected_score = old_score
                    current_app.logger.info(
                        f"Small score decrease detected (likely AI variability). "
                        f"Using previous score as floor: {protected_score} "
                        f"(calculated: {new_score}, previous: {old_score})"
                    )
                    
                # Update the overall score and log the adjustment
                result_dict['overall_score'] = protected_score
                result_dict['score_adjusted'] = True
                result_dict['original_calculated_score'] = new_score
                result_dict['previous_score'] = old_score
                new_score = protected_score
            else:
                # Score increased - this is good! Log the improvement
                score_increase = new_score - old_score
                current_app.logger.info(
                    f"✅ Score improved from {old_score} to {new_score} (+{score_increase} points). "
                    f"Optimization successful!"
                )
                result_dict['score_adjusted'] = False
                result_dict['score_increase'] = score_increase

        # keyword_gaps already computed above for score calculation; reuse for response and storage
            
        resume_file.seek(0)
        filename = secure_filename(resume_file.filename)
        file_id = f"{uuid.uuid4()}{os.path.splitext(filename)[1]}"
        resume_file.save(os.path.join(current_app.config['UPLOAD_FOLDER'], file_id))

        update_operation = {
            '$set': {
                "resume_hash": current_resume_hash,
                "jd_hash": jd_hash,
                "latest_score": new_score,
                "latest_analysis": result_dict,
                "keyword_gaps": keyword_gaps,  # Store keyword gaps
                "keyword_gaps_version": KEYWORD_GAPS_VERSION,
                "file_id": file_id
            },
            '$push': { "score_history": new_score }
        }
            
        initial_score_to_set = old_score_from_form if old_score_from_form is not None else new_score
        update_operation['$setOnInsert'] = {'initial_score': initial_score_to_set}
            
        analyses_collection.update_one(
            {"resume_hash": current_resume_hash, "jd_hash": jd_hash},
            update_operation,
            upsert=True
        )

        result_dict['parsed_resume_text'] = resume_text
        result_dict['file_id'] = file_id 
        result_dict['keyword_gaps'] = keyword_gaps  # Include keyword gaps in response
        # One response shape: top-level keyword-gap fields + hashes for frontend / get_keyword_gaps reuse
        result_dict['jd_skills'] = keyword_gaps.get('jd_skills', [])
        result_dict['resume_skills'] = keyword_gaps.get('resume_skills', [])
        result_dict['present_keywords'] = keyword_gaps.get('present_keywords', [])
        result_dict['missing_keywords'] = keyword_gaps.get('missing_keywords', [])
        result_dict['jd_skill_match_ratio'] = keyword_gaps.get('jd_skill_match_ratio')
        result_dict['resume_hash'] = current_resume_hash
        result_dict['jd_hash'] = jd_hash
        current_app.logger.info("[KEYWORD_GAPS] Returning from analyze_resume (full run); skill_match_source=%s", keyword_gaps.get("skill_match_source", "analyze_resume"))
        return jsonify(result_dict)
            
    except requests.exceptions.Timeout:
        return jsonify({"error": "Ollama API request timed out"}), 500
    except requests.exceptions.RequestException as e:
        current_app.logger.error(f"Ollama API connection error: {str(e)}")
        return jsonify({"error": f"Connection error: {str(e)}"}), 500
    except Exception as e:
        current_app.logger.error(f"AI analysis failed: {str(e)}", exc_info=True)
        return jsonify({"error": f"AI analysis failed: {str(e)}"}), 500

@analysis_bp.route("/get_keyword_gaps", methods=["POST"])
def get_keyword_gaps():
    """Identify missing and matched keywords. Reuses cached keyword_gaps from analyze_resume when resume_hash+jd_hash provided and match."""
    data = request.get_json() or {}
    jd_text = data.get('jd_text')
    resume_text = data.get('resume_text')
    resume_hash = data.get('resume_hash')
    jd_hash = data.get('jd_hash')

    if not jd_text or not resume_text:
        return jsonify({"error": "JD and Resume text required."}), 400

    # Reuse cached keyword_gaps from analyze_resume when same resume+JD was already analyzed
    if resume_hash and jd_hash:
        db = current_app.db
        analyses_collection = db.analyses
        existing = analyses_collection.find_one({"resume_hash": resume_hash, "jd_hash": jd_hash})
        if existing and existing.get("keyword_gaps") and existing.get("keyword_gaps_version") == KEYWORD_GAPS_VERSION:
            cached = existing["keyword_gaps"].copy()
            cached["skill_match_source"] = "cache"
            current_app.logger.info(
                "[KEYWORD_GAPS] Reused from analyze cache for same resume_hash+jd_hash (SKILL_MATCH_SOURCE: cache)"
            )
            return jsonify(cached)
        current_app.logger.info(
            "[KEYWORD_GAPS] No cached keyword_gaps for resume_hash+jd_hash (or version mismatch); recomputing (SKILL_MATCH_SOURCE: get_keyword_gaps)"
        )

    keyword_gaps = analyze_keyword_gaps_internal(jd_text, resume_text, source="get_keyword_gaps")
    current_app.logger.info("[KEYWORD_GAPS] Recomputed because no cached gap data exists or hashes not provided")
    return jsonify(keyword_gaps)

@analysis_bp.route("/generate_questions", methods=["POST"])
def generate_questions_route():
    """Generate targeted questions to fill resume gaps"""
    data = request.get_json()
    jd_text = data.get('jd_text')
    resume_text = data.get('resume_text')
    
    if not jd_text or not resume_text:
        return jsonify({"error": "JD and Resume text required."}), 400
        
    prompt = f"""
Analyze the gaps between this resume and job description. Generate 5-8 strategic questions that will help extract information to significantly improve the ATS score.

QUESTION CRITERIA:
1. Target the BIGGEST gaps first (missing skills, experience, qualifications)
2. Focus on quantifiable achievements and metrics
3. Address missing technical skills or certifications
4. Help uncover relevant experience that may not be clearly stated
5. Questions should lead to score improvement of 10+ points

QUESTION TYPES TO INCLUDE:
- Quantification questions (metrics, numbers, results)
- Missing skill verification questions
- Experience depth questions
- Certification/qualification questions
- Achievement highlighting questions

Return ONLY valid JSON:
{{
  "questions": [
  {{
      "question": "What specific metrics or numbers can you provide for your achievements in [relevant area]?",
      "example": "Increased sales by 25% in Q3 2023, reducing customer churn by 15%"
    }},
    {{
      "question": "Do you have experience with [missing skill] that wasn't mentioned in your resume?",
      "example": "3 years experience with Python data analysis using Pandas and NumPy"
    }},
    "...
  ]
}}

Job Description:
{jd_text}

Resume Text:
{resume_text}
"""
    try:
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": prompt,
            "actual_data": f"Job Description:\n{jd_text}\n\nResume Text:\n{resume_text}",
            "temperature": 0.2,
            "top_p": 0.9,
            "max_tokens": 5000,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 3500,
            "num_thread": 4,
            "stop": ["\n\n", "Human:"],
            "conversation_history": []
        }

        response = requests.post(
            OLLAMA_BASE_URL, 
            json=payload
        )

        if response.status_code != 200:
            return jsonify({"error": f"Ollama API error: {response.text}"}), 500
            
        result = response.json()
        
        # Check if the response contains the expected structure
        if not result.get("success", False):
            return jsonify({"error": f"Ollama API returned unsuccessful response: {result.get('message', 'Unknown error')}"}), 500
            
        response_text = result.get("response", "")

        # Extract JSON from response
        try:
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1
            if json_start != -1 and json_end != -1:
                json_str = response_text[json_start:json_end]
                result_dict = json.loads(json_str)
            else:
                result_dict = json.loads(response_text)
        except json.JSONDecodeError as e:
            return jsonify({"error": f"AI returned invalid JSON: {str(e)}"}), 500

        return jsonify(result_dict)
    except requests.exceptions.Timeout:
        return jsonify({"error": "Ollama API request timed out"}), 500
    except requests.exceptions.RequestException as e:
        current_app.logger.error(f"Ollama API connection error: {str(e)}")
        return jsonify({"error": f"Connection error: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Failed to generate questions: {str(e)}"}), 500

@analysis_bp.route("/extract-text", methods=["POST"])
def extract_text_route():
    """Extract structured resume data from pasted text"""
    data = request.get_json()
    pasted_text = data.get('text')
    
    if not pasted_text:
        return jsonify({"error": "Pasted text is required."}), 400

    json_structure = """{
        "Name": "<string>",
        "jobTitle": "<string>",
        "email": "<string>",
        "phone": "<string>",
        "location": "<string>",
        "linkedin": "<string>",
        "github": "<string>",
        "summary": "<string>",
        "objective": "<string>",
        "experience": [
            {
                "jobTitle": "<string>",
                "company": "<string>",
                "startDate": "<string>",
                "endDate": "<string>",
                "location": "<string>",
                "description": ["<string>", "<string>"]
            }
        ],
        "internships": [
            {
                "role": "<string>",
                "company": "<string>",
                "startDate": "<string>",
                "endDate": "<string>",
                "location": "<string>",
                "description": ["<string>", "<string>"]
            }
        ],
        "education": [
            {
                "degree": "<string>",
                "school": "<string>",
                "level": "<string>",
                "startDate": "<string>",
                "endDate": "<string>",
                "location": "<string>",
                "cgpa": "<string>"
            }
        ],
        "skills": ["<string>", "<string>"],
        "languages": ["<string>", "<string>"],
        "interests": ["<string>", "<string>"],
        "achievements": [
            {
                "title": "<string>",
                "description": "<string>"
            }
        ],
        "projects": [
            {
                "title": "<string>",
                "startDate": "<string>",
                "endDate": "<string>",
                "tech": "<string>",
                "description": ["<string>", "<string>"]
            }
        ],
        "certifications": [
            {
                "name": "<string>",
                "issuer": "<string>",
                "date": "<string>"
            }
        ]
    }"""
    
    prompt = f"""
IMPORTANT: You MUST return ONLY valid JSON in the exact format specified below. Do NOT include any additional text, explanations, or analysis outside of the JSON structure.

You are an expert Resume Extractor. Extract all relevant information from the provided text and structure it precisely as per the JSON format.

EXTRACTION RULES:
1. Extract information accurately from the text only - do not invent or assume any data
2. For dates: Use format "MMM YYYY" (e.g., "Jan 2023"). Use "Present" for ongoing items
3. For descriptions: Split into an array of bullet points or key phrases
4. For achievements: Description is a single string, not array
5. If a field is not present, use empty string "" for strings, or empty array [] for lists
6. Education level: Infer from degree (e.g., "Undergraduation" for Bachelor's, "High School" for secondary)
7. Skills/languages/interests: List as arrays of strings
8. Experience/Internships/Projects: Use arrays of objects, with descriptions as arrays

Return ONLY the JSON object matching this exact structure:
{json_structure}

Pasted Profile Text:
{pasted_text}
"""
    
    try:
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": prompt,
            "actual_data": pasted_text,
            "temperature": 0.1,
            "top_p": 0.9,
            "max_tokens": 5000,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 5000,
            "stop": ["\n\n", "Human:", "```"],
            "conversation_history": []
        }
        
        response = requests.post(
            OLLAMA_BASE_URL, 
            json=payload
        )

        if response.status_code != 200:
            current_app.logger.error(f"Ollama API error: {response.status_code} - {response.text}")
            return jsonify({"error": f"Ollama API error: {response.text}"}), 500
            
        result = response.json()
        
        if not result.get("success", False):
            return jsonify({"error": f"Ollama API returned unsuccessful response: {result.get('message', 'Unknown error')}"}), 500
            
        response_text = result.get("response", "").strip()
        
        # Clean and extract JSON
        if response_text.startswith('```json'):
           response_text = response_text[7:]
        if response_text.startswith('```'):
           response_text = response_text[3:]
        if response_text.endswith('```'):
         response_text = response_text[:-3]
        response_text = response_text.strip()
        
        try:
            result_dict = json.loads(response_text)
        except json.JSONDecodeError as e:
            current_app.logger.error(f"JSON parsing failed. Cleaned response: {response_text[:500]}")
            current_app.logger.error(f"JSON decode error: {str(e)}")
            
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                try:
                    result_dict = json.loads(json_match.group())
                except json.JSONDecodeError:
                    return jsonify({
                        "error": "AI returned invalid JSON format", 
                        "raw_response": response_text[:200] + "..."
                    }), 500
            else:
                return jsonify({
                    "error": "AI returned non-JSON response", 
                    "raw_response": response_text[:200] + "..."
                }), 500

        return jsonify(result_dict)
        
    except requests.exceptions.Timeout:
        return jsonify({"error": "Ollama API request timed out"}), 500
    except requests.exceptions.RequestException as e:
        current_app.logger.error(f"Ollama API connection error: {str(e)}")
        return jsonify({"error": f"Connection error: {str(e)}"}), 500
    except Exception as e:
        current_app.logger.error(f"Extraction failed: {str(e)}", exc_info=True)
        return jsonify({"error": f"Extraction failed: {str(e)}"}), 500
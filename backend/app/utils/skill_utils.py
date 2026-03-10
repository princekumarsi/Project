"""
Skill normalization, canonicalization, and matching for JD/Resume skill-based comparison.
Used by analysis_routes for strict, transparent skill matching (no raw word overlap).
"""
from __future__ import annotations

import re
from difflib import SequenceMatcher

# ---------------------------------------------------------------------------
# Generic non-skill words – never show as matched/missing skills
# ---------------------------------------------------------------------------
GENERIC_NON_SKILLS = frozenset({
    "organization", "organisation", "experience", "real", "work", "team", "ability",
    "various", "develop", "create", "based", "using", "different", "insights",
    "problems", "guidance", "environment", "handled", "meaningful", "actionable",
    "strong", "good", "level", "users", "types", "person", "all", "multiple",
    "working", "understanding", "drive", "loading", "enhancing", "provide",
    "conduct", "solutions", "comfort", "receiving", "enriching", "sources",
    "ambiguous", "capability", "significant", "scenarios", "planning", "marketing",
    "strategy", "operating", "life", "business", "knowledge", "hands", "demonstrated",
    "player", "come", "requiring", "skills", "proactively", "minimal", "transactional",
    "techniques", "what", "when", "where", "which", "who", "how", "this", "that",
    "these", "those", "have", "has", "had", "been", "being", "will", "would",
    "should", "could", "may", "might", "other", "each", "every", "both", "same",
    "such", "more", "most", "less", "many", "some", "from", "into", "through",
    "during", "before", "after", "above", "below", "between", "high",
})

# ---------------------------------------------------------------------------
# Global alias: variant -> canonical form (one canonical per concept)
# ---------------------------------------------------------------------------
GLOBAL_SKILL_ALIASES = {
    "ml": "machine learning",
    "machine-learning": "machine learning",
    "machine learning": "machine learning",
    "ai": "artificial intelligence",
    "artificial intelligence": "artificial intelligence",
    "nlp": "nlp",
    "natural language processing": "nlp",
    "cnn": "cnn",
    "statistical modeling": "statistical modelling",
    "statistical modelling": "statistical modelling",
    "predictive modeling": "predictive modelling",
    "predictive modelling": "predictive modelling",
    "random forests": "random forest",
    "rf": "random forest",
    "random forest": "random forest",
    "ada boost": "adaboost",
    "ada-boost": "adaboost",
    "adaboost": "adaboost",
    "cluster analysis": "cluster analysis",
    "clustering": "clustering",
    "multivariate regression": "multivariate regression",
    "linear regression": "linear regression",
    "logistic regression": "logistic regression",
    "r programming": "r",
    "r language": "r",
    "r": "r",
    "python": "python",
    "sql": "sql",
}

# Trailing suffixes to strip when safe (preserve css, aws, etc.)
TRAILING_SUFFIXES = frozenset({
    "techniques", "tools", "methods", "models", "model", "framework", "frameworks",
})
# Do not strip if the whole skill would become one of these (acronyms)
NO_STRIP_WHEN_ONLY = frozenset({"css", "aws", "ml", "ai", "nlp", "cnn", "r", "sql"})


# ---------------------------------------------------------------------------
# Canonical output cleanup: verbose JD phrase -> standard ATS-style skill label
# Used only for final display; matching logic is unchanged.
# ---------------------------------------------------------------------------
VERBOSE_TO_CANONICAL = {
    # Data / analysis (verbose -> standard)
    "advanced data analysis": "data analysis",
    "attribute based clustering": "clustering",
    "behavioral clustering": "clustering",
    "cluster analysis": "clustering",
    "hierarchical clustering": "clustering",
    "k means clustering": "clustering",
    "data cleansing": "data cleansing",
    "data cleaning": "data cleansing",
    "data enrichment": "data enrichment",
    "exploratory data analysis": "data analysis",
    "statistical data analysis": "data analysis",
    # NLP / ML (long form -> acronym or standard)
    "natural language processing": "nlp",
    "natural language processing nlp": "nlp",
    "convolutional neural networks": "cnn",
    "convolutional neural networks cnn": "cnn",
    "convolutional neural network": "cnn",
    "recurrent neural networks": "deep learning",
    "recurrent neural network": "deep learning",
    "neural networks": "deep learning",
    "predictive modeling": "predictive modelling",
    "predictive analysis": "predictive modelling",
    # Regression / ML (variants -> one canonical)
    "multivariate regression analysis": "multivariate regression",
    "linear regression analysis": "linear regression",
    "logistic regression analysis": "logistic regression",
    "random forest classifier": "random forest",
    "random forest model": "random forest",
    "gradient boosting": "machine learning",
    "gradient boosting machine": "machine learning",
    "gbm": "machine learning",
    # Soft / other
    "communication skills": "communication skills",
    "organizational skills": "communication skills",
    "interpersonal skills": "communication skills",
    "machine learning": "machine learning",
    "statistical modelling": "statistical modelling",
    "statistical modeling": "statistical modelling",
    "adaboost": "adaboost",
    "ada boost": "adaboost",
    "python": "python",
    "r": "r",
    "r programming": "r",
    "sql": "sql",
}

# Phrases that are not standalone skills: drop from final output (return empty from compress)
NON_SKILL_PHRASES = frozenset({
    "what if scenario creation",
    "what if scenario",
    "scenario creation",
    "organizational planning",
    "organisational planning",
    "ambiguous environment work",
    "ambiguous environment",
    "transactional data handling",
    "transactional data",
    "data sources management",
    "data source management",
    "sources management",
    "organizational design",
    "organisational design",
    "work environment",
    "cross functional collaboration",
    "cross functional",
    "stakeholder collaboration",
    "business context",
    "operational context",
    "day to day operations",
    "best practices",
    "continuous improvement",
    "process improvement",
    "quality assurance",
    "root cause analysis",
    "key performance indicators",
    "kpi",
    "reporting",
    "documentation",
    "requirements gathering",
    "requirements analysis",
    "project delivery",
    "client delivery",
    "team collaboration",
    "agile methodology",
    "agile methodologies",
    "waterfall",
    "sprint planning",
    "backlog grooming",
    "risk assessment",
    "change management",
    "stakeholder management",
    "resource allocation",
    "budget management",
    "vendor management",
    "performance management",
    "training and development",
    "onboarding",
    "mentoring",
    "coaching",
    "presentation",
    "written communication",
    "verbal communication",
    "critical thinking",
    "problem solving",
    "attention to detail",
    "time management",
    "multitasking",
    "prioritization",
    "decision making",
    "strategic thinking",
    "analytical thinking",
    "creative thinking",
    "innovation",
    "leadership",
    "self motivated",
    "detail oriented",
    "results driven",
    "goal oriented",
    "fast paced environment",
    "deadline driven",
})


def _strip_bracketed_abbreviations(s: str) -> str:
    """Remove parenthetical/bracketed parts like (nlp), (cnn), [abbr]. Returns cleaned string."""
    if not s:
        return s
    # Remove ( ... ) and [ ... ] containing only letters/numbers, 2-6 chars
    s = re.sub(r"\s*\([a-z0-9]{2,6}\)\s*", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*\[[a-z0-9]{2,6}\]\s*", " ", s, flags=re.IGNORECASE)
    return " ".join(s.split()).strip()


def compress_to_standard_skill_label(skill: str) -> str:
    """Map verbose JD phrase fragments to short canonical skill names for UI display.
    - Applies VERBOSE_TO_CANONICAL mapping.
    - Drops phrases in NON_SKILL_PHRASES (returns '').
    - Strips bracketed abbreviations from long forms.
    - Prefers ATS-style standard labels. Does not change matching logic."""
    if not skill or not isinstance(skill, str):
        return ""
    s = skill.lower().strip()
    s = _strip_bracketed_abbreviations(s)
    s = " ".join(s.split()).strip()
    if not s:
        return ""
    if s in NON_SKILL_PHRASES:
        return ""
    # Direct lookup
    if s in VERBOSE_TO_CANONICAL:
        return VERBOSE_TO_CANONICAL[s]
    # Try without trailing 's' for plurals
    if s.endswith("s") and s[:-1] in VERBOSE_TO_CANONICAL:
        return VERBOSE_TO_CANONICAL[s[:-1]]
    # Keep if short and looks like a skill (single token or known pattern)
    if len(s.split()) <= 2 and s not in GENERIC_NON_SKILLS:
        return s
    # Multi-word phrase: try to map known prefixes/suffixes to standard
    for verbose, canonical in sorted(VERBOSE_TO_CANONICAL.items(), key=lambda x: -len(x[0])):
        if verbose in s or s in verbose:
            return canonical
    # Unknown phrase: keep as-is for display (do not over-drop)
    return s


def apply_final_canonical_cleanup(skills_list: list[str]) -> list[str]:
    """Apply compress_to_standard_skill_label to each skill, drop empties, dedupe, sort.
    Use for final UI-facing jd_skills, resume_skills, present_keywords, missing_keywords."""
    seen = set()
    out = []
    for s in skills_list:
        if not s:
            continue
        compressed = compress_to_standard_skill_label(s)
        if compressed and compressed not in seen:
            seen.add(compressed)
            out.append(compressed)
    return sorted(out)


def normalize_text_basic(s: str) -> str:
    """Lowercase, trim, & -> and, normalize / and -, remove punctuation noise, collapse spaces.
    Preserves # and . for skills like C#, Node.js."""
    if not s or not isinstance(s, str):
        return ""
    s = s.lower().strip()
    s = s.replace("&", " and ")
    # Replace / and - with space only when surrounded by letters (so C++ stays)
    s = re.sub(r"([a-z])\/([a-z])", r"\1 \2", s, flags=re.IGNORECASE)
    s = re.sub(r"([a-z])-([a-z])", r"\1 \2", s, flags=re.IGNORECASE)
    # Remove punctuation except # . + (for C#, Node.js, C++)
    s = re.sub(r"[^\w\s#.+]", " ", s)
    s = " ".join(s.split())
    return s.strip()


def heuristic_skill_cleanup(s: str) -> str:
    """Remove trailing generic suffixes (techniques, tools, methods, etc.); simple singularization.
    Preserve exceptions like css, aws."""
    if not s:
        return s
    s = normalize_text_basic(s)
    tokens = s.split()
    if not tokens:
        return s
    # Strip trailing suffixes
    while len(tokens) > 1 and tokens[-1] in TRAILING_SUFFIXES:
        tokens.pop()
    if not tokens:
        return s
    # Singularize simple plurals (forests -> forest)
    if tokens[-1] == "forests":
        tokens[-1] = "forest"
    if tokens[-1] == "analyses":
        tokens[-1] = "analysis"
    result = " ".join(tokens).strip()
    if result in NO_STRIP_WHEN_ONLY:
        return result
    return result


def extract_abbreviation_pairs(text: str) -> dict:
    """Extract 'Full Form (ABBR)' or 'ABBR (Full Form)' from text.
    Returns dict: lowercase_abbr -> normalized full form."""
    if not text:
        return {}
    out = {}
    # Pattern: Word(s) followed by (ABBR) - e.g. "Gradient Boosting Machine (GBM)"
    for m in re.finditer(r"([A-Za-z][A-Za-z\s\-]+?)\s*\(([A-Z][A-Z0-9]{1,5})\)", text):
        full, abbr = m.group(1).strip(), m.group(2).strip()
        if len(full) < 3 or len(abbr) < 2:
            continue
        full_norm = normalize_text_basic(full)
        if full_norm and len(full_norm) > 2:
            out[abbr.lower()] = full_norm
    # Pattern: (ABBR) followed by full form - e.g. "GBM (Gradient Boosting Machine)"
    for m in re.finditer(r"\(([A-Z][A-Z0-9]{1,5})\)\s*([A-Za-z][A-Za-z\s\-]+?)(?:\s|,|\.|$)", text):
        abbr, full = m.group(1).strip(), m.group(2).strip()
        if len(full) < 3 or len(abbr) < 2:
            continue
        full_norm = normalize_text_basic(full)
        if full_norm and len(full_norm) > 2 and abbr.lower() not in out:
            out[abbr.lower()] = full_norm
    return out


def canonicalize_skill(skill: str, dynamic_aliases: dict | None = None) -> str:
    """Pipeline order: 1) rule-based cleaning, 2) global alias, 3) dynamic aliases.
    Returns canonical skill string."""
    if not skill:
        return ""
    # Step 1: rule-based cleaning
    s = heuristic_skill_cleanup(skill)
    if not s:
        return ""
    # Step 2: global alias map
    s = GLOBAL_SKILL_ALIASES.get(s, s)
    # Step 3: dynamic abbreviation expansion (tokens)
    if dynamic_aliases:
        tokens = s.split()
        new_tokens = [dynamic_aliases.get(t, t) for t in tokens]
        s = " ".join(new_tokens)
        s = " ".join(s.split())
        # apply global again in case dynamic expansion produced something in global map
        s = GLOBAL_SKILL_ALIASES.get(s, s)
    return s.strip()


def is_valid_skill(skill: str) -> bool:
    """Reject empty, generic non-skills, and phrases where every significant token is generic.
    Keep concrete phrases like 'communication skills', 'team player', 'data analysis'."""
    s = normalize_text_basic(skill)
    if not s:
        return False
    if s in GENERIC_NON_SKILLS:
        return False
    # Single letter: only "r" allowed
    if len(s) == 1:
        return s == "r"
    # Long filler phrases
    if len(s.split()) > 6:
        return False
    # Must contain alnum or tech char
    if not re.search(r"[a-z0-9#+]", s):
        return False
    # Reject if every significant token is generic
    words = [w for w in s.split() if len(w) > 2]
    if not words:
        return True
    if all(w in GENERIC_NON_SKILLS for w in words):
        return False
    return True


def skills_match(a: str, b: str, fuzzy_ratio: float = 0.85, token_overlap_ratio: float = 0.7) -> bool:
    """True if two canonical skills should count as a match.
    Order: exact -> containment -> token overlap -> fuzzy (SequenceMatcher).
    Do NOT use for 1- or 2-character skills; caller must restrict."""
    if not a or not b:
        return False
    if a == b:
        return True
    # Containment
    if a in b or b in a:
        return True
    # Token overlap: significant tokens
    ta = set(w for w in a.split() if len(w) > 1)
    tb = set(w for w in b.split() if len(w) > 1)
    if not ta or not tb:
        return False
    overlap = len(ta & tb) / max(len(ta), len(tb))
    if overlap >= token_overlap_ratio:
        return True
    # Fuzzy
    if SequenceMatcher(None, a, b).ratio() >= fuzzy_ratio:
        return True
    return False


def _is_short_skill(s: str) -> bool:
    """True if skill is 1 or 2 characters (e.g. R, C, Go). No fuzzy for these."""
    if not s:
        return True
    t = s.strip()
    return len(t) <= 2 or (len(t.split()) == 1 and len(t) <= 2)


def compare_resume_to_jd_skills(
    jd_skills_list: list[str],
    resume_skills_set: set[str],
    use_fuzzy: bool = True,
) -> tuple[list[str], list[str]]:
    """Given canonical JD skills list and resume skills set, return (present_keywords, missing_keywords).
    Only JD skills appear in present or missing. Resume-only skills never in present."""
    present, missing, _ = compare_resume_to_jd_skills_with_reasons(
        jd_skills_list, resume_skills_set, use_fuzzy=use_fuzzy
    )
    return (present, missing)


def compare_resume_to_jd_skills_with_reasons(
    jd_skills_list: list[str],
    resume_skills_set: set[str],
    use_fuzzy: bool = True,
    fuzzy_ratio: float = 0.85,
    token_overlap_ratio: float = 0.7,
) -> tuple[list[str], list[str], list[tuple[str, str]]]:
    """Compare JD skills to resume skills; return (present, missing, match_reasons).
    match_reasons: list of (jd_skill, reason) for each present skill.
    reason one of: exact, alias, dynamic_abbreviation, canonicalized, fuzzy.
    For 1- or 2-character skills (R, C, Go) fuzzy is NOT used; strict match only."""
    present: list[str] = []
    missing: list[str] = []
    match_reasons: list[tuple[str, str]] = []
    resume_set = set(resume_skills_set)
    matched_resume: set[str] = set()
    short_skill_threshold = 2  # no fuzzy for len <= 2 or single token of len <= 2

    for jd_skill in jd_skills_list:
        if not jd_skill:
            continue
        is_short = len(jd_skill.strip()) <= short_skill_threshold or (
            len(jd_skill.split()) == 1 and len(jd_skill.strip()) <= short_skill_threshold
        )
        allow_fuzzy = use_fuzzy and not is_short

        # Exact match (covers alias/dynamic/canonicalized already in canonical form)
        if jd_skill in resume_set:
            present.append(jd_skill)
            matched_resume.add(jd_skill)
            match_reasons.append((jd_skill, "exact"))
            continue

        if not allow_fuzzy:
            missing.append(jd_skill)
            continue

        # Fuzzy: only for longer skills
        found = False
        for res_skill in resume_set:
            if res_skill in matched_resume:
                continue
            if skills_match(jd_skill, res_skill, fuzzy_ratio=fuzzy_ratio, token_overlap_ratio=token_overlap_ratio):
                present.append(jd_skill)
                matched_resume.add(res_skill)
                match_reasons.append((jd_skill, "fuzzy"))
                found = True
                break
        if not found:
            missing.append(jd_skill)

    return (sorted(present), sorted(missing), match_reasons)

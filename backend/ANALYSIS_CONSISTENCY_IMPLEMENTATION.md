# Analysis consistency implementation summary

## 1. Files changed

| File | Changes |
|------|--------|
| [Resumaze/project/backend/app/routes/analysis_routes.py](Resumaze/project/backend/app/routes/analysis_routes.py) | Added helpers, wiring, prompt line. **No changes** to [scoring.py](Resumaze/project/backend/app/utils/scoring.py) — Tailoring score logic unchanged. |

---

## 2. Functions changed / added

### New in `analysis_routes.py`

- **`TOP_MISSING_SKILLS_IN_TAILORING`** (constant)  
  Set to `10`. Number of missing JD skills shown in Tailoring feedback.

- **`_normalize_category_scores_from_criteria(analysis_dict, logger=None)`**  
  - Mutates `analysis_dict["analysis_breakdown"]` for categories `style`, `format`, `sections`.
  - For each: `details` list → `passed_count`, `total_count` → `from_criteria = round(100 * passed_count / total_count)`.
  - Sets `score = max(existing_score, from_criteria)`.
  - Logs: `[CONSISTENCY] <cat>: original_llm_score=... passed_count=... total_count=... from_criteria=... final_score=...`.

- **`_rewrite_tailoring_from_keyword_gaps(analysis_dict, keyword_gaps, logger=None)`**  
  - Replaces `analysis_breakdown["tailoring"]["feedback"]` and `["details"]` from `keyword_gaps`.
  - Uses `jd_skills`, `present_keywords`, `missing_keywords`; builds ratio and top missing list.
  - Feedback: `"JD skill match: X% (Y of Z required skills found in resume). Missing from resume: a, b, c."`
  - Details: two criteria — "Required skills match" (passed if ratio ≥ 0.5), "Missing JD skills" (passed if none missing).
  - Logs: `[TAILORING_REWRITE] Rewrote Tailoring from keyword_gaps: jd_skills=... present=... missing=...`.

### Modified in `analysis_routes.py`

- **`analyze_resume_route()`**  
  - After ensuring `analysis_breakdown` keys: calls `_normalize_category_scores_from_criteria(result_dict, ...)`.
  - After `calculate_overall_score(...)`: calls `_rewrite_tailoring_from_keyword_gaps(result_dict, keyword_gaps, ...)`.
  - Cache path when `needs_recompute`: after `calculate_overall_score` and setting `keyword_gaps`, calls `_rewrite_tailoring_from_keyword_gaps(analysis_to_return, keyword_gaps, ...)` and persists full `latest_analysis` in DB.
- **`base_prompt`** (string): Added line: *"Each category's score must be consistent with its criteria; if most criteria are passed, the score should reflect that."*

### Unchanged

- **`app/utils/scoring.py`**  
  Tailoring score remains `min(llm_tailoring, ratio_based_tailoring)`; no edits.

---

## 3. Example response JSON

### Before (LLM-only; Tailoring low, Style low vs checkmarks)

```json
{
  "overall_score": 42,
  "analysis_breakdown": {
    "tailoring": {
      "score": 25,
      "feedback": "The candidate has experience in software development and familiarity with Agile methodologies, which aligns well with the JD. However, there is no explicit mention of working within a test-driven environment or using specific databases or ORM frameworks.",
      "details": [
        {"criterion": "Hard Skills Match", "passed": true, "comment": "The candidate has experience with coding languages such as C++, Solidity, HTML, CSS, JavaScript, and SQL."},
        {"criterion": "Soft Skills Match", "passed": true, "comment": "The candidate demonstrates excellent communication skills, resourcefulness, troubleshooting aptitude."}
      ]
    },
    "style": {
      "score": 10,
      "feedback": "The resume is professionally written with active voice and no major grammatical errors.",
      "details": [
        {"criterion": "Design Consistency", "passed": true, "comment": "The resume has a consistent design."},
        {"criterion": "Professional Email", "passed": true, "comment": "The candidate uses a professional email address."},
        {"criterion": "Active Voice", "passed": true, "comment": "The resume is written in the active voice."},
        {"criterion": "Avoids Buzzwords & Clichés", "passed": true, "comment": "The candidate avoids using buzzwords and clichés."}
      ]
    },
    "content": { "score": 80, "feedback": "...", "details": [...] }
  }
}
```

### After (with consistency + Tailoring rewrite)

```json
{
  "overall_score": 48,
  "analysis_breakdown": {
    "tailoring": {
      "score": 25,
      "feedback": "JD skill match: 25% (5 of 20 required skills found in resume). Missing from resume: machine learning, tensorflow, pytest, ci/cd, kubernetes, docker, rest apis, postgresql, redis, agile.",
      "details": [
        {"criterion": "Required skills match", "passed": false, "comment": "5 of 20 required JD skills found in resume."},
        {"criterion": "Missing JD skills", "passed": false, "comment": "15 skills from the JD are not evidenced in the resume. Top missing: machine learning, tensorflow, pytest, ci/cd, kubernetes, docker, rest apis, postgresql, redis, agile."}
      ]
    },
    "style": {
      "score": 100,
      "feedback": "The resume is professionally written with active voice and no major grammatical errors.",
      "details": [
        {"criterion": "Design Consistency", "passed": true, "comment": "The resume has a consistent design."},
        {"criterion": "Professional Email", "passed": true, "comment": "The candidate uses a professional email address."},
        {"criterion": "Active Voice", "passed": true, "comment": "The resume is written in the active voice."},
        {"criterion": "Avoids Buzzwords & Clichés", "passed": true, "comment": "The candidate avoids using buzzwords and clichés."}
      ]
    },
    "content": { "score": 80, "feedback": "...", "details": [...] }
  }
}
```

- **Tailoring**: Score still 25 (from ratio); feedback and details now reflect actual JD skill match and top missing skills.
- **Style**: Score raised from 10 to 100 because all four criteria are passed (`max(10, round(100*4/4))`).

---

## 4. Example logs

### Tailoring rewrite

```
[TAILORING_REWRITE] Rewrote Tailoring from keyword_gaps: jd_skills=20 present=5 missing=15
```

### Style (and format/sections) consistency

```
[CONSISTENCY] style: original_llm_score=10 passed_count=4 total_count=4 from_criteria=100 final_score=100
[CONSISTENCY] format: original_llm_score=70 passed_count=3 total_count=3 from_criteria=100 final_score=100
[CONSISTENCY] sections: original_llm_score=65 passed_count=4 total_count=4 from_criteria=100 final_score=100
```

### When Tailoring is not rewritten (no keyword_gaps)

```
[TAILORING_REWRITE] Skipped: no keyword_gaps
```

---

## 5. Order of operations (full run)

1. Parse LLM → ensure `analysis_breakdown` keys.
2. **`_normalize_category_scores_from_criteria`** (style, format, sections).
3. `analyze_keyword_gaps_internal` → `keyword_gaps`.
4. `calculate_overall_score(result_dict, keyword_gaps)` (sets Tailoring score to `min(LLM, ratio*100)`).
5. **`_rewrite_tailoring_from_keyword_gaps`** (Tailoring feedback + details from keyword_gaps).
6. Score floor protection (if re-evaluation), then build response and return.

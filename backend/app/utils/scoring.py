# Scoring weights: Tailoring dominant so JD fit drives the score.
# Tuning: adjust WEIGHTS, RATIO_CAPS, TAILORING_CAPS below if you want different bands.
WEIGHTS = {
    'tailoring': 0.50,
    'content': 0.20,
    'format': 0.10,
    'sections': 0.10,
    'style': 0.10,
}

# Cap overall score when JD skill match ratio is low (strict skill-match pipeline result).
# ratio < 0.15 => max 55; < 0.30 => max 65; < 0.45 => max 72.
RATIO_CAPS = [
    (0.15, 55),
    (0.30, 65),
    (0.45, 72),
]

# Cap overall score when Tailoring score is low (LLM or derived from ratio).
# tailoring < 40 => max 55; < 50 => max 65; < 60 => max 72.
TAILORING_CAPS = [
    (40, 55),
    (50, 65),
    (60, 72),
]


def _get_jd_skill_match_ratio(keyword_gaps):
    """Compute matched_jd_skills / total_jd_skills from strict skill-match output. Returns None if not available."""
    if not keyword_gaps or not isinstance(keyword_gaps, dict):
        return None
    jd_skills = keyword_gaps.get('jd_skills') or []
    present = keyword_gaps.get('present_keywords') or []
    if not jd_skills:
        return None
    total = len(jd_skills)
    if total == 0:
        return None
    # Count how many JD skills are matched (present)
    matched = len(present)
    return matched / total


def calculate_overall_score(analysis_dict, keyword_gaps=None, logger=None):
    """Calculate weighted overall score aligned with JD fit.

    When keyword_gaps is provided (jd_skills, present_keywords, missing_keywords):
    - JD skill match ratio = present_keywords / jd_skills is computed.
    - Tailoring score is set to min(LLM tailoring, ratio*100) so strict match caps LLM; if ratio is very low we use ratio*100 as tailoring so score reflects Matched/Missing view.
    - Ratio-based and tailoring-based caps are applied so weak JD fit cannot produce inflated scores.

    IMPORTANT: Return value is always our calculated score. The LLM's overall_score in the JSON is ignored for the final response.
    """
    # Log unconditionally so we can see score calculation even if app log level is WARNING
    def _log(msg, *args):
        text = (msg % args) if args else msg
        if logger:
            logger.info("%s", text)
        import sys
        print("[SCORE_CALC] " + text, file=sys.stderr, flush=True)

    _log("========== SCORE CALCULATION START (replacing any LLM overall_score) ==========")

    if 'analysis_breakdown' not in analysis_dict or not isinstance(analysis_dict.get('analysis_breakdown'), dict):
        fallback = analysis_dict.get('overall_score', 0)
        _log("SKIP: No analysis_breakdown; using LLM overall_score as fallback: %s", fallback)
        return fallback

    breakdown = analysis_dict['analysis_breakdown']
    jd_skill_match_ratio = _get_jd_skill_match_ratio(keyword_gaps)

    # Get category scores from LLM response
    def _score(cat):
        d = breakdown.get(cat)
        if isinstance(d, dict) and 'score' in d:
            return max(0, min(100, d.get('score', 0)))
        return 0

    llm_tailoring = _score('tailoring')
    content_score = _score('content')
    format_score = _score('format')
    sections_score = _score('sections')
    style_score = _score('style')

    _log("LLM category scores: tailoring=%s content=%s format=%s sections=%s style=%s", llm_tailoring, content_score, format_score, sections_score, style_score)
    _log("keyword_gaps provided: %s | jd_skill_match_ratio: %s", keyword_gaps is not None, f"{jd_skill_match_ratio:.3f}" if jd_skill_match_ratio is not None else "N/A")

    # Tie Tailoring to strict skill-match when available
    if jd_skill_match_ratio is not None:
        ratio_based_tailoring = round(jd_skill_match_ratio * 100)
        tailoring_score = min(llm_tailoring, ratio_based_tailoring)
        _log("Tailoring: min(LLM=%s, ratio*100=%s) => %s", llm_tailoring, ratio_based_tailoring, tailoring_score)
        if breakdown.get('tailoring') and isinstance(breakdown['tailoring'], dict):
            breakdown['tailoring']['score'] = tailoring_score
    else:
        tailoring_score = llm_tailoring
        _log("Tailoring: no keyword_gaps ratio, using LLM tailoring=%s", tailoring_score)

    # Weighted sum (our calculation, not LLM)
    weighted_sum = (
        tailoring_score * WEIGHTS['tailoring'] +
        content_score * WEIGHTS['content'] +
        format_score * WEIGHTS['format'] +
        sections_score * WEIGHTS['sections'] +
        style_score * WEIGHTS['style']
    )
    raw_overall = min(100, max(0, round(weighted_sum)))
    overall = raw_overall
    cap_reasons = []

    # Ratio-based caps
    if jd_skill_match_ratio is not None:
        for threshold, cap in RATIO_CAPS:
            if jd_skill_match_ratio < threshold:
                overall = min(overall, cap)
                cap_reasons.append(f"JD skill match ratio <{threshold} (={jd_skill_match_ratio:.2f}), capped to {cap}")
                break

    # Tailoring-based caps
    for threshold, cap in TAILORING_CAPS:
        if tailoring_score < threshold:
            overall = min(overall, cap)
            cap_reasons.append(f"Tailoring <{threshold} (={tailoring_score}), capped to {cap}")
            break

    _log("Raw weighted overall score: %s", raw_overall)
    if cap_reasons:
        for r in cap_reasons:
            _log("Applied cap: %s", r)
    _log("FINAL OVERALL SCORE (returned to client): %s", overall)
    _log("========== SCORE CALCULATION END ==========")

    if logger:
        logger.info("========== SCORE BREAKDOWN ==========")
        logger.info("Tailoring: %s", tailoring_score)
        logger.info("Content: %s", content_score)
        logger.info("Format: %s", format_score)
        logger.info("Sections: %s", sections_score)
        logger.info("Style: %s", style_score)
        logger.info("JD skill match ratio: %s", f"{jd_skill_match_ratio:.2f}" if jd_skill_match_ratio is not None else "N/A")
        logger.info("Raw overall score: %s", raw_overall)
        if cap_reasons:
            for r in cap_reasons:
                logger.info("Applied cap: %s", r)
        logger.info("Final overall score: %s", overall)
        logger.info("========== SCORE BREAKDOWN END ==========")

    return overall

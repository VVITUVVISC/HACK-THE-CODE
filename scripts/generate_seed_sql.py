import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "supabase" / "seed_data.json").read_text(encoding="utf-8"))


def sql_str(value: str | None) -> str:
    if value is None:
        return "NULL"
    return "'" + value.replace("'", "''") + "'"


def sql_json(value: object) -> str:
    raw = json.dumps(value, ensure_ascii=False)
    return "'" + raw.replace("'", "''") + "'::jsonb"


lines: list[str] = [
    "-- ============================================================================",
    "-- HACK THE CODE — VVISC & VVIT University",
    "-- Seed Data: Event, Default Settings, Announcements, and 10 Multi-Language Sets",
    "-- Generated cleanly from supabase/seed_data.json",
    "-- ============================================================================",
    "",
    "DO $$",
    "DECLARE",
    "  v_event_id UUID;",
    "  v_set_id UUID;",
    "  v_set_a_id UUID;",
    "  v_q1_id UUID;",
    "  v_q2_id UUID;",
    "  v_q3_id UUID;",
    "BEGIN",
]

ev = DATA["event"]
lines.append(f"""  INSERT INTO public.events (
    slug, name, organization, category, tagline, secondary_tagline,
    description, event_date, event_time, timezone, venue,
    required_equipment, programming_language, participation_mode, is_active
  ) VALUES (
    {sql_str(ev['slug'])}, {sql_str(ev['name'])}, {sql_str(ev['organization'])},
    {sql_str(ev['category'])}, {sql_str(ev['tagline'])}, {sql_str(ev['secondary_tagline'])},
    {sql_str(ev['description'])}, {sql_str(ev['event_date'])}, {sql_str(ev['event_time'])},
    {sql_str(ev['timezone'])}, {sql_str(ev['venue'])}, {sql_str(ev['required_equipment'])},
    {sql_str(ev['programming_language'])}, {sql_str(ev['participation_mode'])}, TRUE
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_event_id;
""")

for qs in DATA["question_sets"]:
    r1 = qs["round1"]
    r2 = qs["round2"]
    r3 = qs["round3"]
    variants = r3["variants"]
    py_variant = variants["python"]

    public_variants = {
        lang: {"initial_code": variants[lang]["initial_code"]}
        for lang in ("c", "java", "python")
    }
    private_variants = {
        lang: {"corrected_code": variants[lang]["corrected_code"]}
        for lang in ("c", "java", "python")
    }

    lines.append(f"""  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ({sql_str(qs['code'])}, {sql_str(qs['name'])}, {sql_str(qs['difficulty'])}, {sql_str(qs['description'])}, 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;
""")
    if qs["code"] == "SET_A":
        lines.append("  v_set_a_id := v_set_id;\n")

    # Round 1
    lines.append(f"""  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, {sql_str(r1['title'])}, {sql_str(r1['description'])}, {sql_json(r1['puzzle_payload'])},
    {sql_str(r1['answer_type'])}, {sql_str(r1['hint_text'])}, TRUE, 'c,java,python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, {sql_str(r1['correct_answer'])}, {sql_json(r1['accepted_alternatives'])},
    {sql_str(r1['clue_title'])}, {sql_str(r1['clue_text'])}, {sql_str(r1['explanation'])}
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;
""")

    # Round 2
    lines.append(f"""  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, {sql_str(r2['title'])}, {sql_str(r2['description'])}, {sql_json(r2['puzzle_payload'])},
    {sql_str(r2['answer_type'])}, {sql_str(r2['hint_text'])}, TRUE, 'c,java,python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, operator_answers, remainder_answers, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, {sql_str(r2['correct_answer'])}, {sql_json(r2['accepted_alternatives'])},
    {sql_json(r2['operator_answers'])}, {sql_json(r2['remainder_answers'])},
    {sql_str(r2['clue_title'])}, {sql_str(r2['clue_text'])}, {sql_str(r2['explanation'])}
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;
""")

    # Round 3
    lines.append(f"""  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, {sql_str(r3['title'])}, {sql_str(r3['description'])}, {sql_json({"type": "code_debug"})},
    'code', {sql_str(r3['hint_text'])}, TRUE, {sql_str(py_variant['initial_code'])}, {sql_json(public_variants)}, 'c,java,python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number
  ) VALUES (
    v_q3_id, {sql_str(r3['expected_output'])}, {sql_json([r3['expected_output'].lower(), r3['expected_output'].upper()])},
    'FINAL TREASURE', {sql_str('Output: ' + r3['expected_output'])},
    {sql_str(f"Fix Line {r3['target_line_number']} to unlock {r3['expected_output']}.")},
    {sql_str(py_variant['corrected_code'])}, {sql_json(private_variants)}, {sql_str(r3['expected_output'])},
    {sql_json(r3['hidden_test_cases'])}, {r3['target_line_number']}
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;
""")

lines.append(f"""  INSERT INTO public.event_settings (
    event_id, registration_open, competition_status, duration_minutes,
    max_participants, max_attempts, hints_enabled,
    round1_points, round2_points, round3_points,
    hint_penalty, incorrect_penalty, question_assignment_mode,
    selected_question_set_id, leaderboard_visible, leaderboard_frozen,
    results_published, enabled_languages, single_attempt_elimination, rules_json, faqs_json
  ) VALUES (
    v_event_id, TRUE, 'waiting', 15,
    500, 1, TRUE,
    20, 30, 50,
    10, 0, 'random',
    v_set_a_id, TRUE, FALSE,
    FALSE, '["c","java","python"]'::jsonb, TRUE, {sql_json(DATA['default_rules'])}, {sql_json(DATA['default_faqs'])}
  )
  ON CONFLICT (event_id) DO NOTHING;

  INSERT INTO public.announcements (event_id, message, severity, is_active)
  SELECT v_event_id, 'Welcome to HACK THE CODE! Choose C, Java, or Python after registration. Remember: one wrong submission ends your hunt!', 'info', TRUE
  WHERE NOT EXISTS (SELECT 1 FROM public.announcements WHERE event_id = v_event_id);
END $$;
""")

(ROOT / "supabase" / "seed.sql").write_text("\n".join(lines), encoding="utf-8")
print("Generated supabase/seed.sql successfully!")

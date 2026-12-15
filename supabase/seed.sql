-- ============================================================================
-- HACK THE CODE — VVISC × VVIT University
-- 30 Beginner Easy Question Sets (90 Language-Specific Questions: C, Java, Python)
-- Generated and verified from scripts/generate_easy_question_bank.py
-- ============================================================================

DO $$
DECLARE
  v_event_id UUID;
  v_set_id UUID;
  v_q1_id UUID;
  v_q2_id UUID;
  v_q3_id UUID;
BEGIN
  INSERT INTO public.events (
    slug, name, organization, category, tagline, secondary_tagline,
    description, event_date, event_time, timezone, venue,
    required_equipment, programming_language, participation_mode, is_active
  ) VALUES (
    'hack-the-code-2026', 'HACK THE CODE', 'VVISC', 'Intramurals — Technical Event',
    'Find the clues. Crack the code. Unlock the treasure.',
    'Three rounds. Two clues. One final challenge.',
    'Hack the Code is a technical event organized by VVISC as part of the VVIT University Intramurals, encouraging students to explore programming, logical reasoning and problem-solving in C, Java, or Python.',
    '2026-12-15', '10:00 AM IST', 'Asia/Kolkata', 'VVIT Innovation & Coding Lab',
    'Bring your own laptop (BYOL)', 'C / Java / Python', 'Individual', TRUE
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    organization = EXCLUDED.organization,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_event_id;

  -- Deactivate older medium/hard/legacy sets for new attempts while preserving historical records
  UPDATE public.question_sets SET is_active = FALSE WHERE code LIKE 'SET_%' OR difficulty <> 'easy';

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_01', 'Easy 01 (C) — Addition', 'easy', 'Beginner C challenge focused on Addition.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 2?"}'::jsonb,
    'number', 'Add 2 and 2 together.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 + 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator is used to add two numbers?', '{"type": "mcq", "options": [{"label": "A", "value": "-", "display": "- (Subtraction)"}, {"label": "B", "value": "+", "display": "+ (Addition)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Look at the symbol shaped like a cross used when adding two numbers.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+', '["+", "plus", "add", "addition", "addition operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the addition operator (+).', 'The + operator computes the sum of two numbers.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Addition Formula (C)', 'This beginner program should ADD a and b together to compute total.
Use your clues to repair the faulty line, run the code, and enter the output.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace subtraction (-) with addition (+) on the target line.', TRUE, '#include <stdio.h>
int main() {
    int a = 15, b = 12;
    int total = a - b;
    if (total > 20) printf("STAR%d", total * 2);
    else printf("LOCKED");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int a = 15, b = 12;\n    int total = a - b;\n    if (total > 20) printf(\"STAR%d\", total * 2);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'STAR54', '["star54", "STAR54"]'::jsonb,
    'FINAL TREASURE', 'Output: STAR54',
    'Fix Line 4 to unlock STAR54.',
    '#include <stdio.h>
int main() {
    int a = 15, b = 12;
    int total = a + b;
    if (total > 20) printf("STAR%d", total * 2);
    else printf("LOCKED");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int a = 15, b = 12;\n    int total = a + b;\n    if (total > 20) printf(\"STAR%d\", total * 2);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb,
    'STAR54', '[{"inputs": {"a": 15, "b": 12}, "expected_output": "STAR54"}, {"inputs": {"a": 14, "b": 11}, "expected_output": "STAR50"}, {"inputs": {"a": 8, "b": 9}, "expected_output": "LOCKED"}]'::jsonb, 4, '{"kind": "arith_gate", "lhs": "a", "rhs": "b", "result_var": "total", "threshold_op": ">", "threshold": 20, "prefix": "STAR", "mult": 2, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_02', 'Easy 02 (C) — Subtraction', 'easy', 'Beginner C challenge focused on Subtraction.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 10 divided by 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 10 divided by 2?"}'::jsonb,
    'number', 'Divide 10 equally into 2 groups.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '10 / 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator subtracts one number from another?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "%", "display": "% (Modulo)"}]}'::jsonb,
    'multiple_choice', 'When coins are spent, you take them away from the starting balance.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '-', '["-", "minus", "subtract", "subtraction", "subtraction operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the subtraction operator (-).', 'The - operator subtracts the second value from the first.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Coin Balance (C)', 'An explorer spends coins from a pouch. Fix the single wrong operator so left equals coins minus spent.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change + to - on the line that computes left.', TRUE, '#include <stdio.h>
int main() {
    int coins = 50;
    int spent = 18;
    int left = coins + spent;
    if (left < 40) printf("COIN%d", left);
    else printf("LOCKED");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int coins = 50;\n    int spent = 18;\n    int left = coins + spent;\n    if (left < 40) printf(\"COIN%d\", left);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'COIN32', '["coin32", "COIN32"]'::jsonb,
    'FINAL TREASURE', 'Output: COIN32',
    'Fix Line 5 to unlock COIN32.',
    '#include <stdio.h>
int main() {
    int coins = 50;
    int spent = 18;
    int left = coins - spent;
    if (left < 40) printf("COIN%d", left);
    else printf("LOCKED");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int coins = 50;\n    int spent = 18;\n    int left = coins - spent;\n    if (left < 40) printf(\"COIN%d\", left);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb,
    'COIN32', '[{"inputs": {"coins": 50, "spent": 18}, "expected_output": "COIN32"}, {"inputs": {"coins": 45, "spent": 20}, "expected_output": "COIN25"}, {"inputs": {"coins": 60, "spent": 10}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "coins", "rhs": "spent", "result_var": "left", "threshold_op": "<", "threshold": 40, "prefix": "COIN", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_03', 'Easy 03 (C) — Multiplication', 'easy', 'Beginner C challenge focused on Multiplication.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 2?"}'::jsonb,
    'number', 'Add 3 and 2.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '3 + 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator multiplies two numbers in programming?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Programming uses the star (asterisk) symbol instead of × for multiplication.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '*', '["*", "multiply", "multiplication", "multiplication operator", "times", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the multiplication operator (*).', 'The * operator multiplies width and height.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Area Calculator (C)', 'The treasure chamber area is width multiplied by height. Repair the broken formula on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace + with * when computing area.', TRUE, '#include <stdio.h>
int main() {
    int width = 6;
    int height = 4;
    int area = width + height;
    if (area >= 15) printf("GOLD%d", area);
    else printf("LOCKED");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int width = 6;\n    int height = 4;\n    int area = width + height;\n    if (area >= 15) printf(\"GOLD%d\", area);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'GOLD24', '["gold24", "GOLD24"]'::jsonb,
    'FINAL TREASURE', 'Output: GOLD24',
    'Fix Line 5 to unlock GOLD24.',
    '#include <stdio.h>
int main() {
    int width = 6;
    int height = 4;
    int area = width * height;
    if (area >= 15) printf("GOLD%d", area);
    else printf("LOCKED");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int width = 6;\n    int height = 4;\n    int area = width * height;\n    if (area >= 15) printf(\"GOLD%d\", area);\n    else printf(\"LOCKED\");\n    return 0;\n}"}}'::jsonb,
    'GOLD24', '[{"inputs": {"width": 6, "height": 4}, "expected_output": "GOLD24"}, {"inputs": {"width": 5, "height": 4}, "expected_output": "GOLD20"}, {"inputs": {"width": 3, "height": 4}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "width", "rhs": "height", "result_var": "area", "threshold_op": ">=", "threshold": 15, "prefix": "GOLD", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_04', 'Easy 04 (C) — Greater Than', 'easy', 'Beginner C challenge focused on Greater Than.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 6 minus 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 6 minus 2?"}'::jsonb,
    'number', 'Subtract 2 from 6.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '6 - 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether one number is strictly GREATER than another?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Less Than)"}, {"label": "B", "value": ">", "display": "> (Greater Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'The wide open side always faces the larger number on the left.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '>', '[">", "greater than", "gt", "greater", "greater-than", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the greater-than operator (>).', 'The > operator returns true when score is larger than goal.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Gate (C)', 'The player unlocks the MOON vault when score is strictly greater than goal. Repair the comparison.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change < to > in the if condition.', TRUE, '#include <stdio.h>
int main() {
    int score = 28, goal = 20;
    if (score < goal) printf("MOON%d", score + 10);
    else printf("RETRY");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int score = 28, goal = 20;\n    if (score < goal) printf(\"MOON%d\", score + 10);\n    else printf(\"RETRY\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'MOON38', '["moon38", "MOON38"]'::jsonb,
    'FINAL TREASURE', 'Output: MOON38',
    'Fix Line 4 to unlock MOON38.',
    '#include <stdio.h>
int main() {
    int score = 28, goal = 20;
    if (score > goal) printf("MOON%d", score + 10);
    else printf("RETRY");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int score = 28, goal = 20;\n    if (score > goal) printf(\"MOON%d\", score + 10);\n    else printf(\"RETRY\");\n    return 0;\n}"}}'::jsonb,
    'MOON38', '[{"inputs": {"score": 28, "goal": 20}, "expected_output": "MOON38"}, {"inputs": {"score": 25, "goal": 15}, "expected_output": "MOON35"}, {"inputs": {"score": 10, "goal": 20}, "expected_output": "RETRY"}]'::jsonb, 4, '{"kind": "cmp_if", "lhs": "score", "rhs": "goal", "prefix": "MOON", "offset_var": "score", "offset_add": 10, "fail_output": "RETRY"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_05', 'Easy 05 (C) — Less Than', 'easy', 'Beginner C challenge focused on Less Than.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 × 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 × 2?"}'::jsonb,
    'number', 'Multiply 2 by 2.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 × 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether the left number is LESS than the right number?', '{"type": "mcq", "options": [{"label": "A", "value": ">", "display": "> (Greater Than)"}, {"label": "B", "value": "<", "display": "< (Less Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'The pointed arrow points toward the smaller value on the left.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<', '["<", "less than", "lt", "smaller", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the less-than operator (<).', 'The < operator checks that time is strictly below limit.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Speed Check (C)', 'An explorer earns the FAST bonus when completion time is strictly less than limit. Repair the condition.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change > to < in the if statement.', TRUE, '#include <stdio.h>
int main() {
    int time = 12, limit = 15;
    if (time > limit) printf("FAST%d", limit - time);
    else printf("LATE");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int time = 12, limit = 15;\n    if (time > limit) printf(\"FAST%d\", limit - time);\n    else printf(\"LATE\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'FAST3', '["fast3", "FAST3"]'::jsonb,
    'FINAL TREASURE', 'Output: FAST3',
    'Fix Line 4 to unlock FAST3.',
    '#include <stdio.h>
int main() {
    int time = 12, limit = 15;
    if (time < limit) printf("FAST%d", limit - time);
    else printf("LATE");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int time = 12, limit = 15;\n    if (time < limit) printf(\"FAST%d\", limit - time);\n    else printf(\"LATE\");\n    return 0;\n}"}}'::jsonb,
    'FAST3', '[{"inputs": {"time": 12, "limit": 15}, "expected_output": "FAST3"}, {"inputs": {"time": 9, "limit": 15}, "expected_output": "FAST6"}, {"inputs": {"time": 18, "limit": 15}, "expected_output": "LATE"}]'::jsonb, 4, '{"kind": "cmp_diff_if", "lhs": "time", "rhs": "limit", "prefix": "FAST", "diff_a": "limit", "diff_b": "time", "fail_output": "LATE"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_06', 'Easy 06 (C) — Equality Comparison', 'easy', 'Beginner C challenge focused on Equality Comparison.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 9 minus 4?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 9 minus 4?"}'::jsonb,
    'number', 'Subtract 4 from 9.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '9 - 4 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether two numbers are EQUAL to each other?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Assignment)"}, {"label": "B", "value": "!=", "display": "!= (Not Equal)"}, {"label": "C", "value": "==", "display": "== (Equality Check)"}, {"label": "D", "value": ">", "display": "> (Greater Than)"}]}'::jsonb,
    'multiple_choice', 'A single = assigns a variable; comparing two values uses two equals signs.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '==', '["==", "equal", "equals", "equality", "double equals", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the equality operator (==).', 'The == operator checks if pin matches key.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Vault PIN Match (C)', 'The vault should open only when pin equals key. Fix the broken comparison on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change != to == so matching values pass.', TRUE, '#include <stdio.h>
int main() {
    int pin = 14;
    int key = 14;
    if (pin != key) printf("KEY%d", pin + 10);
    else printf("DENIED");
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int pin = 14;\n    int key = 14;\n    if (pin != key) printf(\"KEY%d\", pin + 10);\n    else printf(\"DENIED\");\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'KEY24', '["key24", "KEY24"]'::jsonb,
    'FINAL TREASURE', 'Output: KEY24',
    'Fix Line 5 to unlock KEY24.',
    '#include <stdio.h>
int main() {
    int pin = 14;
    int key = 14;
    if (pin == key) printf("KEY%d", pin + 10);
    else printf("DENIED");
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int pin = 14;\n    int key = 14;\n    if (pin == key) printf(\"KEY%d\", pin + 10);\n    else printf(\"DENIED\");\n    return 0;\n}"}}'::jsonb,
    'KEY24', '[{"inputs": {"pin": 14, "key": 14}, "expected_output": "KEY24"}, {"inputs": {"pin": 20, "key": 20}, "expected_output": "KEY30"}, {"inputs": {"pin": 11, "key": 14}, "expected_output": "DENIED"}]'::jsonb, 5, '{"kind": "cmp_if", "lhs": "pin", "rhs": "key", "prefix": "KEY", "offset_var": "pin", "offset_add": 10, "fail_output": "DENIED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_07', 'Easy 07 (C) — Even Number', 'easy', 'Beginner C challenge focused on Even Number.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 3?"}'::jsonb,
    'number', 'Add 3 and 3.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '3 + 3 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator returns the division remainder so we can test if a number is EVEN (n ___ 2 == 0)?', '{"type": "mcq", "options": [{"label": "A", "value": "/", "display": "/ (Division)"}, {"label": "B", "value": "%", "display": "% (Modulo / Remainder)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'Even numbers have a remainder of 0 when divided by 2.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '%', '["%", "modulo", "modulus", "mod", "remainder", "modulo operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the modulo operator (%).', 'The % operator computes remainder after division.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Even Sum Scanner (C)', 'This loop must sum ONLY the EVEN numbers in the list. Repair the remainder check on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace integer division (/ or //) with modulo (%).', TRUE, '#include <stdio.h>
int main() {
    int nums[] = {3, 4, 5, 8};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        if (nums[i] / 2 == 0) sum += nums[i];
    }
    printf("EVEN%d", sum);
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int nums[] = {3, 4, 5, 8};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (nums[i] / 2 == 0) sum += nums[i];\n    }\n    printf(\"EVEN%d\", sum);\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'EVEN12', '["even12", "EVEN12"]'::jsonb,
    'FINAL TREASURE', 'Output: EVEN12',
    'Fix Line 6 to unlock EVEN12.',
    '#include <stdio.h>
int main() {
    int nums[] = {3, 4, 5, 8};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        if (nums[i] % 2 == 0) sum += nums[i];
    }
    printf("EVEN%d", sum);
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int nums[] = {3, 4, 5, 8};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (nums[i] % 2 == 0) sum += nums[i];\n    }\n    printf(\"EVEN%d\", sum);\n    return 0;\n}"}}'::jsonb,
    'EVEN12', '[{"inputs": {"nums": [3, 4, 5, 8]}, "expected_output": "EVEN12"}, {"inputs": {"nums": [2, 7, 6, 9]}, "expected_output": "EVEN8"}, {"inputs": {"nums": [1, 3, 5, 7]}, "expected_output": "EVEN0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "nums", "prefix": "EVEN", "target_rem": 0}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_08', 'Easy 08 (C) — Odd Number', 'easy', 'Beginner C challenge focused on Odd Number.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 4 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 4 + 2?"}'::jsonb,
    'number', 'Add 4 and 2.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '4 + 2 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'When a positive ODD number is divided by 2, what remainder does n % 2 leave?', '{"type": "mcq", "options": [{"label": "A", "value": "0", "display": "0"}, {"label": "B", "value": "1", "display": "1"}, {"label": "C", "value": "2", "display": "2"}, {"label": "D", "value": "3", "display": "3"}]}'::jsonb,
    'multiple_choice', 'Any positive odd integer leaves 1 left over after dividing by 2.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '1', '["1", "one", "remainder 1", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Compare the remainder to 1 (% 2 == 1).', 'An odd integer satisfies val % 2 == 1.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Odd Sum Scanner (C)', 'This loop must add ONLY the ODD numbers in vals. Right now it checks for even numbers instead.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change the remainder target from 0 to 1.', TRUE, '#include <stdio.h>
int main() {
    int vals[] = {9, 4, 7, 2};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        if (vals[i] % 2 == 0) sum += vals[i];
    }
    printf("ODD%d", sum);
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int vals[] = {9, 4, 7, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (vals[i] % 2 == 0) sum += vals[i];\n    }\n    printf(\"ODD%d\", sum);\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'ODD16', '["odd16", "ODD16"]'::jsonb,
    'FINAL TREASURE', 'Output: ODD16',
    'Fix Line 6 to unlock ODD16.',
    '#include <stdio.h>
int main() {
    int vals[] = {9, 4, 7, 2};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        if (vals[i] % 2 == 1) sum += vals[i];
    }
    printf("ODD%d", sum);
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int vals[] = {9, 4, 7, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (vals[i] % 2 == 1) sum += vals[i];\n    }\n    printf(\"ODD%d\", sum);\n    return 0;\n}"}}'::jsonb,
    'ODD16', '[{"inputs": {"vals": [9, 4, 7, 2]}, "expected_output": "ODD16"}, {"inputs": {"vals": [3, 6, 5, 8]}, "expected_output": "ODD8"}, {"inputs": {"vals": [2, 4, 6, 8]}, "expected_output": "ODD0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "vals", "prefix": "ODD", "target_rem": 1}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_09', 'Easy 09 (C) — Simple Loop Boundary', 'easy', 'Beginner C challenge focused on Simple Loop Boundary.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 8 minus 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 8 minus 3?"}'::jsonb,
    'number', 'Subtract 3 from 8.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '8 - 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'To make a loop run from 1 UP TO AND INCLUDING n, which comparison should replace < ?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Strictly Less)"}, {"label": "B", "value": "<=", "display": "<= (Less Than or Equal)"}, {"label": "C", "value": ">", "display": "> (Greater Than)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'Using < stops at n - 1; adding = includes n itself.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<=', '["<=", "less than or equal", "less than or equal to", "le", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use <= in the while loop boundary.', 'The <= operator includes the final iteration when i == n.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Loop Boundary (C)', 'The loop should add every integer from 1 through n inclusive (1 + 2 + ... + n), but it stops too early.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change while (i < n) / while i < n: to use <=.', TRUE, '#include <stdio.h>
int main() {
    int n = 5, sum = 0;
    int i = 1;
    while (i < n) {
        sum += i;
        i++;
    }
    printf("SUM%d", sum);
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int n = 5, sum = 0;\n    int i = 1;\n    while (i < n) {\n        sum += i;\n        i++;\n    }\n    printf(\"SUM%d\", sum);\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'SUM15', '["sum15", "SUM15"]'::jsonb,
    'FINAL TREASURE', 'Output: SUM15',
    'Fix Line 5 to unlock SUM15.',
    '#include <stdio.h>
int main() {
    int n = 5, sum = 0;
    int i = 1;
    while (i <= n) {
        sum += i;
        i++;
    }
    printf("SUM%d", sum);
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int n = 5, sum = 0;\n    int i = 1;\n    while (i <= n) {\n        sum += i;\n        i++;\n    }\n    printf(\"SUM%d\", sum);\n    return 0;\n}"}}'::jsonb,
    'SUM15', '[{"inputs": {"n": 5}, "expected_output": "SUM15"}, {"inputs": {"n": 4}, "expected_output": "SUM10"}, {"inputs": {"n": 6}, "expected_output": "SUM21"}]'::jsonb, 5, '{"kind": "loop_sum", "limit_var": "n", "prefix": "SUM"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('C_EASY_10', 'Easy 10 (C) — Variable Assignment', 'easy', 'Beginner C challenge focused on Variable Assignment.', 'c', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 3?"}'::jsonb,
    'number', 'Add 2 and 3.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '2 + 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which compound operator ADDS bonus onto existing pts without erasing pts?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Overwrite Value)"}, {"label": "B", "value": "+=", "display": "+= (Add and Assign)"}, {"label": "C", "value": "==", "display": "== (Compare Equal)"}, {"label": "D", "value": "-", "display": "- (Subtract)"}]}'::jsonb,
    'multiple_choice', 'Using plain = overwrites the starting value instead of adding to it.', TRUE, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+=', '["+=", "plus equals", "add and assign", "plus equal", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the add-and-assign operator (+=).', 'pts += bonus adds bonus to pts and saves the result in pts.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Assignment (C)', 'The explorer already starts with base pts and should ADD bonus to it. Repair the assignment line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change = to += on the assignment line.', TRUE, '#include <stdio.h>
int main() {
    int pts = 10;
    int bonus = 15;
    pts = bonus;
    printf("PTS%d", pts);
    return 0;
}',
    '{"c": {"initial_code": "#include <stdio.h>\nint main() {\n    int pts = 10;\n    int bonus = 15;\n    pts = bonus;\n    printf(\"PTS%d\", pts);\n    return 0;\n}"}}'::jsonb, 'c', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'PTS25', '["pts25", "PTS25"]'::jsonb,
    'FINAL TREASURE', 'Output: PTS25',
    'Fix Line 5 to unlock PTS25.',
    '#include <stdio.h>
int main() {
    int pts = 10;
    int bonus = 15;
    pts += bonus;
    printf("PTS%d", pts);
    return 0;
}', '{"c": {"corrected_code": "#include <stdio.h>\nint main() {\n    int pts = 10;\n    int bonus = 15;\n    pts += bonus;\n    printf(\"PTS%d\", pts);\n    return 0;\n}"}}'::jsonb,
    'PTS25', '[{"inputs": {"pts": 10, "bonus": 15}, "expected_output": "PTS25"}, {"inputs": {"pts": 12, "bonus": 8}, "expected_output": "PTS20"}, {"inputs": {"pts": 20, "bonus": 14}, "expected_output": "PTS34"}]'::jsonb, 5, '{"kind": "var_assign", "base_var": "pts", "delta_var": "bonus", "prefix": "PTS"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_01', 'Easy 01 (Java) — Addition', 'easy', 'Beginner Java challenge focused on Addition.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 2?"}'::jsonb,
    'number', 'Add 2 and 2 together.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 + 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator is used to add two numbers?', '{"type": "mcq", "options": [{"label": "A", "value": "-", "display": "- (Subtraction)"}, {"label": "B", "value": "+", "display": "+ (Addition)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Look at the symbol shaped like a cross used when adding two numbers.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+', '["+", "plus", "add", "addition", "addition operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the addition operator (+).', 'The + operator computes the sum of two numbers.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Addition Formula (Java)', 'This beginner program should ADD a and b together to compute total.
Use your clues to repair the faulty line, run the code, and enter the output.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace subtraction (-) with addition (+) on the target line.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int a = 15, b = 12;
        int total = a - b;
        if (total > 20) System.out.println("STAR" + (total * 2));
        else System.out.println("LOCKED");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int a = 15, b = 12;\n        int total = a - b;\n        if (total > 20) System.out.println(\"STAR\" + (total * 2));\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'STAR54', '["star54", "STAR54"]'::jsonb,
    'FINAL TREASURE', 'Output: STAR54',
    'Fix Line 4 to unlock STAR54.',
    'public class Main {
    public static void main(String[] args) {
        int a = 15, b = 12;
        int total = a + b;
        if (total > 20) System.out.println("STAR" + (total * 2));
        else System.out.println("LOCKED");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int a = 15, b = 12;\n        int total = a + b;\n        if (total > 20) System.out.println(\"STAR\" + (total * 2));\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb,
    'STAR54', '[{"inputs": {"a": 15, "b": 12}, "expected_output": "STAR54"}, {"inputs": {"a": 14, "b": 11}, "expected_output": "STAR50"}, {"inputs": {"a": 8, "b": 9}, "expected_output": "LOCKED"}]'::jsonb, 4, '{"kind": "arith_gate", "lhs": "a", "rhs": "b", "result_var": "total", "threshold_op": ">", "threshold": 20, "prefix": "STAR", "mult": 2, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_02', 'Easy 02 (Java) — Subtraction', 'easy', 'Beginner Java challenge focused on Subtraction.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 10 divided by 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 10 divided by 2?"}'::jsonb,
    'number', 'Divide 10 equally into 2 groups.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '10 / 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator subtracts one number from another?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "%", "display": "% (Modulo)"}]}'::jsonb,
    'multiple_choice', 'When coins are spent, you take them away from the starting balance.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '-', '["-", "minus", "subtract", "subtraction", "subtraction operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the subtraction operator (-).', 'The - operator subtracts the second value from the first.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Coin Balance (Java)', 'An explorer spends coins from a pouch. Fix the single wrong operator so left equals coins minus spent.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change + to - on the line that computes left.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int coins = 50;
        int spent = 18;
        int left = coins + spent;
        if (left < 40) System.out.println("COIN" + left);
        else System.out.println("LOCKED");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int coins = 50;\n        int spent = 18;\n        int left = coins + spent;\n        if (left < 40) System.out.println(\"COIN\" + left);\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'COIN32', '["coin32", "COIN32"]'::jsonb,
    'FINAL TREASURE', 'Output: COIN32',
    'Fix Line 5 to unlock COIN32.',
    'public class Main {
    public static void main(String[] args) {
        int coins = 50;
        int spent = 18;
        int left = coins - spent;
        if (left < 40) System.out.println("COIN" + left);
        else System.out.println("LOCKED");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int coins = 50;\n        int spent = 18;\n        int left = coins - spent;\n        if (left < 40) System.out.println(\"COIN\" + left);\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb,
    'COIN32', '[{"inputs": {"coins": 50, "spent": 18}, "expected_output": "COIN32"}, {"inputs": {"coins": 45, "spent": 20}, "expected_output": "COIN25"}, {"inputs": {"coins": 60, "spent": 10}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "coins", "rhs": "spent", "result_var": "left", "threshold_op": "<", "threshold": 40, "prefix": "COIN", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_03', 'Easy 03 (Java) — Multiplication', 'easy', 'Beginner Java challenge focused on Multiplication.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 2?"}'::jsonb,
    'number', 'Add 3 and 2.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '3 + 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator multiplies two numbers in programming?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Programming uses the star (asterisk) symbol instead of × for multiplication.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '*', '["*", "multiply", "multiplication", "multiplication operator", "times", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the multiplication operator (*).', 'The * operator multiplies width and height.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Area Calculator (Java)', 'The treasure chamber area is width multiplied by height. Repair the broken formula on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace + with * when computing area.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int width = 6;
        int height = 4;
        int area = width + height;
        if (area >= 15) System.out.println("GOLD" + area);
        else System.out.println("LOCKED");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int width = 6;\n        int height = 4;\n        int area = width + height;\n        if (area >= 15) System.out.println(\"GOLD\" + area);\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'GOLD24', '["gold24", "GOLD24"]'::jsonb,
    'FINAL TREASURE', 'Output: GOLD24',
    'Fix Line 5 to unlock GOLD24.',
    'public class Main {
    public static void main(String[] args) {
        int width = 6;
        int height = 4;
        int area = width * height;
        if (area >= 15) System.out.println("GOLD" + area);
        else System.out.println("LOCKED");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int width = 6;\n        int height = 4;\n        int area = width * height;\n        if (area >= 15) System.out.println(\"GOLD\" + area);\n        else System.out.println(\"LOCKED\");\n    }\n}"}}'::jsonb,
    'GOLD24', '[{"inputs": {"width": 6, "height": 4}, "expected_output": "GOLD24"}, {"inputs": {"width": 5, "height": 4}, "expected_output": "GOLD20"}, {"inputs": {"width": 3, "height": 4}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "width", "rhs": "height", "result_var": "area", "threshold_op": ">=", "threshold": 15, "prefix": "GOLD", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_04', 'Easy 04 (Java) — Greater Than', 'easy', 'Beginner Java challenge focused on Greater Than.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 6 minus 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 6 minus 2?"}'::jsonb,
    'number', 'Subtract 2 from 6.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '6 - 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether one number is strictly GREATER than another?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Less Than)"}, {"label": "B", "value": ">", "display": "> (Greater Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'The wide open side always faces the larger number on the left.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '>', '[">", "greater than", "gt", "greater", "greater-than", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the greater-than operator (>).', 'The > operator returns true when score is larger than goal.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Gate (Java)', 'The player unlocks the MOON vault when score is strictly greater than goal. Repair the comparison.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change < to > in the if condition.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int score = 28, goal = 20;
        if (score < goal) System.out.println("MOON" + (score + 10));
        else System.out.println("RETRY");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int score = 28, goal = 20;\n        if (score < goal) System.out.println(\"MOON\" + (score + 10));\n        else System.out.println(\"RETRY\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'MOON38', '["moon38", "MOON38"]'::jsonb,
    'FINAL TREASURE', 'Output: MOON38',
    'Fix Line 4 to unlock MOON38.',
    'public class Main {
    public static void main(String[] args) {
        int score = 28, goal = 20;
        if (score > goal) System.out.println("MOON" + (score + 10));
        else System.out.println("RETRY");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int score = 28, goal = 20;\n        if (score > goal) System.out.println(\"MOON\" + (score + 10));\n        else System.out.println(\"RETRY\");\n    }\n}"}}'::jsonb,
    'MOON38', '[{"inputs": {"score": 28, "goal": 20}, "expected_output": "MOON38"}, {"inputs": {"score": 25, "goal": 15}, "expected_output": "MOON35"}, {"inputs": {"score": 10, "goal": 20}, "expected_output": "RETRY"}]'::jsonb, 4, '{"kind": "cmp_if", "lhs": "score", "rhs": "goal", "prefix": "MOON", "offset_var": "score", "offset_add": 10, "fail_output": "RETRY"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_05', 'Easy 05 (Java) — Less Than', 'easy', 'Beginner Java challenge focused on Less Than.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 × 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 × 2?"}'::jsonb,
    'number', 'Multiply 2 by 2.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 × 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether the left number is LESS than the right number?', '{"type": "mcq", "options": [{"label": "A", "value": ">", "display": "> (Greater Than)"}, {"label": "B", "value": "<", "display": "< (Less Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'The pointed arrow points toward the smaller value on the left.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<', '["<", "less than", "lt", "smaller", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the less-than operator (<).', 'The < operator checks that time is strictly below limit.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Speed Check (Java)', 'An explorer earns the FAST bonus when completion time is strictly less than limit. Repair the condition.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change > to < in the if statement.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int time = 12, limit = 15;
        if (time > limit) System.out.println("FAST" + (limit - time));
        else System.out.println("LATE");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int time = 12, limit = 15;\n        if (time > limit) System.out.println(\"FAST\" + (limit - time));\n        else System.out.println(\"LATE\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'FAST3', '["fast3", "FAST3"]'::jsonb,
    'FINAL TREASURE', 'Output: FAST3',
    'Fix Line 4 to unlock FAST3.',
    'public class Main {
    public static void main(String[] args) {
        int time = 12, limit = 15;
        if (time < limit) System.out.println("FAST" + (limit - time));
        else System.out.println("LATE");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int time = 12, limit = 15;\n        if (time < limit) System.out.println(\"FAST\" + (limit - time));\n        else System.out.println(\"LATE\");\n    }\n}"}}'::jsonb,
    'FAST3', '[{"inputs": {"time": 12, "limit": 15}, "expected_output": "FAST3"}, {"inputs": {"time": 9, "limit": 15}, "expected_output": "FAST6"}, {"inputs": {"time": 18, "limit": 15}, "expected_output": "LATE"}]'::jsonb, 4, '{"kind": "cmp_diff_if", "lhs": "time", "rhs": "limit", "prefix": "FAST", "diff_a": "limit", "diff_b": "time", "fail_output": "LATE"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_06', 'Easy 06 (Java) — Equality Comparison', 'easy', 'Beginner Java challenge focused on Equality Comparison.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 9 minus 4?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 9 minus 4?"}'::jsonb,
    'number', 'Subtract 4 from 9.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '9 - 4 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether two numbers are EQUAL to each other?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Assignment)"}, {"label": "B", "value": "!=", "display": "!= (Not Equal)"}, {"label": "C", "value": "==", "display": "== (Equality Check)"}, {"label": "D", "value": ">", "display": "> (Greater Than)"}]}'::jsonb,
    'multiple_choice', 'A single = assigns a variable; comparing two values uses two equals signs.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '==', '["==", "equal", "equals", "equality", "double equals", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the equality operator (==).', 'The == operator checks if pin matches key.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Vault PIN Match (Java)', 'The vault should open only when pin equals key. Fix the broken comparison on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change != to == so matching values pass.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int pin = 14;
        int key = 14;
        if (pin != key) System.out.println("KEY" + (pin + 10));
        else System.out.println("DENIED");
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int pin = 14;\n        int key = 14;\n        if (pin != key) System.out.println(\"KEY\" + (pin + 10));\n        else System.out.println(\"DENIED\");\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'KEY24', '["key24", "KEY24"]'::jsonb,
    'FINAL TREASURE', 'Output: KEY24',
    'Fix Line 5 to unlock KEY24.',
    'public class Main {
    public static void main(String[] args) {
        int pin = 14;
        int key = 14;
        if (pin == key) System.out.println("KEY" + (pin + 10));
        else System.out.println("DENIED");
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int pin = 14;\n        int key = 14;\n        if (pin == key) System.out.println(\"KEY\" + (pin + 10));\n        else System.out.println(\"DENIED\");\n    }\n}"}}'::jsonb,
    'KEY24', '[{"inputs": {"pin": 14, "key": 14}, "expected_output": "KEY24"}, {"inputs": {"pin": 20, "key": 20}, "expected_output": "KEY30"}, {"inputs": {"pin": 11, "key": 14}, "expected_output": "DENIED"}]'::jsonb, 5, '{"kind": "cmp_if", "lhs": "pin", "rhs": "key", "prefix": "KEY", "offset_var": "pin", "offset_add": 10, "fail_output": "DENIED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_07', 'Easy 07 (Java) — Even Number', 'easy', 'Beginner Java challenge focused on Even Number.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 3?"}'::jsonb,
    'number', 'Add 3 and 3.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '3 + 3 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator returns the division remainder so we can test if a number is EVEN (n ___ 2 == 0)?', '{"type": "mcq", "options": [{"label": "A", "value": "/", "display": "/ (Division)"}, {"label": "B", "value": "%", "display": "% (Modulo / Remainder)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'Even numbers have a remainder of 0 when divided by 2.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '%', '["%", "modulo", "modulus", "mod", "remainder", "modulo operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the modulo operator (%).', 'The % operator computes remainder after division.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Even Sum Scanner (Java)', 'This loop must sum ONLY the EVEN numbers in the list. Repair the remainder check on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace integer division (/ or //) with modulo (%).', TRUE, 'public class Main {
    public static void main(String[] args) {
        int[] nums = {3, 4, 5, 8};
        int sum = 0;
        for (int i = 0; i < 4; i++) {
            if (nums[i] / 2 == 0) sum += nums[i];
        }
        System.out.println("EVEN" + sum);
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {3, 4, 5, 8};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (nums[i] / 2 == 0) sum += nums[i];\n        }\n        System.out.println(\"EVEN\" + sum);\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'EVEN12', '["even12", "EVEN12"]'::jsonb,
    'FINAL TREASURE', 'Output: EVEN12',
    'Fix Line 6 to unlock EVEN12.',
    'public class Main {
    public static void main(String[] args) {
        int[] nums = {3, 4, 5, 8};
        int sum = 0;
        for (int i = 0; i < 4; i++) {
            if (nums[i] % 2 == 0) sum += nums[i];
        }
        System.out.println("EVEN" + sum);
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {3, 4, 5, 8};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (nums[i] % 2 == 0) sum += nums[i];\n        }\n        System.out.println(\"EVEN\" + sum);\n    }\n}"}}'::jsonb,
    'EVEN12', '[{"inputs": {"nums": [3, 4, 5, 8]}, "expected_output": "EVEN12"}, {"inputs": {"nums": [2, 7, 6, 9]}, "expected_output": "EVEN8"}, {"inputs": {"nums": [1, 3, 5, 7]}, "expected_output": "EVEN0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "nums", "prefix": "EVEN", "target_rem": 0}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_08', 'Easy 08 (Java) — Odd Number', 'easy', 'Beginner Java challenge focused on Odd Number.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 4 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 4 + 2?"}'::jsonb,
    'number', 'Add 4 and 2.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '4 + 2 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'When a positive ODD number is divided by 2, what remainder does n % 2 leave?', '{"type": "mcq", "options": [{"label": "A", "value": "0", "display": "0"}, {"label": "B", "value": "1", "display": "1"}, {"label": "C", "value": "2", "display": "2"}, {"label": "D", "value": "3", "display": "3"}]}'::jsonb,
    'multiple_choice', 'Any positive odd integer leaves 1 left over after dividing by 2.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '1', '["1", "one", "remainder 1", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Compare the remainder to 1 (% 2 == 1).', 'An odd integer satisfies val % 2 == 1.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Odd Sum Scanner (Java)', 'This loop must add ONLY the ODD numbers in vals. Right now it checks for even numbers instead.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change the remainder target from 0 to 1.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int[] vals = {9, 4, 7, 2};
        int sum = 0;
        for (int i = 0; i < 4; i++) {
            if (vals[i] % 2 == 0) sum += vals[i];
        }
        System.out.println("ODD" + sum);
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] vals = {9, 4, 7, 2};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (vals[i] % 2 == 0) sum += vals[i];\n        }\n        System.out.println(\"ODD\" + sum);\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'ODD16', '["odd16", "ODD16"]'::jsonb,
    'FINAL TREASURE', 'Output: ODD16',
    'Fix Line 6 to unlock ODD16.',
    'public class Main {
    public static void main(String[] args) {
        int[] vals = {9, 4, 7, 2};
        int sum = 0;
        for (int i = 0; i < 4; i++) {
            if (vals[i] % 2 == 1) sum += vals[i];
        }
        System.out.println("ODD" + sum);
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] vals = {9, 4, 7, 2};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (vals[i] % 2 == 1) sum += vals[i];\n        }\n        System.out.println(\"ODD\" + sum);\n    }\n}"}}'::jsonb,
    'ODD16', '[{"inputs": {"vals": [9, 4, 7, 2]}, "expected_output": "ODD16"}, {"inputs": {"vals": [3, 6, 5, 8]}, "expected_output": "ODD8"}, {"inputs": {"vals": [2, 4, 6, 8]}, "expected_output": "ODD0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "vals", "prefix": "ODD", "target_rem": 1}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_09', 'Easy 09 (Java) — Simple Loop Boundary', 'easy', 'Beginner Java challenge focused on Simple Loop Boundary.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 8 minus 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 8 minus 3?"}'::jsonb,
    'number', 'Subtract 3 from 8.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '8 - 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'To make a loop run from 1 UP TO AND INCLUDING n, which comparison should replace < ?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Strictly Less)"}, {"label": "B", "value": "<=", "display": "<= (Less Than or Equal)"}, {"label": "C", "value": ">", "display": "> (Greater Than)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'Using < stops at n - 1; adding = includes n itself.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<=', '["<=", "less than or equal", "less than or equal to", "le", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use <= in the while loop boundary.', 'The <= operator includes the final iteration when i == n.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Loop Boundary (Java)', 'The loop should add every integer from 1 through n inclusive (1 + 2 + ... + n), but it stops too early.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change while (i < n) / while i < n: to use <=.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int n = 5, sum = 0;
        int i = 1;
        while (i < n) {
            sum += i;
            i++;
        }
        System.out.println("SUM" + sum);
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int n = 5, sum = 0;\n        int i = 1;\n        while (i < n) {\n            sum += i;\n            i++;\n        }\n        System.out.println(\"SUM\" + sum);\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'SUM15', '["sum15", "SUM15"]'::jsonb,
    'FINAL TREASURE', 'Output: SUM15',
    'Fix Line 5 to unlock SUM15.',
    'public class Main {
    public static void main(String[] args) {
        int n = 5, sum = 0;
        int i = 1;
        while (i <= n) {
            sum += i;
            i++;
        }
        System.out.println("SUM" + sum);
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int n = 5, sum = 0;\n        int i = 1;\n        while (i <= n) {\n            sum += i;\n            i++;\n        }\n        System.out.println(\"SUM\" + sum);\n    }\n}"}}'::jsonb,
    'SUM15', '[{"inputs": {"n": 5}, "expected_output": "SUM15"}, {"inputs": {"n": 4}, "expected_output": "SUM10"}, {"inputs": {"n": 6}, "expected_output": "SUM21"}]'::jsonb, 5, '{"kind": "loop_sum", "limit_var": "n", "prefix": "SUM"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('JAVA_EASY_10', 'Easy 10 (Java) — Variable Assignment', 'easy', 'Beginner Java challenge focused on Variable Assignment.', 'java', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 3?"}'::jsonb,
    'number', 'Add 2 and 3.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '2 + 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which compound operator ADDS bonus onto existing pts without erasing pts?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Overwrite Value)"}, {"label": "B", "value": "+=", "display": "+= (Add and Assign)"}, {"label": "C", "value": "==", "display": "== (Compare Equal)"}, {"label": "D", "value": "-", "display": "- (Subtract)"}]}'::jsonb,
    'multiple_choice', 'Using plain = overwrites the starting value instead of adding to it.', TRUE, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+=', '["+=", "plus equals", "add and assign", "plus equal", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the add-and-assign operator (+=).', 'pts += bonus adds bonus to pts and saves the result in pts.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Assignment (Java)', 'The explorer already starts with base pts and should ADD bonus to it. Repair the assignment line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change = to += on the assignment line.', TRUE, 'public class Main {
    public static void main(String[] args) {
        int pts = 10;
        int bonus = 15;
        pts = bonus;
        System.out.println("PTS" + pts);
    }
}',
    '{"java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int pts = 10;\n        int bonus = 15;\n        pts = bonus;\n        System.out.println(\"PTS\" + pts);\n    }\n}"}}'::jsonb, 'java', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'PTS25', '["pts25", "PTS25"]'::jsonb,
    'FINAL TREASURE', 'Output: PTS25',
    'Fix Line 5 to unlock PTS25.',
    'public class Main {
    public static void main(String[] args) {
        int pts = 10;
        int bonus = 15;
        pts += bonus;
        System.out.println("PTS" + pts);
    }
}', '{"java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int pts = 10;\n        int bonus = 15;\n        pts += bonus;\n        System.out.println(\"PTS\" + pts);\n    }\n}"}}'::jsonb,
    'PTS25', '[{"inputs": {"pts": 10, "bonus": 15}, "expected_output": "PTS25"}, {"inputs": {"pts": 12, "bonus": 8}, "expected_output": "PTS20"}, {"inputs": {"pts": 20, "bonus": 14}, "expected_output": "PTS34"}]'::jsonb, 5, '{"kind": "var_assign", "base_var": "pts", "delta_var": "bonus", "prefix": "PTS"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_01', 'Easy 01 (Python) — Addition', 'easy', 'Beginner Python challenge focused on Addition.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 2?"}'::jsonb,
    'number', 'Add 2 and 2 together.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 + 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator is used to add two numbers?', '{"type": "mcq", "options": [{"label": "A", "value": "-", "display": "- (Subtraction)"}, {"label": "B", "value": "+", "display": "+ (Addition)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Look at the symbol shaped like a cross used when adding two numbers.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+', '["+", "plus", "add", "addition", "addition operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the addition operator (+).', 'The + operator computes the sum of two numbers.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Addition Formula (Python)', 'This beginner program should ADD a and b together to compute total.
Use your clues to repair the faulty line, run the code, and enter the output.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace subtraction (-) with addition (+) on the target line.', TRUE, '# Vault Addition Check
a = 15
b = 12
total = a - b
if total > 20:
    print("STAR" + str(total * 2))
else:
    print("LOCKED")',
    '{"python": {"initial_code": "# Vault Addition Check\na = 15\nb = 12\ntotal = a - b\nif total > 20:\n    print(\"STAR\" + str(total * 2))\nelse:\n    print(\"LOCKED\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'STAR54', '["star54", "STAR54"]'::jsonb,
    'FINAL TREASURE', 'Output: STAR54',
    'Fix Line 4 to unlock STAR54.',
    '# Vault Addition Check
a = 15
b = 12
total = a + b
if total > 20:
    print("STAR" + str(total * 2))
else:
    print("LOCKED")', '{"python": {"corrected_code": "# Vault Addition Check\na = 15\nb = 12\ntotal = a + b\nif total > 20:\n    print(\"STAR\" + str(total * 2))\nelse:\n    print(\"LOCKED\")"}}'::jsonb,
    'STAR54', '[{"inputs": {"a": 15, "b": 12}, "expected_output": "STAR54"}, {"inputs": {"a": 14, "b": 11}, "expected_output": "STAR50"}, {"inputs": {"a": 8, "b": 9}, "expected_output": "LOCKED"}]'::jsonb, 4, '{"kind": "arith_gate", "lhs": "a", "rhs": "b", "result_var": "total", "threshold_op": ">", "threshold": 20, "prefix": "STAR", "mult": 2, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_02', 'Easy 02 (Python) — Subtraction', 'easy', 'Beginner Python challenge focused on Subtraction.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 10 divided by 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 10 divided by 2?"}'::jsonb,
    'number', 'Divide 10 equally into 2 groups.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '10 / 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which arithmetic operator subtracts one number from another?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "%", "display": "% (Modulo)"}]}'::jsonb,
    'multiple_choice', 'When coins are spent, you take them away from the starting balance.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '-', '["-", "minus", "subtract", "subtraction", "subtraction operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the subtraction operator (-).', 'The - operator subtracts the second value from the first.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Coin Balance (Python)', 'An explorer spends coins from a pouch. Fix the single wrong operator so left equals coins minus spent.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change + to - on the line that computes left.', TRUE, '# Coin Balance Check
# Fix the spending calculation
coins = 50
spent = 18
left = coins + spent
if left < 40:
    print("COIN" + str(left))
else:
    print("LOCKED")',
    '{"python": {"initial_code": "# Coin Balance Check\n# Fix the spending calculation\ncoins = 50\nspent = 18\nleft = coins + spent\nif left < 40:\n    print(\"COIN\" + str(left))\nelse:\n    print(\"LOCKED\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'COIN32', '["coin32", "COIN32"]'::jsonb,
    'FINAL TREASURE', 'Output: COIN32',
    'Fix Line 5 to unlock COIN32.',
    '# Coin Balance Check
# Fix the spending calculation
coins = 50
spent = 18
left = coins - spent
if left < 40:
    print("COIN" + str(left))
else:
    print("LOCKED")', '{"python": {"corrected_code": "# Coin Balance Check\n# Fix the spending calculation\ncoins = 50\nspent = 18\nleft = coins - spent\nif left < 40:\n    print(\"COIN\" + str(left))\nelse:\n    print(\"LOCKED\")"}}'::jsonb,
    'COIN32', '[{"inputs": {"coins": 50, "spent": 18}, "expected_output": "COIN32"}, {"inputs": {"coins": 45, "spent": 20}, "expected_output": "COIN25"}, {"inputs": {"coins": 60, "spent": 10}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "coins", "rhs": "spent", "result_var": "left", "threshold_op": "<", "threshold": 40, "prefix": "COIN", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_03', 'Easy 03 (Python) — Multiplication', 'easy', 'Beginner Python challenge focused on Multiplication.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 2?"}'::jsonb,
    'number', 'Add 3 and 2.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '3 + 2 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator multiplies two numbers in programming?', '{"type": "mcq", "options": [{"label": "A", "value": "+", "display": "+ (Addition)"}, {"label": "B", "value": "-", "display": "- (Subtraction)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "/", "display": "/ (Division)"}]}'::jsonb,
    'multiple_choice', 'Programming uses the star (asterisk) symbol instead of × for multiplication.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '*', '["*", "multiply", "multiplication", "multiplication operator", "times", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the multiplication operator (*).', 'The * operator multiplies width and height.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Area Calculator (Python)', 'The treasure chamber area is width multiplied by height. Repair the broken formula on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace + with * when computing area.', TRUE, '# Golden Gate Area
# Compute width times height
width = 6
height = 4
area = width + height
if area >= 15:
    print("GOLD" + str(area))
else:
    print("LOCKED")',
    '{"python": {"initial_code": "# Golden Gate Area\n# Compute width times height\nwidth = 6\nheight = 4\narea = width + height\nif area >= 15:\n    print(\"GOLD\" + str(area))\nelse:\n    print(\"LOCKED\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'GOLD24', '["gold24", "GOLD24"]'::jsonb,
    'FINAL TREASURE', 'Output: GOLD24',
    'Fix Line 5 to unlock GOLD24.',
    '# Golden Gate Area
# Compute width times height
width = 6
height = 4
area = width * height
if area >= 15:
    print("GOLD" + str(area))
else:
    print("LOCKED")', '{"python": {"corrected_code": "# Golden Gate Area\n# Compute width times height\nwidth = 6\nheight = 4\narea = width * height\nif area >= 15:\n    print(\"GOLD\" + str(area))\nelse:\n    print(\"LOCKED\")"}}'::jsonb,
    'GOLD24', '[{"inputs": {"width": 6, "height": 4}, "expected_output": "GOLD24"}, {"inputs": {"width": 5, "height": 4}, "expected_output": "GOLD20"}, {"inputs": {"width": 3, "height": 4}, "expected_output": "LOCKED"}]'::jsonb, 5, '{"kind": "arith_gate", "lhs": "width", "rhs": "height", "result_var": "area", "threshold_op": ">=", "threshold": 15, "prefix": "GOLD", "mult": 1, "fail_output": "LOCKED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_04', 'Easy 04 (Python) — Greater Than', 'easy', 'Beginner Python challenge focused on Greater Than.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 6 minus 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 6 minus 2?"}'::jsonb,
    'number', 'Subtract 2 from 6.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '6 - 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether one number is strictly GREATER than another?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Less Than)"}, {"label": "B", "value": ">", "display": "> (Greater Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'The wide open side always faces the larger number on the left.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '>', '[">", "greater than", "gt", "greater", "greater-than", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the greater-than operator (>).', 'The > operator returns true when score is larger than goal.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Gate (Python)', 'The player unlocks the MOON vault when score is strictly greater than goal. Repair the comparison.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change < to > in the if condition.', TRUE, '# Moon Target Check
score = 28
goal = 20
if score < goal:
    print("MOON" + str(score + 10))
else:
    print("RETRY")',
    '{"python": {"initial_code": "# Moon Target Check\nscore = 28\ngoal = 20\nif score < goal:\n    print(\"MOON\" + str(score + 10))\nelse:\n    print(\"RETRY\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'MOON38', '["moon38", "MOON38"]'::jsonb,
    'FINAL TREASURE', 'Output: MOON38',
    'Fix Line 4 to unlock MOON38.',
    '# Moon Target Check
score = 28
goal = 20
if score > goal:
    print("MOON" + str(score + 10))
else:
    print("RETRY")', '{"python": {"corrected_code": "# Moon Target Check\nscore = 28\ngoal = 20\nif score > goal:\n    print(\"MOON\" + str(score + 10))\nelse:\n    print(\"RETRY\")"}}'::jsonb,
    'MOON38', '[{"inputs": {"score": 28, "goal": 20}, "expected_output": "MOON38"}, {"inputs": {"score": 25, "goal": 15}, "expected_output": "MOON35"}, {"inputs": {"score": 10, "goal": 20}, "expected_output": "RETRY"}]'::jsonb, 4, '{"kind": "cmp_if", "lhs": "score", "rhs": "goal", "prefix": "MOON", "offset_var": "score", "offset_add": 10, "fail_output": "RETRY"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_05', 'Easy 05 (Python) — Less Than', 'easy', 'Beginner Python challenge focused on Less Than.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 × 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 × 2?"}'::jsonb,
    'number', 'Multiply 2 by 2.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '4', '["4", "four", "line 4"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 4.', '2 × 2 = 4.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether the left number is LESS than the right number?', '{"type": "mcq", "options": [{"label": "A", "value": ">", "display": "> (Greater Than)"}, {"label": "B", "value": "<", "display": "< (Less Than)"}, {"label": "C", "value": "==", "display": "== (Equal To)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'The pointed arrow points toward the smaller value on the left.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<', '["<", "less than", "lt", "smaller", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the less-than operator (<).', 'The < operator checks that time is strictly below limit.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Speed Check (Python)', 'An explorer earns the FAST bonus when completion time is strictly less than limit. Repair the condition.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change > to < in the if statement.', TRUE, '# Fast Lap Timer
time = 12
limit = 15
if time > limit:
    print("FAST" + str(limit - time))
else:
    print("LATE")',
    '{"python": {"initial_code": "# Fast Lap Timer\ntime = 12\nlimit = 15\nif time > limit:\n    print(\"FAST\" + str(limit - time))\nelse:\n    print(\"LATE\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'FAST3', '["fast3", "FAST3"]'::jsonb,
    'FINAL TREASURE', 'Output: FAST3',
    'Fix Line 4 to unlock FAST3.',
    '# Fast Lap Timer
time = 12
limit = 15
if time < limit:
    print("FAST" + str(limit - time))
else:
    print("LATE")', '{"python": {"corrected_code": "# Fast Lap Timer\ntime = 12\nlimit = 15\nif time < limit:\n    print(\"FAST\" + str(limit - time))\nelse:\n    print(\"LATE\")"}}'::jsonb,
    'FAST3', '[{"inputs": {"time": 12, "limit": 15}, "expected_output": "FAST3"}, {"inputs": {"time": 9, "limit": 15}, "expected_output": "FAST6"}, {"inputs": {"time": 18, "limit": 15}, "expected_output": "LATE"}]'::jsonb, 4, '{"kind": "cmp_diff_if", "lhs": "time", "rhs": "limit", "prefix": "FAST", "diff_a": "limit", "diff_b": "time", "fail_output": "LATE"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_06', 'Easy 06 (Python) — Equality Comparison', 'easy', 'Beginner Python challenge focused on Equality Comparison.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 9 minus 4?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 9 minus 4?"}'::jsonb,
    'number', 'Subtract 4 from 9.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '9 - 4 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator checks whether two numbers are EQUAL to each other?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Assignment)"}, {"label": "B", "value": "!=", "display": "!= (Not Equal)"}, {"label": "C", "value": "==", "display": "== (Equality Check)"}, {"label": "D", "value": ">", "display": "> (Greater Than)"}]}'::jsonb,
    'multiple_choice', 'A single = assigns a variable; comparing two values uses two equals signs.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '==', '["==", "equal", "equals", "equality", "double equals", "c"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the equality operator (==).', 'The == operator checks if pin matches key.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Vault PIN Match (Python)', 'The vault should open only when pin equals key. Fix the broken comparison on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change != to == so matching values pass.', TRUE, '# Vault PIN Check
# Verify matching PIN
pin = 14
key = 14
if pin != key:
    print("KEY" + str(pin + 10))
else:
    print("DENIED")',
    '{"python": {"initial_code": "# Vault PIN Check\n# Verify matching PIN\npin = 14\nkey = 14\nif pin != key:\n    print(\"KEY\" + str(pin + 10))\nelse:\n    print(\"DENIED\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'KEY24', '["key24", "KEY24"]'::jsonb,
    'FINAL TREASURE', 'Output: KEY24',
    'Fix Line 5 to unlock KEY24.',
    '# Vault PIN Check
# Verify matching PIN
pin = 14
key = 14
if pin == key:
    print("KEY" + str(pin + 10))
else:
    print("DENIED")', '{"python": {"corrected_code": "# Vault PIN Check\n# Verify matching PIN\npin = 14\nkey = 14\nif pin == key:\n    print(\"KEY\" + str(pin + 10))\nelse:\n    print(\"DENIED\")"}}'::jsonb,
    'KEY24', '[{"inputs": {"pin": 14, "key": 14}, "expected_output": "KEY24"}, {"inputs": {"pin": 20, "key": 20}, "expected_output": "KEY30"}, {"inputs": {"pin": 11, "key": 14}, "expected_output": "DENIED"}]'::jsonb, 5, '{"kind": "cmp_if", "lhs": "pin", "rhs": "key", "prefix": "KEY", "offset_var": "pin", "offset_add": 10, "fail_output": "DENIED"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_07', 'Easy 07 (Python) — Even Number', 'easy', 'Beginner Python challenge focused on Even Number.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 3 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 3 + 3?"}'::jsonb,
    'number', 'Add 3 and 3.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '3 + 3 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which operator returns the division remainder so we can test if a number is EVEN (n ___ 2 == 0)?', '{"type": "mcq", "options": [{"label": "A", "value": "/", "display": "/ (Division)"}, {"label": "B", "value": "%", "display": "% (Modulo / Remainder)"}, {"label": "C", "value": "*", "display": "* (Multiplication)"}, {"label": "D", "value": "+", "display": "+ (Addition)"}]}'::jsonb,
    'multiple_choice', 'Even numbers have a remainder of 0 when divided by 2.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '%', '["%", "modulo", "modulus", "mod", "remainder", "modulo operator", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the modulo operator (%).', 'The % operator computes remainder after division.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Even Sum Scanner (Python)', 'This loop must sum ONLY the EVEN numbers in the list. Repair the remainder check on the faulty line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Replace integer division (/ or //) with modulo (%).', TRUE, '# Even Sum Scanner
nums = [3, 4, 5, 8]
total = 0
for i in range(len(nums)):
    val = nums[i]
    if val // 2 == 0:
        total += val
print("EVEN" + str(total))',
    '{"python": {"initial_code": "# Even Sum Scanner\nnums = [3, 4, 5, 8]\ntotal = 0\nfor i in range(len(nums)):\n    val = nums[i]\n    if val // 2 == 0:\n        total += val\nprint(\"EVEN\" + str(total))"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'EVEN12', '["even12", "EVEN12"]'::jsonb,
    'FINAL TREASURE', 'Output: EVEN12',
    'Fix Line 6 to unlock EVEN12.',
    '# Even Sum Scanner
nums = [3, 4, 5, 8]
total = 0
for i in range(len(nums)):
    val = nums[i]
    if val % 2 == 0:
        total += val
print("EVEN" + str(total))', '{"python": {"corrected_code": "# Even Sum Scanner\nnums = [3, 4, 5, 8]\ntotal = 0\nfor i in range(len(nums)):\n    val = nums[i]\n    if val % 2 == 0:\n        total += val\nprint(\"EVEN\" + str(total))"}}'::jsonb,
    'EVEN12', '[{"inputs": {"nums": [3, 4, 5, 8]}, "expected_output": "EVEN12"}, {"inputs": {"nums": [2, 7, 6, 9]}, "expected_output": "EVEN8"}, {"inputs": {"nums": [1, 3, 5, 7]}, "expected_output": "EVEN0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "nums", "prefix": "EVEN", "target_rem": 0}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_08', 'Easy 08 (Python) — Odd Number', 'easy', 'Beginner Python challenge focused on Odd Number.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 4 + 2?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 4 + 2?"}'::jsonb,
    'number', 'Add 4 and 2.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '6', '["6", "six", "line 6"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 6.', '4 + 2 = 6.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'When a positive ODD number is divided by 2, what remainder does n % 2 leave?', '{"type": "mcq", "options": [{"label": "A", "value": "0", "display": "0"}, {"label": "B", "value": "1", "display": "1"}, {"label": "C", "value": "2", "display": "2"}, {"label": "D", "value": "3", "display": "3"}]}'::jsonb,
    'multiple_choice', 'Any positive odd integer leaves 1 left over after dividing by 2.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '1', '["1", "one", "remainder 1", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Compare the remainder to 1 (% 2 == 1).', 'An odd integer satisfies val % 2 == 1.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Odd Sum Scanner (Python)', 'This loop must add ONLY the ODD numbers in vals. Right now it checks for even numbers instead.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change the remainder target from 0 to 1.', TRUE, '# Odd Sum Scanner
vals = [9, 4, 7, 2]
total = 0
for i in range(len(vals)):
    val = vals[i]
    if val % 2 == 0:
        total += val
print("ODD" + str(total))',
    '{"python": {"initial_code": "# Odd Sum Scanner\nvals = [9, 4, 7, 2]\ntotal = 0\nfor i in range(len(vals)):\n    val = vals[i]\n    if val % 2 == 0:\n        total += val\nprint(\"ODD\" + str(total))"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'ODD16', '["odd16", "ODD16"]'::jsonb,
    'FINAL TREASURE', 'Output: ODD16',
    'Fix Line 6 to unlock ODD16.',
    '# Odd Sum Scanner
vals = [9, 4, 7, 2]
total = 0
for i in range(len(vals)):
    val = vals[i]
    if val % 2 == 1:
        total += val
print("ODD" + str(total))', '{"python": {"corrected_code": "# Odd Sum Scanner\nvals = [9, 4, 7, 2]\ntotal = 0\nfor i in range(len(vals)):\n    val = vals[i]\n    if val % 2 == 1:\n        total += val\nprint(\"ODD\" + str(total))"}}'::jsonb,
    'ODD16', '[{"inputs": {"vals": [9, 4, 7, 2]}, "expected_output": "ODD16"}, {"inputs": {"vals": [3, 6, 5, 8]}, "expected_output": "ODD8"}, {"inputs": {"vals": [2, 4, 6, 8]}, "expected_output": "ODD0"}]'::jsonb, 6, '{"kind": "even_odd_sum", "arr_var": "vals", "prefix": "ODD", "target_rem": 1}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_09', 'Easy 09 (Python) — Simple Loop Boundary', 'easy', 'Beginner Python challenge focused on Simple Loop Boundary.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 8 minus 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 8 minus 3?"}'::jsonb,
    'number', 'Subtract 3 from 8.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '8 - 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'To make a loop run from 1 UP TO AND INCLUDING n, which comparison should replace < ?', '{"type": "mcq", "options": [{"label": "A", "value": "<", "display": "< (Strictly Less)"}, {"label": "B", "value": "<=", "display": "<= (Less Than or Equal)"}, {"label": "C", "value": ">", "display": "> (Greater Than)"}, {"label": "D", "value": "!=", "display": "!= (Not Equal)"}]}'::jsonb,
    'multiple_choice', 'Using < stops at n - 1; adding = includes n itself.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '<=', '["<=", "less than or equal", "less than or equal to", "le", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use <= in the while loop boundary.', 'The <= operator includes the final iteration when i == n.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Loop Boundary (Python)', 'The loop should add every integer from 1 through n inclusive (1 + 2 + ... + n), but it stops too early.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change while (i < n) / while i < n: to use <=.', TRUE, '# Inclusive Loop Total
n = 5
total = 0
i = 1
while i < n:
    total += i
    i += 1
print("SUM" + str(total))',
    '{"python": {"initial_code": "# Inclusive Loop Total\nn = 5\ntotal = 0\ni = 1\nwhile i < n:\n    total += i\n    i += 1\nprint(\"SUM\" + str(total))"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'SUM15', '["sum15", "SUM15"]'::jsonb,
    'FINAL TREASURE', 'Output: SUM15',
    'Fix Line 5 to unlock SUM15.',
    '# Inclusive Loop Total
n = 5
total = 0
i = 1
while i <= n:
    total += i
    i += 1
print("SUM" + str(total))', '{"python": {"corrected_code": "# Inclusive Loop Total\nn = 5\ntotal = 0\ni = 1\nwhile i <= n:\n    total += i\n    i += 1\nprint(\"SUM\" + str(total))"}}'::jsonb,
    'SUM15', '[{"inputs": {"n": 5}, "expected_output": "SUM15"}, {"inputs": {"n": 4}, "expected_output": "SUM10"}, {"inputs": {"n": 6}, "expected_output": "SUM21"}]'::jsonb, 5, '{"kind": "loop_sum", "limit_var": "n", "prefix": "SUM"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('PYTHON_EASY_10', 'Easy 10 (Python) — Variable Assignment', 'easy', 'Beginner Python challenge focused on Variable Assignment.', 'python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = 'easy',
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language,
    is_active = TRUE
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Find the Location', 'What is 2 + 3?

Your answer reveals the faulty line number in Round 3.', '{"type": "easy_logic", "badge": "What is 2 + 3?"}'::jsonb,
    'number', 'Add 2 and 3.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q1_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q1_id, '5', '["5", "five", "line 5"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 5.', '2 + 3 = 5.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 2, 'Find the Concept', 'Which compound operator ADDS bonus onto existing pts without erasing pts?', '{"type": "mcq", "options": [{"label": "A", "value": "=", "display": "= (Overwrite Value)"}, {"label": "B", "value": "+=", "display": "+= (Add and Assign)"}, {"label": "C", "value": "==", "display": "== (Compare Equal)"}, {"label": "D", "value": "-", "display": "- (Subtract)"}]}'::jsonb,
    'multiple_choice', 'Using plain = overwrites the starting value instead of adding to it.', TRUE, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    puzzle_payload = EXCLUDED.puzzle_payload,
    answer_type = EXCLUDED.answer_type,
    hint_text = EXCLUDED.hint_text,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q2_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text, explanation
  ) VALUES (
    v_q2_id, '+=', '["+=", "plus equals", "add and assign", "plus equal", "b"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the add-and-assign operator (+=).', 'pts += bonus adds bonus to pts and saves the result in pts.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Score Assignment (Python)', 'The explorer already starts with base pts and should ADD bonus to it. Repair the assignment line.', '{"type": "code_debug"}'::jsonb,
    'code', 'Change = to += on the assignment line.', TRUE, '# Bonus Points Collector
# Keep initial points and add bonus
pts = 10
bonus = 15
pts = bonus
if pts >= 20:
    print("PTS" + str(pts))
else:
    print("LOCKED")',
    '{"python": {"initial_code": "# Bonus Points Collector\n# Keep initial points and add bonus\npts = 10\nbonus = 15\npts = bonus\nif pts >= 20:\n    print(\"PTS\" + str(pts))\nelse:\n    print(\"LOCKED\")"}}'::jsonb, 'python', TRUE
  )
  ON CONFLICT (question_set_id, round_number) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    hint_text = EXCLUDED.hint_text,
    initial_code = EXCLUDED.initial_code,
    language_variants = EXCLUDED.language_variants,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_q3_id;

  INSERT INTO public.question_answers (
    question_id, correct_answer, accepted_alternatives, clue_title, clue_text,
    explanation, corrected_code, language_answers, expected_output, hidden_test_cases, target_line_number, guided_spec
  ) VALUES (
    v_q3_id, 'PTS25', '["pts25", "PTS25"]'::jsonb,
    'FINAL TREASURE', 'Output: PTS25',
    'Fix Line 5 to unlock PTS25.',
    '# Bonus Points Collector
# Keep initial points and add bonus
pts = 10
bonus = 15
pts += bonus
if pts >= 20:
    print("PTS" + str(pts))
else:
    print("LOCKED")', '{"python": {"corrected_code": "# Bonus Points Collector\n# Keep initial points and add bonus\npts = 10\nbonus = 15\npts += bonus\nif pts >= 20:\n    print(\"PTS\" + str(pts))\nelse:\n    print(\"LOCKED\")"}}'::jsonb,
    'PTS25', '[{"inputs": {"pts": 10, "bonus": 15}, "expected_output": "PTS25"}, {"inputs": {"pts": 12, "bonus": 8}, "expected_output": "PTS20"}, {"inputs": {"pts": 20, "bonus": 14}, "expected_output": "PTS34"}]'::jsonb, 5, '{"kind": "var_assign", "base_var": "pts", "delta_var": "bonus", "prefix": "PTS"}'::jsonb
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number,
    guided_spec = EXCLUDED.guided_spec;

  INSERT INTO public.event_settings (
    event_id, registration_open, competition_status, duration_minutes,
    max_participants, max_attempts, hints_enabled,
    round1_points, round2_points, round3_points,
    hint_penalty, incorrect_penalty, question_assignment_mode,
    selected_difficulty, leaderboard_visible, leaderboard_frozen,
    results_published, require_name, enabled_languages, single_attempt_elimination, rules_json, faqs_json
  ) VALUES (
    v_event_id, TRUE, 'waiting', 15,
    500, 1, TRUE,
    20, 30, 50,
    10, 0, 'random_by_difficulty',
    'easy', TRUE, FALSE,
    FALSE, TRUE, '["c","java","python"]'::jsonb, TRUE, '["Participants must register with Full Name, Email, Roll Number, and Year of Study before starting.", "One wrong submission ends your hunt. Check your answer carefully. Run Code and Hint do not count as submissions.", "All three rounds must be completed sequentially; skipping rounds is blocked on the server.", "The selected programming language (C, Java, or Python) is locked once Begin the Hunt is clicked.", "The 15-minute server-controlled countdown timer continues across page refreshes.", "Final debugging solutions are tested against hidden inputs — hardcoded output words fail.", "Show the completion confirmation screen to the event coordinator for verification.", "Organizer decisions are final."]'::jsonb, '[{"q": "What is Hack the Code?", "a": "Hack the Code is a beginner-friendly VVISC × VVIT University technical treasure hunt in C, Java, or Python. Round 1 reveals the faulty line number, Round 2 reveals the concept, and Round 3 challenges you to fix a short program."}, {"q": "Do I need advanced programming experience?", "a": "No! All 30 sets are beginner-friendly (basic arithmetic, comparisons, simple loops, and variables), ideal for first-year students."}, {"q": "What happens if I submit one wrong answer?", "a": "One confirmed wrong submission in any round ends your attempt immediately. Use Run Code (unlimited practice) and Hint before confirming your official answer."}, {"q": "Can I participate using a mobile phone or laptop?", "a": "Participants are encouraged to bring a laptop, and the interface is fully responsive across desktop and mobile screens."}]'::jsonb
  )
  ON CONFLICT (event_id) DO NOTHING;

  INSERT INTO public.announcements (event_id, message, severity, is_active)
  SELECT v_event_id, 'Welcome to HACK THE CODE! Enter your Name, Email, Roll Number & Year, choose C, Java, or Python, and solve all 3 easy rounds!', 'info', TRUE
  WHERE NOT EXISTS (SELECT 1 FROM public.announcements WHERE event_id = v_event_id);

END $$;

-- ============================================================================
-- HACK THE CODE — VVISC & VVIT University
-- Seed Data: Event, Default Settings, Announcements, and 10 Multi-Language Sets
-- Generated cleanly from supabase/seed_data.json
-- ============================================================================

DO $$
DECLARE
  v_event_id UUID;
  v_set_id UUID;
  v_set_a_id UUID;
  v_q1_id UUID;
  v_q2_id UUID;
  v_q3_id UUID;
BEGIN
  INSERT INTO public.events (
    slug, name, organization, category, tagline, secondary_tagline,
    description, event_date, event_time, timezone, venue,
    required_equipment, programming_language, participation_mode, is_active
  ) VALUES (
    'hack-the-code-2026', 'HACK THE CODE', 'VVISC',
    'Intramurals — Technical Event', 'Find the clues. Crack the code. Unlock the treasure.', 'Three rounds. Two clues. One final challenge.',
    'Hack the Code is a technical event organized by VVISC as part of the VVIT University Intramurals, encouraging students to explore programming, logical reasoning and problem-solving through an interactive digital treasure hunt in C, Java, or Python.', '2026-12-15', '10:00 AM IST',
    'Asia/Kolkata', 'VVIT Innovation & Coding Lab', 'Bring your own laptop (BYOL)',
    'C / Java / Python', 'Individual', TRUE
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_event_id;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_A', 'Set 01 — The Modulo Vault', 'easy', 'Trace sequential robot coordinates, isolate the remainder operator and offset, and repair the encrypted character scanner.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  v_set_a_id := v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Decode the Security Robot Path', 'A security robot starts at position 2.

During its first movement, it moves forward by 3 positions.
During its second movement, it doubles its current position.
Finally, it moves backward by 3 positions.

What is its final position? This reveals the faulty line number in Round 3.', '{"type": "logic_steps", "badge": "POS: 2 -> +3 -> ×2 -> -3"}'::jsonb,
    'number', 'Apply each operation sequentially to the result of the previous step: start at 2, add 3, multiply by 2, then subtract 3.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '7', '["7", "seven", "line 7"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 7', '2 + 3 = 5, 5 × 2 = 10, 10 - 3 = 7.'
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
    v_set_id, 2, 'The Storage Box Sequence', 'A robot is inspecting numbered storage boxes.

The robot selects boxes with the following index numbers:

2, 5, 8, 11, 14, 17

Every selected index follows the same mathematical condition.
Identify the programming operator and the required remainder.', '{"type": "dual_concept", "badge": "2, 5, 8, 11, 14, 17", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 2"}'::jsonb,
    'dual', 'Observe what remains when each selected index is divided by the gap (3) between consecutive numbers.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "modulo operator", "remainder operator"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["2", "two"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use the Modulo Operator (%) with remainder 2', 'Each selected index leaves remainder 2 when divided by 3 (i % 3 == 2).'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Unlock the Encrypted Sequence', 'A robotic security system stores a secret treasure word inside an encrypted sequence of characters.

Only every third character, beginning with index 2 (the third character), belongs to the treasure word.

Use both collected clues to repair the faulty expression, run your code, and extract the secret treasure word.', '{"type": "code_debug"}'::jsonb,
    'code', 'Inspect Line 7. Replace integer division (/ or //) with modulo (%) so every index leaving remainder 2 modulo 3 is selected.', TRUE, 'def unlock_treasure():
    data = "AXGBYOCZLDWD"
    result = ""
    length = len(data)
    for i in range(length):
        character = data[i]
        if i // 2 == 2:
            result += character
    print(result)

unlock_treasure()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    char data[] = \"AXGBYOCZLDWD\";\n    int i;\n    int length = sizeof(data) - 1;\n    for (i = 0; i < length; i++) {\n        if (i / 2 == 2) {\n            printf(\"%c\", data[i]);\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        String data = \"AXGBYOCZLDWD\";\n        int length = data.length();\n        String result = \"\";\n        for (int i = 0; i < length; i++) {\n            if (i / 2 == 2) {\n                result += data.charAt(i);\n            }\n        }\n        System.out.println(result);\n    }\n}"}, "python": {"initial_code": "def unlock_treasure():\n    data = \"AXGBYOCZLDWD\"\n    result = \"\"\n    length = len(data)\n    for i in range(length):\n        character = data[i]\n        if i // 2 == 2:\n            result += character\n    print(result)\n\nunlock_treasure()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'GOLD', '["gold", "GOLD"]'::jsonb,
    'FINAL TREASURE', 'Output: GOLD',
    'Fix Line 7 to unlock GOLD.',
    'def unlock_treasure():
    data = "AXGBYOCZLDWD"
    result = ""
    length = len(data)
    for i in range(length):
        character = data[i]
        if i % 3 == 2:
            result += character
    print(result)

unlock_treasure()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    char data[] = \"AXGBYOCZLDWD\";\n    int i;\n    int length = sizeof(data) - 1;\n    for (i = 0; i < length; i++) {\n        if (i % 3 == 2) {\n            printf(\"%c\", data[i]);\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        String data = \"AXGBYOCZLDWD\";\n        int length = data.length();\n        String result = \"\";\n        for (int i = 0; i < length; i++) {\n            if (i % 3 == 2) {\n                result += data.charAt(i);\n            }\n        }\n        System.out.println(result);\n    }\n}"}, "python": {"corrected_code": "def unlock_treasure():\n    data = \"AXGBYOCZLDWD\"\n    result = \"\"\n    length = len(data)\n    for i in range(length):\n        character = data[i]\n        if i % 3 == 2:\n            result += character\n    print(result)\n\nunlock_treasure()"}}'::jsonb, 'GOLD',
    '[{"inputs": {"data": "AXGBYOCZLDWD"}, "expected_output": "GOLD"}, {"inputs": {"data": "XXCXXOXXIXNN"}, "expected_output": "COIN"}, {"inputs": {"data": "AAKAAEAAYAAS"}, "expected_output": "KEYS"}]'::jsonb, 7
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_B', 'Set 02 — The Parity Gatekeeper', 'easy', 'Compute a multi-step arithmetic coordinate, isolate odd parity values, and repair the vault scanner.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Calculate the Sentry Coordinate', 'Start with sentry register 3.

Step 1: Add 4 to the register.
Step 2: Multiply the result by 2.
Step 3: Subtract 5.

What number does the sentry register hold?', '{"type": "logic_steps", "badge": "REG: 3 -> +4 -> ×2 -> -5"}'::jsonb,
    'number', 'Execute step-by-step from left to right: (3 + 4) first, then double, then subtract 5.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '9', '["9", "nine", "line 9"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 9', '((3 + 4) × 2) - 5 = 14 - 5 = 9.'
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
    v_set_id, 2, 'Odd Parity Filter', 'A parity scanner must accept only odd numbers (3, 7, 11, 19) and reject even numbers.

Identify the modulo operator and the exact remainder produced when any odd positive integer is divided by 2.', '{"type": "dual_concept", "badge": "ACCEPT: 3, 7, 11, 19", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 1"}'::jsonb,
    'dual', 'Odd integers are never evenly divisible by 2; they always leave the same small remainder.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["1", "one"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 1', 'Odd positive integers satisfy val % 2 == 1.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Repair the Parity Scanner', 'The vault scanner loops over telemetry codes paired with letters in `vault`. Only positions whose `codes` value is ODD belong to the secret word.

Repair the buggy parity check on Line 9 so the program outputs the hidden word.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 9 currently filters for remainder 0 (even codes). Change the target remainder to 1 so only odd codes pass.', TRUE, 'def scan_vault():
    codes = [10, 3, 14, 7, 22, 11, 8, 19]
    vault = "ARXUZBQY"
    token = ""
    limit = len(codes)
    idx = 0
    while idx < limit:
        val = codes[idx]
        if val % 2 == 0:
            token += vault[idx]
        idx += 1
    print(token)

scan_vault()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int codes[] = {10, 3, 14, 7, 22, 11, 8, 19};\n    char vault[] = \"ARXUZBQY\";\n    int limit = sizeof(codes) / sizeof(codes[0]);\n    int idx = 0;\n    while (idx < limit) {\n        int val = codes[idx];\n        if (val % 2 == 0) {\n            printf(\"%c\", vault[idx]);\n        }\n        idx++;\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] codes = {10, 3, 14, 7, 22, 11, 8, 19};\n        String vault = \"ARXUZBQY\";\n        String token = \"\";\n        int idx = 0;\n        while (idx < codes.length) {\n            int val = codes[idx];\n            if (val % 2 == 0) {\n                token += vault.charAt(idx);\n            }\n            idx++;\n        }\n        System.out.println(token);\n    }\n}"}, "python": {"initial_code": "def scan_vault():\n    codes = [10, 3, 14, 7, 22, 11, 8, 19]\n    vault = \"ARXUZBQY\"\n    token = \"\"\n    limit = len(codes)\n    idx = 0\n    while idx < limit:\n        val = codes[idx]\n        if val % 2 == 0:\n            token += vault[idx]\n        idx += 1\n    print(token)\n\nscan_vault()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'RUBY', '["ruby", "RUBY"]'::jsonb,
    'FINAL TREASURE', 'Output: RUBY',
    'Fix Line 9 to unlock RUBY.',
    'def scan_vault():
    codes = [10, 3, 14, 7, 22, 11, 8, 19]
    vault = "ARXUZBQY"
    token = ""
    limit = len(codes)
    idx = 0
    while idx < limit:
        val = codes[idx]
        if val % 2 == 1:
            token += vault[idx]
        idx += 1
    print(token)

scan_vault()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int codes[] = {10, 3, 14, 7, 22, 11, 8, 19};\n    char vault[] = \"ARXUZBQY\";\n    int limit = sizeof(codes) / sizeof(codes[0]);\n    int idx = 0;\n    while (idx < limit) {\n        int val = codes[idx];\n        if (val % 2 == 1) {\n            printf(\"%c\", vault[idx]);\n        }\n        idx++;\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] codes = {10, 3, 14, 7, 22, 11, 8, 19};\n        String vault = \"ARXUZBQY\";\n        String token = \"\";\n        int idx = 0;\n        while (idx < codes.length) {\n            int val = codes[idx];\n            if (val % 2 == 1) {\n                token += vault.charAt(idx);\n            }\n            idx++;\n        }\n        System.out.println(token);\n    }\n}"}, "python": {"corrected_code": "def scan_vault():\n    codes = [10, 3, 14, 7, 22, 11, 8, 19]\n    vault = \"ARXUZBQY\"\n    token = \"\"\n    limit = len(codes)\n    idx = 0\n    while idx < limit:\n        val = codes[idx]\n        if val % 2 == 1:\n            token += vault[idx]\n        idx += 1\n    print(token)\n\nscan_vault()"}}'::jsonb, 'RUBY',
    '[{"inputs": {"codes": [10, 3, 14, 7, 22, 11, 8, 19], "vault": "ARXUZBQY"}, "expected_output": "RUBY"}, {"inputs": {"codes": [5, 2, 9, 4, 13, 6, 17, 8], "vault": "MXIXNXTD"}, "expected_output": "MINT"}, {"inputs": {"codes": [2, 4, 1, 3, 6, 5, 7, 8], "vault": "ZXDAWTAB"}, "expected_output": "DATA"}]'::jsonb, 9
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_C', 'Set 03 — The Divisibility Cipher', 'easy', 'Decode a shifted 4-bit address, verify exact multiple-of-4 divisibility, and unlock the ciphered token.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Decode the Shifted Address', 'Convert the 4-bit binary number 1011 into decimal, then subtract 1 to find the target line number.', '{"type": "binary_tiles", "tiles": ["1", "0", "1", "1"]}'::jsonb,
    'number', '8 + 0 + 2 + 1 gives the binary value first. Remember to subtract 1 afterwards.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '10', '["10", "ten", "line 10"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 10', '1011 in binary equals 11, and 11 - 1 = 10.'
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
    v_set_id, 2, 'Multiple of Four Check', 'A filter accepts numbers that are exact multiples of 4 (such as 4, 8, 12, 16).

Identify the programming operator and the exact remainder required when dividing by 4.', '{"type": "dual_concept", "badge": "4, 8, 12, 16", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 0"}'::jsonb,
    'dual', 'When one integer divides another evenly with nothing left over, the remainder is zero.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["0", "zero"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 0', 'Exact divisibility by 4 satisfies current % 4 == 0.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Divisibility Decoder', 'Only elements in `nums` that are evenly divisible by `divisor` (4) map to valid treasure letters in `letters`.

Fix the division mistake on Line 10 to recover the hidden word.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 10 compares the integer quotient against 1 instead of checking the remainder against 0.', TRUE, 'def decode_cipher():
    nums = [4, 7, 8, 10, 12, 15, 16]
    letters = "JXAIVBA"
    key = ""
    divisor = 4
    total = len(nums)
    for i in range(total):
        current = nums[i]
        ch = letters[i]
        if current // divisor == 1:
            key += ch
    print(key)

decode_cipher()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 8, 10, 12, 15, 16};\n    char letters[] = \"JXAIVBA\";\n    int count = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < count; i++) {\n        int current = nums[i];\n        int divisor = 4;\n        if (current / divisor == 1) {\n            printf(\"%c\", letters[i]);\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 8, 10, 12, 15, 16};\n        String letters = \"JXAIVBA\";\n        String key = \"\";\n        int divisor = 4;\n        for (int i = 0; i < nums.length; i++) {\n            int current = nums[i];\n            int step = i;\n            if (current / divisor == 1) {\n                key += letters.charAt(step);\n            }\n        }\n        System.out.println(key);\n    }\n}"}, "python": {"initial_code": "def decode_cipher():\n    nums = [4, 7, 8, 10, 12, 15, 16]\n    letters = \"JXAIVBA\"\n    key = \"\"\n    divisor = 4\n    total = len(nums)\n    for i in range(total):\n        current = nums[i]\n        ch = letters[i]\n        if current // divisor == 1:\n            key += ch\n    print(key)\n\ndecode_cipher()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'JAVA', '["java", "JAVA"]'::jsonb,
    'FINAL TREASURE', 'Output: JAVA',
    'Fix Line 10 to unlock JAVA.',
    'def decode_cipher():
    nums = [4, 7, 8, 10, 12, 15, 16]
    letters = "JXAIVBA"
    key = ""
    divisor = 4
    total = len(nums)
    for i in range(total):
        current = nums[i]
        ch = letters[i]
        if current % divisor == 0:
            key += ch
    print(key)

decode_cipher()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 8, 10, 12, 15, 16};\n    char letters[] = \"JXAIVBA\";\n    int count = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < count; i++) {\n        int current = nums[i];\n        int divisor = 4;\n        if (current % divisor == 0) {\n            printf(\"%c\", letters[i]);\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 8, 10, 12, 15, 16};\n        String letters = \"JXAIVBA\";\n        String key = \"\";\n        int divisor = 4;\n        for (int i = 0; i < nums.length; i++) {\n            int current = nums[i];\n            int step = i;\n            if (current % divisor == 0) {\n                key += letters.charAt(step);\n            }\n        }\n        System.out.println(key);\n    }\n}"}, "python": {"corrected_code": "def decode_cipher():\n    nums = [4, 7, 8, 10, 12, 15, 16]\n    letters = \"JXAIVBA\"\n    key = \"\"\n    divisor = 4\n    total = len(nums)\n    for i in range(total):\n        current = nums[i]\n        ch = letters[i]\n        if current % divisor == 0:\n            key += ch\n    print(key)\n\ndecode_cipher()"}}'::jsonb, 'JAVA',
    '[{"inputs": {"nums": [4, 7, 8, 10, 12, 15, 16], "letters": "JXAIVBA"}, "expected_output": "JAVA"}, {"inputs": {"nums": [8, 16, 3, 20, 5, 24, 9], "letters": "COXDZEB"}, "expected_output": "CODE"}, {"inputs": {"nums": [1, 12, 2, 16, 3, 20, 24], "letters": "XBAYZTE"}, "expected_output": "BYTE"}]'::jsonb, 10
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_D', 'Set 04 — Nested Grid Beacon', 'medium', 'Compute a loop sum threshold, locate diagonal modulo cells in a 4×4 matrix, and repair the grid beacon.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Diagonal Beacon Offset', 'Sum all odd numbers strictly between 0 and 6 (that is 1 + 3 + 5), then add 2 to determine the target line number.', '{"type": "logic_steps", "badge": "SUM(1, 3, 5) + 2"}'::jsonb,
    'number', '1 + 3 + 5 = 9. Don''t forget to add 2 afterward.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '11', '["11", "eleven", "line 11"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 11', '1 + 3 + 5 = 9, and 9 + 2 = 11.'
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
    v_set_id, 2, 'Grid Band Congruence', 'A nested loop visits grid cells `(r, c)`. Only coordinates whose sum `(r + c)` belongs to `[3, 7, 11]` under modulus 4 carry beacon letters.

Identify the modulo operator and required remainder.', '{"type": "dual_concept", "badge": "(r + c) in {3, 7, 11} mod 4", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 3"}'::jsonb,
    'dual', 'Divide 3, 7, and 11 by 4 — notice they all produce the same non-zero remainder.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["3", "three"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 3', 'Diagonal coordinates satisfy (r + c) % 4 == 3.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Unlock the 4×4 Matrix Beacon', 'A 4×4 beacon matrix is stored in row-major order inside `grid`. Valid signal cells are those whose `(r + c)` value leaves remainder 3 when divided by 4.

Locate and fix Line 11 in the nested loop.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 11 divides `total` (or `sum`) by 4 instead of taking the remainder modulo 4.', TRUE, 'def beacon_scan():
    grid = "ABCNZXOYZDXYEPQR"
    size = 4
    out = ""
    for r in range(size):
        for c in range(size):
            total = r + c
            idx = r * size + c
            cell = grid[idx]
            pos = idx
            if total // 4 == 3:
                out += grid[pos]
    print(out)

beacon_scan()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    char grid[] = \"ABCNZXOYZDXYEPQR\";\n    int size = 4;\n    int r, c;\n    for (r = 0; r < size; r++) {\n        for (c = 0; c < size; c++) {\n            int sum = r + c;\n            int idx = r * size + c;\n            char cell = grid[idx];\n            if (sum / 4 == 3) {\n                printf(\"%c\", cell);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        String grid = \"ABCNZXOYZDXYEPQR\";\n        int size = 4;\n        String out = \"\";\n        for (int r = 0; r < size; r++) {\n            for (int c = 0; c < size; c++) {\n                int sum = r + c;\n                int idx = r * size + c;\n                char cell = grid.charAt(idx);\n                if (sum / 4 == 3) {\n                    out += cell;\n                }\n            }\n        }\n        System.out.println(out);\n    }\n}"}, "python": {"initial_code": "def beacon_scan():\n    grid = \"ABCNZXOYZDXYEPQR\"\n    size = 4\n    out = \"\"\n    for r in range(size):\n        for c in range(size):\n            total = r + c\n            idx = r * size + c\n            cell = grid[idx]\n            pos = idx\n            if total // 4 == 3:\n                out += grid[pos]\n    print(out)\n\nbeacon_scan()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'NODE', '["node", "NODE"]'::jsonb,
    'FINAL TREASURE', 'Output: NODE',
    'Fix Line 11 to unlock NODE.',
    'def beacon_scan():
    grid = "ABCNZXOYZDXYEPQR"
    size = 4
    out = ""
    for r in range(size):
        for c in range(size):
            total = r + c
            idx = r * size + c
            cell = grid[idx]
            pos = idx
            if total % 4 == 3:
                out += grid[pos]
    print(out)

beacon_scan()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    char grid[] = \"ABCNZXOYZDXYEPQR\";\n    int size = 4;\n    int r, c;\n    for (r = 0; r < size; r++) {\n        for (c = 0; c < size; c++) {\n            int sum = r + c;\n            int idx = r * size + c;\n            char cell = grid[idx];\n            if (sum % 4 == 3) {\n                printf(\"%c\", cell);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        String grid = \"ABCNZXOYZDXYEPQR\";\n        int size = 4;\n        String out = \"\";\n        for (int r = 0; r < size; r++) {\n            for (int c = 0; c < size; c++) {\n                int sum = r + c;\n                int idx = r * size + c;\n                char cell = grid.charAt(idx);\n                if (sum % 4 == 3) {\n                    out += cell;\n                }\n            }\n        }\n        System.out.println(out);\n    }\n}"}, "python": {"corrected_code": "def beacon_scan():\n    grid = \"ABCNZXOYZDXYEPQR\"\n    size = 4\n    out = \"\"\n    for r in range(size):\n        for c in range(size):\n            total = r + c\n            idx = r * size + c\n            cell = grid[idx]\n            pos = idx\n            if total % 4 == 3:\n                out += grid[pos]\n    print(out)\n\nbeacon_scan()"}}'::jsonb, 'NODE',
    '[{"inputs": {"grid": "ABCNZXOYZDXYEPQR"}, "expected_output": "NODE"}, {"inputs": {"grid": "XYZRZXAXZNXYTUVW"}, "expected_output": "RANT"}, {"inputs": {"grid": "PQRLZXIXZNXYKXYZ"}, "expected_output": "LINK"}]'::jsonb, 11
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_E', 'Set 05 — Reverse Mirror Extraction', 'medium', 'Track reverse array pointer hops, verify odd-index modulo during reverse scan, and extract the mirrored word.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Reverse Pointer Jump', 'A pointer starts at index 7.

It jumps backward by 2 twice, then jumps forward by 9.

What position (line number) does the pointer land on?', '{"type": "logic_steps", "badge": "7 -> -2 -> -2 -> +9"}'::jsonb,
    'number', '7 - 2 - 2 lands on 3. Add 9 from there.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '12', '["12", "twelve", "line 12"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 12', '7 - 2 - 2 + 9 = 12.'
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
    v_set_id, 2, 'Reverse Index Selection', 'During reverse string traversal, valid treasure characters appear strictly at indices 7, 5, 3, and 1.

Identify the modulo operator and required remainder when each index is divided by step size 2.', '{"type": "dual_concept", "badge": "INDICES: 7, 5, 3, 1", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 1"}'::jsonb,
    'dual', 'Indices 7, 5, 3, and 1 are all odd; divide any of them by 2.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["1", "one"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 1', 'Odd indices satisfy pos % step == 1.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Fix the Reverse Mirror Scanner', 'The program scans `text` from the last character back to index 0, but it prints the wrong characters because of an error on Line 12.

Use your collected clues to fix the condition.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 12 checks `pos % step == 0`, picking even indices instead of odd indices (`== 1`).', TRUE, 'def mirror_decode():
    text = "XRBACTDS"
    n = len(text)
    res = ""
    for i in range(n - 1, -1, -1):
        ch = text[i]
        valid = "A" <= ch <= "Z"
        step = 2
        pos = i
        dummy = ch
        if valid:
            if pos % step == 0:
                res += dummy
    print(res)

mirror_decode()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    char text[] = \"XRBACTDS\";\n    int n = sizeof(text) - 1;\n    int i;\n    for (i = n - 1; i >= 0; i--) {\n        char ch = text[i];\n        int valid = ch >= ''A'' && ch <= ''Z'';\n        int step = 2;\n        int pos = i;\n        if (valid) {\n            if (pos % step == 0) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        String text = \"XRBACTDS\";\n        int n = text.length();\n        String res = \"\";\n        for (int i = n - 1; i >= 0; i--) {\n            char ch = text.charAt(i);\n            boolean valid = ch >= ''A'' && ch <= ''Z'';\n            int step = 2;\n            int pos = i;\n            if (valid) {\n                if (pos % step == 0) {\n                    res += ch;\n                }\n            }\n        }\n        System.out.println(res);\n    }\n}"}, "python": {"initial_code": "def mirror_decode():\n    text = \"XRBACTDS\"\n    n = len(text)\n    res = \"\"\n    for i in range(n - 1, -1, -1):\n        ch = text[i]\n        valid = \"A\" <= ch <= \"Z\"\n        step = 2\n        pos = i\n        dummy = ch\n        if valid:\n            if pos % step == 0:\n                res += dummy\n    print(res)\n\nmirror_decode()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'STAR', '["star", "STAR"]'::jsonb,
    'FINAL TREASURE', 'Output: STAR',
    'Fix Line 12 to unlock STAR.',
    'def mirror_decode():
    text = "XRBACTDS"
    n = len(text)
    res = ""
    for i in range(n - 1, -1, -1):
        ch = text[i]
        valid = "A" <= ch <= "Z"
        step = 2
        pos = i
        dummy = ch
        if valid:
            if pos % step == 1:
                res += dummy
    print(res)

mirror_decode()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    char text[] = \"XRBACTDS\";\n    int n = sizeof(text) - 1;\n    int i;\n    for (i = n - 1; i >= 0; i--) {\n        char ch = text[i];\n        int valid = ch >= ''A'' && ch <= ''Z'';\n        int step = 2;\n        int pos = i;\n        if (valid) {\n            if (pos % step == 1) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        String text = \"XRBACTDS\";\n        int n = text.length();\n        String res = \"\";\n        for (int i = n - 1; i >= 0; i--) {\n            char ch = text.charAt(i);\n            boolean valid = ch >= ''A'' && ch <= ''Z'';\n            int step = 2;\n            int pos = i;\n            if (valid) {\n                if (pos % step == 1) {\n                    res += ch;\n                }\n            }\n        }\n        System.out.println(res);\n    }\n}"}, "python": {"corrected_code": "def mirror_decode():\n    text = \"XRBACTDS\"\n    n = len(text)\n    res = \"\"\n    for i in range(n - 1, -1, -1):\n        ch = text[i]\n        valid = \"A\" <= ch <= \"Z\"\n        step = 2\n        pos = i\n        dummy = ch\n        if valid:\n            if pos % step == 1:\n                res += dummy\n    print(res)\n\nmirror_decode()"}}'::jsonb, 'STAR',
    '[{"inputs": {"text": "XRBACTDS"}, "expected_output": "STAR"}, {"inputs": {"text": "AKYEMBNH"}, "expected_output": "HBEK"}, {"inputs": {"text": "ZTXLWOYV"}, "expected_output": "VOLT"}]'::jsonb, 12
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_F', 'Set 06 — Dual-Gate Sentinel', 'medium', 'Evaluate an expression threshold, combine logical AND with modulo verification, and repair the dual-gate filter.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Dual-Gate Threshold', 'Compute (4 × 3) - (2 + 1) + 1 to find the sentinel line number.', '{"type": "logic_steps", "badge": "(4 × 3) - (2 + 1) + 1"}'::jsonb,
    'number', 'Multiply inside the first parentheses (12), subtract the second sum (3), then add 1.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '10', '["10", "ten", "line 10"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 10', '12 - 3 + 1 = 10.'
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
    v_set_id, 2, 'Compound Gate Logic', 'A sentinel allows signals ONLY when two conditions hold together: value strictly exceeds 10 AND dividing value by 7 leaves remainder 3 (such as 17, 24, 31, 38).

Identify the logical AND operator (`&&` / `and`) and the required modulo remainder.', '{"type": "dual_concept", "badge": "v > 10 AND v % 7 == ?", "operator_label": "Logical Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. && or and", "second_placeholder": "e.g. 3"}'::jsonb,
    'dual', 'In C and Java, two conditions that must BOTH be true use `&&` (written `and` in Python). Dividing 17 by 7 leaves remainder 3.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '&&', '["&&", "and", "logical and"]'::jsonb,
    '["&&", "and", "logical and"]'::jsonb, '["3", "three"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Logical AND (&& / and) with remainder 3', 'Both rules must hold simultaneously via && (C/Java) or and (Python).'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Repair the Dual-Gate Sentinel', 'The sentinel accepts values > 10 AND leaving remainder 3 mod 7. Because Line 10 uses the wrong logical operator, bogus characters slip through.

Fix Line 10 so both conditions must pass together.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 10 currently uses logical OR (`||` or `or`). Replace it with logical AND (`&&` or `and`).', TRUE, 'def dual_gate():
    signals = [10, 17, 14, 24, 3, 31, 38, 21]
    labels = "XLAOBCKZ"
    key = ""
    mod = 7
    for i in range(len(signals)):
        v = signals[i]
        ch = labels[i]
        thresh = 10
        if v > thresh or v % mod == 3:
            key += ch
    print(key)

dual_gate()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int signals[] = {10, 17, 14, 24, 3, 31, 38, 21};\n    char labels[] = \"XLAOBCKZ\";\n    int n = sizeof(signals) / sizeof(signals[0]);\n    int i;\n    for (i = 0; i < n; i++) {\n        int v = signals[i];\n        char ch = labels[i];\n        if (v > 10 || v % 7 == 3) {\n            printf(\"%c\", ch);\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] signals = {10, 17, 14, 24, 3, 31, 38, 21};\n        String labels = \"XLAOBCKZ\";\n        String key = \"\";\n        for (int i = 0; i < signals.length; i++) {\n            int v = signals[i];\n            char ch = labels.charAt(i);\n            int mod = 7;\n            if (v > 10 || v % mod == 3) {\n                key += ch;\n            }\n        }\n        System.out.println(key);\n    }\n}"}, "python": {"initial_code": "def dual_gate():\n    signals = [10, 17, 14, 24, 3, 31, 38, 21]\n    labels = \"XLAOBCKZ\"\n    key = \"\"\n    mod = 7\n    for i in range(len(signals)):\n        v = signals[i]\n        ch = labels[i]\n        thresh = 10\n        if v > thresh or v % mod == 3:\n            key += ch\n    print(key)\n\ndual_gate()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'LOCK', '["lock", "LOCK"]'::jsonb,
    'FINAL TREASURE', 'Output: LOCK',
    'Fix Line 10 to unlock LOCK.',
    'def dual_gate():
    signals = [10, 17, 14, 24, 3, 31, 38, 21]
    labels = "XLAOBCKZ"
    key = ""
    mod = 7
    for i in range(len(signals)):
        v = signals[i]
        ch = labels[i]
        thresh = 10
        if v > thresh and v % mod == 3:
            key += ch
    print(key)

dual_gate()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int signals[] = {10, 17, 14, 24, 3, 31, 38, 21};\n    char labels[] = \"XLAOBCKZ\";\n    int n = sizeof(signals) / sizeof(signals[0]);\n    int i;\n    for (i = 0; i < n; i++) {\n        int v = signals[i];\n        char ch = labels[i];\n        if (v > 10 && v % 7 == 3) {\n            printf(\"%c\", ch);\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] signals = {10, 17, 14, 24, 3, 31, 38, 21};\n        String labels = \"XLAOBCKZ\";\n        String key = \"\";\n        for (int i = 0; i < signals.length; i++) {\n            int v = signals[i];\n            char ch = labels.charAt(i);\n            int mod = 7;\n            if (v > 10 && v % mod == 3) {\n                key += ch;\n            }\n        }\n        System.out.println(key);\n    }\n}"}, "python": {"corrected_code": "def dual_gate():\n    signals = [10, 17, 14, 24, 3, 31, 38, 21]\n    labels = \"XLAOBCKZ\"\n    key = \"\"\n    mod = 7\n    for i in range(len(signals)):\n        v = signals[i]\n        ch = labels[i]\n        thresh = 10\n        if v > thresh and v % mod == 3:\n            key += ch\n    print(key)\n\ndual_gate()"}}'::jsonb, 'LOCK',
    '[{"inputs": {"signals": [10, 17, 14, 24, 3, 31, 38, 21], "labels": "XLAOBCKZ"}, "expected_output": "LOCK"}, {"inputs": {"signals": [17, 10, 24, 7, 31, 14, 45, 3], "labels": "KXEAYZSZ"}, "expected_output": "KEYS"}, {"inputs": {"signals": [3, 17, 7, 24, 31, 21, 38, 10], "labels": "XCXODXEY"}, "expected_output": "CODE"}]'::jsonb, 10
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_G', 'Set 07 — The Prime Filter Protocol', 'medium', 'Compute a prime sequence sum, spot the divisor remainder error inside a primality test loop, and filter true primes.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Prime Gate Offset', 'Add the first three prime numbers together (2 + 3 + 5), then add 2 to reveal the faulty line number.', '{"type": "logic_steps", "badge": "PRIMES(2 + 3 + 5) + 2"}'::jsonb,
    'number', 'Note that 1 is NOT prime. The first three primes are 2, 3, and 5.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '12', '["12", "twelve", "line 12"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 12', '2 + 3 + 5 = 10, plus 2 = 12.'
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
    v_set_id, 2, 'Composite Trial Division', 'When checking whether `val` is divisible by a trial factor `d` (from 2 up to `val - 1`), which operator and remainder prove `val` is NOT prime?', '{"type": "dual_concept", "badge": "divides(val, d) -> composite", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 0"}'::jsonb,
    'dual', 'A trial divisor `d` divides `val` evenly only when the remainder after division is zero.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["0", "zero"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 0', 'If val % d == 0 for any 2 <= d < val, val is composite.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Repair the Prime Filter', 'The filter should print only the characters aligned with prime numbers in `nums`. Right now every number passes because the trial division check on Line 12 is broken.

Fix Line 12.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 12 performs integer division (`/ 0` check via `//` or `/`) instead of checking whether `val % d == 0`.', TRUE, 'def prime_filter():
    nums = [4, 7, 9, 11, 15, 13, 21, 17]
    tags = "XAZPVEBX"
    word = ""
    for i in range(len(nums)):
        val = nums[i]
        is_prime = val >= 2
        d = 2
        while d < val:
            q = val
            step = 1
            if q // d == 0:
                is_prime = False
                break
            d += step
        if is_prime:
            word += tags[i]
    print(word)

prime_filter()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 9, 11, 15, 13, 21, 17};\n    char tags[] = \"XAZPVEBX\";\n    int len = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < len; i++) {\n        int val = nums[i];\n        int isPrime = val >= 2 ? 1 : 0;\n        int d;\n        for (d = 2; d < val; d++) {\n            if (val / d == 0) {\n                isPrime = 0;\n                break;\n            }\n        }\n        if (isPrime) printf(\"%c\", tags[i]);\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 9, 11, 15, 13, 21, 17};\n        String tags = \"XAZPVEBX\";\n        String word = \"\";\n        for (int i = 0; i < nums.length; i++) {\n            int val = nums[i];\n            boolean isPrime = val >= 2;\n            int limit = val;\n            for (int d = 2; d < limit; d++) {\n                int q = val;\n                if (q / d == 0) {\n                    isPrime = false;\n                    break;\n                }\n            }\n            if (isPrime) word += tags.charAt(i);\n        }\n        System.out.println(word);\n    }\n}"}, "python": {"initial_code": "def prime_filter():\n    nums = [4, 7, 9, 11, 15, 13, 21, 17]\n    tags = \"XAZPVEBX\"\n    word = \"\"\n    for i in range(len(nums)):\n        val = nums[i]\n        is_prime = val >= 2\n        d = 2\n        while d < val:\n            q = val\n            step = 1\n            if q // d == 0:\n                is_prime = False\n                break\n            d += step\n        if is_prime:\n            word += tags[i]\n    print(word)\n\nprime_filter()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'APEX', '["apex", "APEX"]'::jsonb,
    'FINAL TREASURE', 'Output: APEX',
    'Fix Line 12 to unlock APEX.',
    'def prime_filter():
    nums = [4, 7, 9, 11, 15, 13, 21, 17]
    tags = "XAZPVEBX"
    word = ""
    for i in range(len(nums)):
        val = nums[i]
        is_prime = val >= 2
        d = 2
        while d < val:
            q = val
            step = 1
            if q % d == 0:
                is_prime = False
                break
            d += step
        if is_prime:
            word += tags[i]
    print(word)

prime_filter()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 9, 11, 15, 13, 21, 17};\n    char tags[] = \"XAZPVEBX\";\n    int len = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < len; i++) {\n        int val = nums[i];\n        int isPrime = val >= 2 ? 1 : 0;\n        int d;\n        for (d = 2; d < val; d++) {\n            if (val % d == 0) {\n                isPrime = 0;\n                break;\n            }\n        }\n        if (isPrime) printf(\"%c\", tags[i]);\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 9, 11, 15, 13, 21, 17};\n        String tags = \"XAZPVEBX\";\n        String word = \"\";\n        for (int i = 0; i < nums.length; i++) {\n            int val = nums[i];\n            boolean isPrime = val >= 2;\n            int limit = val;\n            for (int d = 2; d < limit; d++) {\n                int q = val;\n                if (q % d == 0) {\n                    isPrime = false;\n                    break;\n                }\n            }\n            if (isPrime) word += tags.charAt(i);\n        }\n        System.out.println(word);\n    }\n}"}, "python": {"corrected_code": "def prime_filter():\n    nums = [4, 7, 9, 11, 15, 13, 21, 17]\n    tags = \"XAZPVEBX\"\n    word = \"\"\n    for i in range(len(nums)):\n        val = nums[i]\n        is_prime = val >= 2\n        d = 2\n        while d < val:\n            q = val\n            step = 1\n            if q % d == 0:\n                is_prime = False\n                break\n            d += step\n        if is_prime:\n            word += tags[i]\n    print(word)\n\nprime_filter()"}}'::jsonb, 'APEX',
    '[{"inputs": {"nums": [4, 7, 9, 11, 15, 13, 21, 17], "tags": "XAZPVEBX"}, "expected_output": "APEX"}, {"inputs": {"nums": [2, 6, 3, 8, 5, 9, 19, 10], "tags": "BZOXLZTZ"}, "expected_output": "BOLT"}, {"inputs": {"nums": [1, 2, 4, 3, 6, 5, 8, 7], "tags": "XRZUXBXY"}, "expected_output": "RUBY"}]'::jsonb, 12
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_H', 'Set 08 — Accumulator Parity Vault', 'hard', 'Trace a cumulative accumulator loop, deduce the running-total modulo signature, and unlock the synchronized vault key.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Trace the Accumulator', 'An accumulator starts at `acc = 1`.

For each `k` in `[2, 3, 4]`, update `acc = acc + k`.
Finally, add 3 to `acc`.

What number (line number) is produced?', '{"type": "logic_steps", "badge": "acc = 1 + (2+3+4) + 3"}'::jsonb,
    'number', '1 + 2 + 3 + 4 = 10. Remember the final +3.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '13', '["13", "thirteen", "line 13"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 13', '1 + 2 + 3 + 4 + 3 = 13.'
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
    v_set_id, 2, 'Cumulative Signature Gate', 'A running accumulator triggers whenever its cumulative total matches `7, 12, 17, 22` under modulus 5.

Identify the operator and exact remainder needed for this cumulative signature.', '{"type": "dual_concept", "badge": "TOTALS: 7, 12, 17, 22 (mod 5)", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 2"}'::jsonb,
    'dual', 'Divide 7, 12, 17, and 22 by 5 and look at what remains.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["2", "two"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 2', 'Totals 7, 12, 17, and 22 satisfy total % 5 == 2.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Sync the Accumulator Vault', 'The telemetry processor keeps a running sum `total` across positive packets and extracts `chars[i]` whenever `total` leaves remainder 2 modulo 5.

Repair Line 13 to restore synchronization.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 13 compares the modulo-5 remainder against 0 instead of 2.', TRUE, 'def acc_vault():
    packets = [3, 4, 3, 2, 4, 1, 5, 6]
    chars = "XSBYZNCQ"
    acc = ""
    total = 0
    gate = 5
    for i in range(len(packets)):
        delta = packets[i]
        if delta > 0:
            total += delta
            ch = chars[i]
            cur = total
            if cur % gate == 0:
                acc += ch
    print(acc)

acc_vault()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int packets[] = {3, 4, 3, 2, 4, 1, 5, 6};\n    char chars[] = \"XSBYZNCQ\";\n    int n = sizeof(packets) / sizeof(packets[0]);\n    int total = 0;\n    int i;\n    for (i = 0; i < n; i++) {\n        int delta = packets[i];\n        if (delta > 0) {\n            total += delta;\n            char ch = chars[i];\n            if (total % 5 == 0) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] packets = {3, 4, 3, 2, 4, 1, 5, 6};\n        String chars = \"XSBYZNCQ\";\n        String acc = \"\";\n        int total = 0;\n        for (int i = 0; i < packets.length; i++) {\n            int delta = packets[i];\n            if (delta > 0) {\n                total += delta;\n                char ch = chars.charAt(i);\n                int gate = 5;\n                if (total % gate == 0) {\n                    acc += ch;\n                }\n            }\n        }\n        System.out.println(acc);\n    }\n}"}, "python": {"initial_code": "def acc_vault():\n    packets = [3, 4, 3, 2, 4, 1, 5, 6]\n    chars = \"XSBYZNCQ\"\n    acc = \"\"\n    total = 0\n    gate = 5\n    for i in range(len(packets)):\n        delta = packets[i]\n        if delta > 0:\n            total += delta\n            ch = chars[i]\n            cur = total\n            if cur % gate == 0:\n                acc += ch\n    print(acc)\n\nacc_vault()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'SYNC', '["sync", "SYNC"]'::jsonb,
    'FINAL TREASURE', 'Output: SYNC',
    'Fix Line 13 to unlock SYNC.',
    'def acc_vault():
    packets = [3, 4, 3, 2, 4, 1, 5, 6]
    chars = "XSBYZNCQ"
    acc = ""
    total = 0
    gate = 5
    for i in range(len(packets)):
        delta = packets[i]
        if delta > 0:
            total += delta
            ch = chars[i]
            cur = total
            if cur % gate == 2:
                acc += ch
    print(acc)

acc_vault()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int packets[] = {3, 4, 3, 2, 4, 1, 5, 6};\n    char chars[] = \"XSBYZNCQ\";\n    int n = sizeof(packets) / sizeof(packets[0]);\n    int total = 0;\n    int i;\n    for (i = 0; i < n; i++) {\n        int delta = packets[i];\n        if (delta > 0) {\n            total += delta;\n            char ch = chars[i];\n            if (total % 5 == 2) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] packets = {3, 4, 3, 2, 4, 1, 5, 6};\n        String chars = \"XSBYZNCQ\";\n        String acc = \"\";\n        int total = 0;\n        for (int i = 0; i < packets.length; i++) {\n            int delta = packets[i];\n            if (delta > 0) {\n                total += delta;\n                char ch = chars.charAt(i);\n                int gate = 5;\n                if (total % gate == 2) {\n                    acc += ch;\n                }\n            }\n        }\n        System.out.println(acc);\n    }\n}"}, "python": {"corrected_code": "def acc_vault():\n    packets = [3, 4, 3, 2, 4, 1, 5, 6]\n    chars = \"XSBYZNCQ\"\n    acc = \"\"\n    total = 0\n    gate = 5\n    for i in range(len(packets)):\n        delta = packets[i]\n        if delta > 0:\n            total += delta\n            ch = chars[i]\n            cur = total\n            if cur % gate == 2:\n                acc += ch\n    print(acc)\n\nacc_vault()"}}'::jsonb, 'SYNC',
    '[{"inputs": {"packets": [3, 4, 3, 2, 4, 1, 5, 6], "chars": "XSBYZNCQ"}, "expected_output": "SYNC"}, {"inputs": {"packets": [2, 5, 1, 4, 2, 3, 1, 5], "chars": "DAXTYAQZ"}, "expected_output": "DATA"}, {"inputs": {"packets": [7, 2, 3, 1, 4, 5, 6, 5], "chars": "HZEZROXQ"}, "expected_output": "HERO"}]'::jsonb, 13
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_I', 'Set 09 — Bitwise Mask Decoder', 'hard', 'Compute a binary bitwise intersection, identify bitmask flag checking, and repair the bit-level vault decoder.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Binary Flag Intersection', 'Evaluate `(12 & 10) + 6`, where `&` is the bitwise AND operator (`1100 & 1010`).

What number (line number) do you obtain?', '{"type": "logic_steps", "badge": "(12 & 10) + 6"}'::jsonb,
    'number', '12 in binary is 1100 and 10 is 1010. Bitwise AND keeps only bits set in both (1000 = 8). Add 6 to 8.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '14', '["14", "fourteen", "line 14"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 14', '(12 & 10) = 8, and 8 + 6 = 14.'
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
    v_set_id, 2, 'Bitwise Flag Testing', 'To verify whether binary bit-2 (`1 << 2`) is enabled inside a byte flag (such as 6, 12, 5, 14), you mask the byte and compare against the mask.

Identify the bitwise operator and the decimal value of mask `(1 << 2)`.', '{"type": "dual_concept", "badge": "CHECK BIT (1 << 2)", "operator_label": "Bitwise Operator", "second_label": "Mask Value", "operator_placeholder": "e.g. &", "second_placeholder": "e.g. 4"}'::jsonb,
    'dual', 'Bitwise AND is `&`, and shifting `1` left by `2` positions yields `2^2`.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '&', '["&", "bitwise and"]'::jsonb,
    '["&", "bitwise and", "and operator", "bitwise &"]'::jsonb, '["4", "four"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Bitwise AND (&) with mask 4', '(bits & 4) == 4 checks whether bit 2 is set.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Decode the Bitwise Flag Stream', 'Characters in `stream` belong to the treasure word only when the corresponding entry in `flags` has bit `4` enabled (`flags[i]` has bit 2 set).

Line 14 uses bitwise OR instead of bitwise AND — repair it to unlock the word.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 14 performs `(bits | check) == check` instead of masking with `&`.', TRUE, 'def decode_flags():
    flags = [2, 6, 1, 12, 8, 5, 3, 14]
    stream = "ZBAYOTKE"
    mask = 4
    decoded = ""
    for i in range(len(flags)):
        f = flags[i]
        ch = stream[i]
        active = ch >= "A"
        bits = f
        if active:
            check = mask
            target = check
            if (bits | check) == target:
                decoded += ch
    print(decoded)

decode_flags()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    int flags[] = {2, 6, 1, 12, 8, 5, 3, 14};\n    char stream[] = \"ZBAYOTKE\";\n    int count = sizeof(flags) / sizeof(flags[0]);\n    int mask = 4;\n    int i;\n    for (i = 0; i < count; i++) {\n        int f = flags[i];\n        char ch = stream[i];\n        int active = ch != ''\\0'';\n        int bits = f;\n        if (active) {\n            if ((bits | mask) == mask) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        int[] flags = {2, 6, 1, 12, 8, 5, 3, 14};\n        String stream = \"ZBAYOTKE\";\n        int mask = 4;\n        String decoded = \"\";\n        for (int i = 0; i < flags.length; i++) {\n            int f = flags[i];\n            char ch = stream.charAt(i);\n            boolean active = ch >= ''A'';\n            int bits = f;\n            if (active) {\n                int check = mask;\n                if ((bits | check) == check) {\n                    decoded += ch;\n                }\n            }\n        }\n        System.out.println(decoded);\n    }\n}"}, "python": {"initial_code": "def decode_flags():\n    flags = [2, 6, 1, 12, 8, 5, 3, 14]\n    stream = \"ZBAYOTKE\"\n    mask = 4\n    decoded = \"\"\n    for i in range(len(flags)):\n        f = flags[i]\n        ch = stream[i]\n        active = ch >= \"A\"\n        bits = f\n        if active:\n            check = mask\n            target = check\n            if (bits | check) == target:\n                decoded += ch\n    print(decoded)\n\ndecode_flags()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'BYTE', '["byte", "BYTE"]'::jsonb,
    'FINAL TREASURE', 'Output: BYTE',
    'Fix Line 14 to unlock BYTE.',
    'def decode_flags():
    flags = [2, 6, 1, 12, 8, 5, 3, 14]
    stream = "ZBAYOTKE"
    mask = 4
    decoded = ""
    for i in range(len(flags)):
        f = flags[i]
        ch = stream[i]
        active = ch >= "A"
        bits = f
        if active:
            check = mask
            target = check
            if (bits & check) == target:
                decoded += ch
    print(decoded)

decode_flags()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    int flags[] = {2, 6, 1, 12, 8, 5, 3, 14};\n    char stream[] = \"ZBAYOTKE\";\n    int count = sizeof(flags) / sizeof(flags[0]);\n    int mask = 4;\n    int i;\n    for (i = 0; i < count; i++) {\n        int f = flags[i];\n        char ch = stream[i];\n        int active = ch != ''\\0'';\n        int bits = f;\n        if (active) {\n            if ((bits & mask) == mask) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        int[] flags = {2, 6, 1, 12, 8, 5, 3, 14};\n        String stream = \"ZBAYOTKE\";\n        int mask = 4;\n        String decoded = \"\";\n        for (int i = 0; i < flags.length; i++) {\n            int f = flags[i];\n            char ch = stream.charAt(i);\n            boolean active = ch >= ''A'';\n            int bits = f;\n            if (active) {\n                int check = mask;\n                if ((bits & check) == check) {\n                    decoded += ch;\n                }\n            }\n        }\n        System.out.println(decoded);\n    }\n}"}, "python": {"corrected_code": "def decode_flags():\n    flags = [2, 6, 1, 12, 8, 5, 3, 14]\n    stream = \"ZBAYOTKE\"\n    mask = 4\n    decoded = \"\"\n    for i in range(len(flags)):\n        f = flags[i]\n        ch = stream[i]\n        active = ch >= \"A\"\n        bits = f\n        if active:\n            check = mask\n            target = check\n            if (bits & check) == target:\n                decoded += ch\n    print(decoded)\n\ndecode_flags()"}}'::jsonb, 'BYTE',
    '[{"inputs": {"flags": [2, 6, 1, 12, 8, 5, 3, 14], "stream": "ZBAYOTKE"}, "expected_output": "BYTE"}, {"inputs": {"flags": [4, 2, 7, 1, 13, 8, 15, 3], "stream": "CXOZDZEK"}, "expected_output": "CODE"}, {"inputs": {"flags": [1, 5, 6, 2, 7, 12, 3, 8], "stream": "XMAZSKQZ"}, "expected_output": "MASK"}]'::jsonb, 14
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ('SET_J', 'Set 10 — Matrix Helix Key', 'hard', 'Compute 2D row-major coordinate math, solve a helix congruence equation, and unlock the core vault matrix.', 'c,java,python', TRUE)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    difficulty = EXCLUDED.difficulty,
    description = EXCLUDED.description,
    programming_language = EXCLUDED.programming_language
  RETURNING id INTO v_set_id;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, programming_language, is_active
  ) VALUES (
    v_set_id, 1, 'Helix Coordinate Address', 'In a 4×4 matrix (`rows = 4, cols = 4`), start at `(row = 1, col = 1)`.

Compute `(row × 4 + col) + 9` to reveal the faulty line number.', '{"type": "logic_steps", "badge": "(1 × 4 + 1) + 9"}'::jsonb,
    'number', '1 × 4 + 1 gives linear offset 5. Add 9 to 5.', TRUE, 'c,java,python', TRUE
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
    v_q1_id, '14', '["14", "fourteen", "line 14"]'::jsonb,
    'CLUE 01 UNLOCKED', 'Investigate Line Number 14', '(1 × 4 + 1) + 9 = 5 + 9 = 14.'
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
    v_set_id, 2, 'Weighted Matrix Congruence', 'A spiral matrix decoder assigns each cell `(r, c)` a weighted score `score = r * 3 + c` and visits scores `[3, 7, 11]` under band 4.

Identify the modulo operator and required remainder.', '{"type": "dual_concept", "badge": "SCORES {3, 7, 11} mod 4", "operator_label": "Operator", "second_label": "Required Remainder", "operator_placeholder": "e.g. % or Modulo", "second_placeholder": "e.g. 3"}'::jsonb,
    'dual', 'Divide 3, 7, and 11 by 4 and inspect the remainder.', TRUE, 'c,java,python', TRUE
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
    v_q2_id, '%', '["%", "modulo", "modulus", "mod"]'::jsonb,
    '["%", "modulo", "modulus", "modulo operator", "modulus operator", "remainder", "remainder operator", "mod"]'::jsonb, '["3", "three"]'::jsonb,
    'CLUE 02 UNLOCKED', 'Use Modulo (%) with remainder 3', 'Weighted cell scores satisfy (r * 3 + c) % 4 == 3.'
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    operator_answers = EXCLUDED.operator_answers,
    remainder_answers = EXCLUDED.remainder_answers,
    clue_title = EXCLUDED.clue_title,
    clue_text = EXCLUDED.clue_text,
    explanation = EXCLUDED.explanation;

  INSERT INTO public.questions (
    question_set_id, round_number, title, description, puzzle_payload,
    answer_type, hint_text, hint_enabled, initial_code, language_variants, programming_language, is_active
  ) VALUES (
    v_set_id, 3, 'Unlock the Matrix Helix', 'A 4×4 matrix encoded inside `matrix` hides the core key at cells whose weighted score `r * 3 + c` leaves remainder 3 when divided by `band` (4).

Fix Line 14 to extract the treasure word.', '{"type": "code_debug"}'::jsonb,
    'code', 'Line 14 checks `score / band == 3` (quotient) instead of `score % band == 3` (remainder).', TRUE, 'def unlock_helix():
    matrix = "ABCCOXZYXRDQWXEZ"
    rows = 4
    cols = 4
    treasure = ""
    for r in range(rows):
        for c in range(cols):
            score = r * 3 + c
            idx = r * cols + c
            ch = matrix[idx]
            if idx < 16:
                band = 4
                pos = idx
                if score // band == 3:
                    treasure += matrix[pos]
    print(treasure)

unlock_helix()', '{"c": {"initial_code": "#include <stdio.h>\nint main(void) {\n    char matrix[] = \"ABCCOXZYXRDQWXEZ\";\n    int rows = 4;\n    int cols = 4;\n    int r, c;\n    for (r = 0; r < rows; r++) {\n        for (c = 0; c < cols; c++) {\n            int score = r * 3 + c;\n            int idx = r * cols + c;\n            char ch = matrix[idx];\n            if (idx < 16) {\n                int band = 4;\n                if (score / band == 3) {\n                    printf(\"%c\", ch);\n                }\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"initial_code": "public class Main {\n    public static void main(String[] args) {\n        String matrix = \"ABCCOXZYXRDQWXEZ\";\n        int rows = 4;\n        int cols = 4;\n        String treasure = \"\";\n        for (int r = 0; r < rows; r++) {\n            for (int c = 0; c < cols; c++) {\n                int score = r * 3 + c;\n                int idx = r * cols + c;\n                char ch = matrix.charAt(idx);\n                if (idx < 16) {\n                    int band = 4;\n                    if (score / band == 3) {\n                        treasure += ch;\n                    }\n                }\n            }\n        }\n        System.out.println(treasure);\n    }\n}"}, "python": {"initial_code": "def unlock_helix():\n    matrix = \"ABCCOXZYXRDQWXEZ\"\n    rows = 4\n    cols = 4\n    treasure = \"\"\n    for r in range(rows):\n        for c in range(cols):\n            score = r * 3 + c\n            idx = r * cols + c\n            ch = matrix[idx]\n            if idx < 16:\n                band = 4\n                pos = idx\n                if score // band == 3:\n                    treasure += matrix[pos]\n    print(treasure)\n\nunlock_helix()"}}'::jsonb, 'c,java,python', TRUE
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
    v_q3_id, 'CORE', '["core", "CORE"]'::jsonb,
    'FINAL TREASURE', 'Output: CORE',
    'Fix Line 14 to unlock CORE.',
    'def unlock_helix():
    matrix = "ABCCOXZYXRDQWXEZ"
    rows = 4
    cols = 4
    treasure = ""
    for r in range(rows):
        for c in range(cols):
            score = r * 3 + c
            idx = r * cols + c
            ch = matrix[idx]
            if idx < 16:
                band = 4
                pos = idx
                if score % band == 3:
                    treasure += matrix[pos]
    print(treasure)

unlock_helix()', '{"c": {"corrected_code": "#include <stdio.h>\nint main(void) {\n    char matrix[] = \"ABCCOXZYXRDQWXEZ\";\n    int rows = 4;\n    int cols = 4;\n    int r, c;\n    for (r = 0; r < rows; r++) {\n        for (c = 0; c < cols; c++) {\n            int score = r * 3 + c;\n            int idx = r * cols + c;\n            char ch = matrix[idx];\n            if (idx < 16) {\n                int band = 4;\n                if (score % band == 3) {\n                    printf(\"%c\", ch);\n                }\n            }\n        }\n    }\n    return 0;\n}"}, "java": {"corrected_code": "public class Main {\n    public static void main(String[] args) {\n        String matrix = \"ABCCOXZYXRDQWXEZ\";\n        int rows = 4;\n        int cols = 4;\n        String treasure = \"\";\n        for (int r = 0; r < rows; r++) {\n            for (int c = 0; c < cols; c++) {\n                int score = r * 3 + c;\n                int idx = r * cols + c;\n                char ch = matrix.charAt(idx);\n                if (idx < 16) {\n                    int band = 4;\n                    if (score % band == 3) {\n                        treasure += ch;\n                    }\n                }\n            }\n        }\n        System.out.println(treasure);\n    }\n}"}, "python": {"corrected_code": "def unlock_helix():\n    matrix = \"ABCCOXZYXRDQWXEZ\"\n    rows = 4\n    cols = 4\n    treasure = \"\"\n    for r in range(rows):\n        for c in range(cols):\n            score = r * 3 + c\n            idx = r * cols + c\n            ch = matrix[idx]\n            if idx < 16:\n                band = 4\n                pos = idx\n                if score % band == 3:\n                    treasure += matrix[pos]\n    print(treasure)\n\nunlock_helix()"}}'::jsonb, 'CORE',
    '[{"inputs": {"matrix": "ABCCOXZYXRDQWXEZ"}, "expected_output": "CORE"}, {"inputs": {"matrix": "XYZRAXXXXIXXXXNZ"}, "expected_output": "RAIN"}, {"inputs": {"matrix": "ABCTEXZZZXQZZZTZ"}, "expected_output": "TEXT"}]'::jsonb, 14
  )
  ON CONFLICT (question_id) DO UPDATE SET
    correct_answer = EXCLUDED.correct_answer,
    accepted_alternatives = EXCLUDED.accepted_alternatives,
    corrected_code = EXCLUDED.corrected_code,
    language_answers = EXCLUDED.language_answers,
    expected_output = EXCLUDED.expected_output,
    hidden_test_cases = EXCLUDED.hidden_test_cases,
    target_line_number = EXCLUDED.target_line_number;

  INSERT INTO public.event_settings (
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
    FALSE, '["c","java","python"]'::jsonb, TRUE, '["Participants must register before starting and choose their programming language (C, Java, or Python).", "One wrong submission ends your hunt. Check your answer carefully. Run Code and Hint do not count as submissions.", "All three rounds must be completed sequentially; skipping rounds is blocked on the server.", "The selected language is locked permanently once Begin the Hunt is clicked.", "The 15-minute server-controlled countdown timer continues across page refreshes and reconnects.", "Participants receive one attempt by default; only an organizer may grant an audited reset.", "Final debugging solutions are verified against hidden test cases — hardcoded outputs fail.", "Eliminated participants are removed from winning positions and the public leaderboard.", "Organizer decisions are final."]'::jsonb, '[{"q": "What is Hack the Code?", "a": "Hack the Code is VVISC & VVIT University''s flagship Intramurals technical treasure hunt. Round 1 reveals the exact line number of a bug, Round 2 reveals the operator and remainder or target value needed to repair it, and Round 3 challenges you to debug live code in C, Java, or Python."}, {"q": "What happens if I submit one wrong answer?", "a": "Under the single-attempt elimination rule, your first confirmed wrong submission in any round immediately ends your participation (HUNT OVER — ELIMINATED). Run Code previews and Hint dialogs do not count as official submissions."}, {"q": "Can I change my programming language?", "a": "You can freely choose or switch between C, Java, and Python before clicking Begin the Hunt. Once your countdown timer starts, your chosen language is locked permanently for that attempt."}, {"q": "What happens when the timer ends?", "a": "When the server-controlled countdown reaches 00:00, further submissions are disabled, completed rounds and earned points are saved, and your status becomes Time Expired."}, {"q": "Can I use hints?", "a": "Yes! Opening the Hint confirmation dialog lets you spend 10 points (configurable) for a directional clue without revealing the answer. Using a hint never eliminates you."}, {"q": "How are winners selected?", "a": "Only non-eliminated finishers and eligible active/timed-out attempts appear on the leaderboard. Rankings prioritize: (1) Highest score, (2) Rounds completed, (3) Fastest completion time, and (4) Fewest hints used."}, {"q": "What should I bring?", "a": "Bring your own charged laptop, a valid college ID, and verify your answers twice before clicking Confirm submission."}]'::jsonb
  )
  ON CONFLICT (event_id) DO NOTHING;

  INSERT INTO public.announcements (event_id, message, severity, is_active)
  SELECT v_event_id, 'Welcome to HACK THE CODE! Choose C, Java, or Python after registration. Remember: one wrong submission ends your hunt!', 'info', TRUE
  WHERE NOT EXISTS (SELECT 1 FROM public.announcements WHERE event_id = v_event_id);
END $$;

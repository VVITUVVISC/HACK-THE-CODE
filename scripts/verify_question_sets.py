import io
import json
import re
import sys
from contextlib import redirect_stdout
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_PATH = ROOT / "supabase" / "seed_data.json"


def run_python(code: str, overrides: dict | None = None) -> str:
    env: dict = {}
    lines = code.splitlines()
    if overrides:
        new_lines = []
        for line in lines:
            replaced = False
            stripped = line.lstrip()
            indent = line[: len(line) - len(stripped)]
            for key, val in overrides.items():
                if stripped.startswith(f"{key} = "):
                    new_lines.append(f"{indent}{key} = {repr(val)}")
                    replaced = True
                    break
            if not replaced:
                new_lines.append(line)
        code = "\n".join(new_lines)

    buf = io.StringIO()
    with redirect_stdout(buf):
        exec(compile(code, "<question_set>", "exec"), env, env)
    return buf.getvalue().strip()


def main() -> int:
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    sets = data["question_sets"]
    assert len(sets) == 30, f"Expected 30 sets, got {len(sets)}"

    counts = {"c": 0, "java": 0, "python": 0}
    for qs in sets:
        assert qs["difficulty"] == "easy", f"{qs['code']} must be easy"
        lang = qs["programming_language"]
        counts[lang] += 1
        r3 = qs["round3"]
        target_line = r3["target_line_number"]
        assert str(target_line) == str(qs["round1"]["correct_answer"]).strip(), (
            f"{qs['code']}: Round 1 answer {qs['round1']['correct_answer']} != target_line {target_line}"
        )

        initial_lines = r3["initial_code"].splitlines()
        corrected_lines = r3["corrected_code"].splitlines()
        assert 5 <= len(initial_lines) <= 12, f"{qs['code']} line count {len(initial_lines)} outside 5-12"
        assert len(initial_lines) == len(corrected_lines), f"{qs['code']} line mismatch"
        diffs = [i + 1 for i, (a, b) in enumerate(zip(initial_lines, corrected_lines)) if a != b]
        assert diffs == [target_line], f"{qs['code']} diffs {diffs} != [{target_line}]"
        assert r3["expected_output"] not in r3["initial_code"], (
            f"{qs['code']} starter code exposes expected output {r3['expected_output']!r}"
        )

        if lang == "c":
            assert re.search(r"int\s+main\s*\(", r3["initial_code"])
        elif lang == "java":
            assert "public class Main" in r3["initial_code"]
        else:
            buggy_out = run_python(r3["initial_code"])
            assert buggy_out != r3["expected_output"], f"{qs['code']} buggy output matched fixed"
            fixed_out = run_python(r3["corrected_code"])
            assert fixed_out == r3["expected_output"], f"{qs['code']} fixed={fixed_out!r} != {r3['expected_output']!r}"
            for idx, tc in enumerate(r3["hidden_test_cases"]):
                tc_out = run_python(r3["corrected_code"], tc["inputs"])
                assert tc_out == tc["expected_output"], (
                    f"{qs['code']} hidden #{idx + 1}: {tc_out!r} != {tc['expected_output']!r}"
                )

    assert counts == {"c": 10, "java": 10, "python": 10}, f"Unexpected language counts: {counts}"
    print(f"All 30 easy multi-language question sets (90 questions) verified! Distribution: {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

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
    assert len(sets) == 10, f"Expected 10 sets, got {len(sets)}"

    counts = {"easy": 0, "medium": 0, "hard": 0}
    for qs in sets:
        counts[qs["difficulty"]] += 1
        r3 = qs["round3"]
        target_line = r3["target_line_number"]
        assert str(target_line) == str(qs["round1"]["correct_answer"]).strip(), (
            f"{qs['code']}: Round 1 answer {qs['round1']['correct_answer']} != target_line {target_line}"
        )
        assert qs["round2"]["operator_answers"] and qs["round2"]["remainder_answers"], (
            f"{qs['code']}: Missing Round 2 dual operator/remainder answers"
        )

        variants = r3["variants"]
        for lang in ("c", "java", "python"):
            assert lang in variants, f"{qs['code']} missing variant {lang}"
            initial_lines = variants[lang]["initial_code"].splitlines()
            corrected_lines = variants[lang]["corrected_code"].splitlines()
            assert initial_lines[0].strip() != "", f"{qs['code']} ({lang}) has leading blank line"
            assert len(initial_lines) == len(corrected_lines), (
                f"{qs['code']} ({lang}) line count mismatch: {len(initial_lines)} vs {len(corrected_lines)}"
            )
            diffs = [
                idx + 1
                for idx, (a, b) in enumerate(zip(initial_lines, corrected_lines))
                if a != b
            ]
            assert diffs == [target_line], (
                f"{qs['code']} ({lang}) diff lines {diffs} != [{target_line}]"
            )
            if lang == "c":
                assert re.search(r"int\s+main\s*\(", variants[lang]["initial_code"])
            if lang == "java":
                assert "public class Main" in variants[lang]["initial_code"]

        py = variants["python"]
        buggy_out = run_python(py["initial_code"])
        assert buggy_out != r3["expected_output"], (
            f"{qs['code']} buggy Python code unexpectedly matched {buggy_out!r}"
        )

        fixed_out = run_python(py["corrected_code"])
        assert fixed_out == r3["expected_output"], (
            f"{qs['code']} corrected Python output {fixed_out!r} != {r3['expected_output']!r}"
        )

        for idx, tc in enumerate(r3["hidden_test_cases"]):
            tc_out = run_python(py["corrected_code"], tc["inputs"])
            assert tc_out == tc["expected_output"], (
                f"{qs['code']} hidden test #{idx+1} failed: got {tc_out!r}, expected {tc['expected_output']!r}"
            )

        print(
            f"[OK] {qs['code']} ({qs['difficulty'].upper()}): line {target_line} across C/Java/Python -> "
            f"buggy={buggy_out!r}, fixed={fixed_out!r}, hidden_tests={len(r3['hidden_test_cases'])}"
        )

    assert counts == {"easy": 3, "medium": 4, "hard": 3}, f"Unexpected difficulty counts: {counts}"
    print(f"\nAll 10 multi-language question sets verified successfully! Distribution: {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

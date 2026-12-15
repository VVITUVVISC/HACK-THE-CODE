import io
import json
import re
import sys
from contextlib import redirect_stdout
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def build_c_program(concept_id: int) -> tuple[str, str, int, list[dict], dict]:
    if concept_id == 1:  # Addition (+), Line 4
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int a = 15, b = 12;\n'
            '    int total = a - b;\n'
            '    if (total > 20) printf("STAR%d", total * 2);\n'
            '    else printf("LOCKED");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('int total = a - b;', 'int total = a + b;', 1)
        hidden = [
            {'inputs': {'a': 15, 'b': 12}, 'expected_output': 'STAR54'},
            {'inputs': {'a': 14, 'b': 11}, 'expected_output': 'STAR50'},
            {'inputs': {'a': 8, 'b': 9}, 'expected_output': 'LOCKED'},
        ]
        spec = {
            'kind': 'arith_gate',
            'lhs': 'a',
            'rhs': 'b',
            'result_var': 'total',
            'threshold_op': '>',
            'threshold': 20,
            'prefix': 'STAR',
            'mult': 2,
            'fail_output': 'LOCKED',
        }
        return init, fixed, 4, hidden, spec

    if concept_id == 2:  # Subtraction (-), Line 5
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int coins = 50;\n'
            '    int spent = 18;\n'
            '    int left = coins + spent;\n'
            '    if (left < 40) printf("COIN%d", left);\n'
            '    else printf("LOCKED");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('int left = coins + spent;', 'int left = coins - spent;', 1)
        hidden = [
            {'inputs': {'coins': 50, 'spent': 18}, 'expected_output': 'COIN32'},
            {'inputs': {'coins': 45, 'spent': 20}, 'expected_output': 'COIN25'},
            {'inputs': {'coins': 60, 'spent': 10}, 'expected_output': 'LOCKED'},
        ]
        spec = {
            'kind': 'arith_gate',
            'lhs': 'coins',
            'rhs': 'spent',
            'result_var': 'left',
            'threshold_op': '<',
            'threshold': 40,
            'prefix': 'COIN',
            'mult': 1,
            'fail_output': 'LOCKED',
        }
        return init, fixed, 5, hidden, spec

    if concept_id == 3:  # Multiplication (*), Line 5
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int width = 6;\n'
            '    int height = 4;\n'
            '    int area = width + height;\n'
            '    if (area >= 15) printf("GOLD%d", area);\n'
            '    else printf("LOCKED");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('int area = width + height;', 'int area = width * height;', 1)
        hidden = [
            {'inputs': {'width': 6, 'height': 4}, 'expected_output': 'GOLD24'},
            {'inputs': {'width': 5, 'height': 4}, 'expected_output': 'GOLD20'},
            {'inputs': {'width': 3, 'height': 4}, 'expected_output': 'LOCKED'},
        ]
        spec = {
            'kind': 'arith_gate',
            'lhs': 'width',
            'rhs': 'height',
            'result_var': 'area',
            'threshold_op': '>=',
            'threshold': 15,
            'prefix': 'GOLD',
            'mult': 1,
            'fail_output': 'LOCKED',
        }
        return init, fixed, 5, hidden, spec

    if concept_id == 4:  # Greater than (>), Line 4
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int score = 28, goal = 20;\n'
            '    if (score < goal) printf("MOON%d", score + 10);\n'
            '    else printf("RETRY");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('if (score < goal)', 'if (score > goal)', 1)
        hidden = [
            {'inputs': {'score': 28, 'goal': 20}, 'expected_output': 'MOON38'},
            {'inputs': {'score': 25, 'goal': 15}, 'expected_output': 'MOON35'},
            {'inputs': {'score': 10, 'goal': 20}, 'expected_output': 'RETRY'},
        ]
        spec = {
            'kind': 'cmp_if',
            'lhs': 'score',
            'rhs': 'goal',
            'prefix': 'MOON',
            'offset_var': 'score',
            'offset_add': 10,
            'fail_output': 'RETRY',
        }
        return init, fixed, 4, hidden, spec

    if concept_id == 5:  # Less than (<), Line 4
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int time = 12, limit = 15;\n'
            '    if (time > limit) printf("FAST%d", limit - time);\n'
            '    else printf("LATE");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('if (time > limit)', 'if (time < limit)', 1)
        hidden = [
            {'inputs': {'time': 12, 'limit': 15}, 'expected_output': 'FAST3'},
            {'inputs': {'time': 9, 'limit': 15}, 'expected_output': 'FAST6'},
            {'inputs': {'time': 18, 'limit': 15}, 'expected_output': 'LATE'},
        ]
        spec = {
            'kind': 'cmp_diff_if',
            'lhs': 'time',
            'rhs': 'limit',
            'prefix': 'FAST',
            'diff_a': 'limit',
            'diff_b': 'time',
            'fail_output': 'LATE',
        }
        return init, fixed, 4, hidden, spec

    if concept_id == 6:  # Equality comparison (==), Line 5
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int pin = 14;\n'
            '    int key = 14;\n'
            '    if (pin != key) printf("KEY%d", pin + 10);\n'
            '    else printf("DENIED");\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('if (pin != key)', 'if (pin == key)', 1)
        hidden = [
            {'inputs': {'pin': 14, 'key': 14}, 'expected_output': 'KEY24'},
            {'inputs': {'pin': 20, 'key': 20}, 'expected_output': 'KEY30'},
            {'inputs': {'pin': 11, 'key': 14}, 'expected_output': 'DENIED'},
        ]
        spec = {
            'kind': 'cmp_if',
            'lhs': 'pin',
            'rhs': 'key',
            'prefix': 'KEY',
            'offset_var': 'pin',
            'offset_add': 10,
            'fail_output': 'DENIED',
        }
        return init, fixed, 5, hidden, spec

    if concept_id == 7:  # Even number (% 2 == 0), Line 6
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int nums[] = {3, 4, 5, 8};\n'
            '    int sum = 0;\n'
            '    for (int i = 0; i < 4; i++) {\n'
            '        if (nums[i] / 2 == 0) sum += nums[i];\n'
            '    }\n'
            '    printf("EVEN%d", sum);\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('if (nums[i] / 2 == 0)', 'if (nums[i] % 2 == 0)', 1)
        hidden = [
            {'inputs': {'nums': [3, 4, 5, 8]}, 'expected_output': 'EVEN12'},
            {'inputs': {'nums': [2, 7, 6, 9]}, 'expected_output': 'EVEN8'},
            {'inputs': {'nums': [1, 3, 5, 7]}, 'expected_output': 'EVEN0'},
        ]
        spec = {
            'kind': 'even_odd_sum',
            'arr_var': 'nums',
            'prefix': 'EVEN',
            'target_rem': 0,
        }
        return init, fixed, 6, hidden, spec

    if concept_id == 8:  # Odd number (% 2 == 1), Line 6
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int vals[] = {9, 4, 7, 2};\n'
            '    int sum = 0;\n'
            '    for (int i = 0; i < 4; i++) {\n'
            '        if (vals[i] % 2 == 0) sum += vals[i];\n'
            '    }\n'
            '    printf("ODD%d", sum);\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('if (vals[i] % 2 == 0)', 'if (vals[i] % 2 == 1)', 1)
        hidden = [
            {'inputs': {'vals': [9, 4, 7, 2]}, 'expected_output': 'ODD16'},
            {'inputs': {'vals': [3, 6, 5, 8]}, 'expected_output': 'ODD8'},
            {'inputs': {'vals': [2, 4, 6, 8]}, 'expected_output': 'ODD0'},
        ]
        spec = {
            'kind': 'even_odd_sum',
            'arr_var': 'vals',
            'prefix': 'ODD',
            'target_rem': 1,
        }
        return init, fixed, 6, hidden, spec

    if concept_id == 9:  # Loop boundary (<=), Line 5
        init = (
            '#include <stdio.h>\n'
            'int main() {\n'
            '    int n = 5, sum = 0;\n'
            '    int i = 1;\n'
            '    while (i < n) {\n'
            '        sum += i;\n'
            '        i++;\n'
            '    }\n'
            '    printf("SUM%d", sum);\n'
            '    return 0;\n'
            '}'
        )
        fixed = init.replace('while (i < n)', 'while (i <= n)', 1)
        hidden = [
            {'inputs': {'n': 5}, 'expected_output': 'SUM15'},
            {'inputs': {'n': 4}, 'expected_output': 'SUM10'},
            {'inputs': {'n': 6}, 'expected_output': 'SUM21'},
        ]
        spec = {
            'kind': 'loop_sum',
            'limit_var': 'n',
            'prefix': 'SUM',
        }
        return init, fixed, 5, hidden, spec

    # Concept 10: Variable assignment (+=), Line 5
    init = (
        '#include <stdio.h>\n'
        'int main() {\n'
        '    int pts = 10;\n'
        '    int bonus = 15;\n'
        '    pts = bonus;\n'
        '    printf("PTS%d", pts);\n'
        '    return 0;\n'
        '}'
    )
    fixed = init.replace('pts = bonus;', 'pts += bonus;', 1)
    hidden = [
        {'inputs': {'pts': 10, 'bonus': 15}, 'expected_output': 'PTS25'},
        {'inputs': {'pts': 12, 'bonus': 8}, 'expected_output': 'PTS20'},
        {'inputs': {'pts': 20, 'bonus': 14}, 'expected_output': 'PTS34'},
    ]
    spec = {
        'kind': 'var_assign',
        'base_var': 'pts',
        'delta_var': 'bonus',
        'prefix': 'PTS',
    }
    return init, fixed, 5, hidden, spec


def build_java_program(concept_id: int) -> tuple[str, str, int, list[dict], dict]:
    c_init, c_fixed, _, hidden, spec = build_c_program(concept_id)
    if concept_id == 1:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int a = 15, b = 12;\n'
            '        int total = a - b;\n'
            '        if (total > 20) System.out.println("STAR" + (total * 2));\n'
            '        else System.out.println("LOCKED");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('int total = a - b;', 'int total = a + b;', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 2:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int coins = 50;\n'
            '        int spent = 18;\n'
            '        int left = coins + spent;\n'
            '        if (left < 40) System.out.println("COIN" + left);\n'
            '        else System.out.println("LOCKED");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('int left = coins + spent;', 'int left = coins - spent;', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 3:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int width = 6;\n'
            '        int height = 4;\n'
            '        int area = width + height;\n'
            '        if (area >= 15) System.out.println("GOLD" + area);\n'
            '        else System.out.println("LOCKED");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('int area = width + height;', 'int area = width * height;', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 4:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int score = 28, goal = 20;\n'
            '        if (score < goal) System.out.println("MOON" + (score + 10));\n'
            '        else System.out.println("RETRY");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('if (score < goal)', 'if (score > goal)', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 5:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int time = 12, limit = 15;\n'
            '        if (time > limit) System.out.println("FAST" + (limit - time));\n'
            '        else System.out.println("LATE");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('if (time > limit)', 'if (time < limit)', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 6:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int pin = 14;\n'
            '        int key = 14;\n'
            '        if (pin != key) System.out.println("KEY" + (pin + 10));\n'
            '        else System.out.println("DENIED");\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('if (pin != key)', 'if (pin == key)', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 7:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int[] nums = {3, 4, 5, 8};\n'
            '        int sum = 0;\n'
            '        for (int i = 0; i < 4; i++) {\n'
            '            if (nums[i] / 2 == 0) sum += nums[i];\n'
            '        }\n'
            '        System.out.println("EVEN" + sum);\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('if (nums[i] / 2 == 0)', 'if (nums[i] % 2 == 0)', 1)
        return init, fixed, 6, hidden, spec
    if concept_id == 8:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int[] vals = {9, 4, 7, 2};\n'
            '        int sum = 0;\n'
            '        for (int i = 0; i < 4; i++) {\n'
            '            if (vals[i] % 2 == 0) sum += vals[i];\n'
            '        }\n'
            '        System.out.println("ODD" + sum);\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('if (vals[i] % 2 == 0)', 'if (vals[i] % 2 == 1)', 1)
        return init, fixed, 6, hidden, spec
    if concept_id == 9:
        init = (
            'public class Main {\n'
            '    public static void main(String[] args) {\n'
            '        int n = 5, sum = 0;\n'
            '        int i = 1;\n'
            '        while (i < n) {\n'
            '            sum += i;\n'
            '            i++;\n'
            '        }\n'
            '        System.out.println("SUM" + sum);\n'
            '    }\n'
            '}'
        )
        fixed = init.replace('while (i < n)', 'while (i <= n)', 1)
        return init, fixed, 5, hidden, spec

    init = (
        'public class Main {\n'
        '    public static void main(String[] args) {\n'
        '        int pts = 10;\n'
        '        int bonus = 15;\n'
        '        pts = bonus;\n'
        '        System.out.println("PTS" + pts);\n'
        '    }\n'
        '}'
    )
    fixed = init.replace('pts = bonus;', 'pts += bonus;', 1)
    return init, fixed, 5, hidden, spec


def build_python_program(concept_id: int) -> tuple[str, str, int, list[dict], dict]:
    _, _, _, hidden, spec = build_c_program(concept_id)
    if concept_id == 1:
        init = (
            '# Vault Addition Check\n'
            'a = 15\n'
            'b = 12\n'
            'total = a - b\n'
            'if total > 20:\n'
            '    print("STAR" + str(total * 2))\n'
            'else:\n'
            '    print("LOCKED")'
        )
        fixed = init.replace('total = a - b', 'total = a + b', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 2:
        init = (
            '# Coin Balance Check\n'
            '# Fix the spending calculation\n'
            'coins = 50\n'
            'spent = 18\n'
            'left = coins + spent\n'
            'if left < 40:\n'
            '    print("COIN" + str(left))\n'
            'else:\n'
            '    print("LOCKED")'
        )
        fixed = init.replace('left = coins + spent', 'left = coins - spent', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 3:
        init = (
            '# Golden Gate Area\n'
            '# Compute width times height\n'
            'width = 6\n'
            'height = 4\n'
            'area = width + height\n'
            'if area >= 15:\n'
            '    print("GOLD" + str(area))\n'
            'else:\n'
            '    print("LOCKED")'
        )
        fixed = init.replace('area = width + height', 'area = width * height', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 4:
        init = (
            '# Moon Target Check\n'
            'score = 28\n'
            'goal = 20\n'
            'if score < goal:\n'
            '    print("MOON" + str(score + 10))\n'
            'else:\n'
            '    print("RETRY")'
        )
        fixed = init.replace('if score < goal:', 'if score > goal:', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 5:
        init = (
            '# Fast Lap Timer\n'
            'time = 12\n'
            'limit = 15\n'
            'if time > limit:\n'
            '    print("FAST" + str(limit - time))\n'
            'else:\n'
            '    print("LATE")'
        )
        fixed = init.replace('if time > limit:', 'if time < limit:', 1)
        return init, fixed, 4, hidden, spec
    if concept_id == 6:
        init = (
            '# Vault PIN Check\n'
            '# Verify matching PIN\n'
            'pin = 14\n'
            'key = 14\n'
            'if pin != key:\n'
            '    print("KEY" + str(pin + 10))\n'
            'else:\n'
            '    print("DENIED")'
        )
        fixed = init.replace('if pin != key:', 'if pin == key:', 1)
        return init, fixed, 5, hidden, spec
    if concept_id == 7:
        init = (
            '# Even Sum Scanner\n'
            'nums = [3, 4, 5, 8]\n'
            'total = 0\n'
            'for i in range(len(nums)):\n'
            '    val = nums[i]\n'
            '    if val // 2 == 0:\n'
            '        total += val\n'
            'print("EVEN" + str(total))'
        )
        fixed = init.replace('if val // 2 == 0:', 'if val % 2 == 0:', 1)
        return init, fixed, 6, hidden, spec
    if concept_id == 8:
        init = (
            '# Odd Sum Scanner\n'
            'vals = [9, 4, 7, 2]\n'
            'total = 0\n'
            'for i in range(len(vals)):\n'
            '    val = vals[i]\n'
            '    if val % 2 == 0:\n'
            '        total += val\n'
            'print("ODD" + str(total))'
        )
        fixed = init.replace('if val % 2 == 0:', 'if val % 2 == 1:', 1)
        return init, fixed, 6, hidden, spec
    if concept_id == 9:
        init = (
            '# Inclusive Loop Total\n'
            'n = 5\n'
            'total = 0\n'
            'i = 1\n'
            'while i < n:\n'
            '    total += i\n'
            '    i += 1\n'
            'print("SUM" + str(total))'
        )
        fixed = init.replace('while i < n:', 'while i <= n:', 1)
        return init, fixed, 5, hidden, spec

    init = (
        '# Bonus Points Collector\n'
        '# Keep initial points and add bonus\n'
        'pts = 10\n'
        'bonus = 15\n'
        'pts = bonus\n'
        'if pts >= 20:\n'
        '    print("PTS" + str(pts))\n'
        'else:\n'
        '    print("LOCKED")'
    )
    fixed = init.replace('pts = bonus', 'pts += bonus', 1)
    return init, fixed, 5, hidden, spec


CONCEPTS = [
    {
        'id': 1,
        'slug': 'Addition',
        'r1_by_line': {4: ('What is 2 + 2?', 'Add 2 and 2 together.', '4', ['4', 'four', 'line 4'], '2 + 2 = 4.')},
        'r2': (
            'Which arithmetic operator is used to add two numbers?',
            [
                {'label': 'A', 'value': '-', 'display': '- (Subtraction)'},
                {'label': 'B', 'value': '+', 'display': '+ (Addition)'},
                {'label': 'C', 'value': '*', 'display': '* (Multiplication)'},
                {'label': 'D', 'value': '/', 'display': '/ (Division)'},
            ],
            '+',
            ['+', 'plus', 'add', 'addition', 'addition operator', 'b'],
            'Use the addition operator (+).',
            'Look at the symbol shaped like a cross used when adding two numbers.',
            'The + operator computes the sum of two numbers.',
        ),
        'r3_title': 'Fix the Addition Formula',
        'r3_desc': 'This beginner program should ADD a and b together to compute total.\nUse your clues to repair the faulty line, run the code, and enter the output.',
        'r3_hint': 'Replace subtraction (-) with addition (+) on the target line.',
    },
    {
        'id': 2,
        'slug': 'Subtraction',
        'r1_by_line': {5: ('What is 10 divided by 2?', 'Divide 10 equally into 2 groups.', '5', ['5', 'five', 'line 5'], '10 / 2 = 5.')},
        'r2': (
            'Which arithmetic operator subtracts one number from another?',
            [
                {'label': 'A', 'value': '+', 'display': '+ (Addition)'},
                {'label': 'B', 'value': '-', 'display': '- (Subtraction)'},
                {'label': 'C', 'value': '*', 'display': '* (Multiplication)'},
                {'label': 'D', 'value': '%', 'display': '% (Modulo)'},
            ],
            '-',
            ['-', 'minus', 'subtract', 'subtraction', 'subtraction operator', 'b'],
            'Use the subtraction operator (-).',
            'When coins are spent, you take them away from the starting balance.',
            'The - operator subtracts the second value from the first.',
        ),
        'r3_title': 'Fix the Coin Balance',
        'r3_desc': 'An explorer spends coins from a pouch. Fix the single wrong operator so left equals coins minus spent.',
        'r3_hint': 'Change + to - on the line that computes left.',
    },
    {
        'id': 3,
        'slug': 'Multiplication',
        'r1_by_line': {5: ('What is 3 + 2?', 'Add 3 and 2.', '5', ['5', 'five', 'line 5'], '3 + 2 = 5.')},
        'r2': (
            'Which operator multiplies two numbers in programming?',
            [
                {'label': 'A', 'value': '+', 'display': '+ (Addition)'},
                {'label': 'B', 'value': '-', 'display': '- (Subtraction)'},
                {'label': 'C', 'value': '*', 'display': '* (Multiplication)'},
                {'label': 'D', 'value': '/', 'display': '/ (Division)'},
            ],
            '*',
            ['*', 'multiply', 'multiplication', 'multiplication operator', 'times', 'c'],
            'Use the multiplication operator (*).',
            'Programming uses the star (asterisk) symbol instead of × for multiplication.',
            'The * operator multiplies width and height.',
        ),
        'r3_title': 'Fix the Area Calculator',
        'r3_desc': 'The treasure chamber area is width multiplied by height. Repair the broken formula on the faulty line.',
        'r3_hint': 'Replace + with * when computing area.',
    },
    {
        'id': 4,
        'slug': 'Greater Than',
        'r1_by_line': {4: ('What is 6 minus 2?', 'Subtract 2 from 6.', '4', ['4', 'four', 'line 4'], '6 - 2 = 4.')},
        'r2': (
            'Which operator checks whether one number is strictly GREATER than another?',
            [
                {'label': 'A', 'value': '<', 'display': '< (Less Than)'},
                {'label': 'B', 'value': '>', 'display': '> (Greater Than)'},
                {'label': 'C', 'value': '==', 'display': '== (Equal To)'},
                {'label': 'D', 'value': '!=', 'display': '!= (Not Equal)'},
            ],
            '>',
            ['>', 'greater than', 'gt', 'greater', 'greater-than', 'b'],
            'Use the greater-than operator (>).',
            'The wide open side always faces the larger number on the left.',
            'The > operator returns true when score is larger than goal.',
        ),
        'r3_title': 'Fix the Score Gate',
        'r3_desc': 'The player unlocks the MOON vault when score is strictly greater than goal. Repair the comparison.',
        'r3_hint': 'Change < to > in the if condition.',
    },
    {
        'id': 5,
        'slug': 'Less Than',
        'r1_by_line': {4: ('What is 2 × 2?', 'Multiply 2 by 2.', '4', ['4', 'four', 'line 4'], '2 × 2 = 4.')},
        'r2': (
            'Which operator checks whether the left number is LESS than the right number?',
            [
                {'label': 'A', 'value': '>', 'display': '> (Greater Than)'},
                {'label': 'B', 'value': '<', 'display': '< (Less Than)'},
                {'label': 'C', 'value': '==', 'display': '== (Equal To)'},
                {'label': 'D', 'value': '+', 'display': '+ (Addition)'},
            ],
            '<',
            ['<', 'less than', 'lt', 'smaller', 'b'],
            'Use the less-than operator (<).',
            'The pointed arrow points toward the smaller value on the left.',
            'The < operator checks that time is strictly below limit.',
        ),
        'r3_title': 'Fix the Speed Check',
        'r3_desc': 'An explorer earns the FAST bonus when completion time is strictly less than limit. Repair the condition.',
        'r3_hint': 'Change > to < in the if statement.',
    },
    {
        'id': 6,
        'slug': 'Equality Comparison',
        'r1_by_line': {5: ('What is 9 minus 4?', 'Subtract 4 from 9.', '5', ['5', 'five', 'line 5'], '9 - 4 = 5.')},
        'r2': (
            'Which operator checks whether two numbers are EQUAL to each other?',
            [
                {'label': 'A', 'value': '=', 'display': '= (Assignment)'},
                {'label': 'B', 'value': '!=', 'display': '!= (Not Equal)'},
                {'label': 'C', 'value': '==', 'display': '== (Equality Check)'},
                {'label': 'D', 'value': '>', 'display': '> (Greater Than)'},
            ],
            '==',
            ['==', 'equal', 'equals', 'equality', 'double equals', 'c'],
            'Use the equality operator (==).',
            'A single = assigns a variable; comparing two values uses two equals signs.',
            'The == operator checks if pin matches key.',
        ),
        'r3_title': 'Fix the Vault PIN Match',
        'r3_desc': 'The vault should open only when pin equals key. Fix the broken comparison on the faulty line.',
        'r3_hint': 'Change != to == so matching values pass.',
    },
    {
        'id': 7,
        'slug': 'Even Number',
        'r1_by_line': {6: ('What is 3 + 3?', 'Add 3 and 3.', '6', ['6', 'six', 'line 6'], '3 + 3 = 6.')},
        'r2': (
            'Which operator returns the division remainder so we can test if a number is EVEN (n ___ 2 == 0)?',
            [
                {'label': 'A', 'value': '/', 'display': '/ (Division)'},
                {'label': 'B', 'value': '%', 'display': '% (Modulo / Remainder)'},
                {'label': 'C', 'value': '*', 'display': '* (Multiplication)'},
                {'label': 'D', 'value': '+', 'display': '+ (Addition)'},
            ],
            '%',
            ['%', 'modulo', 'modulus', 'mod', 'remainder', 'modulo operator', 'b'],
            'Use the modulo operator (%).',
            'Even numbers have a remainder of 0 when divided by 2.',
            'The % operator computes remainder after division.',
        ),
        'r3_title': 'Fix the Even Sum Scanner',
        'r3_desc': 'This loop must sum ONLY the EVEN numbers in the list. Repair the remainder check on the faulty line.',
        'r3_hint': 'Replace integer division (/ or //) with modulo (%).',
    },
    {
        'id': 8,
        'slug': 'Odd Number',
        'r1_by_line': {6: ('What is 4 + 2?', 'Add 4 and 2.', '6', ['6', 'six', 'line 6'], '4 + 2 = 6.')},
        'r2': (
            'When a positive ODD number is divided by 2, what remainder does n % 2 leave?',
            [
                {'label': 'A', 'value': '0', 'display': '0'},
                {'label': 'B', 'value': '1', 'display': '1'},
                {'label': 'C', 'value': '2', 'display': '2'},
                {'label': 'D', 'value': '3', 'display': '3'},
            ],
            '1',
            ['1', 'one', 'remainder 1', 'b'],
            'Compare the remainder to 1 (% 2 == 1).',
            'Any positive odd integer leaves 1 left over after dividing by 2.',
            'An odd integer satisfies val % 2 == 1.',
        ),
        'r3_title': 'Fix the Odd Sum Scanner',
        'r3_desc': 'This loop must add ONLY the ODD numbers in vals. Right now it checks for even numbers instead.',
        'r3_hint': 'Change the remainder target from 0 to 1.',
    },
    {
        'id': 9,
        'slug': 'Simple Loop Boundary',
        'r1_by_line': {5: ('What is 8 minus 3?', 'Subtract 3 from 8.', '5', ['5', 'five', 'line 5'], '8 - 3 = 5.')},
        'r2': (
            'To make a loop run from 1 UP TO AND INCLUDING n, which comparison should replace < ?',
            [
                {'label': 'A', 'value': '<', 'display': '< (Strictly Less)'},
                {'label': 'B', 'value': '<=', 'display': '<= (Less Than or Equal)'},
                {'label': 'C', 'value': '>', 'display': '> (Greater Than)'},
                {'label': 'D', 'value': '!=', 'display': '!= (Not Equal)'},
            ],
            '<=',
            ['<=', 'less than or equal', 'less than or equal to', 'le', 'b'],
            'Use <= in the while loop boundary.',
            'Using < stops at n - 1; adding = includes n itself.',
            'The <= operator includes the final iteration when i == n.',
        ),
        'r3_title': 'Fix the Loop Boundary',
        'r3_desc': 'The loop should add every integer from 1 through n inclusive (1 + 2 + ... + n), but it stops too early.',
        'r3_hint': 'Change while (i < n) / while i < n: to use <=.',
    },
    {
        'id': 10,
        'slug': 'Variable Assignment',
        'r1_by_line': {5: ('What is 2 + 3?', 'Add 2 and 3.', '5', ['5', 'five', 'line 5'], '2 + 3 = 5.')},
        'r2': (
            'Which compound operator ADDS bonus onto existing pts without erasing pts?',
            [
                {'label': 'A', 'value': '=', 'display': '= (Overwrite Value)'},
                {'label': 'B', 'value': '+=', 'display': '+= (Add and Assign)'},
                {'label': 'C', 'value': '==', 'display': '== (Compare Equal)'},
                {'label': 'D', 'value': '-', 'display': '- (Subtract)'},
            ],
            '+=',
            ['+=', 'plus equals', 'add and assign', 'plus equal', 'b'],
            'Use the add-and-assign operator (+=).',
            'Using plain = overwrites the starting value instead of adding to it.',
            'pts += bonus adds bonus to pts and saves the result in pts.',
        ),
        'r3_title': 'Fix the Score Assignment',
        'r3_desc': 'The explorer already starts with base pts and should ADD bonus to it. Repair the assignment line.',
        'r3_hint': 'Change = to += on the assignment line.',
    },
]


def run_python_code(code: str, overrides: dict | None = None) -> str:
    lines = code.splitlines()
    if overrides:
        new_lines = []
        for line in lines:
            replaced = False
            for k, v in overrides.items():
                if line.lstrip().startswith(f'{k} = '):
                    new_lines.append(f'{k} = {repr(v)}')
                    replaced = True
                    break
            if not replaced:
                new_lines.append(line)
        code = '\n'.join(new_lines)
    env: dict = {}
    buf = io.StringIO()
    with redirect_stdout(buf):
        exec(compile(code, '<easy_verify>', 'exec'), env, env)
    return buf.getvalue().strip()


def build_all_sets() -> list[dict]:
    result = []
    for lang, builder in [('c', build_c_program), ('java', build_java_program), ('python', build_python_program)]:
        for c in CONCEPTS:
            cid = c['id']
            init, fixed, target_line, hidden, spec = builder(cid)
            r1_q, r1_hint, r1_ans, r1_alts, r1_expl = c['r1_by_line'][target_line]
            r2_q, r2_opts, r2_ans, r2_alts, r2_clue, r2_hint, r2_expl = c['r2']
            code = f"{lang.upper()}_EASY_{cid:02d}"
            title_lang = 'C' if lang == 'c' else ('Java' if lang == 'java' else 'Python')

            # Sanity verify line count (5-12 lines) and single faulty line
            init_lines = init.splitlines()
            fixed_lines = fixed.splitlines()
            assert 5 <= len(init_lines) <= 12, f"{code} line count {len(init_lines)} outside 5-12"
            assert len(init_lines) == len(fixed_lines), f"{code} line mismatch"
            diffs = [i + 1 for i, (a, b) in enumerate(zip(init_lines, fixed_lines)) if a != b]
            assert diffs == [target_line], f"{code} diff {diffs} != [{target_line}]"

            expected_out = hidden[0]['expected_output']
            # Ensure expected output never literally appears inside starter code
            assert expected_out not in init, f"{code} starter code exposes {expected_out}"

            if lang == 'python':
                buggy_out = run_python_code(init)
                assert buggy_out != expected_out, f"{code} buggy python output matched {expected_out}"
                for tc in hidden:
                    tc_out = run_python_code(fixed, tc['inputs'])
                    assert tc_out == tc['expected_output'], (
                        f"{code} python hidden test failed: got {tc_out!r}, expected {tc['expected_output']!r}"
                    )

            result.append({
                'code': code,
                'name': f"Easy {cid:02d} ({title_lang}) — {c['slug']}",
                'difficulty': 'easy',
                'programming_language': lang,
                'description': f"Beginner {title_lang} challenge focused on {c['slug']}.",
                'round1': {
                    'title': 'Find the Location',
                    'description': f"{r1_q}\n\nYour answer reveals the faulty line number in Round 3.",
                    'puzzle_payload': {'type': 'easy_logic', 'badge': r1_q},
                    'answer_type': 'number',
                    'correct_answer': r1_ans,
                    'accepted_alternatives': r1_alts,
                    'hint_text': r1_hint,
                    'clue_title': 'CLUE 01 UNLOCKED',
                    'clue_text': f'Investigate Line Number {target_line}.',
                    'explanation': r1_expl,
                },
                'round2': {
                    'title': 'Find the Concept',
                    'description': r2_q,
                    'puzzle_payload': {'type': 'mcq', 'options': r2_opts},
                    'answer_type': 'multiple_choice',
                    'correct_answer': r2_ans,
                    'accepted_alternatives': r2_alts,
                    'hint_text': r2_hint,
                    'clue_title': 'CLUE 02 UNLOCKED',
                    'clue_text': r2_clue,
                    'explanation': r2_expl,
                },
                'round3': {
                    'title': f"{c['r3_title']} ({title_lang})",
                    'description': c['r3_desc'],
                    'initial_code': init,
                    'corrected_code': fixed,
                    'expected_output': expected_out,
                    'target_line_number': target_line,
                    'hint_text': c['r3_hint'],
                    'hidden_test_cases': hidden,
                    'guided_spec': spec,
                },
            })
    return result


def sql_str(v: str | None) -> str:
    if v is None:
        return 'NULL'
    return "'" + v.replace("'", "''") + "'"


def sql_json(v: object) -> str:
    return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"


def emit_sql(sets: list[dict], include_event_bootstrap: bool) -> str:
    lines: list[str] = [
        '-- ============================================================================',
        '-- HACK THE CODE — VVISC × VVIT University',
        '-- 30 Beginner Easy Question Sets (90 Language-Specific Questions: C, Java, Python)',
        '-- Generated and verified from scripts/generate_easy_question_bank.py',
        '-- ============================================================================',
        '',
        'DO $$',
        'DECLARE',
        '  v_event_id UUID;',
        '  v_set_id UUID;',
        '  v_q1_id UUID;',
        '  v_q2_id UUID;',
        '  v_q3_id UUID;',
        'BEGIN',
    ]

    default_rules = [
        'Participants must register with Full Name, Email, Roll Number, and Year of Study before starting.',
        'One wrong submission ends your hunt. Check your answer carefully. Run Code and Hint do not count as submissions.',
        'All three rounds must be completed sequentially; skipping rounds is blocked on the server.',
        'The selected programming language (C, Java, or Python) is locked once Begin the Hunt is clicked.',
        'The 15-minute server-controlled countdown timer continues across page refreshes.',
        'Final debugging solutions are tested against hidden inputs — hardcoded output words fail.',
        'Show the completion confirmation screen to the event coordinator for verification.',
        'Organizer decisions are final.',
    ]
    default_faqs = [
        {
            'q': 'What is Hack the Code?',
            'a': 'Hack the Code is a beginner-friendly VVISC × VVIT University technical treasure hunt in C, Java, or Python. Round 1 reveals the faulty line number, Round 2 reveals the concept, and Round 3 challenges you to fix a short program.',
        },
        {
            'q': 'Do I need advanced programming experience?',
            'a': 'No! All 30 sets are beginner-friendly (basic arithmetic, comparisons, simple loops, and variables), ideal for first-year students.',
        },
        {
            'q': 'What happens if I submit one wrong answer?',
            'a': 'One confirmed wrong submission in any round ends your attempt immediately. Use Run Code (unlimited practice) and Hint before confirming your official answer.',
        },
        {
            'q': 'Can I participate using a mobile phone or laptop?',
            'a': 'Participants are encouraged to bring a laptop, and the interface is fully responsive across desktop and mobile screens.',
        },
    ]

    if include_event_bootstrap:
        lines.append(f"""  INSERT INTO public.events (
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
""")
    else:
        lines.append("  SELECT id INTO v_event_id FROM public.events WHERE is_active = TRUE LIMIT 1;\n")

    lines.append(
        "  -- Deactivate older medium/hard/legacy sets for new attempts while preserving historical records\n"
        "  UPDATE public.question_sets SET is_active = FALSE WHERE code LIKE 'SET_%' OR difficulty <> 'easy';\n"
    )

    for qs in sets:
        r1 = qs['round1']
        r2 = qs['round2']
        r3 = qs['round3']
        lang = qs['programming_language']
        lines.append(f"""  INSERT INTO public.question_sets (code, name, difficulty, description, programming_language, is_active)
  VALUES ({sql_str(qs['code'])}, {sql_str(qs['name'])}, 'easy', {sql_str(qs['description'])}, {sql_str(lang)}, TRUE)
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
    v_set_id, 1, {sql_str(r1['title'])}, {sql_str(r1['description'])}, {sql_json(r1['puzzle_payload'])},
    'number', {sql_str(r1['hint_text'])}, TRUE, {sql_str(lang)}, TRUE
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
    v_q1_id, {sql_str(r1['correct_answer'])}, {sql_json(r1['accepted_alternatives'])},
    {sql_str(r1['clue_title'])}, {sql_str(r1['clue_text'])}, {sql_str(r1['explanation'])}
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
    v_set_id, 2, {sql_str(r2['title'])}, {sql_str(r2['description'])}, {sql_json(r2['puzzle_payload'])},
    'multiple_choice', {sql_str(r2['hint_text'])}, TRUE, {sql_str(lang)}, TRUE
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
    v_q2_id, {sql_str(r2['correct_answer'])}, {sql_json(r2['accepted_alternatives'])},
    {sql_str(r2['clue_title'])}, {sql_str(r2['clue_text'])}, {sql_str(r2['explanation'])}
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
    v_set_id, 3, {sql_str(r3['title'])}, {sql_str(r3['description'])}, {sql_json({'type': 'code_debug'})},
    'code', {sql_str(r3['hint_text'])}, TRUE, {sql_str(r3['initial_code'])},
    {sql_json({lang: {'initial_code': r3['initial_code']}})}, {sql_str(lang)}, TRUE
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
    v_q3_id, {sql_str(r3['expected_output'])}, {sql_json([r3['expected_output'].lower(), r3['expected_output'].upper()])},
    'FINAL TREASURE', {sql_str('Output: ' + r3['expected_output'])},
    {sql_str(f"Fix Line {r3['target_line_number']} to unlock {r3['expected_output']}.")},
    {sql_str(r3['corrected_code'])}, {sql_json({lang: {'corrected_code': r3['corrected_code']}})},
    {sql_str(r3['expected_output'])}, {sql_json(r3['hidden_test_cases'])}, {r3['target_line_number']}, {sql_json(r3['guided_spec'])}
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
""")

    if include_event_bootstrap:
        lines.append(f"""  INSERT INTO public.event_settings (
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
    FALSE, TRUE, '["c","java","python"]'::jsonb, TRUE, {sql_json(default_rules)}, {sql_json(default_faqs)}
  )
  ON CONFLICT (event_id) DO NOTHING;

  INSERT INTO public.announcements (event_id, message, severity, is_active)
  SELECT v_event_id, 'Welcome to HACK THE CODE! Enter your Name, Email, Roll Number & Year, choose C, Java, or Python, and solve all 3 easy rounds!', 'info', TRUE
  WHERE NOT EXISTS (SELECT 1 FROM public.announcements WHERE event_id = v_event_id);
""")
    lines.append('END $$;\n')
    return '\n'.join(lines)


def main() -> int:
    sets = build_all_sets()
    assert len(sets) == 30, f'Expected 30 sets, got {len(sets)}'

    seed_obj = {
        'event': {
            'slug': 'hack-the-code-2026',
            'name': 'HACK THE CODE',
            'organization': 'VVISC',
            'category': 'Intramurals — Technical Event',
            'tagline': 'Find the clues. Crack the code. Unlock the treasure.',
            'secondary_tagline': 'Three rounds. Two clues. One final challenge.',
            'description': 'Hack the Code is a technical event organized by VVISC as part of the VVIT University Intramurals, encouraging students to explore programming, logical reasoning and problem-solving through an interactive digital treasure hunt in C, Java, or Python.',
            'event_date': '2026-12-15',
            'event_time': '10:00 AM IST',
            'timezone': 'Asia/Kolkata',
            'venue': 'VVIT Innovation & Coding Lab',
            'required_equipment': 'Bring your own laptop (BYOL)',
            'programming_language': 'C / Java / Python',
            'participation_mode': 'Individual',
        },
        'default_rules': [
            'Participants must register with Full Name, Email, Roll Number, and Year of Study before starting.',
            'One wrong submission ends your hunt. Check your answer carefully. Run Code and Hint do not count as submissions.',
            'All three rounds must be completed sequentially; skipping rounds is blocked on the server.',
            'The selected programming language (C, Java, or Python) is locked once Begin the Hunt is clicked.',
            'The 15-minute server-controlled countdown timer continues across page refreshes.',
            'Final debugging solutions are tested against hidden inputs — hardcoded output words fail.',
            'Show the completion confirmation screen to the event coordinator for verification.',
            'Organizer decisions are final.',
        ],
        'default_faqs': [
            {
                'q': 'What is Hack the Code?',
                'a': 'Hack the Code is a beginner-friendly VVISC × VVIT University technical treasure hunt in C, Java, or Python. Round 1 reveals the faulty line number, Round 2 reveals the concept, and Round 3 challenges you to fix a short program.',
            },
            {
                'q': 'Do I need advanced programming experience?',
                'a': 'No! All 30 sets are beginner-friendly (basic arithmetic, comparisons, simple loops, and variables), ideal for first-year students.',
            },
            {
                'q': 'What happens if I submit one wrong answer?',
                'a': 'One confirmed wrong submission in any round ends your attempt immediately. Use Run Code (unlimited practice) and Hint before confirming your official answer.',
            },
            {
                'q': 'Can I use Run Code before submitting?',
                'a': 'Yes! You can run and test your Round 3 program as many times as you like before submitting your official final answer.',
            },
        ],
        'question_sets': sets,
    }

    (ROOT / 'supabase' / 'seed_data.json').write_text(json.dumps(seed_obj, indent=2, ensure_ascii=False), encoding='utf-8')
    (ROOT / 'supabase' / 'easy_questions_seed.sql').write_text(emit_sql(sets, include_event_bootstrap=False), encoding='utf-8')
    (ROOT / 'supabase' / 'seed.sql').write_text(emit_sql(sets, include_event_bootstrap=True), encoding='utf-8')

    print('Generated and verified 30 easy sets (90 questions) across C, Java, and Python!')
    print('Updated supabase/seed_data.json, supabase/easy_questions_seed.sql, and supabase/seed.sql.')
    return 0


if __name__ == '__main__':
    sys.exit(main())

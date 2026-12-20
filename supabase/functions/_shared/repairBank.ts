// Private approved puzzle templates. Never import into browser code.
export const repairBank = [
  {
    "id": "C_EASY_01",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int a = 15, b = 12;\n    int total = a - b;\n    if (total > 20) printf(\"STAR%d\", total * 2);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int a = 15, b = 12;\n    int total = a + b;\n    if (total > 20) printf(\"STAR%d\", total * 2);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "reference": "# Vault Addition Check\na = 15\nb = 12\ntotal = a + b\nif total > 20:\n    print(\"STAR\" + str(total * 2))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "C_EASY_02",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int coins = 50;\n    int spent = 18;\n    int left = coins + spent;\n    if (left < 40) printf(\"COIN%d\", left);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int coins = 50;\n    int spent = 18;\n    int left = coins - spent;\n    if (left < 40) printf(\"COIN%d\", left);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "reference": "# Coin Balance Check\n# Fix the spending calculation\ncoins = 50\nspent = 18\nleft = coins - spent\nif left < 40:\n    print(\"COIN\" + str(left))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "C_EASY_03",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int width = 6;\n    int height = 4;\n    int area = width + height;\n    if (area >= 15) printf(\"GOLD%d\", area);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int width = 6;\n    int height = 4;\n    int area = width * height;\n    if (area >= 15) printf(\"GOLD%d\", area);\n    else printf(\"LOCKED\");\n    return 0;\n}",
    "reference": "# Golden Gate Area\n# Compute width times height\nwidth = 6\nheight = 4\narea = width * height\nif area >= 15:\n    print(\"GOLD\" + str(area))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "C_EASY_04",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int score = 28, goal = 20;\n    if (score < goal) printf(\"MOON%d\", score + 10);\n    else printf(\"RETRY\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int score = 28, goal = 20;\n    if (score > goal) printf(\"MOON%d\", score + 10);\n    else printf(\"RETRY\");\n    return 0;\n}",
    "reference": "# Moon Target Check\nscore = 28\ngoal = 20\nif score > goal:\n    print(\"MOON\" + str(score + 10))\nelse:\n    print(\"RETRY\")"
  },
  {
    "id": "C_EASY_05",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int time = 12, limit = 15;\n    if (time > limit) printf(\"FAST%d\", limit - time);\n    else printf(\"LATE\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int time = 12, limit = 15;\n    if (time < limit) printf(\"FAST%d\", limit - time);\n    else printf(\"LATE\");\n    return 0;\n}",
    "reference": "# Fast Lap Timer\ntime = 12\nlimit = 15\nif time < limit:\n    print(\"FAST\" + str(limit - time))\nelse:\n    print(\"LATE\")"
  },
  {
    "id": "C_EASY_06",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int pin = 14;\n    int key = 14;\n    if (pin != key) printf(\"KEY%d\", pin + 10);\n    else printf(\"DENIED\");\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int pin = 14;\n    int key = 14;\n    if (pin == key) printf(\"KEY%d\", pin + 10);\n    else printf(\"DENIED\");\n    return 0;\n}",
    "reference": "# Vault PIN Check\n# Verify matching PIN\npin = 14\nkey = 14\nif pin == key:\n    print(\"KEY\" + str(pin + 10))\nelse:\n    print(\"DENIED\")"
  },
  {
    "id": "C_EASY_07",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int nums[] = {3, 4, 5, 8};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (nums[i] / 2 == 0) sum += nums[i];\n    }\n    printf(\"EVEN%d\", sum);\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int nums[] = {3, 4, 5, 8};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (nums[i] % 2 == 0) sum += nums[i];\n    }\n    printf(\"EVEN%d\", sum);\n    return 0;\n}",
    "reference": "# Even Sum Scanner\nnums = [3, 4, 5, 8]\ntotal = 0\nfor i in range(len(nums)):\n    val = nums[i]\n    if val % 2 == 0:\n        total += val\nprint(\"EVEN\" + str(total))"
  },
  {
    "id": "C_EASY_08",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int vals[] = {9, 4, 7, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (vals[i] % 2 == 0) sum += vals[i];\n    }\n    printf(\"ODD%d\", sum);\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int vals[] = {9, 4, 7, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (vals[i] % 2 == 1) sum += vals[i];\n    }\n    printf(\"ODD%d\", sum);\n    return 0;\n}",
    "reference": "# Odd Sum Scanner\nvals = [9, 4, 7, 2]\ntotal = 0\nfor i in range(len(vals)):\n    val = vals[i]\n    if val % 2 == 1:\n        total += val\nprint(\"ODD\" + str(total))"
  },
  {
    "id": "C_EASY_09",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int n = 5, sum = 0;\n    int i = 1;\n    while (i < n) {\n        sum += i;\n        i++;\n    }\n    printf(\"SUM%d\", sum);\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int n = 5, sum = 0;\n    int i = 1;\n    while (i <= n) {\n        sum += i;\n        i++;\n    }\n    printf(\"SUM%d\", sum);\n    return 0;\n}",
    "reference": "# Inclusive Loop Total\nn = 5\ntotal = 0\ni = 1\nwhile i <= n:\n    total += i\n    i += 1\nprint(\"SUM\" + str(total))"
  },
  {
    "id": "C_EASY_10",
    "language": "c",
    "starter": "#include <stdio.h>\nint main() {\n    int pts = 10;\n    int bonus = 15;\n    pts = bonus;\n    printf(\"PTS%d\", pts);\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main() {\n    int pts = 10;\n    int bonus = 15;\n    pts += bonus;\n    printf(\"PTS%d\", pts);\n    return 0;\n}",
    "reference": "# Bonus Points Collector\n# Keep initial points and add bonus\npts = 10\nbonus = 15\npts += bonus\nif pts >= 20:\n    print(\"PTS\" + str(pts))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "JAVA_EASY_01",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int a = 15, b = 12;\n        int total = a - b;\n        if (total > 20) System.out.println(\"STAR\" + (total * 2));\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int a = 15, b = 12;\n        int total = a + b;\n        if (total > 20) System.out.println(\"STAR\" + (total * 2));\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "reference": "# Vault Addition Check\na = 15\nb = 12\ntotal = a + b\nif total > 20:\n    print(\"STAR\" + str(total * 2))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "JAVA_EASY_02",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int coins = 50;\n        int spent = 18;\n        int left = coins + spent;\n        if (left < 40) System.out.println(\"COIN\" + left);\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int coins = 50;\n        int spent = 18;\n        int left = coins - spent;\n        if (left < 40) System.out.println(\"COIN\" + left);\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "reference": "# Coin Balance Check\n# Fix the spending calculation\ncoins = 50\nspent = 18\nleft = coins - spent\nif left < 40:\n    print(\"COIN\" + str(left))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "JAVA_EASY_03",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int width = 6;\n        int height = 4;\n        int area = width + height;\n        if (area >= 15) System.out.println(\"GOLD\" + area);\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int width = 6;\n        int height = 4;\n        int area = width * height;\n        if (area >= 15) System.out.println(\"GOLD\" + area);\n        else System.out.println(\"LOCKED\");\n    }\n}",
    "reference": "# Golden Gate Area\n# Compute width times height\nwidth = 6\nheight = 4\narea = width * height\nif area >= 15:\n    print(\"GOLD\" + str(area))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "JAVA_EASY_04",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int score = 28, goal = 20;\n        if (score < goal) System.out.println(\"MOON\" + (score + 10));\n        else System.out.println(\"RETRY\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int score = 28, goal = 20;\n        if (score > goal) System.out.println(\"MOON\" + (score + 10));\n        else System.out.println(\"RETRY\");\n    }\n}",
    "reference": "# Moon Target Check\nscore = 28\ngoal = 20\nif score > goal:\n    print(\"MOON\" + str(score + 10))\nelse:\n    print(\"RETRY\")"
  },
  {
    "id": "JAVA_EASY_05",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int time = 12, limit = 15;\n        if (time > limit) System.out.println(\"FAST\" + (limit - time));\n        else System.out.println(\"LATE\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int time = 12, limit = 15;\n        if (time < limit) System.out.println(\"FAST\" + (limit - time));\n        else System.out.println(\"LATE\");\n    }\n}",
    "reference": "# Fast Lap Timer\ntime = 12\nlimit = 15\nif time < limit:\n    print(\"FAST\" + str(limit - time))\nelse:\n    print(\"LATE\")"
  },
  {
    "id": "JAVA_EASY_06",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int pin = 14;\n        int key = 14;\n        if (pin != key) System.out.println(\"KEY\" + (pin + 10));\n        else System.out.println(\"DENIED\");\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int pin = 14;\n        int key = 14;\n        if (pin == key) System.out.println(\"KEY\" + (pin + 10));\n        else System.out.println(\"DENIED\");\n    }\n}",
    "reference": "# Vault PIN Check\n# Verify matching PIN\npin = 14\nkey = 14\nif pin == key:\n    print(\"KEY\" + str(pin + 10))\nelse:\n    print(\"DENIED\")"
  },
  {
    "id": "JAVA_EASY_07",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {3, 4, 5, 8};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (nums[i] / 2 == 0) sum += nums[i];\n        }\n        System.out.println(\"EVEN\" + sum);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {3, 4, 5, 8};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (nums[i] % 2 == 0) sum += nums[i];\n        }\n        System.out.println(\"EVEN\" + sum);\n    }\n}",
    "reference": "# Even Sum Scanner\nnums = [3, 4, 5, 8]\ntotal = 0\nfor i in range(len(nums)):\n    val = nums[i]\n    if val % 2 == 0:\n        total += val\nprint(\"EVEN\" + str(total))"
  },
  {
    "id": "JAVA_EASY_08",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] vals = {9, 4, 7, 2};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (vals[i] % 2 == 0) sum += vals[i];\n        }\n        System.out.println(\"ODD\" + sum);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] vals = {9, 4, 7, 2};\n        int sum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (vals[i] % 2 == 1) sum += vals[i];\n        }\n        System.out.println(\"ODD\" + sum);\n    }\n}",
    "reference": "# Odd Sum Scanner\nvals = [9, 4, 7, 2]\ntotal = 0\nfor i in range(len(vals)):\n    val = vals[i]\n    if val % 2 == 1:\n        total += val\nprint(\"ODD\" + str(total))"
  },
  {
    "id": "JAVA_EASY_09",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int n = 5, sum = 0;\n        int i = 1;\n        while (i < n) {\n            sum += i;\n            i++;\n        }\n        System.out.println(\"SUM\" + sum);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int n = 5, sum = 0;\n        int i = 1;\n        while (i <= n) {\n            sum += i;\n            i++;\n        }\n        System.out.println(\"SUM\" + sum);\n    }\n}",
    "reference": "# Inclusive Loop Total\nn = 5\ntotal = 0\ni = 1\nwhile i <= n:\n    total += i\n    i += 1\nprint(\"SUM\" + str(total))"
  },
  {
    "id": "JAVA_EASY_10",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int pts = 10;\n        int bonus = 15;\n        pts = bonus;\n        System.out.println(\"PTS\" + pts);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int pts = 10;\n        int bonus = 15;\n        pts += bonus;\n        System.out.println(\"PTS\" + pts);\n    }\n}",
    "reference": "# Bonus Points Collector\n# Keep initial points and add bonus\npts = 10\nbonus = 15\npts += bonus\nif pts >= 20:\n    print(\"PTS\" + str(pts))\nelse:\n    print(\"LOCKED\")"
  },
  {
    "id": "SET_A",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    char data[] = \"AXGBYOCZLDWD\";\n    int i;\n    int length = sizeof(data) - 1;\n    for (i = 0; i < length; i++) {\n        if (i / 2 == 2) {\n            printf(\"%c\", data[i]);\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    char data[] = \"AXGBYOCZLDWD\";\n    int i;\n    int length = sizeof(data) - 1;\n    for (i = 0; i < length; i++) {\n        if (i % 3 == 2) {\n            printf(\"%c\", data[i]);\n        }\n    }\n    return 0;\n}",
    "reference": "def unlock_treasure():\n    data = \"AXGBYOCZLDWD\"\n    result = \"\"\n    length = len(data)\n    for i in range(length):\n        character = data[i]\n        if i % 3 == 2:\n            result += character\n    print(result)\n\nunlock_treasure()"
  },
  {
    "id": "SET_A",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        String data = \"AXGBYOCZLDWD\";\n        int length = data.length();\n        String result = \"\";\n        for (int i = 0; i < length; i++) {\n            if (i / 2 == 2) {\n                result += data.charAt(i);\n            }\n        }\n        System.out.println(result);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        String data = \"AXGBYOCZLDWD\";\n        int length = data.length();\n        String result = \"\";\n        for (int i = 0; i < length; i++) {\n            if (i % 3 == 2) {\n                result += data.charAt(i);\n            }\n        }\n        System.out.println(result);\n    }\n}",
    "reference": "def unlock_treasure():\n    data = \"AXGBYOCZLDWD\"\n    result = \"\"\n    length = len(data)\n    for i in range(length):\n        character = data[i]\n        if i % 3 == 2:\n            result += character\n    print(result)\n\nunlock_treasure()"
  },
  {
    "id": "SET_B",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int codes[] = {10, 3, 14, 7, 22, 11, 8, 19};\n    char vault[] = \"ARXUZBQY\";\n    int limit = sizeof(codes) / sizeof(codes[0]);\n    int idx = 0;\n    while (idx < limit) {\n        int val = codes[idx];\n        if (val % 2 == 0) {\n            printf(\"%c\", vault[idx]);\n        }\n        idx++;\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int codes[] = {10, 3, 14, 7, 22, 11, 8, 19};\n    char vault[] = \"ARXUZBQY\";\n    int limit = sizeof(codes) / sizeof(codes[0]);\n    int idx = 0;\n    while (idx < limit) {\n        int val = codes[idx];\n        if (val % 2 == 1) {\n            printf(\"%c\", vault[idx]);\n        }\n        idx++;\n    }\n    return 0;\n}",
    "reference": "def scan_vault():\n    codes = [10, 3, 14, 7, 22, 11, 8, 19]\n    vault = \"ARXUZBQY\"\n    token = \"\"\n    limit = len(codes)\n    idx = 0\n    while idx < limit:\n        val = codes[idx]\n        if val % 2 == 1:\n            token += vault[idx]\n        idx += 1\n    print(token)\n\nscan_vault()"
  },
  {
    "id": "SET_B",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] codes = {10, 3, 14, 7, 22, 11, 8, 19};\n        String vault = \"ARXUZBQY\";\n        String token = \"\";\n        int idx = 0;\n        while (idx < codes.length) {\n            int val = codes[idx];\n            if (val % 2 == 0) {\n                token += vault.charAt(idx);\n            }\n            idx++;\n        }\n        System.out.println(token);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] codes = {10, 3, 14, 7, 22, 11, 8, 19};\n        String vault = \"ARXUZBQY\";\n        String token = \"\";\n        int idx = 0;\n        while (idx < codes.length) {\n            int val = codes[idx];\n            if (val % 2 == 1) {\n                token += vault.charAt(idx);\n            }\n            idx++;\n        }\n        System.out.println(token);\n    }\n}",
    "reference": "def scan_vault():\n    codes = [10, 3, 14, 7, 22, 11, 8, 19]\n    vault = \"ARXUZBQY\"\n    token = \"\"\n    limit = len(codes)\n    idx = 0\n    while idx < limit:\n        val = codes[idx]\n        if val % 2 == 1:\n            token += vault[idx]\n        idx += 1\n    print(token)\n\nscan_vault()"
  },
  {
    "id": "SET_C",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 8, 10, 12, 15, 16};\n    char letters[] = \"JXAIVBA\";\n    int count = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < count; i++) {\n        int current = nums[i];\n        int divisor = 4;\n        if (current / divisor == 1) {\n            printf(\"%c\", letters[i]);\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 8, 10, 12, 15, 16};\n    char letters[] = \"JXAIVBA\";\n    int count = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < count; i++) {\n        int current = nums[i];\n        int divisor = 4;\n        if (current % divisor == 0) {\n            printf(\"%c\", letters[i]);\n        }\n    }\n    return 0;\n}",
    "reference": "def decode_cipher():\n    nums = [4, 7, 8, 10, 12, 15, 16]\n    letters = \"JXAIVBA\"\n    key = \"\"\n    divisor = 4\n    total = len(nums)\n    for i in range(total):\n        current = nums[i]\n        ch = letters[i]\n        if current % divisor == 0:\n            key += ch\n    print(key)\n\ndecode_cipher()"
  },
  {
    "id": "SET_C",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 8, 10, 12, 15, 16};\n        String letters = \"JXAIVBA\";\n        String key = \"\";\n        int divisor = 4;\n        for (int i = 0; i < nums.length; i++) {\n            int current = nums[i];\n            int step = i;\n            if (current / divisor == 1) {\n                key += letters.charAt(step);\n            }\n        }\n        System.out.println(key);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 8, 10, 12, 15, 16};\n        String letters = \"JXAIVBA\";\n        String key = \"\";\n        int divisor = 4;\n        for (int i = 0; i < nums.length; i++) {\n            int current = nums[i];\n            int step = i;\n            if (current % divisor == 0) {\n                key += letters.charAt(step);\n            }\n        }\n        System.out.println(key);\n    }\n}",
    "reference": "def decode_cipher():\n    nums = [4, 7, 8, 10, 12, 15, 16]\n    letters = \"JXAIVBA\"\n    key = \"\"\n    divisor = 4\n    total = len(nums)\n    for i in range(total):\n        current = nums[i]\n        ch = letters[i]\n        if current % divisor == 0:\n            key += ch\n    print(key)\n\ndecode_cipher()"
  },
  {
    "id": "SET_D",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    char grid[] = \"ABCNZXOYZDXYEPQR\";\n    int size = 4;\n    int r, c;\n    for (r = 0; r < size; r++) {\n        for (c = 0; c < size; c++) {\n            int sum = r + c;\n            int idx = r * size + c;\n            char cell = grid[idx];\n            if (sum / 4 == 3) {\n                printf(\"%c\", cell);\n            }\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    char grid[] = \"ABCNZXOYZDXYEPQR\";\n    int size = 4;\n    int r, c;\n    for (r = 0; r < size; r++) {\n        for (c = 0; c < size; c++) {\n            int sum = r + c;\n            int idx = r * size + c;\n            char cell = grid[idx];\n            if (sum % 4 == 3) {\n                printf(\"%c\", cell);\n            }\n        }\n    }\n    return 0;\n}",
    "reference": "def beacon_scan():\n    grid = \"ABCNZXOYZDXYEPQR\"\n    size = 4\n    out = \"\"\n    for r in range(size):\n        for c in range(size):\n            total = r + c\n            idx = r * size + c\n            cell = grid[idx]\n            pos = idx\n            if total % 4 == 3:\n                out += grid[pos]\n    print(out)\n\nbeacon_scan()"
  },
  {
    "id": "SET_D",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        String grid = \"ABCNZXOYZDXYEPQR\";\n        int size = 4;\n        String out = \"\";\n        for (int r = 0; r < size; r++) {\n            for (int c = 0; c < size; c++) {\n                int sum = r + c;\n                int idx = r * size + c;\n                char cell = grid.charAt(idx);\n                if (sum / 4 == 3) {\n                    out += cell;\n                }\n            }\n        }\n        System.out.println(out);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        String grid = \"ABCNZXOYZDXYEPQR\";\n        int size = 4;\n        String out = \"\";\n        for (int r = 0; r < size; r++) {\n            for (int c = 0; c < size; c++) {\n                int sum = r + c;\n                int idx = r * size + c;\n                char cell = grid.charAt(idx);\n                if (sum % 4 == 3) {\n                    out += cell;\n                }\n            }\n        }\n        System.out.println(out);\n    }\n}",
    "reference": "def beacon_scan():\n    grid = \"ABCNZXOYZDXYEPQR\"\n    size = 4\n    out = \"\"\n    for r in range(size):\n        for c in range(size):\n            total = r + c\n            idx = r * size + c\n            cell = grid[idx]\n            pos = idx\n            if total % 4 == 3:\n                out += grid[pos]\n    print(out)\n\nbeacon_scan()"
  },
  {
    "id": "SET_E",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    char text[] = \"XRBACTDS\";\n    int n = sizeof(text) - 1;\n    int i;\n    for (i = n - 1; i >= 0; i--) {\n        char ch = text[i];\n        int valid = ch >= 'A' && ch <= 'Z';\n        int step = 2;\n        int pos = i;\n        if (valid) {\n            if (pos % step == 0) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    char text[] = \"XRBACTDS\";\n    int n = sizeof(text) - 1;\n    int i;\n    for (i = n - 1; i >= 0; i--) {\n        char ch = text[i];\n        int valid = ch >= 'A' && ch <= 'Z';\n        int step = 2;\n        int pos = i;\n        if (valid) {\n            if (pos % step == 1) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "reference": "def mirror_decode():\n    text = \"XRBACTDS\"\n    n = len(text)\n    res = \"\"\n    for i in range(n - 1, -1, -1):\n        ch = text[i]\n        valid = \"A\" <= ch <= \"Z\"\n        step = 2\n        pos = i\n        dummy = ch\n        if valid:\n            if pos % step == 1:\n                res += dummy\n    print(res)\n\nmirror_decode()"
  },
  {
    "id": "SET_E",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        String text = \"XRBACTDS\";\n        int n = text.length();\n        String res = \"\";\n        for (int i = n - 1; i >= 0; i--) {\n            char ch = text.charAt(i);\n            boolean valid = ch >= 'A' && ch <= 'Z';\n            int step = 2;\n            int pos = i;\n            if (valid) {\n                if (pos % step == 0) {\n                    res += ch;\n                }\n            }\n        }\n        System.out.println(res);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        String text = \"XRBACTDS\";\n        int n = text.length();\n        String res = \"\";\n        for (int i = n - 1; i >= 0; i--) {\n            char ch = text.charAt(i);\n            boolean valid = ch >= 'A' && ch <= 'Z';\n            int step = 2;\n            int pos = i;\n            if (valid) {\n                if (pos % step == 1) {\n                    res += ch;\n                }\n            }\n        }\n        System.out.println(res);\n    }\n}",
    "reference": "def mirror_decode():\n    text = \"XRBACTDS\"\n    n = len(text)\n    res = \"\"\n    for i in range(n - 1, -1, -1):\n        ch = text[i]\n        valid = \"A\" <= ch <= \"Z\"\n        step = 2\n        pos = i\n        dummy = ch\n        if valid:\n            if pos % step == 1:\n                res += dummy\n    print(res)\n\nmirror_decode()"
  },
  {
    "id": "SET_F",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int signals[] = {10, 17, 14, 24, 3, 31, 38, 21};\n    char labels[] = \"XLAOBCKZ\";\n    int n = sizeof(signals) / sizeof(signals[0]);\n    int i;\n    for (i = 0; i < n; i++) {\n        int v = signals[i];\n        char ch = labels[i];\n        if (v > 10 || v % 7 == 3) {\n            printf(\"%c\", ch);\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int signals[] = {10, 17, 14, 24, 3, 31, 38, 21};\n    char labels[] = \"XLAOBCKZ\";\n    int n = sizeof(signals) / sizeof(signals[0]);\n    int i;\n    for (i = 0; i < n; i++) {\n        int v = signals[i];\n        char ch = labels[i];\n        if (v > 10 && v % 7 == 3) {\n            printf(\"%c\", ch);\n        }\n    }\n    return 0;\n}",
    "reference": "def dual_gate():\n    signals = [10, 17, 14, 24, 3, 31, 38, 21]\n    labels = \"XLAOBCKZ\"\n    key = \"\"\n    mod = 7\n    for i in range(len(signals)):\n        v = signals[i]\n        ch = labels[i]\n        thresh = 10\n        if v > thresh and v % mod == 3:\n            key += ch\n    print(key)\n\ndual_gate()"
  },
  {
    "id": "SET_F",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] signals = {10, 17, 14, 24, 3, 31, 38, 21};\n        String labels = \"XLAOBCKZ\";\n        String key = \"\";\n        for (int i = 0; i < signals.length; i++) {\n            int v = signals[i];\n            char ch = labels.charAt(i);\n            int mod = 7;\n            if (v > 10 || v % mod == 3) {\n                key += ch;\n            }\n        }\n        System.out.println(key);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] signals = {10, 17, 14, 24, 3, 31, 38, 21};\n        String labels = \"XLAOBCKZ\";\n        String key = \"\";\n        for (int i = 0; i < signals.length; i++) {\n            int v = signals[i];\n            char ch = labels.charAt(i);\n            int mod = 7;\n            if (v > 10 && v % mod == 3) {\n                key += ch;\n            }\n        }\n        System.out.println(key);\n    }\n}",
    "reference": "def dual_gate():\n    signals = [10, 17, 14, 24, 3, 31, 38, 21]\n    labels = \"XLAOBCKZ\"\n    key = \"\"\n    mod = 7\n    for i in range(len(signals)):\n        v = signals[i]\n        ch = labels[i]\n        thresh = 10\n        if v > thresh and v % mod == 3:\n            key += ch\n    print(key)\n\ndual_gate()"
  },
  {
    "id": "SET_G",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 9, 11, 15, 13, 21, 17};\n    char tags[] = \"XAZPVEBX\";\n    int len = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < len; i++) {\n        int val = nums[i];\n        int isPrime = val >= 2 ? 1 : 0;\n        int d;\n        for (d = 2; d < val; d++) {\n            if (val / d == 0) {\n                isPrime = 0;\n                break;\n            }\n        }\n        if (isPrime) printf(\"%c\", tags[i]);\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int nums[] = {4, 7, 9, 11, 15, 13, 21, 17};\n    char tags[] = \"XAZPVEBX\";\n    int len = sizeof(nums) / sizeof(nums[0]);\n    int i;\n    for (i = 0; i < len; i++) {\n        int val = nums[i];\n        int isPrime = val >= 2 ? 1 : 0;\n        int d;\n        for (d = 2; d < val; d++) {\n            if (val % d == 0) {\n                isPrime = 0;\n                break;\n            }\n        }\n        if (isPrime) printf(\"%c\", tags[i]);\n    }\n    return 0;\n}",
    "reference": "def prime_filter():\n    nums = [4, 7, 9, 11, 15, 13, 21, 17]\n    tags = \"XAZPVEBX\"\n    word = \"\"\n    for i in range(len(nums)):\n        val = nums[i]\n        is_prime = val >= 2\n        d = 2\n        while d < val:\n            q = val\n            step = 1\n            if q % d == 0:\n                is_prime = False\n                break\n            d += step\n        if is_prime:\n            word += tags[i]\n    print(word)\n\nprime_filter()"
  },
  {
    "id": "SET_G",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 9, 11, 15, 13, 21, 17};\n        String tags = \"XAZPVEBX\";\n        String word = \"\";\n        for (int i = 0; i < nums.length; i++) {\n            int val = nums[i];\n            boolean isPrime = val >= 2;\n            int limit = val;\n            for (int d = 2; d < limit; d++) {\n                int q = val;\n                if (q / d == 0) {\n                    isPrime = false;\n                    break;\n                }\n            }\n            if (isPrime) word += tags.charAt(i);\n        }\n        System.out.println(word);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] nums = {4, 7, 9, 11, 15, 13, 21, 17};\n        String tags = \"XAZPVEBX\";\n        String word = \"\";\n        for (int i = 0; i < nums.length; i++) {\n            int val = nums[i];\n            boolean isPrime = val >= 2;\n            int limit = val;\n            for (int d = 2; d < limit; d++) {\n                int q = val;\n                if (q % d == 0) {\n                    isPrime = false;\n                    break;\n                }\n            }\n            if (isPrime) word += tags.charAt(i);\n        }\n        System.out.println(word);\n    }\n}",
    "reference": "def prime_filter():\n    nums = [4, 7, 9, 11, 15, 13, 21, 17]\n    tags = \"XAZPVEBX\"\n    word = \"\"\n    for i in range(len(nums)):\n        val = nums[i]\n        is_prime = val >= 2\n        d = 2\n        while d < val:\n            q = val\n            step = 1\n            if q % d == 0:\n                is_prime = False\n                break\n            d += step\n        if is_prime:\n            word += tags[i]\n    print(word)\n\nprime_filter()"
  },
  {
    "id": "SET_H",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int packets[] = {3, 4, 3, 2, 4, 1, 5, 6};\n    char chars[] = \"XSBYZNCQ\";\n    int n = sizeof(packets) / sizeof(packets[0]);\n    int total = 0;\n    int i;\n    for (i = 0; i < n; i++) {\n        int delta = packets[i];\n        if (delta > 0) {\n            total += delta;\n            char ch = chars[i];\n            if (total % 5 == 0) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int packets[] = {3, 4, 3, 2, 4, 1, 5, 6};\n    char chars[] = \"XSBYZNCQ\";\n    int n = sizeof(packets) / sizeof(packets[0]);\n    int total = 0;\n    int i;\n    for (i = 0; i < n; i++) {\n        int delta = packets[i];\n        if (delta > 0) {\n            total += delta;\n            char ch = chars[i];\n            if (total % 5 == 2) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "reference": "def acc_vault():\n    packets = [3, 4, 3, 2, 4, 1, 5, 6]\n    chars = \"XSBYZNCQ\"\n    acc = \"\"\n    total = 0\n    gate = 5\n    for i in range(len(packets)):\n        delta = packets[i]\n        if delta > 0:\n            total += delta\n            ch = chars[i]\n            cur = total\n            if cur % gate == 2:\n                acc += ch\n    print(acc)\n\nacc_vault()"
  },
  {
    "id": "SET_H",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] packets = {3, 4, 3, 2, 4, 1, 5, 6};\n        String chars = \"XSBYZNCQ\";\n        String acc = \"\";\n        int total = 0;\n        for (int i = 0; i < packets.length; i++) {\n            int delta = packets[i];\n            if (delta > 0) {\n                total += delta;\n                char ch = chars.charAt(i);\n                int gate = 5;\n                if (total % gate == 0) {\n                    acc += ch;\n                }\n            }\n        }\n        System.out.println(acc);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] packets = {3, 4, 3, 2, 4, 1, 5, 6};\n        String chars = \"XSBYZNCQ\";\n        String acc = \"\";\n        int total = 0;\n        for (int i = 0; i < packets.length; i++) {\n            int delta = packets[i];\n            if (delta > 0) {\n                total += delta;\n                char ch = chars.charAt(i);\n                int gate = 5;\n                if (total % gate == 2) {\n                    acc += ch;\n                }\n            }\n        }\n        System.out.println(acc);\n    }\n}",
    "reference": "def acc_vault():\n    packets = [3, 4, 3, 2, 4, 1, 5, 6]\n    chars = \"XSBYZNCQ\"\n    acc = \"\"\n    total = 0\n    gate = 5\n    for i in range(len(packets)):\n        delta = packets[i]\n        if delta > 0:\n            total += delta\n            ch = chars[i]\n            cur = total\n            if cur % gate == 2:\n                acc += ch\n    print(acc)\n\nacc_vault()"
  },
  {
    "id": "SET_I",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    int flags[] = {2, 6, 1, 12, 8, 5, 3, 14};\n    char stream[] = \"ZBAYOTKE\";\n    int count = sizeof(flags) / sizeof(flags[0]);\n    int mask = 4;\n    int i;\n    for (i = 0; i < count; i++) {\n        int f = flags[i];\n        char ch = stream[i];\n        int active = ch != '\\0';\n        int bits = f;\n        if (active) {\n            if ((bits | mask) == mask) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    int flags[] = {2, 6, 1, 12, 8, 5, 3, 14};\n    char stream[] = \"ZBAYOTKE\";\n    int count = sizeof(flags) / sizeof(flags[0]);\n    int mask = 4;\n    int i;\n    for (i = 0; i < count; i++) {\n        int f = flags[i];\n        char ch = stream[i];\n        int active = ch != '\\0';\n        int bits = f;\n        if (active) {\n            if ((bits & mask) == mask) {\n                printf(\"%c\", ch);\n            }\n        }\n    }\n    return 0;\n}",
    "reference": "def decode_flags():\n    flags = [2, 6, 1, 12, 8, 5, 3, 14]\n    stream = \"ZBAYOTKE\"\n    mask = 4\n    decoded = \"\"\n    for i in range(len(flags)):\n        f = flags[i]\n        ch = stream[i]\n        active = ch >= \"A\"\n        bits = f\n        if active:\n            check = mask\n            target = check\n            if (bits & check) == target:\n                decoded += ch\n    print(decoded)\n\ndecode_flags()"
  },
  {
    "id": "SET_I",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        int[] flags = {2, 6, 1, 12, 8, 5, 3, 14};\n        String stream = \"ZBAYOTKE\";\n        int mask = 4;\n        String decoded = \"\";\n        for (int i = 0; i < flags.length; i++) {\n            int f = flags[i];\n            char ch = stream.charAt(i);\n            boolean active = ch >= 'A';\n            int bits = f;\n            if (active) {\n                int check = mask;\n                if ((bits | check) == check) {\n                    decoded += ch;\n                }\n            }\n        }\n        System.out.println(decoded);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        int[] flags = {2, 6, 1, 12, 8, 5, 3, 14};\n        String stream = \"ZBAYOTKE\";\n        int mask = 4;\n        String decoded = \"\";\n        for (int i = 0; i < flags.length; i++) {\n            int f = flags[i];\n            char ch = stream.charAt(i);\n            boolean active = ch >= 'A';\n            int bits = f;\n            if (active) {\n                int check = mask;\n                if ((bits & check) == check) {\n                    decoded += ch;\n                }\n            }\n        }\n        System.out.println(decoded);\n    }\n}",
    "reference": "def decode_flags():\n    flags = [2, 6, 1, 12, 8, 5, 3, 14]\n    stream = \"ZBAYOTKE\"\n    mask = 4\n    decoded = \"\"\n    for i in range(len(flags)):\n        f = flags[i]\n        ch = stream[i]\n        active = ch >= \"A\"\n        bits = f\n        if active:\n            check = mask\n            target = check\n            if (bits & check) == target:\n                decoded += ch\n    print(decoded)\n\ndecode_flags()"
  },
  {
    "id": "SET_J",
    "language": "c",
    "starter": "#include <stdio.h>\nint main(void) {\n    char matrix[] = \"ABCCOXZYXRDQWXEZ\";\n    int rows = 4;\n    int cols = 4;\n    int r, c;\n    for (r = 0; r < rows; r++) {\n        for (c = 0; c < cols; c++) {\n            int score = r * 3 + c;\n            int idx = r * cols + c;\n            char ch = matrix[idx];\n            if (idx < 16) {\n                int band = 4;\n                if (score / band == 3) {\n                    printf(\"%c\", ch);\n                }\n            }\n        }\n    }\n    return 0;\n}",
    "repair": "#include <stdio.h>\nint main(void) {\n    char matrix[] = \"ABCCOXZYXRDQWXEZ\";\n    int rows = 4;\n    int cols = 4;\n    int r, c;\n    for (r = 0; r < rows; r++) {\n        for (c = 0; c < cols; c++) {\n            int score = r * 3 + c;\n            int idx = r * cols + c;\n            char ch = matrix[idx];\n            if (idx < 16) {\n                int band = 4;\n                if (score % band == 3) {\n                    printf(\"%c\", ch);\n                }\n            }\n        }\n    }\n    return 0;\n}",
    "reference": "def unlock_helix():\n    matrix = \"ABCCOXZYXRDQWXEZ\"\n    rows = 4\n    cols = 4\n    treasure = \"\"\n    for r in range(rows):\n        for c in range(cols):\n            score = r * 3 + c\n            idx = r * cols + c\n            ch = matrix[idx]\n            if idx < 16:\n                band = 4\n                pos = idx\n                if score % band == 3:\n                    treasure += matrix[pos]\n    print(treasure)\n\nunlock_helix()"
  },
  {
    "id": "SET_J",
    "language": "java",
    "starter": "public class Main {\n    public static void main(String[] args) {\n        String matrix = \"ABCCOXZYXRDQWXEZ\";\n        int rows = 4;\n        int cols = 4;\n        String treasure = \"\";\n        for (int r = 0; r < rows; r++) {\n            for (int c = 0; c < cols; c++) {\n                int score = r * 3 + c;\n                int idx = r * cols + c;\n                char ch = matrix.charAt(idx);\n                if (idx < 16) {\n                    int band = 4;\n                    if (score / band == 3) {\n                        treasure += ch;\n                    }\n                }\n            }\n        }\n        System.out.println(treasure);\n    }\n}",
    "repair": "public class Main {\n    public static void main(String[] args) {\n        String matrix = \"ABCCOXZYXRDQWXEZ\";\n        int rows = 4;\n        int cols = 4;\n        String treasure = \"\";\n        for (int r = 0; r < rows; r++) {\n            for (int c = 0; c < cols; c++) {\n                int score = r * 3 + c;\n                int idx = r * cols + c;\n                char ch = matrix.charAt(idx);\n                if (idx < 16) {\n                    int band = 4;\n                    if (score % band == 3) {\n                        treasure += ch;\n                    }\n                }\n            }\n        }\n        System.out.println(treasure);\n    }\n}",
    "reference": "def unlock_helix():\n    matrix = \"ABCCOXZYXRDQWXEZ\"\n    rows = 4\n    cols = 4\n    treasure = \"\"\n    for r in range(rows):\n        for c in range(cols):\n            score = r * 3 + c\n            idx = r * cols + c\n            ch = matrix[idx]\n            if idx < 16:\n                band = 4\n                pos = idx\n                if score % band == 3:\n                    treasure += matrix[pos]\n    print(treasure)\n\nunlock_helix()"
  }
];

# data.js で pre: 1 のまま公開日を迎えている作品の画像（中身はたすき入り）を、aws s3 sync の --exclude として出す。
# 1行に1つの引数。r2-sync.yml が読む。
import re
import sys
from datetime import datetime, timedelta, timezone

today = sys.argv[1] if len(sys.argv) > 1 else (datetime.now(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")
for blk in re.findall(r"\{[^{}]*\bpre: 1\b[^{}]*\}", open("data.js", encoding="utf-8").read()):
    m = re.search(r'\bopen: "(\d{4}-\d{2}-\d{2})"', blk)
    if m and m.group(1) <= today:
        for k in ("file", "sample", "answer"):
            f = re.search(r"\b" + k + r': "([^"]+)"', blk)
            if f:
                print("--exclude")
                print(f.group(1))

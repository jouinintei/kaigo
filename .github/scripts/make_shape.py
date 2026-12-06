# 「作品写真」ページで、撮った写真に似た塗り絵を候補に出すための「線の配置」の一覧を作って R2 の search/shape.json に置く。
# 各塗り絵を縦横 14×20（横向きは 20×14）のマスに分け、マスごとの線の濃さを 0〜255 にしたもの。
# 画像は images/ にあればそれを、なければ R2 の thumbs_s/ を使う。
import base64
import io
import json
import os
import re

import boto3
import numpy as np
from botocore.config import Config
from PIL import Image

GW, GH, CELL = 14, 20, 8
BUCKET = os.environ["R2_BUCKET"]
s3 = boto3.client(
    "s3",
    endpoint_url=os.environ["R2_ENDPOINT"],
    aws_access_key_id=os.environ["AWS_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["AWS_SECRET_ACCESS_KEY"],
    region_name="auto",
    config=Config(request_checksum_calculation="when_required", response_checksum_validation="when_required"),
)


def feat(im):
    im = im.convert("L")
    land = im.width > im.height
    gw, gh = (GH, GW) if land else (GW, GH)
    a = np.asarray(im.resize((gw * CELL, gh * CELL), Image.BOX), dtype=np.float32)
    d = np.clip((200.0 - a) / 200.0, 0, 1)
    g = d.reshape(gh, CELL, gw, CELL).mean(axis=(1, 3))
    p = np.pad(g, 1, mode="edge")
    g = sum(p[1 + dy:1 + dy + gh, 1 + dx:1 + dx + gw] * (2 if dx == 0 and dy == 0 else 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 10.0
    z = (g - g.mean()) / (g.std() + 1e-6)
    q = np.clip(np.round(z * 40 + 128), 0, 255).astype(np.uint8)
    return ("L" if land else "P"), base64.b64encode(q.tobytes()).decode()


src = open("data.js", encoding="utf-8").read()
out, miss = {}, 0
for blk in re.findall(r"\{[^{}]*?file: \"[^\"]+\"[^{}]*\}", src):
    if re.search(r'kind: "', blk):
        continue
    f = re.search(r'file: "([^"]+)"', blk).group(1)
    im = None
    if os.path.exists("images/" + f):
        try:
            im = Image.open("images/" + f)
        except Exception:
            im = None
    if im is None:
        try:
            im = Image.open(io.BytesIO(s3.get_object(Bucket=BUCKET, Key="thumbs_s/" + f + ".jpg")["Body"].read()))
        except Exception:
            miss += 1
            continue
    try:
        out[f] = feat(im)
    except Exception:
        miss += 1
body = json.dumps({"v": 1, "g": [GW, GH], "items": out}, ensure_ascii=False, separators=(",", ":")).encode()
s3.put_object(Bucket=BUCKET, Key="search/shape.json", Body=body, ContentType="application/json; charset=utf-8", CacheControl="public, max-age=3600")
print(f"::notice::shape {len(out)} items (missing {miss}), {len(body)//1024}KB")

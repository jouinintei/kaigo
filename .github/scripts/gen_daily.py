# gen_daily.py — 「つくる」で作られたプリントを、1日の終わりにまとめてシリーズへ足す
#
#  1. サイトの /api/nougen?t=種類 ・ /api/keisan?op=種類 から、その日の候補を読む
#  2. 終わった日（日本時間で今日より前）ごとに、種類ごとに最大10枚を選ぶ
#     （初級・中級・上級などの難しさが、なるべくばらけるように順番に選ぶ）
#  3. gen/nougen/種類.json ・ gen/keisan/種類.json に足す（済んだ日は days に記録し、二度とやらない）
#  4. 枚数を gen/count.js に書く（ページの枚数・タブ・ページ名がすべてここから出る）
#
#  何度走らせても、済んだ日は何もしない。
import json, os, sys, time, urllib.request, datetime as D

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.environ.get("GEN_SRC", "https://rekupuri.com")
DAY_MAX = 10
NG = ["tenzu", "meiro", "sudoku", "kigou", "kigoujo", "juu", "chigau", "kotoba", "cross", "angou", "michi", "tanjou", "tokei", "okaimono", "jikan", "cal", "tsugi", "ana", "suuji"]
KS = ["a", "s", "m", "d", "as", "mk"]
JST = D.timezone(D.timedelta(hours=9))
today = os.environ.get("GEN_TODAY") or D.datetime.now(JST).strftime("%Y-%m-%d")

def jday(v):
    try: return D.datetime.fromisoformat(str(v).replace("Z", "+00:00")).astimezone(JST).strftime("%Y-%m-%d")
    except Exception: return ""

def pool(kind, k):
    if not SRC.startswith("http"):
        p = os.path.join(SRC, kind, k + ".json")
        return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else []
    u = SRC + ("/api/nougen?t=" if kind == "nougen" else "/api/keisan?op=") + k + "&_=" + str(int(time.time()))
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "rekupuri-gen-daily"}), timeout=30) as r:
                j = json.load(r)
            if j.get("ok") is False: raise RuntimeError("api not ok")
            return j.get("items") or []
        except Exception as e:
            err = e; time.sleep(3)
    raise RuntimeError(f"{kind}/{k}: {err}")

def pub(kind, it):
    keys = ["id", "t2", "t", "lv", "o", "s"] if kind == "nougen" else ["id", "t", "op", "lv", "ct", "ti", "qs"]
    return {k: it.get(k) for k in keys if it.get(k) is not None}

def same(kind, a, b):
    if kind == "nougen": return (a.get("t"), str(a.get("lv")), a.get("o") or "", a.get("s")) == (b.get("t"), str(b.get("lv")), b.get("o") or "", b.get("s"))
    return json.dumps(a.get("qs")) == json.dumps(b.get("qs"))

def tkey(kind, it): return it.get("t2") if kind == "nougen" else it.get("t")

def lvkey(v):
    try: return (0, float(v))
    except Exception: return (1, str(v))

def pick(cands, n):
    # 難しさごとに分けて、1枚ずつ順番に取る（各難しさの中は作られた順）
    by = {}
    for c in cands: by.setdefault(str(c.get("lv")), []).append(c)
    order = sorted(by, key=lvkey); out = []
    while len(out) < n and any(by[l] for l in order):
        for l in order:
            if by[l] and len(out) < n: out.append(by[l].pop(0))
    return out

changed = []; counts = {"ng": {}, "ks": {}}; failed = []
for kind, keys, ck in (("nougen", NG, "ng"), ("keisan", KS, "ks")):
    for k in keys:
        path = os.path.join(ROOT, "gen", kind, k + ".json")
        cur = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {"days": [], "items": []}
        done = set(cur.get("days") or []); items = cur.get("items") or []
        try: P = pool(kind, k)
        except Exception as e:
            failed.append(str(e)); P = None
        if P is not None:
            have = {x.get("id") for x in items}
            days = sorted({jday(tkey(kind, x)) for x in P} - {""})
            add = False
            for d in days:
                if d >= today or d in done: continue
                cands = sorted([x for x in P if jday(tkey(kind, x)) == d and x.get("id") not in have], key=lambda x: tkey(kind, x))
                c2 = []
                for x in cands:
                    if not any(same(kind, x, y) for y in items + c2): c2.append(x)
                room = DAY_MAX - sum(1 for y in items if jday(tkey(kind, y)) == d)
                sel = pick(c2, max(0, room))
                items += [pub(kind, x) for x in sel]
                done.add(d); add = True
                print(f"{kind}/{k} {d}: 候補{len(c2)} → {len(sel)}枚")
            if add:
                items.sort(key=lambda x: tkey(kind, x) or "")
                os.makedirs(os.path.dirname(path), exist_ok=True)
                json.dump({"days": sorted(done), "items": items}, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
                changed.append(path)
        if items: counts[ck][k] = {"n": len(items), "last": items[-1]}

js = "// 「つくる」で作られてシリーズに載っている枚数（.github/scripts/gen_daily.py が毎晩書きかえる）\nwindow.RK_GC=" + json.dumps(counts, ensure_ascii=False, separators=(",", ":")) + ";\n"
cp = os.path.join(ROOT, "gen", "count.js")
if not os.path.exists(cp) or open(cp, encoding="utf-8").read() != js:
    open(cp, "w", encoding="utf-8").write(js); changed.append(cp)
open(os.path.join(ROOT, "gen_changed.txt"), "w").write("\n".join(changed))
print("changed:", len(changed))
if failed:
    print("::warning::読めなかった種類: " + " / ".join(failed))

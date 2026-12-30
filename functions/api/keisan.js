const FILE_PATH = "data/keisan-shared.json";
const KEEP = 40;
const GAP_MS = 10 * 60 * 1000;

const LV = {
  as: ["1", "21", "2", "32", "3", "43", "4", "mx"],
  a: ["1", "21", "2", "3", "4"],
  s: ["21", "2", "3", "4"],
  m: ["99", "21", "22"],
  d: ["99", "21", "31"],
  mk: ["1", "2", "3"]
};
const PAIR = { "1": [1, 1], "21": [2, 1], "2": [2, 2], "32": [3, 2], "3": [3, 3], "43": [4, 3], "4": [4, 4] };
const NAME = { "1": "1桁", "21": "2桁と1桁", "2": "2桁", "32": "3桁と2桁", "3": "3桁", "43": "4桁と3桁", "4": "4桁", "mx": "いろいろな桁" };
const OPN = { as: "たし算・ひき算", a: "たし算", s: "ひき算", m: "かけ算", d: "わり算" };

function title(op, lv) {
  if (op === "mk") return "虫食い算（" + ({ "1": "初級", "2": "中級", "3": "上級" })[lv] + "）";
  if (op === "m") return lv === "99" ? "九九のかけ算" : (lv === "21" ? "2桁×1桁" : "2桁×2桁") + "のかけ算";
  if (op === "d") return lv === "99" ? "九九の範囲のわり算" : (lv === "21" ? "2桁÷1桁" : "3桁÷1桁") + "のわり算";
  return NAME[lv] + "の" + OPN[op];
}
const nd = n => String(n).length;
const inR = (n, lo, hi) => n >= lo && n <= hi;

function okMk(lv, t) {
  const m = /^(□|[1-9]\d{0,3}) ([+−×÷]) (□|[1-9]\d{0,3}) = ([1-9]\d{0,3})$/.exec(t);
  if (!m || (m[1] === "□") === (m[3] === "□")) return false;
  const o = m[2];
  if (lv === "1" && o === "÷") return false;
  const A = m[1] === "□" ? null : +m[1], B = m[3] === "□" ? null : +m[3], C = +m[4];
  let x;
  if (A === null) x = o === "+" ? C - B : o === "−" ? C + B : o === "×" ? C / B : C * B;
  else x = o === "+" ? C - A : o === "−" ? A - C : o === "×" ? C / A : A / C;
  return Number.isInteger(x) && x >= 1 && x <= 999;
}
function okQ(op, lv, t) {
  if (op === "mk") return okMk(lv, t);
  const m = /^([1-9]\d{0,3}) ([+−×÷]) ([1-9]\d{0,3}) =$/.exec(t);
  if (!m) return false;
  const a = +m[1], o = m[2], b = +m[3];
  if (op === "as" || op === "a" || op === "s") {
    if (op === "a" && o !== "+") return false;
    if (op === "s" && o !== "−") return false;
    if (o !== "+" && o !== "−") return false;
    if (o === "−" && a - b <= 0) return false;
    if (lv === "mx") return nd(a) <= 4 && nd(b) <= 4;
    const p = PAIR[lv];
    if (o === "−") return nd(a) === Math.max(p[0], p[1]) && nd(b) === Math.min(p[0], p[1]);
    return [nd(a), nd(b)].sort().join() === [p[0], p[1]].sort().join();
  }
  if (op === "m") {
    if (o !== "×") return false;
    if (lv === "99") return inR(a, 2, 9) && inR(b, 2, 9);
    if (lv === "21") return inR(a, 11, 99) && inR(b, 2, 9);
    return inR(a, 11, 99) && inR(b, 11, 99);
  }
  if (op === "d") {
    if (o !== "÷" || !inR(b, 2, 9) || a % b) return false;
    const q = a / b;
    if (q < 2) return false;
    if (lv === "99") return q <= 9;
    if (lv === "21") return inR(a, 10, 99);
    return inR(a, 100, 999);
  }
  return false;
}

const cleanRepo = r => String(r || "").replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/^\/+|\/+$/g, "");
const ghHeaders = env => ({
  "Authorization": "Bearer " + String(env.GITHUB_TOKEN || "").trim(),
  "Accept": "application/vnd.github+json",
  "User-Agent": "rekupuri-keisan-fn",
  "X-GitHub-Api-Version": "2022-11-28"
});
function b64enc(str) { let bin = ""; new TextEncoder().encode(str).forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin); }
function b64dec(b64) { const bin = atob(String(b64).replace(/\n/g, "")); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder().decode(a); }
async function ghRead(env) { return ghReadPath(env, FILE_PATH); }
function ghWrite(env, sha, items) {
  const body = { message: "計算プリント投稿", content: b64enc(JSON.stringify(items)) };
  if (sha) body.sha = sha;
  return fetch("https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + FILE_PATH, {
    method: "PUT", headers: Object.assign(ghHeaders(env), { "Content-Type": "application/json" }), body: JSON.stringify(body)
  });
}
// ---- 作られたプリントを全部残す（種類ごとのファイル。1MB を超えても読めるように） ----
const ARCH = "data/keisan/";
async function ghReadPath(env, path) {
  const base = "https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + path;
  const r = await fetch(base, { headers: ghHeaders(env) });
  if (r.status === 404) return { sha: null, items: [] };
  if (!r.ok) throw new Error("gh_get_" + r.status);
  const j = await r.json();
  let txt = "";
  if (j.content && j.encoding === "base64") txt = b64dec(j.content);
  else {
    const rr = await fetch(base, { headers: Object.assign(ghHeaders(env), { "Accept": "application/vnd.github.raw" }) });
    if (!rr.ok) throw new Error("gh_raw_" + rr.status);
    txt = await rr.text();
  }
  let items = [];
  try { items = JSON.parse(txt); } catch (e) {}
  return { sha: j.sha, items: Array.isArray(items) ? items : [] };
}
function ghWritePath(env, path, sha, items, msg) {
  const body = { message: msg, content: b64enc(JSON.stringify(items)) };
  if (sha) body.sha = sha;
  return fetch("https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + path, {
    method: "PUT", headers: Object.assign(ghHeaders(env), { "Content-Type": "application/json" }), body: JSON.stringify(body)
  });
}
const SAME = rec => x => x.qs && x.qs.join("|") === rec.qs.join("|");
// ここは「その日の候補」置き場。夜中の集計（.github/scripts/gen_daily.py）が1日10枚まで選んでサイトに載せる
const DAY_MAX = 60, KEEP_DAYS = 4;
async function archive(env, k, rec) {
  for (let i = 0; i < 4; i++) {
    try {
      const cur = await ghReadPath(env, ARCH + k + ".json");
      if (cur.items.some(x => x.id === rec.id)) return true;
      if (cur.items.some(SAME(rec))) return "dup";
      // 候補は種類ごとに1日{DAY_MAX}件まで、{KEEP_DAYS}日より前のものは消す
      const jd = v => { try { return new Date(new Date(v).getTime() + 9 * 3600e3).toISOString().slice(0, 10); } catch (e) { return ""; } }, today = jd(rec.t);
      const cut = jd(Date.parse(rec.t) - (KEEP_DAYS - 1) * 864e5);
      cur.items = cur.items.filter(x => jd(x.t) >= cut);
      if (cur.items.filter(x => jd(x.t) === today).length >= DAY_MAX) return "cap";
      cur.items.push(rec);
      const r = await ghWritePath(env, ARCH + k + ".json", cur.sha, cur.items, "脳トレ投稿（全部残す）");
      if (r.ok) return true;
      if (r.status !== 409 && r.status !== 422) return false;
    } catch (e) { return false; }
  }
  return false;
}
// 読み出しは少しのあいだ覚えておく（GitHub への問い合わせを減らす）
async function cached(request, sec, make) {
  const c = typeof caches !== "undefined" ? caches.default : null, k = new Request(request.url, { method: "GET" });
  if (c) { const hit = await c.match(k); if (hit) return hit; }
  const res = await make();
  if (c && res.status === 200) { const cp = new Response(res.body, res); cp.headers.set("Cache-Control", "public, max-age=" + sec); await c.put(k, cp.clone()); return cp; }
  return res;
}
const json = (obj, status, cache) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache || "no-store", "X-Robots-Tag": "noindex" }
});
const pub = it => ({ id: it.id, t: it.t, op: it.op, lv: it.lv, ct: it.ct, ti: it.ti, qs: it.qs });

const SHARE_ON = false;
export async function onRequest({ request, env }) {
  if (!env || !env.GITHUB_TOKEN || !env.MEMBER_REPO) return json({ ok: false, error: "config" }, 500);
  if (request.method === "GET") {
    const u = new URL(request.url), qo = u.searchParams.get("op");
    // 種類ごとに、作られたプリントを全部（古い順）
    if (qo) {
      if (!LV[qo]) return json({ ok: false, items: [] }, 400);
      return cached(request, 60, async () => { try { return json({ ok: true, items: (await ghReadPath(env, ARCH + qo + ".json")).items.map(pub) }, 200); } catch (e) { return json({ ok: false, items: [] }, 500); } });
    }
    if (u.searchParams.get("counts")) {
      return cached(request, 300, async () => {
        const out = {};
        await Promise.all(Object.keys(LV).map(async o => { try { const a = (await ghReadPath(env, ARCH + o + ".json")).items; out[o] = { n: a.length, last: a.length ? pub(a[a.length - 1]) : null }; } catch (e) {} }));
        return json({ ok: true, counts: out }, 200);
      });
    }
    try {
      const items = (await ghRead(env)).items.slice().reverse().map(pub);
      return json({ ok: true, items }, 200, "public, max-age=60");
    } catch (e) { return json({ ok: false, items: [] }, 200, "no-store"); }
  }
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
  if (!SHARE_ON) return json({ ok: true, added: false });

  let b = null;
  try { b = await request.json(); } catch (e) {}
  if (!b) return json({ ok: false }, 400);
  const op = String(b.op || ""), lv = String(b.lv || ""), ct = +b.ct;
  if (!LV[op] || !LV[op].includes(lv) || (ct !== 10 && ct !== 20) || (op === "mk" && ct !== 10)) return json({ ok: false, error: "kind" }, 400);
  if (!Array.isArray(b.qs) || b.qs.length !== ct) return json({ ok: false, error: "count" }, 400);
  const qs = b.qs.map(x => String(x).slice(0, 20));
  if (new Set(qs).size !== qs.length || !qs.every(t => okQ(op, lv, t))) return json({ ok: false, error: "q" }, 400);
  const did = String(b.did || "").replace(/[^a-z0-9]/gi, "").slice(0, 16) || "unknown";
  const now = Date.now();

  for (let i = 0; i < 3; i++) {
    try {
      const cur = await ghRead(env);
      const key = qs.join("|");
      if (cur.items.some(x => x.qs && x.qs.join("|") === key)) return json({ ok: true, added: false });
      if (did !== "unknown" && cur.items.some(x => x.d === did && now - Date.parse(x.t) < GAP_MS)) return json({ ok: true, added: false });
      const rec = { id: now.toString(36) + Math.random().toString(36).slice(2, 5), t: new Date(now).toISOString(), op, lv, ct, ti: title(op, lv), qs, d: did };
      if (!i) { const ar = await archive(env, op, rec); if (ar === "dup") return json({ ok: true, added: false }); }
      cur.items.push(rec);
      const grp = x => x.op === "mk" ? "mk" : "calc";
      const g0 = grp({ op });
      const same = cur.items.filter(x => grp(x) === g0);
      if (same.length > KEEP) { const drop = new Set(same.slice(0, same.length - KEEP)); cur.items = cur.items.filter(x => !drop.has(x)); }
      const r = await ghWrite(env, cur.sha, cur.items);
      if (r.ok) return json({ ok: true, added: true });
      if (r.status !== 409 && r.status !== 422) break;
    } catch (e) { break; }
  }
  return json({ ok: false }, 500);
}

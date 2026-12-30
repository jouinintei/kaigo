const FILE_PATH = "data/nougen-shared.json";
const KEEP = 20;
const GAP_MS = 5 * 60 * 1000;
const TYPES = ["tenzu", "meiro", "sudoku", "kigou", "kigoujo", "juu", "chigau", "kotoba", "cross", "angou", "michi", "tanjou", "tokei", "okaimono", "jikan", "cal", "tsugi", "ana", "suuji"];

const cleanRepo = r => String(r || "").replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/^\/+|\/+$/g, "");
const ghHeaders = env => ({
  "Authorization": "Bearer " + String(env.GITHUB_TOKEN || "").trim(),
  "Accept": "application/vnd.github+json",
  "User-Agent": "rekupuri-nougen-fn",
  "X-GitHub-Api-Version": "2022-11-28"
});
function b64enc(str) { let bin = ""; new TextEncoder().encode(str).forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin); }
function b64dec(b64) { const bin = atob(String(b64).replace(/\n/g, "")); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder().decode(a); }
async function ghRead(env) { return ghReadPath(env, FILE_PATH); }
function ghWrite(env, sha, items) {
  const body = { message: "脳トレ投稿", content: b64enc(JSON.stringify(items)) };
  if (sha) body.sha = sha;
  return fetch("https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + FILE_PATH, {
    method: "PUT", headers: Object.assign(ghHeaders(env), { "Content-Type": "application/json" }), body: JSON.stringify(body)
  });
}
// ---- 作られたプリントを全部残す（種類ごとのファイル。1MB を超えても読めるように） ----
const ARCH = "data/nougen/";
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
const SAME = rec => x => x.t === rec.t && x.lv === rec.lv && (x.o || "") === (rec.o || "") && x.s === rec.s;
// ここは「その日の候補」置き場。夜中の集計（.github/scripts/gen_daily.py）が1日10枚まで選んでサイトに載せる
const DAY_MAX = 60, KEEP_DAYS = 4;
async function archive(env, k, rec) {
  for (let i = 0; i < 4; i++) {
    try {
      const cur = await ghReadPath(env, ARCH + k + ".json");
      if (cur.items.some(x => x.id === rec.id)) return true;
      if (cur.items.some(SAME(rec))) return "dup";
      // 候補は種類ごとに1日{DAY_MAX}件まで、{KEEP_DAYS}日より前のものは消す
      const jd = v => { try { return new Date(new Date(v).getTime() + 9 * 3600e3).toISOString().slice(0, 10); } catch (e) { return ""; } }, today = jd(rec.t2);
      const cut = jd(Date.parse(rec.t2) - (KEEP_DAYS - 1) * 864e5);
      cur.items = cur.items.filter(x => jd(x.t2) >= cut);
      if (cur.items.filter(x => jd(x.t2) === today).length >= DAY_MAX) return "cap";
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

const pub = it => ({ id: it.id, t2: it.t2, t: it.t, lv: it.lv, o: it.o || "", s: it.s });

const SHARE_ON = false;
export async function onRequest({ request, env }) {
  if (!env || !env.GITHUB_TOKEN || !env.MEMBER_REPO) return json({ ok: false, error: "config" }, 500);
  if (request.method === "GET") {
    const u = new URL(request.url), qt = u.searchParams.get("t");
    // 種類ごとに、作られたプリントを全部（古い順）
    if (qt) {
      if (!TYPES.includes(qt)) return json({ ok: false, items: [] }, 400);
      return cached(request, 60, async () => { try { return json({ ok: true, items: (await ghReadPath(env, ARCH + qt + ".json")).items.map(pub) }, 200); } catch (e) { return json({ ok: false, items: [] }, 500); } });
    }
    // 種類ごとの枚数と、いちばん新しい1枚（一覧のシリーズのカード用）
    if (u.searchParams.get("counts")) {
      return cached(request, 300, async () => {
        const out = {};
        await Promise.all(TYPES.map(async t => { try { const a = (await ghReadPath(env, ARCH + t + ".json")).items; out[t] = { n: a.length, last: a.length ? pub(a[a.length - 1]) : null }; } catch (e) {} }));
        return json({ ok: true, counts: out }, 200);
      });
    }
    try { return json({ ok: true, items: (await ghRead(env)).items.slice().reverse().map(pub) }, 200, "public, max-age=60"); }
    catch (e) { return json({ ok: false, items: [] }, 200, "no-store"); }
  }
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
  if (!SHARE_ON) return json({ ok: true, added: false });
  let b = null;
  try { b = await request.json(); } catch (e) {}
  if (!b) return json({ ok: false }, 400);
  const t = String(b.t || ""), lv = String(b.lv || ""), sd = Number(b.s), op = String(b.o || "");
  if (!/^[a-z0-9-]{0,24}$/.test(op)) return json({ ok: false, error: "opt" }, 400);
  if (!TYPES.includes(t) || !["1", "2", "3"].includes(lv) || !Number.isInteger(sd) || sd < 1 || sd > 2147483647) return json({ ok: false, error: "kind" }, 400);
  const did = String(b.did || "").replace(/[^a-z0-9]/gi, "").slice(0, 16) || "unknown";
  const now = Date.now();
  for (let i = 0; i < 3; i++) {
    try {
      const cur = await ghRead(env);
      if (cur.items.some(x => x.t === t && x.lv === lv && (x.o || "") === op && x.s === sd)) return json({ ok: true, added: false });
      if (did !== "unknown" && cur.items.some(x => x.d === did && x.t === t && now - Date.parse(x.t2) < GAP_MS)) return json({ ok: true, added: false });
      const rec = { id: now.toString(36) + Math.random().toString(36).slice(2, 5), t2: new Date(now).toISOString(), t, lv, o: op, s: sd, d: did };
      if (!i) { const ar = await archive(env, t, rec); if (ar === "dup") return json({ ok: true, added: false }); }
      cur.items.push(rec);
      const same = cur.items.filter(x => x.t === t);
      if (same.length > KEEP) { const drop = new Set(same.slice(0, same.length - KEEP)); cur.items = cur.items.filter(x => !drop.has(x)); }
      const r = await ghWrite(env, cur.sha, cur.items);
      if (r.ok) return json({ ok: true, added: true });
      if (r.status !== 409 && r.status !== 422) break;
    } catch (e) { break; }
  }
  return json({ ok: false }, 500);
}

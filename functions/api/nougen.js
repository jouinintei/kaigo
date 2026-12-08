const FILE_PATH = "data/nougen-shared.json";
const KEEP = 20;
const GAP_MS = 5 * 60 * 1000;
const TYPES = ["tenzu", "meiro", "sudoku", "kigou", "kigoujo", "juu", "chigau", "kotoba", "tokei", "okaimono", "jikan", "cal", "tsugi", "ana", "suuji"];

const cleanRepo = r => String(r || "").replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/^\/+|\/+$/g, "");
const ghHeaders = env => ({
  "Authorization": "Bearer " + String(env.GITHUB_TOKEN || "").trim(),
  "Accept": "application/vnd.github+json",
  "User-Agent": "rekupuri-nougen-fn",
  "X-GitHub-Api-Version": "2022-11-28"
});
function b64enc(str) { let bin = ""; new TextEncoder().encode(str).forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin); }
function b64dec(b64) { const bin = atob(String(b64).replace(/\n/g, "")); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder().decode(a); }
async function ghRead(env) {
  const r = await fetch("https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + FILE_PATH, { headers: ghHeaders(env) });
  if (r.status === 404) return { sha: null, items: [] };
  if (!r.ok) throw new Error("gh_get_" + r.status);
  const j = await r.json();
  let items = [];
  try { items = JSON.parse(b64dec(j.content || "")); } catch (e) {}
  return { sha: j.sha, items: Array.isArray(items) ? items : [] };
}
function ghWrite(env, sha, items) {
  const body = { message: "脳トレ投稿", content: b64enc(JSON.stringify(items)) };
  if (sha) body.sha = sha;
  return fetch("https://api.github.com/repos/" + cleanRepo(env.MEMBER_REPO) + "/contents/" + FILE_PATH, {
    method: "PUT", headers: Object.assign(ghHeaders(env), { "Content-Type": "application/json" }), body: JSON.stringify(body)
  });
}
const json = (obj, status, cache) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache || "no-store", "X-Robots-Tag": "noindex" }
});

const pub = it => ({ id: it.id, t2: it.t2, t: it.t, lv: it.lv, o: it.o || "", s: it.s });

export async function onRequest({ request, env }) {
  if (!env || !env.GITHUB_TOKEN || !env.MEMBER_REPO) return json({ ok: false, error: "config" }, 500);
  if (request.method === "GET") {
    try { return json({ ok: true, items: (await ghRead(env)).items.slice().reverse().map(pub) }, 200, "public, max-age=60"); }
    catch (e) { return json({ ok: false, items: [] }, 200, "no-store"); }
  }
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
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
      cur.items.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 5), t2: new Date(now).toISOString(), t, lv, o: op, s: sd, d: did });
      const same = cur.items.filter(x => x.t === t);
      if (same.length > KEEP) { const drop = new Set(same.slice(0, same.length - KEEP)); cur.items = cur.items.filter(x => !drop.has(x)); }
      const r = await ghWrite(env, cur.sha, cur.items);
      if (r.ok) return json({ ok: true, added: true });
      if (r.status !== 409 && r.status !== 422) break;
    } catch (e) { break; }
  }
  return json({ ok: false }, 500);
}

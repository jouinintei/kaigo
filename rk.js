/* 介護のレクプリ 新デザイン（確認用） 共通スクリプト */
(function () {
  const IMG = "https://img.rekupuri.com/images/", TH = "https://img.rekupuri.com/thumbs/", THS = "https://img.rekupuri.com/thumbs_s/";
  const P = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    pal: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10" r="1"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    check: '<path d="M5 12l5 5 9-10"/>', sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', wall: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M9 4v16M15 4v16M3 12h18"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
  };
  const PROD = location.pathname.indexOf("/preview/") < 0;
  const L = k => PROD ? ({ nurie: "/gallery.html", noutore: "/gallery.html?page=noutore", cal: "/gallery.html?page=calendar", wall: "/gallery.html?page=wall", fav: "/gallery.html?page=fav" }[k] || "/gallery.html") : "list.html?k=" + k;
  const ROOT = PROD ? "/" : "../";
  window.RK_L = L;
  const ico = (n, s) => `<svg class="ico" ${s ? `style="width:${s}px;height:${s}px"` : ""} viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const kindOf = n => n.kind || "塗り絵";
  const ver = n => n.v ? "?v=" + encodeURIComponent(n.v) : "";
  // 公開日を迎えたのに、まだ本物に差し替わっていない予定の素材は、本物をサーバー（/api/pre）から直接出す
  const relSrc = (n, f) => "/api/pre?f=" + encodeURIComponent(f || n.file) + ver(n).replace("?", "&");
  const full = (n, f) => n._rel ? relSrc(n, f) : IMG + (f || n.file) + ver(n);
  const thumb = (n, f) => n._rel ? relSrc(n, f) : TH + (f || n.file) + ".jpg" + ver(n);
  const sthumb = (n, f) => n._rel ? relSrc(n, f) : THS + (f || n.file) + ".jpg" + ver(n);
  const srcs = n => `src="${sthumb(n)}" srcset="${sthumb(n)} 600w, ${thumb(n)} 1000w" sizes="(max-width:640px) 92vw, (max-width:900px) 46vw, 340px"`;
  addEventListener("error", e => {
    const t = e.target; if (!t || t.tagName !== "IMG") return;
    const pm = (t.currentSrc || t.src || "").match(/\/api\/pre\?f=([^&]+)/);
    // 本物をサーバーから出せなかったとき（差し替えの途中など）は、本物が入ったはずの images/ を読む。
    // 予告中に「たすき入り」を読んだアドレスとは別のアドレス（rel の印つき）にして、古いキャッシュを使わないようにする
    if (pm && !t.dataset.prefb) { t.dataset.prefb = 1; t.removeAttribute("srcset"); t.src = IMG + decodeURIComponent(pm[1]) + "?v=rel" + new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ""); return; }
    if (t.hasAttribute("srcset")) { const c = t.currentSrc || t.src; t.removeAttribute("srcset"); t.src = c.indexOf(THS) === 0 ? TH + c.slice(THS.length) : c; if (c.indexOf(TH) !== 0) return; }
    if (t.src.indexOf(THS) === 0) { t.src = TH + t.src.slice(THS.length); return; }
    if (t.src.indexOf(TH) === 0) { t.src = IMG + t.src.slice(TH.length).replace(/\.jpg(\?.*)?$/, "$1"); }
  }, true);
  const seen = new Set();
  const ALL = (window.NURIE_LIST || []).filter(n => n && n.file && !seen.has(n.file) && seen.add(n.file)).reverse();
  // 予告（作成中）：pre: 1 の素材は一覧・検索に出さず、トップの「投稿予定」と各一覧の「予定」タブにだけ出す。
  // 保存・印刷はアンケートに答えたときだけ（端末には覚えない。ページを開き直したらもう一度）
  // 公開日（日本時間の0時）を過ぎたら、差し替えの自動処理を待たずに、その場で新着の一覧へ移す
  const TODAY_JST = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  ALL.forEach(n => { if (n.pre === 1 && n.open && n.open <= TODAY_JST) { delete n.pre; n._rel = 1; if (!n.date || n.date < n.open) n.date = n.open; } });
  const isPre = n => !!n && n.pre === 1;
  const LIST = ALL.filter(n => !isPre(n)), PRE = ALL.filter(isPre).sort((a, b) => String(a.open || "9").localeCompare(String(b.open || "9")));
  // 公開予定から公開になった素材は、予定を登録した位置ではなく「公開日に追加された」位置に並べる
  // （新着順で、公開日より前に追加された素材より上。同じ日にあとから追加した素材よりは下）
  {
    const eff = n => String(n.date || (n.added ? n.added + "-00" : ""));
    LIST.filter(n => n.open && n.open <= TODAY_JST).sort((a, b) => String(a.open).localeCompare(String(b.open))).forEach(p => {
      const i = LIST.indexOf(p); LIST.splice(i, 1);
      let j = LIST.findIndex(q => eff(q) && eff(q) < String(p.open));
      if (j < 0) j = LIST.length;
      LIST.splice(j, 0, p);
    });
  }
  // ord を付けた素材は、同じ公開日の中でいちばん上（新着の先頭）に置く。ord が大きいほど上
  LIST.filter(n => n.ord).sort((a, b) => a.ord - b.ord).forEach(p => {
    const i = LIST.indexOf(p); LIST.splice(i, 1);
    const d = String(p.date || "");
    let j = LIST.findIndex(q => String(q.date || "") <= d && !(q.ord > p.ord));
    if (j < 0) j = LIST.length;
    LIST.splice(j, 0, p);
  });
  // pin を付けた素材は、pinTo の日（日本時間）まで新着のいちばん上に固定する（季節の特集用）。pin が大きいほど上
  LIST.filter(n => n.pin && (!n.pinTo || n.pinTo >= TODAY_JST)).sort((a, b) => a.pin - b.pin).forEach(p => {
    LIST.splice(LIST.indexOf(p), 1); LIST.unshift(p);
  });
  // アンケートに1回答えると、予定の素材すべてを保存・印刷できる合言葉が #pass= で渡される（3時間有効・端末には残さない）
  let PASSALL = "";
  try { const m = location.hash.match(/(?:^#|&)pass=([0-9]+\.[0-9a-f]+)/); if (m && +m[1].split(".")[0] > Date.now()) { PASSALL = m[1]; history.replaceState(history.state, "", location.pathname + location.search); } } catch (e) {}
  const todayJ = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  // 公開日を過ぎたもの（差し替え前・古いデータが残っている場合）は、アンケートなしで保存できる
  const PASS = new Proxy({}, { get: (_, f) => { if (PASSALL) return PASSALL; const n = ALL.find(x => x.file === f); return n && n.open && n.open <= todayJ() ? "open" : ""; } });
  const openLabel = n => { const m = String(n.open || "").match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? `${+m[1]}月${+m[2]}日公開予定` : "近日公開予定"; };

  const J = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const FAV = "nurie_fav_v1", HIST = "nurie_history_v1";
  const favs = () => J(FAV, []);
  const isFav = f => favs().includes(f);
  const PT = (() => { try { return matchMedia("(pointer:fine)").matches; } catch (e) { return false; } })();
  const isUsed = f => !!(J(HIST, {})[f]);
  function toggleFav(f) { let a = favs(); a = a.includes(f) ? a.filter(x => x !== f) : a.concat(f); S(FAV, a); updFavCount(); return a.includes(f); }
  const hOf = f => J(HIST, {})[f] || null;
  const isSaved = f => { const h = hOf(f); return !!h && (!!h.save || !h.print); };
  const isPrinted = f => { const h = hOf(f); return !!h && !!h.print; };
  function markPrinted(f) { const h = J(HIST, {}); h[f] = h[f] || {}; h[f].print = new Date().toISOString().slice(0, 10); S(HIST, h); }
  function badges(f) {
    const a = hOf(f) ? `<span class="used">${ico("check", 13)}使用済み</span>` : "";
    return a ? `<span class="bdg">${a}</span>` : "";
  }
  function refreshCard(f) {
    document.querySelectorAll(`article[data-f="${CSS.escape(f)}"]`).forEach(ar => {
      const ph = ar.querySelector(".ph"); if (ph) { const o = ph.parentNode.querySelector(".bdg"); if (o) o.remove(); ph.parentNode.insertAdjacentHTML("beforeend", badges(f)); }
      const sb = ar.querySelector(`[data-save="${CSS.escape(f)}"]`) || ar.querySelector("[data-save]:not([data-of])"); if (sb && isSaved(f)) { sb.className = "btn done"; sb.innerHTML = ico("down", 17) + "もう一度保存"; }
      const pb = ar.querySelector(`[data-print="${CSS.escape(f)}"]`); if (pb && isPrinted(f)) { pb.textContent = pb.textContent.replace("直接印刷する", pb.classList.contains("half") ? "もう一度印刷" : "もう一度印刷する"); pb.classList.add("pdone"); }
    });
  }
  function resetHist(kind) {
    const h = J(HIST, {}); let n = 0;
    Object.keys(h).forEach(f => { const e = h[f] || {}; if (kind === "save" ? (e.save || !e.print) : e.print) { n++; if (kind === "save") delete e.save; else delete e.print; if (!e.save && !e.print) delete h[f]; else h[f] = e; } });
    S(HIST, h); return n;
  }
  function markUsed(f) { const h = J(HIST, {}); h[f] = h[f] || {}; h[f].save = new Date().toISOString().slice(0, 10); S(HIST, h); }

  const today = new Date();
  const isNew = n => {
    if (n.date) return (today - new Date(n.date)) / 864e5 < 21;
    const ym = today.toISOString().slice(0, 7); return n.added === ym;
  };
  const seasonNow = (() => { const m = today.getMonth() + 1; return m <= 2 || m === 12 ? "冬" : m <= 5 ? "春" : m <= 8 ? "夏" : "秋"; })();

  function updFavCount() { const n = favs().length; document.querySelectorAll("[data-favn]").forEach(e => { e.textContent = n; e.style.display = n ? "" : "none"; }); document.querySelectorAll("[data-favtab]").forEach(e => { e.textContent = n; }); }

  /* ---------- layout ---------- */
  const RQ_EX = {
    "塗り絵": ["ほしい塗り絵は？（例：たぬき）", "ほしい絵は？", "例：たぬき、お餅つき、京都の紅葉", "例：猫が2匹いると嬉しいです", "塗り絵"],
    "脳トレ": ["ほしい脳トレは？（例：四字熟語）", "ほしい脳トレは？", "例：四字熟語の穴埋め、間違い探し、お金の計算", "例：文字を大きめにしてほしい", "脳トレ"],
    "カレンダー": ["ほしいカレンダーは？（例：干支）", "ほしい月は？", "例：来年1月、干支の絵柄", "例：日付の枠を大きくしてほしい", "カレンダー"]
  };
  const rqKind = cur => cur === "noutore" || /noutore/.test(location.pathname) ? "脳トレ" : cur === "cal" || /calendar/.test(location.pathname) || /page=calendar/.test(location.search) ? "カレンダー" : "塗り絵";
  function header(cur) {
    const nav = [["塗り絵", L("nurie"), "nurie"], ["脳トレ", L("noutore"), "noutore"], ["カレンダー", L("cal"), "cal"]];
    return `${PROD ? "" : '<div class="pvnote">新デザインの確認用ページです <a href="../index.html">今のサイトへ</a></div>'}
<header class="hd${cur === "" ? " top" : ""}"><div class="wrap">${cur === "" ? "" : `<div class="hl"><a class="logo" href="${PROD ? "/" : "index.html"}" aria-label="介護のレクプリ トップへ"><span class="ls">高齢者向けレク素材</span><img class="lmimg" src="/brand/logo.webp?v=3" alt="" width="900" height="283"></a><button type="button" class="rqbtn" data-req="" data-reqk="${rqKind(cur)}" title="線の太さ・構図・難しさなどを選んでリクエストできます">${ico("pen", 17)}<span>${innerWidth <= 640 ? "リクエスト" : "ほしい素材をリクエスト"}</span></button><a class="rqbtn artbtn" href="/sakuhin.html" title="塗った作品の写真を、きれいな画像にします"><span class="trytag">お試し</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>${innerWidth <= 640 ? "作品写真" : "作品写真をデジタルに"}</span></a></div>`}

${cur === "" ? "" : `<a class="favbtn" href="${ROOT}contact.html">${ico("mail", 18)}お問い合わせ</a>`}</div></header>`;
  }
  function calNew() {
    const c = LIST.filter(n => kindOf(n) === "カレンダー" && n.year && n.month); if (!c.length) return 0;
    const top = c.reduce((m, n) => Math.max(m, n.year * 100 + n.month), 0), d = new Date(), now = d.getFullYear() * 100 + d.getMonth() + 1;
    return top >= now && c.some(n => n.year * 100 + n.month === top && n.added) ? top % 100 : 0;
  }
  function tabs(cur) {
    const t = [["塗り絵", "nurie", "pen", "COLORING"], ["脳トレ", "noutore", "brain", "BRAIN"], ["カレンダー", "cal", "cal", "CALENDAR"], ["お気に入り", "fav", "star", "FAVORITE"]];
    const cnt = k => k === "fav" ? favs().length : LIST.filter(n => kindOf(n) === { nurie: "塗り絵", noutore: "脳トレ", cal: "カレンダー", wall: "壁紙作り" }[k]).length + (k === "noutore" ? genTotal(GCV()) : 0);
    const v = new URLSearchParams(location.search).get("tab") || "bc";
    return `<nav class="tabs tabs-${v}" aria-label="素材の種類"><div class="wrap">${t.map(([n, k, i, en]) => `<a href="${L(k)}${!PROD && v !== "bc" ? "&tab=" + v : ""}"${cur === k ? ' aria-current="page"' : ""}><span class="ti">${ico(i, 22)}</span><span class="tl"><span class="en">${en}</span><span class="jp">${n}</span></span><span class="tc"${k === "fav" ? " data-favtab" :""}>${cnt(k)}</span></a>`).join("")}</div></nav>`;
  }
  function footer(cur) {
    const b = [["塗り絵", "nurie", "pen"], ["脳トレ", "noutore", "brain"], ["カレンダー", "cal", "cal"], ["お気に入り", "fav", "star"]];
    return `<section class="req"><div class="wrap"><div><h3>「こんな${cur === "noutore" ? "脳トレ" : cur === "cal" ? "カレンダー" : cur === "wall" ? "壁紙作り" : cur === "fav" || cur === "" ? "素材" : "塗り絵"}がほしい」をお聞かせください</h3><p>題材を一言書くだけで送れます。線の太さや構図も選べます。いただいたリクエストをもとに素材を増やしています。</p></div><a class="btn p" href="#" data-req="" data-reqk="${cur === "noutore" ? "脳トレ" : cur === "cal" ? "カレンダー" : "塗り絵"}" style="height:52px">リクエストする</a></div></section>
<footer class="ft"><div class="wrap"><span>© 介護のレクプリ</span><nav aria-label="サイトについて"><a href="${ROOT}terms.html">素材のご利用について</a><a href="${ROOT}privacy.html">プライバシーポリシー</a><a href="${ROOT}contact.html">お問い合わせ</a></nav></div></footer>
<nav class="bnav" aria-label="下部メニュー">${b.map(([t, k, i]) => `<a href="${L(k)}"${cur === k ? ' aria-current="page"' : ""}>${ico(i)}${t}${k === "cal" && calNew() ? `<span class="bnew bcal">${calNew()}月</span>` : ""}</a>`).join("")}</nav>
<div class="toast" role="status" aria-live="polite"><span class="ok">${ico("check", 18)}</span><span class="tx"></span></div>
<div class="md" role="dialog" aria-modal="true" aria-labelledby="mdT"><div class="box"></div></div>`;
  }

  /* ---------- card ---------- */
  function metaOf(n) {
    const k = kindOf(n);
    if (k === "カレンダー") return `${n.year}年${n.month}月`;
    if (k === "壁紙作り") return [n.season, n.people ? "推奨" + n.people : ""].filter(Boolean).join(" ・ ");
    return [n.season, n.genre, n.diff].filter(Boolean).join(" ・ ");
  }
  function card(n, opt = {}) {
    if (isPre(n) && PASS[n.file]) return card0(n, opt).replace('<img class="sk"', `<img data-pref="${esc(n.file)}" class="sk"`);
    return card0(n, opt);
  }
  // アンケートに答えた人の画面では、たすき入りの画像を本物に差し替えて見せる
  const realCache = {};
  function realUrl(n, f) { return realCache[f] || (realCache[f] = getBlob0(n, f).then(b => URL.createObjectURL(b)).catch(() => { delete realCache[f]; return ""; })); }
  function swapPre(root) {
    if (!PASSALL) return;
    (root || document).querySelectorAll("img[data-pref]:not([data-pdone])").forEach(im => {
      im.dataset.pdone = "1"; const f = im.dataset.pref, n = ALL.find(x => x.file === f || x.sample === f); if (!n) return;
      realUrl(n, f).then(u => { if (u && im.isConnected) { im.removeAttribute("srcset"); im.removeAttribute("data-full"); im.src = u; } });
    });
  }
  if (PASSALL) { try { new MutationObserver(() => swapPre()).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {} }
  function card0(n, opt = {}) {
    if (isPre(n) && !PASS[n.file]) {
      return `<article class="card wk${kindOf(n) !== "塗り絵" ? " v" : ""} pre" data-f="${esc(n.file)}">
<div style="position:relative"><button class="ph" data-open="${esc(n.file)}" aria-label="${esc(n.title)}を拡大"><img class="sk" loading="lazy" decoding="async" alt="" ${srcs(n)} onload="this.classList.remove('sk')"></button><span class="new pretag">予定</span></div>
<div class="tt"><b>${esc(n.title)}</b><span>${esc(metaOf(n))}</span></div>
<div class="prebox"><span class="pday">${ico("cal", 16)}${openLabel(n)}</span><button class="btn p" data-pre="${esc(n.file)}"><span class="pl">アンケートに答えて<br><b>先行保存する</b></span></button></div></article>`;
    }
    const k = kindOf(n), f = n.file, fav = isFav(f);
    const btn2 = k === "脳トレ" ? (n.answer ? `<button class="btn o" data-save="${esc(n.answer)}" data-of="${esc(f)}">答えを保存</button>` : "")
      : (n.sample ? `<button class="btn o" data-open="${esc(f)}" data-tab="s">${ico("pal", 17)}色見本</button>` : "");
    const W = k === "壁紙作り";
    const lab1 = k === "脳トレ" ? "問題を保存" : W ? "まとめて保存" : "保存する";
    const used = isSaved(f), printed = isPrinted(f);
    const saveBtn = `<button class="btn ${used ? "done" : "p"}" data-save="${esc(W && n.pdf ? n.pdf : f)}">${used ? ico("down", 17) + "もう一度保存" : ico("down", 17) + lab1}</button>`;
    return `<article class="card wk${k !== "塗り絵" ? " v" : ""}" data-f="${esc(f)}">
<div style="position:relative"><button class="ph" data-open="${esc(f)}" aria-label="${esc(n.title)}を拡大"><img class="sk" loading="lazy" decoding="async" alt="" ${srcs(n)} onload="this.classList.remove('sk')"></button>
${opt.chk ? `<span class="chk" role="checkbox" tabindex="0" aria-checked="${opt.on ? "true" : "false"}" data-chk="${esc(f)}" aria-label="選ぶ">${opt.on ? ico("check", 20) : ""}</span>` : (isNew(n) ? '<span class="new">NEW</span>' : "")}
<button class="star" data-fav="${esc(f)}" aria-pressed="${fav}" aria-label="お気に入り">${ico("star", 20)}</button>
${badges(f)}</div>
<div class="tt"><b>${esc(n.title)}</b><span>${esc(metaOf(n))}</span>${n.req ? `<span class="rqtag">${ico("pen", 13)}リクエスト</span>` : ""}</div>
${PT && (k === "塗り絵" || W) ? `${btn2 ? `<div class="acts one">${btn2}</div>` : ""}<div class="acts${btn2 ? " a2" : ""}">${saveBtn}<button class="btn ptb half${printed ? " pdone" : ""}" data-print="${esc(f)}">${ico("print", 17)}${printed ? "もう一度印刷" : W ? "まとめて印刷" : "直接印刷する"}</button></div>` : `<div class="acts${btn2 ? "" : " one"}">${saveBtn}${btn2}</div>${PT && k !== "カレンダー" ? `<button class="btn ptb${printed ? " pdone" : ""}" data-print="${esc(f)}">${ico("print", 17)}${printed ? "もう一度印刷する" : "直接印刷する"}</button>` : ""}`}</article>`;
  }
  function skeleton(n) {
    return Array.from({ length: n }, () => `<div class="card wk"><div class="sk" style="aspect-ratio:1.414;border-radius:6px"></div><div class="sk" style="height:16px;width:60%;border-radius:4px;margin:16px 0 8px"></div><div class="sk" style="height:12px;width:40%;border-radius:4px"></div></div>`).join("");
  }

  /* ---------- save ---------- */
  function toast(t, s) {
    const el = document.querySelector(".toast"); if (!el || document.getElementById("rk-appsave")) return;
    el.querySelector(".tx").innerHTML = `<b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}`;
    el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 3200);
  }
  /* ---------- logging (same as old gallery) ---------- */
  function deviceId() {
    let id = ""; try { id = localStorage.getItem("rekupuri_did") || ""; } catch (e) {}
    if (!id) { id = Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 4); try { localStorage.setItem("rekupuri_did", id); } catch (e) {} }
    return id;
  }
  function entOnce(flag) {
    try { if (!sessionStorage.getItem(flag)) { const e = JSON.parse(sessionStorage.getItem("rk_ent") || "null"); if (e) { sessionStorage.setItem(flag, "1"); const c = sessionStorage.getItem("rk_ent_cnt") ? 0 : 1; sessionStorage.setItem("rk_ent_cnt", "1"); e.c = c; } return e; } } catch (e) {}
    return null;
  }
  const API = ROOT + "api/log-save";
  const post = body => { if (!PROD) return; try { fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {}); } catch (e) {} };
  const sq = []; let st = null;
  // 1回に受け取れるのは60件までなので、多いときは50件ずつ間をあけて送る
  function sendSaves(q, now) {
    for (let i = 0; i < q.length; i += 50) {
      const p = q.slice(i, i + 50), go = () => post({ files: p.map(x => x[0]), srcs: p.map(x => x[1]), ctxs: p.map(x => x[2]), ent: entOnce("rk_ent_sent"), did: deviceId() });
      if (now || !i) go(); else setTimeout(go, i * 60);
    }
  }
  // 名前欄をつけて保存したか（保存ログに印を出すため）。t=題名入り b=題名は空欄 1=脳トレの名前・日付
  function nmUsed(file, ctx) {
    if (/^gen:(ng|ks):/.test(file)) return ctx && ctx.pm === "a" ? "" : NV.nt;
    const n = ALL.find(x => x.file === file); if (!n) return "";
    return kindOf(n) === "塗り絵" ? NV.nm : kindOf(n) === "脳トレ" ? NV.nt : "";
  }
  function logSave(file, src, ctx) {
    const nu = nmUsed(file, ctx); if (nu) ctx = Object.assign({}, ctx || {}, { nm: nu });
    sq.push([file, src || "unknown", ctx || null]); clearTimeout(st);
    st = setTimeout(() => { sendSaves(sq.splice(0)); }, 2000);
  }
  const oq = []; let ot = null;
  function logOpen(file, kind, src) {
    if (!file) return; const s0 = String(src || window.RK_SRC || "").slice(0, 12); oq.push((s0 === "list" || s0 === "noutore" || s0 === "wall") && window.RK_SORT ? [file, kind, s0, window.RK_SORT] : [file, kind, s0]); clearTimeout(ot);
    ot = setTimeout(() => { const q = oq.splice(0); post({ opens: q, ent: entOnce("rk_ent_osent"), did: deviceId() }); }, 3000);
  }
  const fq = []; let ft = null;
  function logFav(file, on) {
    fq.push([file, on ? 1 : 0, window.RK_PAGE || "list"]); clearTimeout(ft);
    ft = setTimeout(() => { const q = fq.splice(0); post({ favs: q, did: deviceId() }); }, 1500);
  }
  // 印刷で別タブが開く・アプリを切り替えるなど、画面が裏に回るとスマホではタイマーが止まって記録が送られないので、その時点ですぐ送る
  function flushLogs() {
    if (sq.length) { clearTimeout(st); sendSaves(sq.splice(0), true); }
    if (oq.length) { clearTimeout(ot); const q = oq.splice(0); post({ opens: q, ent: entOnce("rk_ent_osent"), did: deviceId() }); }
    if (fq.length) { clearTimeout(ft); const q = fq.splice(0); post({ favs: q, did: deviceId() }); }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushLogs(); });
  window.addEventListener("pagehide", flushLogs);
  window.RK_SRC = "list"; window.RK_CTX = null;

  /* ---------- save ---------- */
  /* ---------- 書く欄（塗り絵=題名・名前・日付 / 脳トレ=名前・日付。端末ごとに覚える） ---------- */
  const NK = { nm: "rk_nm", nt: "rk_nt" }, NV = { nm: "", nt: "" };
  const nmLoad = () => { for (const k in NK) { let v = ""; try { v = localStorage.getItem(NK[k]) || ""; } catch (e) {} NV[k] = (k === "nm" ? v === "t" || v === "b" : v === "1") ? v : ""; } };
  nmLoad(); let nmLast = NV.nm || "t";
  const NOTE = { nm: "一度選ぶと、次からは一覧の「保存」を押すだけで欄がつきます。絵は少し小さくなるので、細かい絵は欄なしがおすすめです。いらないときはチェックを外してください。", nt: "一度選ぶと、次からは一覧の「保存」を押すだけで欄がつきます。答えの紙にはつきません。いらないときはチェックを外してください。" };
  function nmOpt(kd) {
    const k = kd === "脳トレ" ? "nt" : "nm", v = NV[k];
    return `<div class="nmo" role="group" data-nk="${k}"><button type="button" class="nmc" role="checkbox" data-nmc="${k}" aria-checked="${!!v}"><i>${ico("check", 17)}</i>${k === "nt" ? "名前・日付の欄をつける" : "題名・名前・日付の欄をつける"}</button>${k === "nt" ? "" : `<span class="nmb">${[["t", "題名入り"], ["b", "題名は空欄"]].map(([x, l]) => `<button type="button" data-nm="${x}" data-nk="${k}" aria-pressed="${v === x}">${ico("check", 16)}${l}</button>`).join("")}</span>`}<small${v ? "" : " hidden"}>${NOTE[k]}</small></div>`;
  }
  const nmChip = kd => { const k = kd === "脳トレ" ? "nt" : "nm"; return `<button type="button" class="nmchip" data-nm="" data-nk="${k}"${NV[k] ? "" : " hidden"} aria-label="書く欄を外す">名前欄つき${ico("x", 14)}</button>`; };
  function nmSync() {
    document.querySelectorAll(".nmo [data-nm]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.nm === NV[b.dataset.nk])));
    document.querySelectorAll(".nmo").forEach(o => { o.querySelector("small").hidden = !NV[o.dataset.nk]; });
    document.querySelectorAll(".nmc").forEach(b => b.setAttribute("aria-checked", String(!!NV[b.dataset.nmc])));
    document.querySelectorAll(".nmchip").forEach(c => { c.hidden = !NV[c.dataset.nk]; });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-nm],[data-nmc]"); if (!b) return; e.preventDefault();
    const k = b.dataset.nmc || b.dataset.nk; NV[k] = b.dataset.nmc ? (NV[k] ? "" : k === "nt" ? "1" : nmLast) : b.dataset.nm;
    if (k === "nm" && NV.nm) nmLast = NV.nm;
    try { NV[k] ? localStorage.setItem(NK[k], NV[k]) : localStorage.removeItem(NK[k]); } catch (e2) {} nmSync();
  });
  window.addEventListener("storage", e => { if (!e.key || e.key === NK.nm || e.key === NK.nt) { nmLoad(); nmSync(); } });
  const nmMsg = (n, f) => f === n.file && ((NV.nm && kindOf(n) === "塗り絵") || (NV.nt && kindOf(n) === "脳トレ")) ? "名前欄つきです。" : "";
  // 脳トレの問題の下に「名前・日付」の欄を足す。絵や文字の大きさは変えず、上の余白とすき間を詰めて全体を上へ寄せる
  // （すき間がまったく無い紙だけ、足りない分を縮める）。foot = 右下にサイト名が入った「つくる」の紙
  function noteRow(cv, foot) {
    if (!NV.nt) return cv;
    const W = cv.width, H = cv.height, mm = Math.max(W, H) / 297, sh = Math.min(H, 1188), sw = Math.round(W * sh / H), s = document.createElement("canvas"); s.width = sw; s.height = sh;
    const sx = s.getContext("2d", { willReadFrequently: true }); sx.fillStyle = "#fff"; sx.fillRect(0, 0, sw, sh); sx.imageSmoothingQuality = "high"; sx.drawImage(cv, 0, 0, sw, sh);
    const fa = W - 50 * mm, fb = H - 11.5 * mm; if (foot) sx.fillRect(fa * sw / W, fb * sh / H, sw, sh);
    const d = sx.getImageData(0, 0, sw, sh).data, r = H / sh, blank = [];
    for (let y = 0; y < sh; y++) { let ok = true; for (let x = 0, i = y * sw * 4; x < sw; x++, i += 4) if (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114 < 246) { ok = false; break; } blank.push(ok); }
    let bot = sh; while (bot > 0 && blank[bot - 1]) bot--;
    const y = H - 6.5 * mm, gaps = [];
    for (let i = 0; i < bot; i++) if (blank[i]) { const p = i; while (blank[i]) i++; const sl = (i - p) * r - (p ? 2 : 5) * mm; if (sl > 0) gaps.push([p ? (p + i) / 2 * r : 0, sl]); }
    // 書く高さは11mmほど。すき間が少ない紙は8mmまで下げて、詰まりすぎないようにする
    const sum = gaps.reduce((q, z) => q + z[1], 0), low = bot * r - (H - 14.5 * mm), need = Math.min(low + 3 * mm, Math.max(low, sum * .8)), lim = bot * r - need, f = need > 0 && sum ? Math.min(1, need / sum) : 0, left = bot * r - sum * f, k = left > lim + 1 ? lim / left : 1;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = "high";
    const end = need > 0 ? Math.min(H, Math.ceil(bot * r) + 2) : H, ox = Math.round((W - W * k) / 2); let from = 0, to = 0;
    const put = (p, q) => { if (q > p) { g.drawImage(cv, 0, p, W, q - p, ox, to * k, W * k, (q - p) * k); to += q - p; } };
    if (f) for (const [at, sl] of gaps) { const cut = Math.round(sl * f), p = at ? Math.round(at - cut / 2) : 0; put(from, p); from = p + cut; }
    put(from, end);
    if (foot && need > 0) { g.fillRect(fa, fb, W, H); g.drawImage(cv, fa, fb, W - fa, H - fb, fa, fb, W - fa, H - fb); }
    g.fillStyle = "#333"; g.strokeStyle = "#555"; g.lineWidth = Math.max(1, .34 * mm); g.textBaseline = "alphabetic"; g.textAlign = "left";
    g.font = Math.round(4.8 * mm) + "px 'Hiragino Sans', 'Yu Gothic', 'YuGothic', Meiryo, 'Noto Sans JP', sans-serif";
    const rule = (a, z) => { g.beginPath(); g.moveTo(a, y); g.lineTo(z, y); g.stroke(); }, x0 = 12 * mm, x1 = W - 50 * mm, xm = x0 + (x1 - x0) * .56;
    g.fillText("名前", x0, y - 1.1 * mm); rule(x0 + g.measureText("名前").width + 1.6 * mm, xm - 5 * mm);
    const part = (x1 - xm) / 3.25; let px = xm;
    ["年", "月", "日"].forEach((u, i) => { const pw = part * (i ? 1 : 1.25), uw = g.measureText(u).width; rule(px + (i ? .8 * mm : 0), px + pw - uw - .6 * mm); g.fillText(u, px + pw - uw, y - 1.1 * mm); px += pw; });
    return c;
  }
  window.rkNoteRow = noteRow;
  async function noteBlob(b) {
    try { const m = await createImageBitmap(b), c = document.createElement("canvas"); c.width = m.width; c.height = m.height; c.getContext("2d").drawImage(m, 0, 0); return await new Promise((ok, ng) => noteRow(c).toBlob(x => x ? ok(x) : ng(), "image/png")); } catch (e) { return b; }
  }

  function dlName(n, file) {
    const d = kindOf(n) === "脳トレ" ? "" : (n.diff ? "(" + n.diff + ")" : "");
    if (file === n.answer) return n.title + " 答え" + d + file.slice(file.lastIndexOf("."));
    if (file === n.sample) return n.title + d + "（見本）.jpg";
    if (file === n.pdf) return "壁紙作り_" + n.title + ".pdf";
    return n.title + d + file.slice(file.lastIndexOf("."));
  }
  async function stampSample(blob) {
    try {
      const bmp = await createImageBitmap(blob), w = bmp.width, h = bmp.height, cv = document.createElement("canvas");
      cv.width = w; cv.height = h; const c = cv.getContext("2d"); c.drawImage(bmp, 0, 0);
      const text = "rekupuri.com", fs = Math.round(Math.min(w, h) * 0.0245); c.font = "bold " + fs + "px Arial, Helvetica, sans-serif";
      const tw = c.measureText(text).width, right = w - Math.min(w, h) * 0.043, base = h - Math.min(w, h) * 0.022, pad = fs * 0.35;
      c.fillStyle = "rgba(255,255,255,.88)"; c.fillRect(right - tw - pad, base - fs * 0.95, tw + pad * 2, fs * 1.25);
      c.fillStyle = "#666"; c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText(text, right, base);
      return await new Promise(res => cv.toBlob(b => res(b || blob), "image/jpeg", 0.92));
    } catch (e) { return blob; }
  }
  async function getBlob0(n, file) {
    let r = null;
    if (isPre(n)) {
      try { r = await fetch("/api/pre?f=" + encodeURIComponent(file) + "&t=" + encodeURIComponent(PASS[n.file] || ""), { cache: "no-store" }); } catch (e) { r = null; }
      if (!r || !r.ok) throw new Error("pre"); return await r.blob();
    }
    try { r = await fetch(full(n, file), { mode: "cors", cache: "no-cache" }); } catch (e) { r = null; }
    if ((!r || !r.ok) && PROD) { try { r = await fetch("/api/dl?f=" + encodeURIComponent(file), { cache: "no-store" }); } catch (e) { r = null; } }
    if (!r || !r.ok) throw new Error("load");
    return await r.blob();
  }
  async function getBlob(n, file) {
    let r = null;
    if (isPre(n)) { if (!PASS[n.file]) throw new Error("locked"); return await finish(n, file, await getBlob0(n, file)); }
    try { r = await fetch(full(n, file), { mode: "cors", cache: "no-cache" }); } catch (e) { r = null; }
    if ((!r || !r.ok) && PROD) { try { r = await fetch("/api/dl?f=" + encodeURIComponent(file), { cache: "no-store" }); } catch (e) { r = null; } }
    if (!r || !r.ok) throw new Error("load");
    return await finish(n, file, await r.blob());
  }
  async function finish(n, file, b) {
    if (file === n.file && kindOf(n) === "塗り絵" && window.rekupuriFrame) { const fb = await window.rekupuriFrame(b), m = NV.nm; return m && window.rekupuriName ? await window.rekupuriName(fb, m, n.title) : fb; }
    if ((file === n.file || file === n.answer) && kindOf(n) === "脳トレ" && window.rekupuriStamp) return await window.rekupuriStamp(file === n.file && NV.nt ? await noteBlob(b) : b);
    if (file === n.sample && n.file && kindOf(n) === "塗り絵" && window.rekupuriFrameSample) {
      try { const lb = await getBlob0(n, n.file); const fb = await window.rekupuriFrameSample(lb, b); if (fb) return fb; } catch (e) {}
    }
    if (file === n.sample) return await stampSample(b);
    return b;
  }
  const busy = new Set();
  async function save(file, src, ctx) {
    const n = ALL.find(x => x.file === file || x.answer === file || x.sample === file || x.pdf === file); if (!n || busy.has(file)) return;
    if (isPre(n) && !PASS[n.file]) { openMd(n.file); return; }
    busy.add(file);
    const name = dlName(n, file);
    const go = (url, direct) => { const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    let inApp = false;
    try { const b = await getBlob(n, file); inApp = !!(window.rekupuriAppSave && await window.rekupuriAppSave(b, name)); if (!inApp) { const u = URL.createObjectURL(b); go(u); setTimeout(() => URL.revokeObjectURL(u), 30000); } }
    catch (e) { if (isPre(n)) { busy.delete(file); toast("保存できませんでした", "時間をおいてもう一度お試しください"); return; } if (PROD) go("/api/dl?f=" + encodeURIComponent(file) + "&n=" + encodeURIComponent(name), true); else window.open(full(n, file), "_blank"); }
    busy.delete(file);
    if (file === n.file || file === n.pdf) { markUsed(n.file); logSave(n.file, src || window.RK_SRC, ctx === undefined ? window.RK_CTX : ctx); }
    else logSave(file, src || window.RK_SRC, null);
    if (!inApp) toast(`「${n.title}」を保存しました`, file === n.pdf ? "全体図と塗り絵をまとめたPDFです。A4・実際のサイズで印刷してください" : nmMsg(n, file) + "A4サイズで印刷してお使いください");
    if (file === n.file || file === n.pdf) refreshCard(n.file);
  }

  /* ---------- print (test) ---------- */
  let jspdfP = null;
  const loadPdf = () => jspdfP || (jspdfP = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = () => res(window.jspdf.jsPDF); s.onerror = rej; document.head.appendChild(s); }));
  async function toJpeg(blob) {
    const bmp = await createImageBitmap(blob), cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height;
    const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(bmp, 0, 0);
    return { url: cv.toDataURL("image/jpeg", 0.92), w: bmp.width, h: bmp.height };
  }
  async function printIt(file, btn, src, ctx, mode) {
    const n = ALL.find(x => x.file === file || x.sample === file); if (!n || busy.has("p:" + file)) return;
    if (isPre(n) && !PASS[n.file]) { openMd(n.file); return; }
    const isS = file === n.sample;
    busy.add("p:" + file);
    const win = window.open("", "_blank");
    if (win) win.document.write('<p style="font:16px sans-serif;padding:24px">印刷用のPDFを作成しています…</p>');
    const old = btn ? btn.textContent : ""; if (btn) btn.textContent = "作成中…";
    try {
      if (kindOf(n) === "壁紙作り" && n.pdf) {
        const b = await getBlob(n, n.pdf), url = URL.createObjectURL(new Blob([b], { type: "application/pdf" }));
        if (win) win.location.href = url; else window.open(url, "_blank");
        markPrinted(n.file); logSave(n.file, src || window.RK_SRC, Object.assign({}, ctx || {}, { pr: "1" })); refreshCard(n.file);
        toast(`「${n.title}」の印刷画面を開きました`, "A4・実際のサイズ（100%）で印刷してください");
        busy.delete("p:" + file); return;
      }
      const JsPDF = await loadPdf();
      const hasA = kindOf(n) === "脳トレ" && n.answer, md = hasA ? (mode || "b") : "q";
      const files = isS ? [n.sample] : md === "a" ? [n.answer] : md === "q" ? [n.file] : [n.file, n.answer];
      let doc = null;
      for (const f of files) {
        const im = await toJpeg(await getBlob(n, f)), land = im.w > im.h, W = land ? 297 : 210, H = land ? 210 : 297;
        if (!doc) doc = new JsPDF({ orientation: land ? "l" : "p", unit: "mm", format: "a4" }); else doc.addPage("a4", land ? "l" : "p");
        const r = Math.min(W / im.w, H / im.h), w = im.w * r, h = im.h * r;
        doc.addImage(im.url, "JPEG", (W - w) / 2, (H - h) / 2, w, h);
      }
      doc.setProperties({ title: n.title + (isS ? "（見本）" : md === "a" ? "（答え）" : "") }); doc.autoPrint();
      const url = URL.createObjectURL(doc.output("blob"));
      if (win) win.location.href = url; else window.open(url, "_blank");
      markPrinted(file); logSave(md === "a" ? n.answer : file, src || window.RK_SRC, Object.assign({}, ctx || {}, { pr: "1" }, hasA ? { pm: md } : {})); if (!isS) refreshCard(n.file);
      document.querySelectorAll(`.md [data-print="${CSS.escape(file)}"]`).forEach(b => { b.classList.add("pdone"); });
      toast(`「${n.title}」${isS ? "の色見本" : md === "a" ? "の答え" : md === "b" ? "（問題と答え）" : ""}の印刷画面を開きました`, nmMsg(n, file) + "A4サイズで印刷してください");
    } catch (e) { if (win) win.close(); toast("印刷用PDFを作れませんでした", "保存してから印刷してください"); }
    if (btn && btn.textContent === "作成中…") btn.textContent = old; if (!isS) refreshCard(file); busy.delete("p:" + file);
  }

  /* ---------- お気に入りからまとめて印刷（1つのPDFにして1回で印刷） ---------- */
  async function printMany(files, mode, onProg) {
    const list = files.map(f => ALL.find(x => x.file === f)).filter(n => n && (!isPre(n) || PASS[n.file]));
    if (!list.length || busy.has("many")) return;
    busy.add("many");
    const win = window.open("", "_blank");
    if (win) win.document.write('<title>印刷の準備中</title><p id="p" style="font:18px sans-serif;padding:24px">印刷用のPDFを作成しています…</p>');
    const jobs = [];
    list.forEach(n => {
      if (kindOf(n) === "壁紙作り" && n.pages && n.pages.length) n.pages.forEach(p => jobs.push([n, p]));
      else { jobs.push([n, n.file]); if (mode === "b" && kindOf(n) === "脳トレ" && n.answer) jobs.push([n, n.answer]); }
    });
    const bad = new Set(); let doc = null, i = 0;
    try {
      const JsPDF = await loadPdf();
      for (const [n, f] of jobs) {
        i++; if (onProg) onProg(i, jobs.length);
        try { const p = win && !win.closed && win.document.getElementById("p"); if (p) p.textContent = `印刷用のPDFを作成しています… ${i} / ${jobs.length}枚`; } catch (e) {}
        let im; try { im = await toJpeg(await getBlob(n, f)); } catch (e) { bad.add(n); continue; }
        const land = im.w > im.h, W = land ? 297 : 210, H = land ? 210 : 297;
        if (!doc) doc = new JsPDF({ orientation: land ? "l" : "p", unit: "mm", format: "a4" }); else doc.addPage("a4", land ? "l" : "p");
        const r = Math.min(W / im.w, H / im.h), w = im.w * r, h = im.h * r;
        doc.addImage(im.url, "JPEG", (W - w) / 2, (H - h) / 2, w, h);
      }
      if (!doc) throw new Error("none");
      doc.setProperties({ title: `介護のレクプリ まとめて印刷（${list.length - bad.size}件）` }); doc.autoPrint();
      const url = URL.createObjectURL(doc.output("blob"));
      if (win && !win.closed) win.location.href = url; else window.open(url, "_blank");
      list.filter(n => !bad.has(n)).forEach(n => { markPrinted(n.file); logSave(n.file, "bulk", { pr: "1" }); refreshCard(n.file); });
      toast(`${list.length - bad.size}件の印刷画面を開きました`, bad.size ? `読み込めなかったもの：${[...bad].map(n => n.title).join("、")}` : "A4サイズで印刷してください");
    } catch (e) { if (win) win.close(); toast("印刷用PDFを作れませんでした", "枚数を減らすか、まとめて保存してから印刷してください"); }
    busy.delete("many");
  }

  /* ---------- 印刷の選択（脳トレ：問題・答え・両方） ---------- */
  function closeChoice() { const c = document.querySelector(".pchoose"); if (c) c.remove(); }
  function showPrintChoice(btn, n, inMd) {
    const had = document.querySelector(".pchoose"); closeChoice(); if (had && had.__btn === btn) return;
    const c = document.createElement("div"); c.className = "pchoose"; c.dataset.md = inMd ? "1" : "0"; c.__btn = btn;
    const f = esc(n.file);
    c.innerHTML = `<div class="pct">どれを印刷しますか？</div><button class="btn" data-print="${f}" data-pmode="q">問題だけ</button><button class="btn" data-print="${f}" data-pmode="a">答えだけ</button><button class="btn" data-print="${f}" data-pmode="b">問題と答え</button>`;
    document.body.appendChild(c);
    const r = btn.getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
    c.style.top = top + "px"; c.style.left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8) + "px";
  }
  document.addEventListener("click", e => { const c = document.querySelector(".pchoose"); if (c && !c.contains(e.target) && !(e.target.closest && e.target.closest("[data-print]") === c.__btn)) closeChoice(); }, true);
  addEventListener("scroll", closeChoice, { passive: true }); addEventListener("resize", closeChoice);

  /* ---------- modal ---------- */
  let mdN = null, mdTab = "l", zoom = 100, mdPg = -1;
  // 図柄の近さ（R2 の search/sim.json：各絵に図柄が近い順の一覧）
  let SIM = {};
  try { fetch("https://img.rekupuri.com/search/sim.json", { mode: "cors" }).then(r => r.ok ? r.json() : null).then(j => { if (j) SIM = j; }).catch(() => {}); } catch (e) {}
  function related(n) {
    const k = kindOf(n), pool = LIST.filter(x => x.file !== n.file && kindOf(x) === k);
    // 1. 名前が近い（同じ名前 → 名前の一部が同じ → 同じ漢字） 2. ジャンルが同じ 3. 図柄が近い
    const nm = t => String(t).replace(/[（(][^）)]*[）)]/g, "").replace(/その[0-9０-９一二三四五六七八九十]+|[0-9０-９]+$/g, "").replace(/[ 　・、。！？!?〜~ーのと]/g, "");
    const bg = t => { const a = new Set(); for (let i = 0; i < t.length - 1; i++) a.add(t.slice(i, i + 2)); return a; };
    const KJ = /[\u4e00-\u9fff]/, SK = "春夏秋冬一二三四五六七八九十日月";
    const nn = nm(n.title), nb = bg(nn);
    const nameSc = x => {
      const t = nm(x.title); if (!t || !nn) return 0;
      if (t === nn) return 100;
      if (t.length >= 2 && nn.length >= 2 && (t.includes(nn) || nn.includes(t))) return 80;
      let c = 0; bg(t).forEach(b => { if (nb.has(b)) c++; });
      if (c) return 50 + 5 * c;
      let kj = 0; new Set(t).forEach(ch => { if (KJ.test(ch) && !SK.includes(ch) && nn.includes(ch)) kj++; });
      return kj ? 20 + 5 * Math.min(kj, 2) : 0;
    };
    const near = SIM[n.file] || [], rank = new Map(near.map((f, i) => [f, i]));
    const pic = x => { const i = rank.has(x.file) ? rank.get(x.file) : (SIM[x.file] || []).indexOf(n.file); return i >= 0 ? 9 * (1 - i / 30) : 0; };
    const sc = x => nameSc(x) + (x.genre && x.genre === n.genre ? 10 : 0) + pic(x) + (x.season === n.season ? 0.3 : 0) + (x.diff === n.diff ? 0.2 : 0) + Math.random() * 0.1;
    return pool.map(x => [sc(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);
  }
  let mdSrc = "list", mdCtx = null;
  function openMd(file, tab, src) {
    const n = ALL.find(x => x.file === file); if (!n) return;
    mdN = n; mdTab = tab || "l"; zoom = 100; mdPg = -1; mdSrc = src || window.RK_SRC; mdCtx = src ? null : window.RK_CTX; renderMd();
    if (kindOf(n) === "塗り絵" || kindOf(n) === "脳トレ" || kindOf(n) === "壁紙作り") logOpen(n.file, "lb", mdSrc); if (mdTab === "s") logOpen(n.sample, "smp", mdSrc);
    const md = document.querySelector(".md"); if (!md.classList.contains("on")) { try { history.pushState({ md: 1 }, ""); } catch (e) {} } md.classList.add("on"); document.body.style.overflow = "hidden";
    const bx = md.querySelector(".box"); bx.setAttribute("tabindex", "-1"); bx.focus({ preventScroll: true });
  }
  function hideMd() { document.querySelector(".md").classList.remove("on"); document.body.style.overflow = ""; }
  function closeMd() { if (!document.querySelector(".md.on")) return; if (history.state && history.state.md) history.back(); else hideMd(); }
  addEventListener("popstate", hideMd);
  function upgradeMd() {
    const im = document.querySelector(".md .view img"); if (!im || !im.dataset.full) return;
    const u = im.dataset.full, pre = new Image(); pre.onload = () => { if (im.isConnected && im.dataset.full === u) im.src = u; }; pre.src = u;
  }
  function renderMd() {
    const n = mdN, k = kindOf(n);
    const tabs = k === "脳トレ" ? (n.answer ? [["l", "問題"], ["a", "答え"]] : [["l", "問題"]]) : (n.sample ? [["l", "線画"], ["s", "色見本"]] : [["l", "線画"]]);
    const f = mdTab === "s" ? n.sample : mdTab === "a" ? n.answer : (k === "壁紙作り" && n.pdf ? n.pdf : n.file);
    const PGL = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫";
    const vf = k === "壁紙作り" && mdTab !== "s" && mdPg >= 0 && n.pages && n.pages[mdPg] ? n.pages[mdPg] : (f === n.pdf ? n.file : f);
    const wpages = k === "壁紙作り" && mdTab !== "s" && n.pages && n.pages.length ? `<div class="wpages"><h3>保存・印刷される内容<small>A4縦・全${n.pages.length}枚<br>押すと大きく表示</small></h3><div class="wpg">${n.pages.map((p, i) => `<button type="button" data-wpg="${i}" aria-pressed="${mdPg === i}"><img loading="lazy" alt="" src="${sthumb(n, p)}"><span>${i ? PGL[i - 1] : "全体図"}</span></button>`).join("")}</div></div>` : "";
    const rel = related(n), pf = mdTab === "s" ? n.sample : n.file;
    document.querySelector(".md .box").classList.toggle("wall", k === "壁紙作り");
    document.querySelector(".md .box").innerHTML = `<div class="top"><div class="tt2"><h2 id="mdT">${esc(n.title)}</h2><div class="meta">${esc(metaOf(n))}</div></div><div class="tb" role="tablist">${tabs.map(([id, t]) => `<button role="tab" aria-selected="${mdTab === id}" data-mtab="${id}">${t}</button>`).join("")}</div><button class="mdx" data-close aria-label="閉じる">${ico("x", 22)}</button></div>
<div class="scr">
<div class="body"><div class="view"><img alt="${esc(n.title)}" src="${thumb(n, vf)}" data-full="${full(n, vf)}" onload="this.closest('.box').classList.toggle('tate',this.naturalHeight>this.naturalWidth)">${k !== "カレンダー" ? `<button class="vstar" data-fav="${esc(n.file)}" aria-pressed="${isFav(n.file)}" aria-label="お気に入り">${ico("star", 24)}</button>` : ""}<button class="fsb" data-fs aria-label="全画面で見る">${ico("full", 18)}全画面</button>${wpages}</div>

${rel.length ? `<div class="rel"><div class="h2" style="margin:0"><h2 style="font-size:18px">似た${k === "脳トレ" ? "脳トレ" : k === "カレンダー" ? "カレンダー" : k === "壁紙作り" ? "壁紙作り" : "塗り絵"}</h2></div><div class="g">${rel.map(r => `<button data-open="${esc(r.file)}" data-src="nita"><img loading="lazy" alt="" src="${sthumb(r)}">${esc(r.title)}</button>`).join("")}</div></div>` : ""}</div></div><div class="mdf">${(k === "塗り絵" && mdTab !== "s") || (k === "脳トレ" && mdTab !== "a") ? nmOpt(k) : ""}<div class="row2">${PT && k !== "カレンダー" ? `<button class="btn p" data-save="${esc(f)}">${ico("down", 19)}${mdTab === "s" ? "色見本を保存" : mdTab === "a" ? "答えを保存" : k === "脳トレ" ? "問題を保存" : k === "壁紙作り" ? "まとめて保存" : "保存する"}</button><button class="btn ptb mdp${isPrinted(pf) ? " pdone" : ""}" data-print="${esc(pf)}">${ico("print", 17)}${isPrinted(pf) ? "もう一度印刷" : mdTab === "s" ? "色見本を印刷" : k === "壁紙作り" ? "まとめて印刷" : "直接印刷する"}</button>` : `<button class="btn g" data-fav="${esc(n.file)}" aria-pressed="${isFav(n.file)}">${ico("star", 19)}${isFav(n.file) ? "お気に入り済み" : "<span>お気に入り<span class=lg>に追加</span></span>"}</button><button class="btn p" data-save="${esc(f)}">${ico("down", 19)}${mdTab === "s" ? "色見本を保存" : mdTab === "a" ? "答えを保存" : k === "壁紙作り" ? "まとめて保存" : "<span><span class=lg>印刷用画像を</span>保存</span>"}</button>`}</div>
</div>`;
    upgradeMd();
    if (isPre(n) && PASS[n.file]) { const vi = document.querySelector(".md .view img"); if (vi) { vi.dataset.pref = vf; swapPre(document.querySelector(".md")); } }
    if (isPre(n)) {
      const box = document.querySelector(".md .box"), ttl = box.querySelector(".tt2 .meta");
      if (ttl) ttl.insertAdjacentHTML("beforeend", ` ・ <b class="pday2">${openLabel(n)}</b>`);
      if (!PASS[n.file]) { const mf = box.querySelector(".mdf"); if (mf) mf.innerHTML = `<div class="premd"><p>この${kindOf(n)}は作成中です（${openLabel(n)}）。<br>かんたんなアンケートに1回答えると、予定の素材をすべてひと足先に保存・印刷できます。</p><button class="btn p" data-pre="${esc(n.file)}">${ico("pen", 19)}アンケートに答えて先行保存</button></div>`; }
    }
    if (window.RK_MDHOOK) { try { window.RK_MDHOOK(n, mdTab); } catch (e) {} }
  }

  /* ---------- 予告：アンケート ---------- */
  // [キー, 質問, 選択肢, 複数選べるか]。「その他」を選ぶと記述欄が出る
  const SV = [
    ["place", "どちらでお使いですか？", ["デイサービス・デイケア", "特養・老健などの入所施設", "グループホーム", "有料老人ホーム・サ高住", "病院", "ご家庭", "その他"], 0],
    ["state", "使う方はどんなご様子ですか？（あてはまるものを全部）", ["ほぼご自分で塗れる", "声かけ・見守りがあれば塗れる", "手伝いが必要", "その他"], 1],
    ["from", "レクプリを何で知りましたか？", ["Google・Yahoo!などの検索", "Instagram", "note", "職場の人・知り合いから", "職場のパソコンのお気に入りなど", "その他"], 0],
    ["diff", "今の塗り絵の難しさはどうですか？", ["ちょうどいい", "もっと簡単なものを増やしてほしい", "もっと難しいものを増やしてほしい", "いろいろな難しさがほしい", "その他"], 0],
    ["line", "線の太さはどうですか？", ["今くらいでいい", "もっと太い方がいい", "もっと細くていい", "その他"], 0]
  ];
  const SVT = [["want", "次にほしい題材があれば教えてください（任意）", "例：お月見、昔のおもちゃ"], ["good", "特によかった塗り絵があれば教えてください（任意）", "例：雪見障子、さんまの塩焼き"]];
  function showSurvey(file) {
    const n = ALL.find(x => x.file === file); if (!n) return;
    if (!document.querySelector(".md.on") || mdN !== n) openMd(file);
    const box = document.querySelector(".md .box");
    box.innerHTML = `<div class="top"><div class="tt2"><h2 id="mdT">アンケート</h2><div class="meta">${esc(n.title)}（${openLabel(n)}）</div></div><button class="mdx" data-close aria-label="閉じる">${ico("x", 22)}</button></div>
<div class="scr"><form class="svf" data-f="${esc(file)}" onsubmit="return false"><p class="svlead">選ぶだけの質問が5つです。送信すると「予定」の一覧に移り、予定の素材をすべて保存・印刷できます（3時間）。</p>
${SV.map(([k, q, opts, multi], i) => `<fieldset data-k="${k}"><legend>${i + 1}. ${q}</legend><div class="svo">${opts.map(o => `<label><input type="${multi ? "checkbox" : "radio"}" name="${k}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div><input type="text" class="svother" name="${k}_o" maxlength="80" placeholder="その他の内容" hidden></fieldset>`).join("")}
${SVT.map(([k, q, ph], i) => `<fieldset><legend>${SV.length + i + 1}. ${q}</legend><input type="text" name="${k}" maxlength="100" placeholder="${ph}"></fieldset>`).join("")}
<p class="svhint">1〜5の質問すべてにチェックを入れると、送信できるようになります。</p><p class="sverr" role="alert"></p></form></div>
<div class="mdf"><div class="row2"><button class="btn g" data-svback="${esc(file)}">戻る</button><button class="btn p" data-svsend disabled>送信して先行保存</button></div></div>`;
    const fm = box.querySelector(".svf"), sb = box.querySelector("[data-svsend]");
    const ready = () => SV.every(([k]) => { const fs = fm.querySelector(`fieldset[data-k="${k}"]`); if (!fs.querySelector("input:checked")) return false; return !fs.querySelector('input[value="その他"]:checked') || !!fs.querySelector(".svother").value.trim(); });
    const upd = () => { sb.disabled = !ready(); const er = fm.querySelector(".sverr"); if (er) er.textContent = sb.disabled ? "" : ""; fm.querySelector(".svhint").hidden = !sb.disabled; };
    fm.addEventListener("change", e => {
      const fs = e.target.closest("fieldset[data-k]");
      if (fs && e.target.type !== "text") { const o = fs.querySelector(".svother"), on = !!fs.querySelector('input[value="その他"]:checked'); o.hidden = !on; if (on) o.focus(); }
      upd();
    });
    fm.addEventListener("input", upd);
  }
  async function sendSurvey(btn) {
    const fm = document.querySelector(".md .svf"); if (!fm) return;
    const er = fm.querySelector(".sverr"), file = fm.dataset.f, a = {};
    for (const [k, q, , multi] of SV) {
      const v = [...fm.querySelectorAll(`input[name="${k}"]:checked`)].map(x => x.value);
      if (!v.length) { er.textContent = `「${q.replace(/（.*）/, "")}」を選んでください`; fm.querySelector(`fieldset[data-k="${k}"]`).scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      const o = (fm.querySelector(`input[name="${k}_o"]`).value || "").trim().slice(0, 80);
      if (v.includes("その他") && !o) { er.textContent = "「その他」の内容を書いてください"; fm.querySelector(`input[name="${k}_o"]`).focus(); return; }
      a[k] = multi ? v : v[0]; if (v.includes("その他")) a[k + "_o"] = o;
    }
    for (const [k] of SVT) a[k] = (fm.querySelector(`input[name="${k}"]`).value || "").trim().slice(0, 100);
    btn.disabled = true; btn.textContent = "送信中…"; er.textContent = "";
    try {
      const r = await fetch("/api/survey", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ f: file, a, did: deviceId() }) });
      const j = await r.json();
      if (!j || !j.ok || !j.t) throw new Error("x");
      const n = ALL.find(x => x.file === file), dest = new URL(L(n && kindOf(n) === "脳トレ" ? "noutore" : "nurie"), location.href);
      dest.searchParams.set("sort", "yotei"); dest.hash = "pass=" + j.t;
      if (dest.pathname + dest.search === location.pathname + location.search) { location.hash = dest.hash; location.reload(); } else location.href = dest.toString();
    } catch (e) { btn.disabled = false; btn.textContent = "送信して先行保存"; er.textContent = "送信できませんでした。時間をおいてもう一度お試しください"; }
  }

  /* ---------- 全画面表示（スマホで横長を大きく） ---------- */
  function openFs() {
    const im = document.querySelector(".md .view img"); if (!im) return;
    const src = im.dataset.full && im.dataset.up ? im.dataset.full : im.src;
    const o = document.createElement("div"); o.className = "fsv"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "全画面表示");
    o.innerHTML = `<img alt="" src="${src}"><button class="fsx" aria-label="閉じる">${ico("x", 22)}</button><span class="fsh">画面を押すと閉じます</span>`;
    const fit = () => { const i = o.querySelector("img"), w = i.naturalWidth || 1414, h = i.naturalHeight || 1000, vw = innerWidth, vh = innerHeight, rot = w > h && vh > vw;
      i.style.transform = rot ? "translate(-50%,-50%) rotate(90deg)" : "translate(-50%,-50%)";
      const s = rot ? Math.min(vh / w, vw / h) : Math.min(vw / w, vh / h); i.style.width = w * s * .96 + "px"; i.style.height = h * s * .96 + "px"; };
    o.querySelector("img").onload = fit; addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); o.remove(); };
    o.addEventListener("click", close); document.body.appendChild(o); fit();
    if (!im.dataset.up && im.dataset.full) { const f = new Image(); f.onload = () => { const i = o.querySelector("img"); if (i) { i.src = im.dataset.full; } }; f.src = im.dataset.full; }
  }
  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    if (e.target.classList && e.target.classList.contains("md")) { closeMd(); return; }
    const t = e.target.closest("button,[data-chk]"); if (!t) return;
    if (t.dataset.close !== undefined) return closeMd();
    if (t.dataset.fs !== undefined) { openFs(); return; }
    if (t.dataset.fav) {
      const on = toggleFav(t.dataset.fav); logFav(t.dataset.fav, on);
      document.querySelectorAll(`[data-fav="${CSS.escape(t.dataset.fav)}"]`).forEach(b => b.setAttribute("aria-pressed", on));
      if (t.closest(".md")) renderMd();
      toast(on ? "お気に入りに追加しました" : "お気に入りから外しました", on ? (PT ? "お気に入りページからまとめて保存・印刷できます" : "お気に入りページからまとめて保存できます") : "");
      document.dispatchEvent(new CustomEvent("favchange")); return;
    }
    if (t.dataset.pre) { showSurvey(t.dataset.pre); return; }
    if (t.dataset.svback) { renderMd(); return; }
    if (t.dataset.svsend !== undefined) { sendSurvey(t); return; }
    if (t.dataset.print) {
      const inMd = !!t.closest(".md") || !!t.closest(".pchoose") && t.closest(".pchoose").dataset.md === "1";
      const n = ALL.find(x => x.file === t.dataset.print);
      if (n && kindOf(n) === "脳トレ" && n.answer && !t.dataset.pmode && !(isPre(n) && !PASS[n.file])) { showPrintChoice(t, n, inMd); return; }
      const pb = t.dataset.pmode ? t.closest(".pchoose").__btn : t; closeChoice();
      printIt(t.dataset.print, pb, inMd ? mdSrc : (t.dataset.src || window.RK_SRC), inMd ? mdCtx : window.RK_CTX, t.dataset.pmode); return;
    }
    if (t.dataset.save) { const inMd = !!t.closest(".md"); save(t.dataset.save, inMd ? mdSrc : (t.dataset.src || window.RK_SRC), inMd ? mdCtx : undefined); return; }
    if (t.dataset.open) { openMd(t.dataset.open, t.dataset.tab, t.dataset.src || (t.closest(".md") ? "nita" : null)); return; }
    if (t.dataset.wpg !== undefined) { const i = +t.dataset.wpg; mdPg = mdPg === i ? -1 : i; if (mdTab === "s") mdTab = "l"; renderMd(); return; }
    if (t.dataset.mtab) { mdTab = t.dataset.mtab; mdPg = -1; renderMd(); if (mdTab === "s") logOpen(mdN.sample, "smp", mdSrc); return; }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMd(); });
  const inZoom = t => t && t.tagName === "IMG" && !!t.closest(".md .view, .fsv");
  document.addEventListener("contextmenu", e => { if (inZoom(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", e => { if (inZoom(e.target)) e.preventDefault(); });

  /* ---------- request ---------- */
  const RQ_SV = {
    l1: '<path d="M3 12h18" stroke-width="1"/>', l2: '<path d="M3 12h18" stroke-width="2.4"/>', l3: '<path d="M3 12h18" stroke-width="4.5"/>',
    c1: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="6"/>',
    c2: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 17l5-6 4 4 3-3 6 6"/><circle cx="16" cy="8" r="1.6"/>',
    c3: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="9" r="2.2"/><circle cx="16" cy="9" r="2.2"/><circle cx="8" cy="16" r="2.2"/><circle cx="16" cy="16" r="2.2"/>',
    d1: '<rect x="7" y="3" width="10" height="18" rx="1.5"/>', d2: '<rect x="3" y="7" width="18" height="10" rx="1.5"/>'
  };
  const RQ_G = [
    ["kind", "種類", [["塗り絵"], ["脳トレ"], ["カレンダー"]], "r"],
    ["season", "季節", [["春"], ["夏"], ["秋"], ["冬"], ["通年"]], "c", "n"],
    ["genre", "ジャンル", null, "c"],
    ["line", "線の太さ", [["細め", "l1"], ["ふつう", "l2"], ["太め", "l3"]], "c", "n"],
    ["comp", "構図", [["大きく1つ", "c1"], ["背景・風景あり", "c2"], ["いくつか並べる", "c3"]], "c", "n"],
    ["diff", "難しさ", [["初級"], ["中級"], ["上級"]], "c"],
    ["dir", "向き", [["縦向き", "d1"], ["横向き", "d2"]], "c", "n"]
  ];
  const rqGenres = kind => { const c = {}; LIST.forEach(n => { if (kindOf(n) === kind && n.genre && n.genre !== "その他") c[n.genre] = (c[n.genre] || 0) + 1; }); return Object.keys(c).sort((x, y) => c[y] - c[x]).slice(0, 12).map(g => [g]); };
  let rqEl = null, rqLast = null;
  function rqClose() {
    if (!rqEl) return; const el = rqEl; rqEl = null;
    el.classList.remove("on"); document.documentElement.style.overflow = "";
    setTimeout(() => el.remove(), 220);
  }
  function rqShell(inner) {
    if (rqEl) { rqEl.innerHTML = inner; return rqEl; }
    rqEl = document.createElement("div"); rqEl.className = "rqp"; rqEl.innerHTML = inner;
    document.body.appendChild(rqEl); document.documentElement.style.overflow = "hidden";
    rqEl.addEventListener("click", e => {
      if (e.target === rqEl || e.target.closest(".rqx")) { rqClose(); return; }
      const o = e.target.closest("[data-rqopen]"); if (o) { e.preventDefault(); const f = o.dataset.rqopen; rqClose(); setTimeout(() => openMd(f, "l", "req"), 230); return; }
      if (e.target.closest("[data-rqagain]")) { openReq("", rqLast && rqLast.kind); }
    });
    requestAnimationFrame(() => requestAnimationFrame(() => rqEl && rqEl.classList.add("on")));
    return rqEl;
  }
  const RQ_HEAD = t => `<div class="rqh"><h2 id="rqT">${t}</h2><button type="button" class="rqx rqxi" aria-label="閉じる">${ico("x", 22)}</button></div>`;
  function openReq(q, kind) {
    const sv = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${RQ_SV[k]}</svg>`;
    const opt = (k, t, v, ic, on) => `<label><input type="${t}" name="rq_${k}" value="${esc(v)}"${on ? " checked" : ""}><span>${ic ? sv(ic) : ""}${esc(v)}</span></label>`;
    const auto = k => `<label><input type="radio" name="rq_${k}" value="" checked><span>おまかせ</span></label>`;
    const grp = ([k, lb, opts, ty]) => `<fieldset class="rqg" data-g="${k}"><legend>${lb}</legend><div class="rqo">${ty === "c" ? auto(k) : ""}${(opts || []).map(([v, ic]) => opt(k, "radio", v, ic, ty === "r" && v === (kind || "塗り絵"))).join("")}</div></fieldset>`;
    const el = rqShell(`<form class="rqb" role="dialog" aria-modal="true" aria-labelledby="rqT">${RQ_HEAD("リクエストを送る")}
<div class="rqbody"><p class="rqs">ほしいものを書いて送るだけでOKです。下の項目は最初はすべて「おまかせ」です。こだわりたいところだけ選んでください。</p>
<label class="rqm"><span>ほしいもの<em>必須</em></span><input type="text" name="q" maxlength="60" required placeholder="" value="${esc(q || "")}"></label>
${RQ_G.map(grp).join("")}
<label class="rqm"><span>ひとこと<em class="o">任意</em></span><textarea name="memo" maxlength="200" rows="2" placeholder=""></textarea></label>
<p class="rqn">お名前やご連絡先は不要です。いただいたリクエストをもとに素材を増やしています（すべてにお応えできるとは限りません）。</p></div>
<div class="rqft"><div class="rqsum" aria-live="polite"></div><div class="rqa"><button type="button" class="btn rqx">やめる</button><button type="submit" class="btn p">この内容で送る</button></div></div></form>`);
    const f = el.querySelector("form");
    const sum = () => {
      const v = [f.q.value.trim() || "（ほしいものを入力）"];
      RQ_G.forEach(([k]) => { const fs = f.querySelector(`[data-g="${k}"]`); if (fs.hidden) return; const c = fs.querySelector("input:checked"); if (c && c.value) v.push(c.value); });
      f.querySelector(".rqsum").innerHTML = `<small>送る内容</small>` + v.map((x, i) => `<span class="${i ? "" : "q"}">${esc(x)}</span>`).join("");
    };
    const sync = () => {
      const k = (f.querySelector('[name="rq_kind"]:checked') || {}).value;
      RQ_G.forEach(g => { if (g[4] === "n") f.querySelector(`[data-g="${g[0]}"]`).hidden = k !== "塗り絵"; });
      const gf = f.querySelector('[data-g="genre"]'), gs = k === "カレンダー" ? [] : rqGenres(k);
      if (gf.dataset.k !== k) { const cur = (gf.querySelector("input:checked") || {}).value || ""; const has = gs.some(([v]) => v === cur); gf.dataset.k = k; gf.querySelector(".rqo").innerHTML = auto("genre") + gs.map(([v]) => opt("genre", "radio", v, "", has && v === cur)).join(""); if (has) gf.querySelector('input[value=""]').checked = false; }
      gf.hidden = !gs.length;
      f.querySelector('[data-g="diff"]').hidden = k === "カレンダー";
      const ex = RQ_EX[k] || RQ_EX["塗り絵"]; f.q.placeholder = ex[2]; f.memo.placeholder = ex[3];
      sum();
    };
    sync(); f.addEventListener("change", sync); f.q.addEventListener("input", sum);
    const inp = f.q; setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 60);
    f.addEventListener("submit", e => {
      e.preventDefault();
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      const b = { q: v, memo: f.memo.value.trim(), p: location.pathname + location.search, did: deviceId() };
      RQ_G.forEach(([k]) => { const fs = f.querySelector(`[data-g="${k}"]`); if (fs.hidden) return; const c = fs.querySelector("input:checked"); if (c && c.value) b[k] = c.value; });
      const sb = f.querySelector('[type="submit"]'); sb.disabled = true; sb.textContent = "送信中…";
      sendReq(b).catch(() => { sb.disabled = false; sb.textContent = "この内容で送る"; });
    });
  }
  function rqNear(b) {
    const ws = b.q.split(/[\s,、・]+/).filter(w => w.length >= 1);
    const k = b.kind || "塗り絵";
    const hit = LIST.filter(n => kindOf(n) === k && ws.some(w => [n.title, n.genre].join(" ").includes(w)));
    return (hit.length ? hit : []).slice(0, 4);
  }
  function rqBack(b) {
    const nt = b.kind === "脳トレ", lb = (nt ? "脳トレ" : "塗り絵") + "に戻る", pg = new URLSearchParams(location.search).get("page") || "";
    const here = /gallery/.test(location.pathname) && (nt ? pg === "noutore" : (!pg || pg === "nurie"));
    return here ? `<button type="button" class="btn p rqx">${lb}</button>` : `<a class="btn p" href="${L(nt ? "noutore" : "nurie")}">${lb}</a>`;
  }
  function rqDone(b) {
    rqLast = b;
    const near = rqNear(b), hasReq = LIST.some(n => n.req);
    const tags = [b.q].concat(RQ_G.map(([k]) => k !== "kind" ? b[k] : "").filter(Boolean));
    rqShell(`<div class="rqb rqdone" role="dialog" aria-modal="true" aria-labelledby="rqT">${RQ_HEAD("")}
<div class="rqbody"><div class="rqok"><span class="rqck">${ico("check", 34)}</span><h2>リクエストを受け付けました</h2><p>ありがとうございます。作れたものから順にサイトに追加して、新着に載せます。<br>リクエストから作った作品には「リクエストから生まれました」の印が付きます。</p>
<div class="rqsum done"><small>送った内容</small>${tags.map((x, i) => `<span class="${i ? "" : "q"}">${esc(x)}</span>`).join("")}</div></div>
${near.length ? `<div class="rqnear"><h3>今ある作品から、近いもの</h3><div class="rqng">${near.map(n => `<button type="button" data-rqopen="${esc(n.file)}"><img src="${sthumb(n)}" alt="" loading="lazy"><b>${esc(n.title)}</b></button>`).join("")}</div></div>` : ""}
${hasReq ? `<a class="rqlink" href="${L(b.kind === "脳トレ" ? "noutore" : "nurie")}${b.kind === "脳トレ" ? "&" : "?"}req=1">リクエストから生まれた作品を見る ${ico("arrow", 16)}</a>` : ""}</div>
<div class="rqft"><div class="rqa"><button type="button" class="btn o" data-rqagain>続けてリクエストする</button>${rqBack(b)}</div></div></div>`);
  }
  function sendReq(b) {
    return fetch("/api/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(j => { if (!j || !j.ok) throw 0; document.querySelectorAll(".rqf input").forEach(x => x.value = ""); rqDone(b); })
      .catch(e => { alert("送信できませんでした。時間をおいてもう一度お試しください。"); throw e; });
  }
  document.addEventListener("submit", e => {
    const f = e.target.closest && e.target.closest(".rqf"); if (!f) return; e.preventDefault();
    const v = f.q.value.trim(); if (!v) { f.q.focus(); return; }
    const bt = f.querySelector("button"); bt.disabled = true;
    sendReq({ q: v, kind: f.dataset.k || "", p: location.pathname + location.search, did: deviceId() }).catch(() => {}).then(() => { bt.disabled = false; });
  });
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-req-more]"); if (!t) return; e.preventDefault(); const fm = document.querySelector(".rqf"); openReq(fm ? fm.q.value.trim() : "", fm ? fm.dataset.k : ""); });
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-req]"); if (!t) return; e.preventDefault(); openReq(t.dataset.req || "", t.dataset.reqk || ""); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && rqEl) rqClose(); });

  if (PASSALL) setTimeout(() => { try { toast("アンケートありがとうございました", "予定の素材を保存・印刷できます（3時間）"); } catch (e) {} }, 800);
  // 季節の中の行事での絞り込み（[名前, 題名に含む言葉, 除く言葉]）。作品にマークは付けず、題名からこちらで振り分ける。一覧と特集ページで共用
  const SUBS = {"春":[["ひな祭り",["雛","ひなまつり","お内裏","ひし餅"]],["お花見・桜",["桜","さくら","花見","花より団子"]],["入学・卒業",["入学","卒業","ランドセル"]],["こどもの日",["こいのぼり","こどもの日","かしわもち","柏餅","菖蒲湯","兜","五月人形"]],["母の日",["母の日","カーネーション"]]],"夏":[["七夕",["七夕","織姫","彦星","天の川","笹飾り"]],["夏祭り・花火",["夏祭り","夏まつり","祇園祭","花火","金魚すくい","よーよー","盆踊り","縁日","ほおずき市","浴衣"]],["お盆",["精霊馬","送り火","お盆","盆踊り"]]],"秋":[["お月見",["月見","名月","十三夜","月と","秋の月"]],["敬老の日",["敬老"]],["運動会",["運動会","スポーツの日"]],["ハロウィン",["ハロウィン","かぼちゃハウス"]],["七五三",["七五三","千歳飴"]],["秋祭り・酉の市",["秋祭り","時代祭","酉の市","神輿"]]],"冬":[["クリスマス",["クリスマス","サンタ","ツリー","リース","トナカイ","プレゼント","オーナメント","ベルとリボン","くるみ割り","シュトーレン","お菓子の家","キャンドル","天使","ローストチキン","イルミネーション","靴下","ハンドベル","お菓子の長靴","ポインセチア"],["クリスマスローズ"]],["お正月",["正月","鏡餅","鏡もち","鏡開き","門松","羽子板","羽根つき","獅子舞","ししまい","初詣","初日の出","元旦","おせち","雑煮","屠蘇","年賀","お年玉","しめ縄","凧","かるた","独楽","書き初め","七福神","宝船","一富士","福寿草","千両","松竹梅","初売り","七草","正月鯛","未年","羊","餅つき","だるま","小槌","祝"],["春の七草","雪だるま","ゆきだるま"]],["節分",["節分","豆まき","恵方巻","柊鰯","福豆"]],["バレンタイン",["バレンタイン","ハートのチョコレートの箱","手作りチョコレートの台所","バラの花束とチョコレート"]],["年末・冬至",["大晦日","年越し","除夜","大掃除","師走","歳末","冬至","ゆず湯","柚子湯","12月"]]]};
  const subHit = (x, r) => { const t = String(x.title || "") + "|" + (x.was || ""); return !!r && r[1].some(w => t.includes(w)) && !(r[2] || []).some(w => t.includes(w)); }; // was = 改名前の題名
  // 特定の端末にだけ出すお知らせ（notice.js）。端末の符号はハッシュで照合し、作品がアップされている分だけ案内する
  (function () {
    const N = window.RK_NOTICES || []; if (!N.length) return;
    const hs = s => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16); };
    const me = hs(deviceId()), day = todayJ();
    const seen = id => { try { return localStorage.getItem("rk_ntc_" + id) === "1"; } catch (e) { return true; } };
    const done = id => { try { localStorage.setItem("rk_ntc_" + id, "1"); } catch (e) {} };
    let pick = ""; try { pick = new URLSearchParams(location.search).get("pick") || ""; } catch (e) {}
    const n = N.find(x => x.to === me && !(x.until && x.until < day) && !seen(x.id) && x.id !== pick && (x.href || (x.files || []).some(f => LIST.some(m => m.file === f))));
    if (pick && N.some(x => x.id === pick && x.to === me)) done(pick);
    if (!n) return;
    const cnt = (n.files || []).filter(f => LIST.some(m => m.file === f)).length;
    const show = () => {
      if (document.getElementById("rkntc")) return;
      const el = document.createElement("div"); el.id = "rkntc";
      el.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));z-index:60;box-sizing:border-box;box-shadow:0 8px 28px rgba(80,40,10,.22);border-radius:12px";
      el.innerHTML = `<div role="status" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 18px;border:2px solid #C8612A;border-radius:12px;background:#FBF3EC">${ico("pen", 22)}<div style="flex:1;min-width:220px"><b style="display:block;font-size:17px;color:#C8612A">${esc(n.title)}</b><span style="font-size:15px">${esc(n.text)}${n.href ? "" : "（" + cnt + "枚）"}</span></div><a href="${n.href ? esc(n.href) : "/gallery.html?pick=" + encodeURIComponent(n.id)}" data-ntcgo style="display:inline-flex;align-items:center;height:44px;padding:0 20px;border-radius:999px;background:#C8612A;color:#fff;font-weight:700;text-decoration:none">見てみる</a><button type="button" data-ntcx aria-label="お知らせを閉じる" style="border:0;background:none;font-size:22px;line-height:1;color:#8a7b70;cursor:pointer;padding:6px">×</button></div>`;
      el.querySelector("[data-ntcx]").onclick = () => { done(n.id); el.remove(); };
      el.querySelector("[data-ntcgo]").onclick = () => done(n.id);
      document.body.appendChild(el);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(show, 0)); else setTimeout(show, 0);
  })();
  const GCV = () => window.RK_GC || { ng: {}, ks: {} };
  const genCount = () => Promise.resolve(GCV());
  const genTotal = v => [v.ng, v.ks].reduce((s, m) => s + Object.values(m || {}).reduce((t, x) => t + ((x && x.n) || 0), 0), 0);
  const fillGenTab = () => {};
  window.RK = { nmOpt, nmChip, genCount, genTotal, fillGenTab, SUBS, subHit, ALL, PRE, isPre, openLabel, logSave, flushLogs, markUsed, markPrinted, refreshCard, loadPdf, PT, resetHist, isUsed, sthumb, srcs, LIST, kindOf, card, skeleton, header, tabs, footer, ico, esc, thumb, full, isFav, favs, save, printMany, toast, updFavCount, openReq, seasonNow, isNew, metaOf, openMd };
})();

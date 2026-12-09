(function () {
  try { document.getElementById("hd").innerHTML = RK.header("nurie"); document.getElementById("ft").innerHTML = RK.footer("nurie"); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  var toast = function (m, s) { try { RK.toast(m, s); } catch (e) {} };
  var st = { img: null, pts: null, line: null, lineRect: null, pick: null, out: null };

  /* ---------- 1. 写真と塗り絵 ---------- */
  $("pick").onclick = function () { $("file").click(); };
  $("file").onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.srcScale = 1 / k; st.img = c; st.pts = guessCorners(c); st.rot = 0; $("aRot").value = 0; autoEdges(); runAI(); step(2); 
    };
    im.onerror = function () { toast("写真を読み込めませんでした", "JPEGやPNGの写真を選んでください"); };
    im.src = u; this.value = "";
  };
  var LIST = [];
  try { LIST = (RK.ALL || []).filter(function (n) { return RK.kindOf(n) === "塗り絵" && !n.pre; }); } catch (e) {}
  var qT = null;
  $("q").oninput = function () { clearTimeout(qT); var v = this.value.trim(); qT = setTimeout(function () { search(v); }, 200); };
  function thumbs(box, list, extra) {
    box.innerHTML = "";
    list.forEach(function (n, i) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(!!st.pick && st.pick.file === n.file));
      b.innerHTML = '<img loading="lazy" alt="">' + (extra ? '<span class="sc"></span>' : "") + '<span class="tn"></span>';
      b.querySelector("img").src = RK.sthumb(n); b.querySelector(".tn").textContent = n.title + (n.diff ? "（" + n.diff + "）" : "");
      if (extra) b.querySelector(".sc").textContent = extra(n, i);
      b.onclick = function () { choose(n); }; box.appendChild(b);
    });
  }
  function search(v) {
    var r = $("res"); r.innerHTML = ""; if (!v) return;
    var hit = LIST.filter(function (n) { return String(n.title).indexOf(v) >= 0 || String(n.genre || "").indexOf(v) >= 0; }).slice(0, 30);
    if (!hit.length) { r.innerHTML = '<p style="grid-column:1/-1;font-size:13.5px;color:var(--mute);margin:4px 0">見つかりませんでした。</p>'; return; }
    thumbs(r, hit);
  }
  /* --- タブ --- */
  var ptab = "sim";
  document.querySelectorAll("[data-pt]").forEach(function (b) { b.onclick = function () { setTab(b.dataset.pt); }; });
  function setTab(t) {
    ptab = t; document.querySelectorAll("[data-pt]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.pt === t)); });
    document.querySelectorAll("[data-pp]").forEach(function (d) { d.hidden = d.dataset.pp !== t; });
    if (t === "hist") showHist(); if (t === "list") showList(); if (t === "name") setTimeout(function () { $("q").focus(); }, 30);
  }
  /* --- 保存した塗り絵 --- */
  var histN = 12;
  function showHist() {
    var h = {}; try { h = JSON.parse(localStorage.getItem("nurie_history_v1") || "{}") || {}; } catch (e) {}
    var by = {}; LIST.forEach(function (n) { by[n.file] = n; });
    var L2 = Object.keys(h).filter(function (f) { return by[f]; }).sort(function (a, b) { var x = h[a] || {}, y = h[b] || {}; return String(y.save || y.print || "").localeCompare(String(x.save || x.print || "")); }).map(function (f) { return by[f]; });
    $("histst").textContent = L2.length ? "この端末で保存・印刷したことがある塗り絵です（新しい順）。" : "この端末で保存・印刷した塗り絵はまだありません。「一覧から」でさがせます。";
    thumbs($("histres"), L2.slice(0, histN)); $("histmore").hidden = L2.length <= histN;
  }
  $("histmore").onclick = function () { histN += 12; showHist(); };
  /* --- 一覧から --- */
  var listN = 24;
  (function () { var g = {}; LIST.forEach(function (n) { if (n.genre) g[n.genre] = (g[n.genre] || 0) + 1; }); Object.keys(g).sort(function (a, b) { return g[b] - g[a]; }).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = k; $("lge").appendChild(o); }); })();
  $("lse").onchange = $("lge").onchange = function () { listN = 24; showList(); };
  function showList() {
    var se = $("lse").value, ge = $("lge").value, L2 = LIST.filter(function (n) { return (!se || n.season === se) && (!ge || n.genre === ge); });
    thumbs($("listres"), L2.slice(0, listN)); $("listmore").hidden = L2.length <= listN;
  }
  $("listmore").onclick = function () { listN += 24; showList(); };
  /* --- 似ている（写真の線の配置で比べる） --- */
  var SHP = null, shpP = null;
  function loadShape() {
    return shpP || (shpP = fetch("https://img.rekupuri.com/search/shape.json", { mode: "cors" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var it = {}; Object.keys(j.items || {}).forEach(function (f) { var v = j.items[f], b = atob(v[1]), a = new Float32Array(b.length), m = 0; for (var i = 0; i < b.length; i++) { a[i] = b.charCodeAt(i) - 128; m += a[i] * a[i]; } it[f] = { o: v[0], a: a, n: Math.sqrt(m) || 1 }; });
      SHP = { g: j.g, items: it }; return SHP;
    }).catch(function () { shpP = null; return null; }));
  }
  function photoFeat(pts) {
    var g = SHP.g, wT = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), hL = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]), land = wT > hL;
    var gw = land ? g[1] : g[0], gh = land ? g[0] : g[1], C = 8, W = gw * C, H = gh * C, img = warp(st.img, pts, W, H), d = img.data, cell = new Float32Array(gw * gh);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var j = (y * W + x) * 4, r = d[j], gg = d[j + 1], b = d[j + 2], gy = (r + gg + b) / 3, sat = Math.max(r, gg, b) - Math.min(r, gg, b);
      cell[Math.floor(y / C) * gw + Math.floor(x / C)] += Math.max(0, (160 - gy) / 160) * Math.max(0, 1 - sat / 60);
    }
    var bl = new Float32Array(gw * gh);
    for (var yy = 0; yy < gh; yy++) for (var xx = 0; xx < gw; xx++) { var s = 0, n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = Math.min(gw - 1, Math.max(0, xx + dx)), Y = Math.min(gh - 1, Math.max(0, yy + dy)), w = (dx || dy) ? 1 : 2; s += cell[Y * gw + X] * w; n += w; } bl[yy * gw + xx] = s / n; }
    var mu = 0, i; for (i = 0; i < bl.length; i++) mu += bl[i]; mu /= bl.length; var sd = 0; for (i = 0; i < bl.length; i++) sd += (bl[i] - mu) * (bl[i] - mu); sd = Math.sqrt(sd / bl.length) || 1;
    var z = new Float32Array(bl.length), zn = 0; for (i = 0; i < bl.length; i++) { z[i] = (bl[i] - mu) / sd * 40; zn += z[i] * z[i]; }
    return { o: land ? "L" : "P", a: z, n: Math.sqrt(zn) || 1 };
  }
  var simT = null;
  function updateSim() {
    if (!st.img) return; clearTimeout(simT);
    simT = setTimeout(function () {
      $("simst").textContent = "似ている塗り絵をさがしています…";
      loadShape().then(function (S) {
        if (!S || !st.img) { $("simst").textContent = "似ている塗り絵を読み込めませんでした。「一覧から」「名前で」でさがせます。"; return; }
        var f = photoFeat(st.pts), sc = [];
        LIST.forEach(function (n) { var t = S.items[n.file]; if (!t || t.o !== f.o) return; var dot = 0; for (var i = 0; i < t.a.length; i++) dot += t.a[i] * f.a[i]; sc.push([dot / (t.n * f.n), n]); });
        sc.sort(function (a, b) { return b[0] - a[0]; });
        var top = sc.slice(0, 9);
        $("simst").textContent = top.length ? "写真の線の形が近い順です。見つからないときは「保存した塗り絵」「一覧から」もどうぞ。" : "似ている塗り絵が見つかりませんでした。";
        thumbs($("simres"), top.map(function (x) { return x[1]; }));
      });
    }, 250);
  }
  function choose(n) {
    st.pick = n; st.line = null; st.lineRect = null;
    $("q").value = ""; $("res").innerHTML = "";
    $("pk").innerHTML = '<div class="picked"><img alt=""><div><span class="ok">✓ この塗り絵で仕上げます</span><b></b></div><button type="button">変える</button></div>';
    $("pk").querySelector("img").src = RK.sthumb(n); $("pk").querySelector("b").textContent = n.title; $("pq").hidden = true;
    $("pk").querySelector("button").onclick = function () { st.pick = null; st.line = null; st.lineRect = null; $("pk").innerHTML = ""; $("pq").hidden = false; $("q").focus(); hint(); onPickChange(); };
    loadLine(n); hint();
  }
  function loadLine(n) {
    fetch(RK.full(n), { mode: "cors" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { return window.rekupuriFrame ? window.rekupuriFrame(b) : b; })
      .then(function (b) { return createImageBitmap(b); })
      .then(function (bm) {
        if (st.pick !== n) return;
        var c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height; c.getContext("2d").drawImage(bm, 0, 0);
        st.line = c; st.lineRect = frameRect(c); onPickChange();
      }).catch(function () { if (st.pick === n) toast("塗り絵の線を読み込めませんでした", "線を重ねずに仕上げます"); });
  }
  function frameRect(c) {
    var w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data;
    var dark = function (x, y) { var i = (y * w + x) * 4; return d[i] + d[i + 1] + d[i + 2] < 300; };
    function scan(fixed, horiz, from, dir, lim) {
      var a = -1, b = -1;
      for (var k = 0; k < lim; k++) { var p = from + dir * k, isD = horiz ? dark(p, fixed) : dark(fixed, p); if (isD && a < 0) a = p; if (!isD && a >= 0) { b = p - dir; break; } }
      return a < 0 ? null : (a + (b < 0 ? a : b)) / 2;
    }
    var mx = Math.floor(w / 2), my = Math.floor(h / 2), lx = Math.floor(w * .1), ly = Math.floor(h * .1);
    var L = [], R = [], T = [], B = [];
    [.3, .5, .7].forEach(function (f) {
      var yy = Math.floor(h * f), xx = Math.floor(w * f);
      L.push(scan(yy, true, 0, 1, lx)); R.push(scan(yy, true, w - 1, -1, lx)); T.push(scan(xx, false, 0, 1, ly)); B.push(scan(xx, false, h - 1, -1, ly));
    });
    var med = function (a) { a = a.filter(function (v) { return v != null; }).sort(function (p, q) { return p - q; }); return a.length >= 2 ? a[Math.floor(a.length / 2)] : null; };
    var l = med(L), r = med(R), t = med(T), b = med(B);
    if (l == null || r == null || t == null || b == null) return { x: 0, y: 0, w: w, h: h, framed: false };
    return { x: l, y: t, w: r - l, h: b - t, framed: true };
  }
  function hint() { $("p2t").textContent = st.pick ? "写真の上の4つの点を、塗り絵の「黒い枠」の四隅にドラッグして合わせてください。" : st.aiBusy ? "AIで紙のふちを確かめています…（そのまま点を動かしてもかまいません）" : st.aiUsed ? "AIで紙のふちを見つけました。オレンジの線が紙のふちからずれていたら、点をドラッグして直してください。曲がったふちも、まっすぐに直します。" : st.shape === "a4" && st.edges ? "紙のふちを自動で見つけました。オレンジの線が紙のふちからずれていたら、点をドラッグして直してください。曲がったふちも、まっすぐに直します。" : "写真の上の4つの点を、紙の四隅にドラッグして合わせてください。"; }

  /* ---------- 2. 四隅 ---------- */
  function guessCorners(c) {
    // 紙らしい（明るく色の薄い）部分を見つけ、いちばん大きなかたまりの輪郭を、いちばんよく囲む四角形を四隅にする
    var w = c.width, h = c.height, k = 320 / Math.max(w, h), sw = Math.max(8, Math.round(w * k)), sh = Math.max(8, Math.round(h * k));
    var t = document.createElement("canvas"); t.width = sw; t.height = sh; var x = t.getContext("2d"); x.drawImage(c, 0, 0, sw, sh);
    var d = x.getImageData(0, 0, sw, sh).data, N = sw * sh, sc = new Float32Array(N), all = [];
    for (var i = 0; i < N; i++) { var r0 = d[i * 4], g0 = d[i * 4 + 1], b0 = d[i * 4 + 2]; sc[i] = (r0 + g0 + b0) / 3 - 1.6 * (Math.max(r0, g0, b0) - Math.min(r0, g0, b0)); all.push(sc[i]); }
    var mn = Infinity, mx = -Infinity; all.forEach(function (v) { if (v < mn) mn = v; if (v > mx) mx = v; });
    var B = 64, hst = new Array(B).fill(0); all.forEach(function (v) { hst[Math.min(B - 1, Math.floor((v - mn) / (mx - mn + 1e-6) * B))]++; });
    var sumA = 0, q0; for (q0 = 0; q0 < B; q0++) sumA += q0 * hst[q0]; var wB = 0, sB = 0, best0 = 0, bt = 0;
    for (q0 = 0; q0 < B; q0++) { wB += hst[q0]; if (!wB || wB === N) continue; sB += q0 * hst[q0]; var mB = sB / wB, mF = (sumA - sB) / (N - wB), bv = wB * (N - wB) * (mB - mF) * (mB - mF); if (bv > best0) { best0 = bv; bt = q0; } }
    var th = mn + (bt + 1) / B * (mx - mn), m = new Uint8Array(N);
    // 写真のふち(机)と真ん中(紙)の明るさの間で切る。白っぽい机のように差が小さいときは、こちらのほうが確か
    (function () {
      var ring = [], mid = [], xx, yy, rw = Math.max(2, Math.round(Math.min(sw, sh) * .03));
      for (yy = 0; yy < sh; yy++) for (xx = 0; xx < sw; xx++) {
        var v = sc[yy * sw + xx];
        if (xx < rw || yy < rw || xx >= sw - rw || yy >= sh - rw) ring.push(v);
        else if (Math.abs(xx - sw / 2) < sw * .2 && Math.abs(yy - sh / 2) < sh * .2) mid.push(v);
      }
      var q = function (a, f) { a.sort(function (p, r) { return p - r; }); return a[Math.floor((a.length - 1) * f)]; };
      var bg = q(ring, .5), pp = q(mid, .8);
      // 紙は机より明るいはず。差が十分あり、Otsuの境目が紙と机の間に入っていないときだけ置きかえる
      if (pp - bg > 18 && !(th > bg + (pp - bg) * .2 && th < pp - (pp - bg) * .2)) th = bg + (pp - bg) * .55;
    })();
    for (i = 0; i < N; i++) m[i] = sc[i] >= th ? 1 : 0;
    // 塗った所や線で穴があいても紙として扱う（ふさぐ）
    var dil = function (src, rad, val) { var o = new Uint8Array(N); for (var yy = 0; yy < sh; yy++) for (var xx = 0; xx < sw; xx++) { var hit = !val; for (var dy = -rad; dy <= rad && hit !== val; dy++) for (var dx = -rad; dx <= rad; dx++) { var X = xx + dx, Y = yy + dy; if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; if (src[Y * sw + X] === val) { hit = val; break; } } o[yy * sw + xx] = hit ? 1 : 0; } return o; };
    m = dil(dil(m, 3, 1), 3, 0);
    // いちばん大きいかたまり
    var lab = new Int32Array(N), best = 0, bestId = 0, id = 0, stack = [];
    for (i = 0; i < N; i++) { if (!m[i] || lab[i]) continue; id++; var cnt = 0; stack.push(i); lab[i] = id; while (stack.length) { var p = stack.pop(); cnt++; var px = p % sw, py = (p - px) / sw; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) { var X = px + dd[0], Y = py + dd[1]; if (X < 0 || Y < 0 || X >= sw || Y >= sh) return; var qq = Y * sw + X; if (m[qq] && !lab[qq]) { lab[qq] = id; stack.push(qq); } }); } if (cnt > best) { best = cnt; bestId = id; } }
    var full = [[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]];
    if (best < N * .12) return [[w * .08, h * .08], [w * .92, h * .08], [w * .92, h * .92], [w * .08, h * .92]];
    // 輪郭の点 → 凸包
    var pts = [];
    for (var yy = 0; yy < sh; yy++) { var l = -1, rr = -1; for (var xx = 0; xx < sw; xx++) if (lab[yy * sw + xx] === bestId) { if (l < 0) l = xx; rr = xx; } if (l >= 0) { pts.push([l, yy]); pts.push([rr + 1, yy]); } }
    pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [];
    pts.forEach(function (p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var ii = pts.length - 1; ii >= 0; ii--) { var p2 = pts[ii]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p2) <= 0) up.pop(); up.push(p2); }
    var hull = lo.slice(0, -1).concat(up.slice(0, -1)), H = hull.length;
    // 凸包の点から、面積がいちばん大きい四角形をえらぶ（四隅を順に少しずつ動かして探す）
    var area4 = function (q) { return Math.abs(poly(q.map(function (ix) { return hull[ix]; }))); };
    var near = function (cx, cy) { var bi = 0, bd = 1e18; hull.forEach(function (p, ix) { var dd = (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy); if (dd < bd) { bd = dd; bi = ix; } }); return bi; };
    var Q = [near(0, 0), near(sw, 0), near(sw, sh), near(0, sh)], A = area4(Q), moved = true, guard = 0;
    while (moved && guard++ < 200) { moved = false; for (var c4 = 0; c4 < 4; c4++) for (var j2 = 0; j2 < H; j2++) { var T = Q.slice(); T[c4] = j2; if (new Set(T).size < 4) continue; var A2 = area4(T); if (A2 > A + 1e-6) { A = A2; Q = T; moved = true; } } }
    var quad = Q.map(function (ix) { return hull[ix]; });
    // 時計回り（左上・右上・右下・左下）に並べ直す
    var cxm = quad.reduce(function (a, p) { return a + p[0]; }, 0) / 4, cym = quad.reduce(function (a, p) { return a + p[1]; }, 0) / 4;
    quad.sort(function (a, b) { return Math.atan2(a[1] - cym, a[0] - cxm) - Math.atan2(b[1] - cym, b[0] - cxm); });
    var st0 = 0, bs = 1e18; quad.forEach(function (p, ix) { if (p[0] + p[1] < bs) { bs = p[0] + p[1]; st0 = ix; } });
    quad = quad.slice(st0).concat(quad.slice(0, st0));
    var res = quad.map(function (p) { return [Math.min(w - 1, Math.max(0, p[0] / k)), Math.min(h - 1, Math.max(0, p[1] / k))]; });
    var nearC = 0; res.forEach(function (q, ix) { if (Math.hypot(q[0] - full[ix][0], q[1] - full[ix][1]) < Math.max(w, h) * .05) nearC++; });
    if (nearC >= 3) return full;
    return res;
  }
  /* ---------- 紙のふちにぴったり合わせる ----------
     大まかな四隅から、各辺を細かく見て「紙の白 → 机」に変わる所を探す。
     辺が曲がっていても（紙のたわみ）点の列として持ち、四隅は辺の端の直線どうしの交点にする。 */
  function scoreMap(c) {
    var L = 1000, k = Math.min(1, L / Math.max(c.width, c.height)), w = Math.round(c.width * k), h = Math.round(c.height * k);
    var t = document.createElement("canvas"); t.width = w; t.height = h; var x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h), b = new Float32Array(w * h), i, y, xx;
    for (i = 0; i < w * h; i++) { var r = d[i * 4], g = d[i * 4 + 1], bl = d[i * 4 + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); a[i] = (r + g + bl) / 3 - .9 * (mx - mn); }
    for (y = 0; y < h; y++) for (xx = 0; xx < w; xx++) { var sm = 0, n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = xx + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { sm += a[Y * w + X]; n++; } } b[y * w + xx] = sm / n; }
    return { w: w, h: h, k: k, v: b, at: function (px, py) { if (px < 0 || py < 0 || px > w - 1 || py > h - 1) return null; var x0 = Math.floor(px), y0 = Math.floor(py), fx = px - x0, fy = py - y0, x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1); return (b[y0 * w + x0] * (1 - fx) + b[y0 * w + x1] * fx) * (1 - fy) + (b[y1 * w + x0] * (1 - fx) + b[y1 * w + x1] * fx) * fy; } };
  }
  // 1辺ぶん: 辺に沿ってK点、外向きの法線方向に紙→机の段差を探す
  function snapSide(M, A, B, cen, R) {
    var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, K = 48, out = [], i, d;
    var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
    for (i = 0; i < K; i++) {
      var t = .03 + .94 * i / (K - 1), bx = A[0] + dx * t, by = A[1] + dy * t, prof = [], ok = true;
      for (d = -R - 7; d <= R + 15; d++) { var v = M.at(bx + nx * d, by + ny * d); prof.push(v); }
      var best = -1e9, bd = null;
      for (d = -R; d <= R; d++) {
        var j = d + R + 7, ins = 0, ni = 0, ou = 0, no = 0, q;
        for (q = j - 6; q <= j - 1; q++) if (prof[q] !== null) { ins += prof[q]; ni++; }
        for (q = j + 2; q <= j + 14; q++) if (prof[q] !== null) { ou += prof[q]; no++; }
        if (ni < 4) continue;
        var g = no < 4 ? -1e9 : ins / ni - ou / no; // 写真の外まで紙が続くときは、ふちが写っていない
        if (g > best + 1) { best = g; bd = d; } else if (g > best - 1 && bd !== null && d > bd) { best = Math.max(best, g); bd = d; }
      }
      if (bd !== null && best > 14) out.push({ t: t, x: bx + nx * (bd - 1.5), y: by + ny * (bd - 1.5), g: best });
    }
    if (out.length < K * .55) return null;
    // 飛び値をのぞく（となりの点からの法線方向のずれの中央値で判定）
    var off = out.map(function (p) { return (p.x - A[0]) * nx + (p.y - A[1]) * ny; }), keep = [];
    for (i = 0; i < out.length; i++) { var w2 = []; for (var j2 = Math.max(0, i - 4); j2 <= Math.min(out.length - 1, i + 4); j2++) w2.push(off[j2]); w2.sort(function (p, q) { return p - q; }); if (Math.abs(off[i] - w2[w2.length >> 1]) <= Math.max(2.5, R * .08)) keep.push(out[i]); }
    if (keep.length < K * .5) return null;
    // なめらかな曲線(2次式)で表せない・曲がりすぎ・端まで届いていない辺は、曲がりを使わない（まっすぐ扱い）
    var ts = keep.map(function (p) { return p.t; }), os = keep.map(function (p) { return (p.x - A[0]) * nx + (p.y - A[1]) * ny; });
    if (Math.min.apply(null, ts) > .2 || Math.max.apply(null, ts) < .8) return null;
    // ガタガタ度: となり合う点のずれの2階差（なめらかな波は小さく、あちこちに飛んだ点は大きい）
    var r2 = 0, nr = 0, mxo = 0, o0 = os[0], o1 = os[os.length - 1], t0 = ts[0], t1 = ts[ts.length - 1];
    for (i = 1; i < os.length - 1; i++) { var dd2 = os[i + 1] - 2 * os[i] + os[i - 1]; r2 += dd2 * dd2; nr++; }
    for (i = 0; i < os.length; i++) mxo = Math.max(mxo, Math.abs(os[i] - (o0 + (o1 - o0) * (ts[i] - t0) / Math.max(1e-6, t1 - t0))));
    if (Math.sqrt(r2 / Math.max(1, nr)) > Math.max(1.5, len * .0035) || mxo > len * .04) return null;
    return keep;
  }
  function solve3(M, b) {
    var a = M.map(function (r, i) { return r.concat([b[i]]); }), n = 3, i, j, k;
    for (i = 0; i < n; i++) { var p = i; for (j = i + 1; j < n; j++) if (Math.abs(a[j][i]) > Math.abs(a[p][i])) p = j; var t = a[i]; a[i] = a[p]; a[p] = t; if (Math.abs(a[i][i]) < 1e-9) return null;
      for (j = i + 1; j < n; j++) { var f = a[j][i] / a[i][i]; for (k = i; k <= n; k++) a[j][k] -= f * a[i][k]; } }
    var x = [0, 0, 0]; for (i = n - 1; i >= 0; i--) { var sm = a[i][n]; for (j = i + 1; j < n; j++) sm -= a[i][j] * x[j]; x[i] = sm / a[i][i]; } return x;
  }
  function fitLine(P) { // 全最小二乗で直線 [点, 向き]
    var n = P.length, cx = 0, cy = 0, sxx = 0, sxy = 0, syy = 0; P.forEach(function (p) { cx += p.x / n; cy += p.y / n; });
    P.forEach(function (p) { var x = p.x - cx, y = p.y - cy; sxx += x * x; sxy += x * y; syy += y * y; });
    var a = .5 * Math.atan2(2 * sxy, sxx - syy); return [cx, cy, Math.cos(a), Math.sin(a)];
  }
  function cross2(L1, L2) {
    var det = L1[2] * L2[3] - L1[3] * L2[2]; if (Math.abs(det) < 1e-6) return null;
    var t = ((L2[0] - L1[0]) * L2[3] - (L2[1] - L1[1]) * L2[2]) / det; return [L1[0] + L1[2] * t, L1[1] + L1[3] * t];
  }
  // fixCorners: 利用者が四隅を動かしたあとは四隅はそのまま、辺の曲がりだけ拾う
  function snapEdges(c, pts, fixCorners) {
    var M = scoreMap(c), k = M.k, P = pts.map(function (q) { return [q[0] * k, q[1] * k]; }), L = Math.max(M.w, M.h), sides = null, pass;
    for (pass = 0; pass < (fixCorners ? 1 : 2); pass++) {
      var cen = [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4], R = Math.round(L * (fixCorners ? .025 : pass ? .02 : .05));
      sides = [0, 1, 2, 3].map(function (i) { return snapSide(M, P[i], P[(i + 1) % 4], cen, R); });
      if (fixCorners) break;
      // 四隅 = となり合う辺の、端の部分にあてた直線の交点（たわんだ辺の真ん中にひっぱられないように）
      var NP = P.map(function (q) { return q.slice(); }), moved = 0;
      for (var i = 0; i < 4; i++) {
        var a = sides[(i + 3) % 4], b = sides[i]; if (!a || !b) continue;
        var ea = a.filter(function (p) { return p.t > .62; }), sb = b.filter(function (p) { return p.t < .38; });
        if (ea.length < 6 || sb.length < 6) continue;
        var X = cross2(fitLine(ea), fitLine(sb));
        if (X && Math.hypot(X[0] - P[i][0], X[1] - P[i][1]) < L * .12) { NP[i] = X; moved++; }
      }
      P = NP;
    }
    var found = sides.filter(Boolean).length;
    return {
      pts: P.map(function (q) { return [Math.max(0, Math.min(c.width - 1, q[0] / k)), Math.max(0, Math.min(c.height - 1, q[1] / k))]; }),
      edges: sides.map(function (sd) { return sd ? sd.map(function (p) { return [p.x / k, p.y / k]; }) : null; }),
      all: found === 4
    };
  }
  function lineQuad(c) {
    var L = 800, k = Math.min(1, L / Math.max(c.width, c.height)), w = Math.round(c.width * k), h = Math.round(c.height * k);
    var t = document.createElement("canvas"); t.width = w; t.height = h; var x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, N = w * h, g = new Float32Array(N), b = new Float32Array(N), i, X, Y;
    for (i = 0; i < N; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (Y = 1; Y < h - 1; Y++) for (X = 1; X < w - 1; X++) { i = Y * w + X; b[i] = (g[i - w - 1] + 2 * g[i - w] + g[i - w + 1] + 2 * g[i - 1] + 4 * g[i] + 2 * g[i + 1] + g[i + w - 1] + 2 * g[i + w] + g[i + w + 1]) / 16; }
    var gx = new Float32Array(N), gy = new Float32Array(N), mg = new Float32Array(N), mags = [];
    for (Y = 2; Y < h - 2; Y++) for (X = 2; X < w - 2; X++) { i = Y * w + X;
      gx[i] = (b[i - w + 1] + 2 * b[i + 1] + b[i + w + 1]) - (b[i - w - 1] + 2 * b[i - 1] + b[i + w - 1]);
      gy[i] = (b[i + w - 1] + 2 * b[i + w] + b[i + w + 1]) - (b[i - w - 1] + 2 * b[i - w] + b[i - w + 1]);
      mg[i] = Math.hypot(gx[i], gy[i]); if ((X + Y) % 3 === 0) mags.push(mg[i]); }
    mags.sort(function (p, q) { return p - q; });
    var T = Math.max(18, mags[Math.floor(mags.length * .75)]);
    // 細い線だけ残す（勾配の向きにそって、となりより強い所）
    var TH = 180, diag = Math.ceil(Math.hypot(w, h)), R = 2 * diag + 1, acc = new Float32Array(TH * R), cs = [], sn = [];
    for (var a = 0; a < TH; a++) { cs.push(Math.cos(a * Math.PI / TH)); sn.push(Math.sin(a * Math.PI / TH)); }
    for (Y = 2; Y < h - 2; Y++) for (X = 2; X < w - 2; X++) { i = Y * w + X; var m = mg[i]; if (m < T) continue;
      var ux = gx[i] / m, uy = gy[i] / m, ox = Math.round(ux), oy = Math.round(uy);
      if (m < mg[i + oy * w + ox] || m < mg[i - oy * w - ox]) continue;
      var ang = Math.atan2(uy, ux); if (ang < 0) ang += Math.PI; var a0 = Math.round(ang / Math.PI * TH);
      for (var da = -3; da <= 3; da++) { var aa = (a0 + da + TH) % TH, r = Math.round(X * cs[aa] + Y * sn[aa]) + diag; acc[aa * R + r] += 1; } }
    // 票の多い線を拾う（近い線はまとめる）
    var peaks = [], minV = Math.min(w, h) * .1;
    for (var it = 0; it < 32; it++) {
      var bi = -1, bv = minV; for (i = 0; i < acc.length; i++) if (acc[i] > bv) { bv = acc[i]; bi = i; }
      if (bi < 0) break; var pa = Math.floor(bi / R), pr = bi % R - diag; peaks.push({ c: cs[pa], s: sn[pa], r: pr, v: bv });
      for (var qa = -5; qa <= 5; qa++) for (var qr = -14; qr <= 14; qr++) { var A2 = pa + qa, R2 = bi % R + qr; if (A2 < 0) { A2 += TH; R2 = 2 * diag - R2; } if (A2 >= TH) { A2 -= TH; R2 = 2 * diag - R2; } if (R2 >= 0 && R2 < R) acc[A2 * R + R2] = 0; }
    }
    var Hs = peaks.filter(function (p) { return Math.abs(p.s) > .7; }), Vs = peaks.filter(function (p) { return Math.abs(p.s) <= .7; });
    var meet = function (p, q) { var det = p.c * q.s - p.s * q.c; if (Math.abs(det) < 1e-6) return null; return [(p.r * q.s - p.s * q.r) / det, (p.c * q.r - p.r * q.c) / det]; };
    // 辺の上に、その辺の向きのエッジがどれだけ乗っているか
    var support = function (P, Q) {
      var dx = Q[0] - P[0], dy = Q[1] - P[1], ln = Math.hypot(dx, dy), nx = -dy / ln, ny = dx / ln, hit = 0, n = 40;
      for (var j = 0; j < n; j++) { var tt = .06 + .88 * j / (n - 1), px = P[0] + dx * tt, py = P[1] + dy * tt, ok = false;
        for (var o = -2; o <= 2 && !ok; o++) { var X1 = Math.round(px + nx * o), Y1 = Math.round(py + ny * o); if (X1 < 2 || Y1 < 2 || X1 >= w - 2 || Y1 >= h - 2) continue; var q = Y1 * w + X1;
          if (mg[q] > T * .6 && Math.abs(gx[q] * nx + gy[q] * ny) > mg[q] * .85) ok = true; }
        if (ok) hit++; }
      return hit / n;
    };
    var best = null, bs = 0;
    for (var i1 = 0; i1 < Hs.length; i1++) for (var i2 = i1 + 1; i2 < Hs.length; i2++) for (var j1 = 0; j1 < Vs.length; j1++) for (var j2 = j1 + 1; j2 < Vs.length; j2++) {
      var Q = [meet(Hs[i1], Vs[j1]), meet(Hs[i1], Vs[j2]), meet(Hs[i2], Vs[j2]), meet(Hs[i2], Vs[j1])];
      if (Q.some(function (q) { return !q || q[0] < -w * .03 || q[1] < -h * .03 || q[0] > w * 1.03 || q[1] > h * 1.03; })) continue;
      if (Q.some(function (q) { return q[0] < w * .012 || q[1] < h * .012 || q[0] > w * .988 || q[1] > h * .988; })) continue;
      var ar = Math.abs(poly(Q)); if (ar < w * h * .12) continue;
      // 四隅を時計回りに
      var cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
      Q.sort(function (p, q) { return Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx); });
      var okA = true; for (var cI = 0; cI < 4; cI++) { var P0 = Q[(cI + 3) % 4], P1 = Q[cI], P2 = Q[(cI + 1) % 4], v1x = P0[0] - P1[0], v1y = P0[1] - P1[1], v2x = P2[0] - P1[0], v2y = P2[1] - P1[1];
        var cosA = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)); if (Math.abs(cosA) > .6) okA = false; }
      if (!okA) continue;
      var sup = [0, 1, 2, 3].map(function (s2) { return support(Q[s2], Q[(s2 + 1) % 4]); }), mn = Math.min.apply(null, sup);
      if (mn < .45) continue;
      var sc = ar * (sup[0] + sup[1] + sup[2] + sup[3]) / 4;
      if (sc > bs) { bs = sc; best = Q; }
    }
    if (!best) return null;
    var st0 = 0, sm = 1e18; best.forEach(function (p, ix) { if (p[0] + p[1] < sm) { sm = p[0] + p[1]; st0 = ix; } });
    best = best.slice(st0).concat(best.slice(0, st0));
    return best.map(function (q) { return [Math.max(0, Math.min(c.width - 1, q[0] / k)), Math.max(0, Math.min(c.height - 1, q[1] / k))]; });
  }
  function coarseFromBorder(c) {
    var M = scoreMap(c), w = M.w, h = M.h, K = 40;
    // 1辺ぶん: 写真のふちから内側へ、最初に出てくる大きな段差（机→紙）を K 本の線で探し、まっすぐな線にする
    function sideLine(s, t0, t1) {
      var pts = [], horiz = s % 2 === 0, n = horiz ? w : h, depth = Math.round((horiz ? h : w) * .45), i, d;
      for (i = 0; i < K; i++) {
        var t = Math.round(n * (t0 + (t1 - t0) * i / (K - 1))), prof = [];
        if (t < 0 || t >= n) continue;
        for (d = 0; d < depth; d++) { var x = horiz ? t : s === 1 ? w - 1 - d : d, y = horiz ? (s === 0 ? d : h - 1 - d) : t; prof.push(M.v[y * w + x]); }
        var G = [], gmax = 0;
        for (d = 12; d < depth - 12; d++) { var a = 0, b = 0; for (var q = 2; q <= 12; q++) { a += prof[d + q]; b += prof[d - q]; } var g = (a - b) / 11; G.push(g); if (g > gmax) gmax = g; }
        if (gmax < 14) continue;
        for (d = 0; d < G.length; d++) if (G[d] >= Math.max(14, gmax * .3)) { while (d + 1 < G.length && G[d + 1] > G[d]) d++; var dd = d + 12;
          pts.push(s === 0 ? { x: t, y: dd } : s === 1 ? { x: w - 1 - dd, y: t } : s === 2 ? { x: t, y: h - 1 - dd } : { x: dd, y: t }); break; }
      }
      // 外れ値に強い直線あてはめ（2点を選んで、近い点がいちばん多い線）
      var best = null, bc = 0;
      for (var r = 0; r < 200 && pts.length >= 8; r++) {
        var A = pts[(Math.random() * pts.length) | 0], B = pts[(Math.random() * pts.length) | 0]; if (A === B) continue;
        var L = Math.hypot(B.x - A.x, B.y - A.y); if (L < n * (t1 - t0) * .2) continue;
        var nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, inl = pts.filter(function (p) { return Math.abs((p.x - A.x) * nx + (p.y - A.y) * ny) < Math.max(3, n * .014); });
        if (inl.length > bc) { bc = inl.length; best = inl; }
      }
      return best && bc >= K * .3 ? fitLine(best) : null;
    }
    var lines = [0, 1, 2, 3].map(function (s) { return sideLine(s, .12, .88); });
    // 見つからなかった辺は、となりの2辺の間だけで探し直す（縦長の紙を横長の写真で撮ったときなど）
    for (var s = 0; s < 4; s++) {
      if (lines[s]) continue;
      var A = lines[(s + 3) % 4], B = lines[(s + 1) % 4]; if (!A || !B) continue;
      var horiz = s % 2 === 0, mid = horiz ? [[0, h / 2], [1, 0]] : [[w / 2, 0], [0, 1]], ML = [mid[0][0], mid[0][1], mid[1][0], mid[1][1]];
      var pa = cross2(A, ML), pb = cross2(B, ML); if (!pa || !pb) continue;
      var n = horiz ? w : h, u0 = (horiz ? pa[0] : pa[1]) / n, u1 = (horiz ? pb[0] : pb[1]) / n, lo = Math.min(u0, u1), hi = Math.max(u0, u1), m = (hi - lo) * .1;
      if (hi - lo > .1) lines[s] = sideLine(s, lo + m, hi - m);
    }
    if (lines.some(function (l) { return !l; })) return null;
    var Q = [cross2(lines[3], lines[0]), cross2(lines[0], lines[1]), cross2(lines[1], lines[2]), cross2(lines[2], lines[3])];
    if (Q.some(function (q) { return !q || q[0] < -w * .05 || q[1] < -h * .05 || q[0] > w * 1.05 || q[1] > h * 1.05; })) return null;
    if (Math.abs(poly(Q)) < w * h * .08) return null;
    return Q.map(function (q) { return [Math.max(0, Math.min(c.width - 1, q[0] / M.k)), Math.max(0, Math.min(c.height - 1, q[1] / M.k))]; });
  }
  function autoEdges() {
    st.edges = null; st.edgeKey = "";
    try {
      // 1) 紙と机の明るさの差で探す（たわんだ紙のふちも曲線で拾える）
      var r = snapEdges(st.img, st.pts, false);
      if (!r.all) { var cb = coarseFromBorder(st.img); if (cb) { var r2 = snapEdges(st.img, cb, false); if (r2.edges.filter(Boolean).length > r.edges.filter(Boolean).length) r = r2; } }
      if (r.all) { st.pts = r.pts; st.edges = r.edges; st.edgeKey = JSON.stringify(st.pts); setShape("a4"); return; }
      // 2) 白い紙の上に白い紙など、明るさの差が小さいときは、まっすぐな線で囲まれた四角を探す
      var lq = lineQuad(st.img);
      if (lq) { var rl = snapEdges(st.img, lq, true); st.pts = lq; st.edges = rl.edges; st.edgeKey = JSON.stringify(st.pts); setShape("a4"); return; }
      if (r.edges.filter(Boolean).length >= 2) { st.pts = r.pts; st.edges = r.edges; st.edgeKey = JSON.stringify(st.pts); }
      setShape("photo");
    } catch (e) { setShape("photo"); }
  }
  /* ---------- AIで紙の四隅をさがす ----------
     DocCornerNet LEAN（scanic-ml / scanic, MIT License, Copyright (c) 2025 marquaye）。
     写真は端末の中だけで処理する。AIが見つけた四隅を、上の仕組みで紙のふちにぴったり合わせ、曲がりも拾う。 */
  var mlP = null;
  function mlSession() {
    if (!mlP) mlP = import("/ml/scanic-ort.wasm.min.js").then(function (ort) {
      ort.env.wasm.wasmPaths = "/ml/"; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
      return fetch("/ml/doccornernet_lean.ort").then(function (r) { if (!r.ok) throw new Error("model " + r.status); return r.arrayBuffer(); })
        .then(function (b) { return ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ["wasm"], graphOptimizationLevel: "all" }); })
        .then(function (sess) { return { ort: ort, sess: sess }; });
    }).catch(function (e) { mlP = null; throw e; });
    return mlP;
  }
  function aiCorners(c) {
    return mlSession().then(function (m) {
      var S = 224, t = document.createElement("canvas"); t.width = S; t.height = S; var x = t.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "medium"; x.drawImage(c, 0, 0, S, S);
      var d = x.getImageData(0, 0, S, S).data, a = new Float32Array(S * S * 3), mu = [.485, .456, .406], sd = [.229, .224, .225];
      for (var i = 0, j = 0; i < d.length; i += 4, j += 3) for (var ch = 0; ch < 3; ch++) a[j + ch] = (d[i + ch] / 255 - mu[ch]) / sd[ch];
      var feed = {}; feed[m.sess.inputNames[0]] = new m.ort.Tensor("float32", a, [1, S, S, 3]);
      return m.sess.run(feed).then(function (o) {
        var co = null, sc = null; for (var k in o) { var v = o[k].data; if (v.length === 8) co = v; else if (v.length === 1) sc = v[0]; }
        if (!co) return null;
        var pts = [0, 1, 2, 3].map(function (q) { return [Math.max(0, Math.min(c.width - 1, co[q * 2] * c.width)), Math.max(0, Math.min(c.height - 1, co[q * 2 + 1] * c.height))]; });
        return { pts: pts, score: sc === null ? 1 : 1 / (1 + Math.exp(-sc)) };
      });
    });
  }
  // AIの四隅（おおまか）の近くで、各辺にそった「まっすぐな段差」を探して四隅を正確にする。
  // 絵の黒い枠の線（細い谷）ではなく、外側が一段暗くなる紙のふち（段差）だけをえらぶ
  function refineByLines(c, q) {
    var L = 900, k = Math.min(1, L / Math.max(c.width, c.height)), w = Math.round(c.width * k), h = Math.round(c.height * k);
    var t = document.createElement("canvas"); t.width = w; t.height = h; var x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, N = w * h, g = new Float32Array(N), i;
    for (i = 0; i < N; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    var at = function (px, py) { var X = Math.round(px), Y = Math.round(py); return X < 0 || Y < 0 || X >= w || Y >= h ? null : g[Y * w + X]; };
    // 色（RGB）の平均。紙と机の明るさが近くても、色味の違いで見分けるため
    var col = function (px, py, ex, ey, e0, e1) { var r = 0, gg = 0, b = 0, n = 0; for (var e = e0; e <= e1; e++) { var X = Math.round(px + ex * e), Y = Math.round(py + ey * e); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; var j = (Y * w + X) * 4; r += d[j]; gg += d[j + 1]; b += d[j + 2]; n++; } return n ? [r / n, gg / n, b / n] : null; };
    var cd = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
    var P = q.map(function (p) { return [p[0] * k, p[1] * k]; }), cen = [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4];
    var lines = [], band = Math.max(w, h) * .07, sideBg = [0, 1, 2, 3].map(function (sI) {
      // その辺の、十分外側（AIの線から外へ band より先）が写真の中に収まっているか
      var A = P[sI], B = P[(sI + 1) % 4], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
      var fx = mx + nx * (band * 2 + 26), fy = my + ny * (band * 2 + 26); return fx > 0 && fy > 0 && fx < w && fy < h;
    });
    for (var sI = 0; sI < 4; sI++) {
      var A = P[sI], B = P[(sI + 1) % 4], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      if (((A[0] + B[0]) / 2 - cen[0]) * nx + ((A[1] + B[1]) / 2 - cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
      var best = null, bsc = 0;
      // 角度 ±4°、位置 ±band の範囲で、辺にそった段差の強さを測る
      for (var da = -4; da <= 4; da += 1) {
        var an = da * Math.PI / 180, cs = Math.cos(an), sn = Math.sin(an), vx = ux * cs - uy * sn, vy = ux * sn + uy * cs, mx2 = -vy, my2 = vx;
        if (mx2 * nx + my2 * ny < 0) { mx2 = -mx2; my2 = -my2; }
        for (var off = -band; off <= band; off += 1) {
          var ox = (A[0] + B[0]) / 2 + nx * off, oy = (A[1] + B[1]) / 2 + ny * off, hit = 0, n = 0, stp = [];
          for (var tt = -.42; tt <= .42; tt += .03) {
            var px = ox + vx * len * tt, py = oy + vy * len * tt, a1 = 0, a2 = 0, a3 = 0, ok = true;
            for (var e = 3; e <= 7; e++) { var vi = at(px - mx2 * e, py - my2 * e), vo = at(px + mx2 * e, py + my2 * e), vf = at(px + mx2 * (e + 8), py + my2 * (e + 8)); if (vi === null || vo === null || vf === null) { ok = false; break; } a1 += vi; a2 += vo; a3 += vf; }
            n++; if (!ok) continue;
            // 段差: 内側(紙)が明るく、外側が暗く、さらに外も明るさが戻らない（細い線なら戻る）
            var dIn = (a1 - a2) / 5, back = (a3 - a2) / 5;
            if (!(dIn > 4 && back < dIn * .5)) continue;
            // 紙のふちなら、すぐ外の色は「紙の外（机）」の色に近く、内側の色（紙）からは遠い。絵の線なら、その外はまだ紙
            var bgc = sideBg[sI] && col(px, py, mx2, my2, band + off + 14, band + off + 26), cin = col(px, py, -mx2, -my2, 3, 9), cout = col(px, py, mx2, my2, 4, 12);
            if (bgc && cin && cout && (cd(cout, bgc) > cd(cin, bgc) * .6 || cd(cin, bgc) < 7)) continue; // 内側も机の色なら、机の模様の段差
            hit++; stp.push(dIn);
          }
          var sup = hit / n; if (sup < .45) continue;
          stp.sort(function (p1, p2) { return p1 - p2; });
          // 段差の強さは「はっきりしていれば十分」なので上限を低くし、同じくらいなら外側（紙のふち）を優先
          var sc = sup * Math.min(16, stp[stp.length >> 1]) + off * .04;
          if (sc > bsc) { bsc = sc; best = [ox, oy, vx, vy]; }
        }
      }
      // 選んだ線にそって、細かく段差の位置を測り直し、点の列に直線をあてはめる（角度1°きざみの粗さをなくす）
      if (best) {
        var bx0 = best[0], by0 = best[1], bvx = best[2], bvy = best[3], bnx = -bvy, bny = bvx, pts = [];
        if (bnx * nx + bny * ny < 0) { bnx = -bnx; bny = -bny; }
        for (var t2 = -.46; t2 <= .46; t2 += .012) {
          var qx = bx0 + bvx * len * t2, qy = by0 + bvy * len * t2, bestE = null, bestG = 4;
          for (var e2 = -5; e2 <= 5; e2 += .5) {
            var gi = 0, go = 0, okk = true;
            for (var z = 1; z <= 3; z++) { var vi2 = at(qx + bnx * (e2 - z), qy + bny * (e2 - z)), vo2 = at(qx + bnx * (e2 + z), qy + bny * (e2 + z)); if (vi2 === null || vo2 === null) { okk = false; break; } gi += vi2; go += vo2; }
            if (okk && (gi - go) / 3 > bestG) { bestG = (gi - go) / 3; bestE = e2; }
          }
          if (bestE !== null) pts.push({ x: qx + bnx * bestE, y: qy + bny * bestE, t: t2 });
        }
        // 飛び値をのぞき、辺の両端それぞれに近い部分の直線も持っておく（たわんだ辺でも四隅がずれないように）
        var segs = { all: best, a: null, b: null }, keep2 = null;
        if (pts.length > 12) {
          keep2 = pts.filter(function (p2, ix) { var w2 = pts.slice(Math.max(0, ix - 4), ix + 5).map(function (z) { return (z.x - bx0) * bnx + (z.y - by0) * bny; }).sort(function (u, v) { return u - v; }); return Math.abs((p2.x - bx0) * bnx + (p2.y - by0) * bny - w2[w2.length >> 1]) < 1.5; });
          if (keep2.length > 10) segs.all = fitLine(keep2);
          var ka = keep2.filter(function (z) { return z.t < -.12; }), kb = keep2.filter(function (z) { return z.t > .12; });
          if (ka.length > 8) segs.a = fitLine(ka); if (kb.length > 8) segs.b = fitLine(kb);
        }
        // 辺の向き（A→B）で、t<0 が A 側
        var sgn = (bvx * dx + bvy * dy) > 0 ? 1 : -1; if (sgn < 0) { var tmp = segs.a; segs.a = segs.b; segs.b = tmp; }
        // ふちの点の列（A→Bの順）も返す。なめらかなときだけ、曲がったふちの補正に使う
        var ep = (keep2 || []).slice(); if (sgn < 0) ep.reverse();
        var rough = 0; for (var ri = 1; ri < ep.length - 1; ri++) { var o0 = (ep[ri - 1].x - bx0) * bnx + (ep[ri - 1].y - by0) * bny, o1 = (ep[ri].x - bx0) * bnx + (ep[ri].y - by0) * bny, o2 = (ep[ri + 1].x - bx0) * bnx + (ep[ri + 1].y - by0) * bny; rough += Math.abs(o2 - 2 * o1 + o0); }
        segs.pts = ep.length > 30 && rough / ep.length < 1 ? ep.map(function (z) { return [z.x / k, z.y / k]; }) : null;
        best = segs;
      }
      lines.push(best);
    }
    var R = P.map(function (p) { return p.slice(); }), used = 0;
    for (var cI = 0; cI < 4; cI++) {
      var L1 = lines[(cI + 3) % 4], L2 = lines[cI], l1 = L1 && (L1.b || L1.all), l2 = L2 && (L2.a || L2.all);
      if (l1 && l2) { var X = cross2(l1, l2); if (X && Math.hypot(X[0] - P[cI][0], X[1] - P[cI][1]) < Math.max(w, h) * .1) { R[cI] = X; used++; } }
    }
    return { pts: R.map(function (p) { return [Math.max(0, Math.min(c.width - 1, p[0] / k)), Math.max(0, Math.min(c.height - 1, p[1] / k))]; }), n: lines.filter(Boolean).length, used: used, edges: lines.map(function (l) { return l && l.pts ? l.pts : null; }) };
  }
  function runAI() {
    var img = st.img, tok = st.aiTok = (st.aiTok || 0) + 1; st.userMoved = false; st.aiUsed = false;
    if (typeof Promise === "undefined") return;
    st.aiBusy = true; hint();
    aiCorners(img).then(function (r) {
      if (tok !== st.aiTok || st.img !== img) return;
      st.aiBusy = false;
      if (r && r.score >= .5 && !st.userMoved && Math.abs(poly(r.pts)) > img.width * img.height * .06) {
        var q = r.pts, L = Math.max(img.width, img.height), s1 = snapEdges(img, q, false);
        var near = s1.all && s1.pts.every(function (p, i) { return Math.hypot(p[0] - q[i][0], p[1] - q[i][1]) < L * .025; });
        if (near) { st.pts = s1.pts; st.edges = s1.edges; }
        else { var rf = refineByLines(img, q); if (rf.used === 4) q = rf.pts; var s2 = snapEdges(img, q, true); st.pts = q; st.edges = s2.edges.map(function (e, i) { return e || (rf.used === 4 ? rf.edges[i] : null); }); }
        st.edgeKey = JSON.stringify(st.pts); st.aiUsed = true; setShape("a4");
        drawEdit(); if (curStep === 3) busy(function () { build(); show(true); });
      }
      hint();
    }).catch(function () { if (tok === st.aiTok) { st.aiBusy = false; hint(); } });
  }
  /* ---------- 紙の本当の縦横比 ----------
     斜めから撮った四角形から、カメラの焦点距離と紙の縦横比を計算する（Zhang & He, 2004 の方法）。
     よくある紙の大きさに近ければ、その比にそろえる（A判・B判はどれも 1:√2）。 */
  var PAPERS = [["A4などA判・B判", Math.SQRT2], ["はがき", 1.48], ["正方形", 1], ["色紙", 272 / 242], ["レター", 279.4 / 215.9]];
  function paperRatio(p, iw, ih) {
    var c0 = iw / 2, c1 = ih / 2, m = function (q) { return [q[0] - c0, q[1] - c1, 1]; };
    var m1 = m(p[0]), m2 = m(p[1]), m4 = m(p[2]), m3 = m(p[3]); // 左上・右上・右下・左下
    var cr = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, dt = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    var c14 = cr(m1, m4), k2 = dt(c14, m3) / dt(cr(m2, m4), m3), k3 = dt(c14, m2) / dt(cr(m3, m4), m2);
    var n2 = [k2 * m2[0] - m1[0], k2 * m2[1] - m1[1], k2 * m2[2] - m1[2]], n3 = [k3 * m3[0] - m1[0], k3 * m3[1] - m1[1], k3 * m3[2] - m1[2]];
    var L = Math.max(iw, ih), f2 = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]);
    // ほぼ真上から撮ると焦点距離は決まらない。そのときや変な値のときは、スマホの標準的な画角(35mm換算26mm前後)を使う
    // 傾きが一方向にしかないと焦点距離の計算はあてにならないので、その度合いに応じて標準の値に寄せる
    var rel = Math.min(Math.abs(n2[2]) * L / Math.hypot(n2[0], n2[1]), Math.abs(n3[2]) * L / Math.hypot(n3[0], n3[1])), w8 = Math.max(0, Math.min(1, (rel - .08) / .25)), f0 = L * .75;
    var f = isFinite(f2) && f2 > 0 && Math.sqrt(f2) > L * .4 && Math.sqrt(f2) < L * 2.5 ? Math.exp(w8 * Math.log(Math.sqrt(f2)) + (1 - w8) * Math.log(f0)) : f0;
    var r = Math.sqrt((n2[0] * n2[0] + n2[1] * n2[1]) / (f * f) + n2[2] * n2[2]) / Math.sqrt((n3[0] * n3[0] + n3[1] * n3[1]) / (f * f) + n3[2] * n3[2]);
    if (!isFinite(r) || r <= 0) { var wT = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) + Math.hypot(p[2][0] - p[3][0], p[2][1] - p[3][1]), hT = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) + Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]); r = wT / hT; }
    var lr = Math.max(r, 1 / r), best = null, bd = 1;
    PAPERS.forEach(function (q) { var d = Math.abs(lr / q[1] - 1); if (d < bd) { bd = d; best = q; } });
    if (best && bd < .045) return { r: r >= 1 ? best[1] : 1 / best[1], name: best[0], est: r };
    return { r: r, name: "", est: r };
  }
  function setShape(v) { st.shape = v; var b = $("shp"); if (b) b.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o.dataset.s === v)); }); }
  function poly(p) { var a = 0; for (var i = 0; i < 4; i++) { var j = (i + 1) % 4; a += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return a / 2; }
  var ec = $("ec"), ex = ec.getContext("2d"), drag = -1;
  function drawEdit() {
    var c = st.img; if (!c) return; ec.width = c.width; ec.height = c.height;
    ex.drawImage(c, 0, 0); var sc = c.width / ec.getBoundingClientRect().width || 1;
    ex.fillStyle = "rgba(0,0,0,.35)"; ex.beginPath(); ex.rect(0, 0, c.width, c.height); var p = st.pts;
    ex.moveTo(p[0][0], p[0][1]); for (var i = 3; i >= 1; i--) ex.lineTo(p[i][0], p[i][1]); ex.closePath(); ex.fill("evenodd");
    ex.strokeStyle = "#FFB347"; ex.lineWidth = 3 * sc; ex.beginPath(); ex.moveTo(p[0][0], p[0][1]);
    var eg = edgesNow();
    for (var j = 0; j < 4; j++) { if (eg && eg[j]) eg[j].forEach(function (q) { ex.lineTo(q[0], q[1]); }); ex.lineTo(p[(j + 1) % 4][0], p[(j + 1) % 4][1]); }
    ex.closePath(); ex.stroke();
    p.forEach(function (q, k) { ex.beginPath(); ex.arc(q[0], q[1], 14 * sc, 0, Math.PI * 2); ex.fillStyle = k === drag ? "#FF7A00" : "rgba(255,255,255,.9)"; ex.fill(); ex.lineWidth = 3 * sc; ex.strokeStyle = "#C8612A"; ex.stroke(); });
  }
  function pos(e) { var r = ec.getBoundingClientRect(), k = ec.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k, r]; }
  ec.addEventListener("pointerdown", function (e) {
    var p = pos(e), k = ec.width / p[2].width, best = -1, bd = 1e9;
    st.pts.forEach(function (q, i) { var dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) { bd = dd; best = i; } });
    if (bd > 60 * k) return; drag = best; ec.setPointerCapture(e.pointerId); e.preventDefault(); loupe(e); drawEdit();
  });
  ec.addEventListener("pointermove", function (e) {
    if (drag < 0) return; var p = pos(e);
    st.pts[drag] = [Math.max(0, Math.min(ec.width, p[0])), Math.max(0, Math.min(ec.height, p[1]))]; drawEdit(); loupe(e);
  });
  var up = function () { var was = drag >= 0; drag = -1; $("lp").style.display = "none";
    if (was) { st.userMoved = true; try { var r = snapEdges(st.img, st.pts, true); st.edges = r.edges; st.edgeKey = JSON.stringify(st.pts); } catch (e) { st.edges = null; } }
    drawEdit(); };
  ec.addEventListener("pointerup", up); ec.addEventListener("pointercancel", up);
  function loupe(e) {
    var lp = $("lp"), lx = lp.getContext("2d"), q = st.pts[drag], r = ec.getBoundingClientRect(), sr = $("stage").getBoundingClientRect();
    var k = ec.width / r.width, z = 3, half = 65 / z * k;
    lx.fillStyle = "#000"; lx.fillRect(0, 0, 130, 130); lx.drawImage(st.img, q[0] - half, q[1] - half, half * 2, half * 2, 0, 0, 130, 130);
    lx.strokeStyle = "#FF7A00"; lx.lineWidth = 2; lx.beginPath(); lx.moveTo(65, 45); lx.lineTo(65, 85); lx.moveTo(45, 65); lx.lineTo(85, 65); lx.stroke();
    var dx = (q[0] / k) + (r.left - sr.left), dy = (q[1] / k) + (r.top - sr.top);
    lp.style.left = Math.max(0, Math.min(sr.width - 130, dx + (dx > sr.width / 2 ? -170 : 40))) + "px"; lp.style.top = Math.max(0, dy - 150) + "px"; lp.style.display = "block";
  }
  addEventListener("resize", function () { if (!$("v2").hidden) drawEdit(); });

  /* ---------- 3. 補正 ---------- */
  function solve(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var t = M[c]; M[c] = M[p]; M[p] = t;
      for (var r2 = 0; r2 < n; r2++) { if (r2 === c) continue; var f = M[r2][c] / M[c][c]; for (var k = c; k <= n; k++) M[r2][k] -= f * M[c][k]; }
    }
    return M.map(function (r, i) { return r[n] / r[i]; });
  }
  function homography(dst, src) { // dst(u,v) -> src(x,y)
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var u = dst[i][0], v = dst[i][1], x = src[i][0], y = src[i][1];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
    }
    var h = solve(A, b); h.push(1); return h;
  }
  function edgesNow() { return st.edges && st.edgeKey === JSON.stringify(st.pts) && !st.rot ? st.edges : null; }
  // ふちの点列を、まっすぐにした座標でのずれ（上下の辺は縦のずれ、左右の辺は横のずれ）の表にする
  function edgeRes(edges, pts, W, H) {
    var hi = homography(pts, [[0, 0], [W, 0], [W, H], [0, H]]), res = [];
    var map = function (q) { var z = hi[6] * q[0] + hi[7] * q[1] + 1; return [(hi[0] * q[0] + hi[1] * q[1] + hi[2]) / z, (hi[3] * q[0] + hi[4] * q[1] + hi[5]) / z]; };
    for (var s = 0; s < 4; s++) {
      var horiz = s % 2 === 0, n = horiz ? W : H, tab = new Float32Array(n + 1), e = edges && edges[s];
      if (e) {
        var P = e.map(map).map(function (m) { return horiz ? [m[0], s === 0 ? m[1] : m[1] - H] : [m[1], s === 3 ? m[0] : m[0] - W]; });
        P.push([0, 0], [n, 0]); P.sort(function (a, b) { return a[0] - b[0]; });
        var lim = n * .06, j = 0;
        for (var i = 0; i <= n; i++) { while (j < P.length - 2 && P[j + 1][0] < i) j++; var a = P[j], b = P[j + 1], f = b[0] > a[0] ? Math.max(0, Math.min(1, (i - a[0]) / (b[0] - a[0]))) : 0; tab[i] = Math.max(-lim, Math.min(lim, a[1] + (b[1] - a[1]) * f)); }
        // なめらかに
        var r = Math.max(2, Math.round(n / 50)), sm = new Float32Array(n + 1), acc = 0, cnt = 0;
        for (i = 0; i <= n; i++) { acc = 0; cnt = 0; for (var q = Math.max(0, i - r); q <= Math.min(n, i + r); q++) { acc += tab[q]; cnt++; } sm[i] = acc / cnt; }
        sm[0] = 0; sm[n] = 0; tab = sm;
      }
      res.push(tab);
    }
    return res;
  }
  function warp(src, pts, W, H, edges) {
    var sw = src.width, sh = src.height, sd = src.getContext("2d").getImageData(0, 0, sw, sh).data;
    var h = homography([[0, 0], [W, 0], [W, H], [0, H]], pts), out = new ImageData(W, H), o = out.data;
    var E = edges ? edgeRes(edges, pts, W, H) : null;
    for (var v = 0; v < H; v++) for (var u = 0; u < W; u++) {
      var uu = u, vv = v;
      if (E) { var fa = u / W, fb = v / H; uu = u + (1 - fa) * E[3][v] + fa * E[1][v]; vv = v + (1 - fb) * E[0][u] + fb * E[2][u]; }
      var z = h[6] * uu + h[7] * vv + 1, x = (h[0] * uu + h[1] * vv + h[2]) / z, y = (h[3] * uu + h[4] * vv + h[5]) / z;
      var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, di = (v * W + u) * 4;
      if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o[di] = o[di + 1] = o[di + 2] = 255; o[di + 3] = 255; continue; }
      var i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      for (var ch = 0; ch < 3; ch++) o[di + ch] = (sd[i00 + ch] * (1 - fx) + sd[i10 + ch] * fx) * (1 - fy) + (sd[i01 + ch] * (1 - fx) + sd[i11 + ch] * fx) * fy;
      o[di + 3] = 255;
    }
    return out;
  }
  // 電球色などで紙が色づいて写るのを、紙の色を基準に戻す（淡い色を「紙」と見間違えないよう、影の処理の前に）
  function whiteBal(img, margin) {
    var W = img.width, H = img.height, d = img.data, R = [], G = [], B = [], L = [], x, y, j;
    var take = function (x, y) { j = (y * W + x) * 4; R.push(d[j]); G.push(d[j + 1]); B.push(d[j + 2]); L.push(d[j] + d[j + 1] + d[j + 2]); };
    if (margin) { // 紙のふちの余白（ふちから1.5〜4.5%の帯）
      var bw = Math.round(W * .015), bh = Math.round(H * .015), ew = Math.round(W * .045), eh = Math.round(H * .045);
      for (y = bh; y < H - bh; y += 3) for (x = bw; x < W - bw; x += 3) if (x < ew || x >= W - ew || y < eh || y >= H - eh) take(x, y);
    } else for (y = 0; y < H; y += 5) for (x = 0; x < W; x += 5) take(x, y);
    if (L.length < 50) return;
    var o = L.map(function (v, i) { return i; }).sort(function (a, b) { return L[b] - L[a]; }), n = Math.max(20, Math.floor(o.length * (margin ? .5 : .1)));
    var md = function (A) { var t = o.slice(0, n).map(function (i) { return A[i]; }).sort(function (a, b) { return a - b; }); return t[t.length >> 1]; };
    var r = md(R), g = md(G), b = md(B), M = Math.max(r, g, b); if (M < 60) return;
    var kr = Math.min(1.6, M / Math.max(1, r)), kg = Math.min(1.6, M / Math.max(1, g)), kb = Math.min(1.6, M / Math.max(1, b));
    for (j = 0; j < d.length; j += 4) { d[j] = d[j] * kr; d[j + 1] = d[j + 1] * kg; d[j + 2] = d[j + 2] * kb; }
  }
  // スキャナーのように、塗りの粒と線を少しだけくっきりさせる（明るさの成分だけ。白い紙のざらつきは強めない）
  function crisp(img, amt) {
    var W = img.width, H = img.height, d = img.data, N = W * H, L = new Float32Array(N), T = new Float32Array(N), Bl = new Float32Array(N), i, x, y;
    for (i = 0; i < N; i++) L[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; T[i] = (L[i - (x > 0)] + 2 * L[i] + L[i + (x < W - 1)]) / 4; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; Bl[i] = (T[i - (y > 0) * W] + 2 * T[i] + T[i + (y < H - 1) * W]) / 4; }
    for (i = 0; i < N; i++) {
      var j = i * 4, mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
      var paperish = mx - mn < 10 && L[i] > 225 ? .2 : 1, df = (L[i] - Bl[i]) * amt * paperish;
      d[j] = d[j] + df; d[j + 1] = d[j + 1] + df; d[j + 2] = d[j + 2] + df;
    }
  }
  function shade(img, strength) {
    if (strength <= 0) return;
    var W = img.width, H = img.height, d = img.data, N = W * H;
    // 紙らしい画素（色が薄く、暗すぎない）だけで紙の明るさを推定する
    var lumAll = [], i, j;
    for (i = 0; i < N; i += 7) { j = i * 4; var mx0 = Math.max(d[j], d[j + 1], d[j + 2]), mn0 = Math.min(d[j], d[j + 1], d[j + 2]); if (mx0 - mn0 < 12) lumAll.push(mx0); }
    lumAll.sort(function (p, q) { return p - q; });
    var paper = lumAll.length ? lumAll[Math.floor(lumAll.length * .9)] : 230, floor = paper * .5;
    var L = 180, sc = L / Math.max(W, H), sw = Math.max(4, Math.round(W * sc)), sh = Math.max(4, Math.round(H * sc)), cw = W / sw, ch = H / sh;
    var small = new Uint8ClampedArray(sw * sh * 4), hole = new Uint8Array(sw * sh);
    for (var by = 0; by < sh; by++) for (var bx = 0; bx < sw; bx++) {
      var vr = [], vg = [], vb = [], tot = 0;
      for (var yy = Math.floor(by * ch); yy < Math.floor((by + 1) * ch); yy++) for (var xx = Math.floor(bx * cw); xx < Math.floor((bx + 1) * cw); xx++) {
        j = (yy * W + xx) * 4; tot++; var mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
        if (mx - mn < 12 && mx > floor) { vr.push(d[j]); vg.push(d[j + 1]); vb.push(d[j + 2]); }
      }
      var k = by * sw + bx;
      if (vr.length < Math.max(3, tot * .35)) { hole[k] = 1; continue; }
      var pc = function (a) { a.sort(function (p, q) { return p - q; }); return a[Math.floor(a.length * .85)]; };
      small[k * 4] = pc(vr); small[k * 4 + 1] = pc(vg); small[k * 4 + 2] = pc(vb); small[k * 4 + 3] = 255;
      if (Math.max(small[k * 4], small[k * 4 + 1], small[k * 4 + 2]) < paper * .36) hole[k] = 1; // 紙にしては暗すぎる（塗った所）
    }
    fillHoles(small, hole, sw, sh);
    var f = new Float32Array(sw * sh * 3);
    for (i = 0; i < sw * sh; i++) { f[i * 3] = small[i * 4]; f[i * 3 + 1] = small[i * 4 + 1]; f[i * 3 + 2] = small[i * 4 + 2]; }
    for (var pass = 0; pass < 4; pass++) {
      var g0 = f.slice();
      for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) for (var c = 0; c < 3; c++) {
        var sum = 0, n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < sw && Y < sh) { var w = (dx || dy) ? 1 : 2; sum += g0[(Y * sw + X) * 3 + c] * w; n += w; } }
        f[(y * sw + x) * 3 + c] = sum / n;
      }
    }
    for (var py = 0; py < H; py++) {
      var gy = Math.min(sh - 1.001, Math.max(0, py / ch - .5)), y0 = Math.floor(gy), fy = gy - y0;
      for (var px = 0; px < W; px++) {
        var gx = Math.min(sw - 1.001, Math.max(0, px / cw - .5)), x0 = Math.floor(gx), fx = gx - x0, q = (py * W + px) * 4;
        var a00 = (y0 * sw + x0) * 3, a10 = a00 + 3, a01 = a00 + sw * 3, a11 = a01 + 3;
        for (var cc = 0; cc < 3; cc++) {
          var v = (f[a00 + cc] * (1 - fx) + f[a10 + cc] * fx) * (1 - fy) + (f[a01 + cc] * (1 - fx) + f[a11 + cc] * fx) * fy;
          var gain = Math.min(2.6, 250 / Math.max(50, v)); gain = 1 + (gain - 1) * strength;
          d[q + cc] = Math.min(255, d[q + cc] * gain);
        }
      }
    }
  }
  // テカリ（塗った面が光って白っぽく抜けた所）を、まわりの塗った色に戻す
  // 塗った色に「囲まれている」所だけ true。塗った形のすぐ外の紙（はみ出しの外側）は、色が片側にしかないので false
  function enclosed(img, r) {
    var W = img.width, H = img.height, d = img.data, N = W * H, col = new Uint8Array(N), cnt = new Uint8Array(N), i, x, y, last;
    for (i = 0; i < N; i++) { var j = i * 4, mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]); col[i] = mx - mn > 45 && mx > 60 ? 1 : 0; }
    for (y = 0; y < H; y++) {
      last = -1e9; for (x = 0; x < W; x++) { i = y * W + x; if (col[i]) last = x; if (x - last <= r) cnt[i]++; }
      last = 1e9; for (x = W - 1; x >= 0; x--) { i = y * W + x; if (col[i]) last = x; if (last - x <= r) cnt[i]++; }
    }
    for (x = 0; x < W; x++) {
      last = -1e9; for (y = 0; y < H; y++) { i = y * W + x; if (col[i]) last = y; if (y - last <= r) cnt[i]++; }
      last = 1e9; for (y = H - 1; y >= 0; y--) { i = y * W + x; if (col[i]) last = y; if (last - y <= r) cnt[i]++; }
    }
    for (i = 0; i < N; i++) cnt[i] = cnt[i] >= 4 || col[i] ? 1 : 0;
    return cnt;
  }
  // 光のテカリは「色に白が混ざった」状態。まわりの同じ塗りと比べて白の混ざり具合 a を推定し、白を引き戻す
  function unwhite(img, strength) {
    if (strength <= 0) return;
    var W = img.width, H = img.height, d = img.data, cs = Math.max(10, Math.round(Math.max(W, H) / 45)), sw = Math.ceil(W / cs), sh = Math.ceil(H / cs), n = sw * sh;
    var pm = new Float32Array(n).fill(-1), ps = new Float32Array(n), cf = new Float32Array(n), hx = new Float32Array(n), hy = new Float32Array(n), x, y, j, k;
    for (var by = 0; by < sh; by++) for (var bx = 0; bx < sw; bx++) {
      var mins = [], sats = [], tot = 0;
      for (y = by * cs; y < Math.min(H, (by + 1) * cs); y += 2) for (x = bx * cs; x < Math.min(W, (bx + 1) * cs); x += 2) {
        j = (y * W + x) * 4; tot++; var mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
        if (mx - mn > 15 && mx > 70) {
          mins.push(mn); sats.push(mx - mn);
          var r = d[j], g = d[j + 1], b = d[j + 2], hh = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn), ang = hh * Math.PI / 3;
          hx[by * sw + bx] += Math.cos(ang); hy[by * sw + bx] += Math.sin(ang);
        }
      }
      cf[by * sw + bx] = tot ? mins.length / tot : 0;
      if (mins.length < tot * .3) continue;
      mins.sort(function (p, q) { return p - q; }); sats.sort(function (p, q) { return p - q; });
      k = by * sw + bx; pm[k] = mins[Math.floor(mins.length * .3)]; ps[k] = sats[Math.floor(sats.length * .5)];
    }
    var A = new Float32Array(n), R = 10, hue = new Float32Array(n);
    for (k = 0; k < n; k++) hue[k] = Math.atan2(hy[k], hx[k]);
    for (by = 0; by < sh; by++) for (bx = 0; bx < sw; bx++) {
      k = by * sw + bx; if (pm[k] < 0) continue;
      var nm = [], ns = [];
      for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) { var X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; var q = Y * sw + X; if (pm[q] < 0) continue; var dh = Math.abs(hue[q] - hue[k]); if (dh > Math.PI) dh = 2 * Math.PI - dh; if (dh < .35) { nm.push(pm[q]); ns.push(ps[q]); } }
      if (nm.length < 8) continue;
      nm.sort(function (p, q) { return p - q; }); ns.sort(function (p, q) { return p - q; });
      var rm = nm[Math.floor(nm.length * .25)], rs = ns[Math.floor(ns.length * .6)];
      // まわりより白っぽく（暗い色の成分が持ち上がり）、しかも色が薄い区画だけ
      if (pm[k] - rm < 14 || ps[k] > rs * .88 || ps[k] < rs * .18) continue;
      A[k] = Math.min(.7, Math.max(0, 1 - (255 - pm[k]) / (255 - rm)));
    }
    for (var it = 0; it < 2; it++) { var B = new Float32Array(n); for (by = 0; by < sh; by++) for (bx = 0; bx < sw; bx++) { var sm = 0, c = 0; for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { X = bx + dx; Y = by + dy; if (X >= 0 && Y >= 0 && X < sw && Y < sh) { sm += A[Y * sw + X]; c++; } } B[by * sw + bx] = Math.max(A[by * sw + bx] * .92, sm / c); } A = B; }
    var enc = enclosed(img, Math.round(Math.max(W, H) / 60)), gh = new Uint8Array(W * H), anyG = false;
    for (y = 0; y < H; y++) {
      var fy = Math.max(0, Math.min(sh - 1, y / cs - .5)), y0 = Math.floor(fy), y1 = Math.min(sh - 1, y0 + 1), ty = fy - y0;
      for (x = 0; x < W; x++) {
        var i = y * W + x, kc = Math.min(sh - 1, (y / cs) | 0) * sw + Math.min(sw - 1, (x / cs) | 0);
        if (!enc[i]) continue; // 塗った面の中だけ
        var fx = Math.max(0, Math.min(sw - 1, x / cs - .5)), x0 = Math.floor(fx), x1 = Math.min(sw - 1, x0 + 1), tx = fx - x0;
        var a = ((A[y0 * sw + x0] * (1 - tx) + A[y0 * sw + x1] * tx) * (1 - ty) + (A[y1 * sw + x0] * (1 - tx) + A[y1 * sw + x1] * tx) * ty) * strength;
        // 色の少ない区画（顔・紙など）では弱める。区画の境目で段差が出ないよう、なめらかにつなぐ
        var cfv = (cf[y0 * sw + x0] * (1 - tx) + cf[y0 * sw + x1] * tx) * (1 - ty) + (cf[y1 * sw + x0] * (1 - tx) + cf[y1 * sw + x1] * tx) * ty;
        a *= Math.max(0, Math.min(1, (cfv - .25) / .3));
        if (a < .02) continue;
        j = i * 4; var mx2 = Math.max(d[j], d[j + 1], d[j + 2]), mn2 = Math.min(d[j], d[j + 1], d[j + 2]);
        // その区画の塗りと違う色（葉っぱの模様など）は触らない。色の薄い光った所は色がわからないのでそのまま対象
        if (mx2 - mn2 > 25) {
          var r3 = d[j], g3 = d[j + 1], b3 = d[j + 2], h3 = (mx2 === r3 ? (g3 - b3) / (mx2 - mn2) : mx2 === g3 ? 2 + (b3 - r3) / (mx2 - mn2) : 4 + (r3 - g3) / (mx2 - mn2)) * Math.PI / 3;
          var dh3 = Math.abs(h3 - hue[kc]); dh3 = dh3 % (2 * Math.PI); if (dh3 > Math.PI) dh3 = 2 * Math.PI - dh3;
          a *= Math.max(0, Math.min(1, (.6 - dh3) / .35));
          if (a < .02) continue;
        }
        // 区画のふつうの白さより、ずっと白く光った粒・筋は、白の混ざり具合を強めに見て引き戻す
        var pmc = pm[kc];
        if (pmc >= 0 && mn2 > pmc + 25) a = Math.min(.8, a + (1 - a) * Math.min(.6, (mn2 - pmc - 25) / 120) * strength);
        var ia = 1 / (1 - a);
        d[j] = (d[j] - 255 * a) * ia; d[j + 1] = (d[j + 1] - 255 * a) * ia; d[j + 2] = (d[j + 2] - 255 * a) * ia;
      }
    }
  }
  function deglare(img, strength) {
    if (strength <= 0) return;
    var W = img.width, H = img.height, d = img.data, cs = Math.max(8, Math.round(Math.max(W, H) / 70)), sw = Math.ceil(W / cs), sh = Math.ceil(H / cs);
    var ref = new Uint8ClampedArray(sw * sh * 4), hole = new Uint8Array(sw * sh), dens = new Float32Array(sw * sh), i, j;
    for (var by = 0; by < sh; by++) for (var bx = 0; bx < sw; bx++) {
      var R = [], G = [], B = [], tot = 0;
      for (var y = by * cs; y < Math.min(H, (by + 1) * cs); y += 2) for (var x = bx * cs; x < Math.min(W, (bx + 1) * cs); x += 2) {
        j = (y * W + x) * 4; tot++; var mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
        if (mx - mn > 45 && mx > 60) { R.push(d[j]); G.push(d[j + 1]); B.push(d[j + 2]); }
      }
      var k = by * sw + bx; dens[k] = tot ? R.length / tot : 0;
      if (R.length < 6) { hole[k] = 1; continue; }
      var md = function (a) { a.sort(function (p, q) { return p - q; }); return a[Math.floor(a.length * .5)]; };
      ref[k * 4] = md(R); ref[k * 4 + 1] = md(G); ref[k * 4 + 2] = md(B); ref[k * 4 + 3] = 255;
    }
    fillHoles(ref, hole, sw, sh);
    var enc = enclosed(img, Math.round(Math.max(W, H) / 60));
    for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
      var gx = Math.min(sw - 1, Math.floor(px / cs)), gy = Math.min(sh - 1, Math.floor(py / cs)), kk = gy * sw + gx;
      // まわり（3×3区画）がしっかり塗られている所だけ
      var dn = 0, nn = 0; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var X = gx + b, Y = gy + a; if (X >= 0 && Y >= 0 && X < sw && Y < sh) { dn += dens[Y * sw + X]; nn++; } }
      dn /= nn; if (dn < .35 || !enc[py * W + px]) continue;
      j = (py * W + px) * 4; var r = d[j], g = d[j + 1], bb = d[j + 2], mx2 = Math.max(r, g, bb), mn2 = Math.min(r, g, bb), sat = mx2 - mn2, lum = (r + g + bb) / 3;
      // 区画の色を、となりの区画となめらかにつなぐ（そのまま使うと四角い跡が出る）
      var fx = Math.max(0, Math.min(sw - 1, px / cs - .5)), fy = Math.max(0, Math.min(sh - 1, py / cs - .5)), ax = Math.floor(fx), ay = Math.floor(fy), bx = Math.min(sw - 1, ax + 1), by2 = Math.min(sh - 1, ay + 1), tx = fx - ax, ty = fy - ay;
      var q0 = (ay * sw + ax) * 4, q1 = (ay * sw + bx) * 4, q2 = (by2 * sw + ax) * 4, q3 = (by2 * sw + bx) * 4, w0 = (1 - tx) * (1 - ty), w1 = tx * (1 - ty), w2 = (1 - tx) * ty, w3 = tx * ty;
      var rr = ref[q0] * w0 + ref[q1] * w1 + ref[q2] * w2 + ref[q3] * w3, rg = ref[q0 + 1] * w0 + ref[q1 + 1] * w1 + ref[q2 + 1] * w2 + ref[q3 + 1] * w3, rb = ref[q0 + 2] * w0 + ref[q1 + 2] * w1 + ref[q2 + 2] * w2 + ref[q3 + 2] * w3, rsat = Math.max(rr, rg, rb) - Math.min(rr, rg, rb), rlum = (rr + rg + rb) / 3;
      if (rsat < 50 || lum < rlum + 6 || sat > rsat * .85) continue;
      if (sat < 6 && lum > 245 && dn < .6) continue; // 塗り残しの白はそのまま
      var t = Math.min(1, (rsat * .85 - sat) / (rsat * .55)) * Math.min(1, (lum - rlum) / 40) * Math.min(1, (dn - .35) / .25) * strength;
      d[j] = r + (rr - r) * t; d[j + 1] = g + (rg - g) * t; d[j + 2] = bb + (rb - bb) * t;
    }
  }
  // 細かいテカリの粒（塗った面にぽつぽつ出る白い光）を、まわりの塗った色でならす
  function despeckle(img, strength) {
    if (strength <= 0) return;
    var W = img.width, H = img.height, d = img.data, r = Math.max(3, Math.round(Math.max(W, H) / 260)), W1 = W + 1;
    var IR = new Float64Array(W1 * (H + 1)), IG = new Float64Array(W1 * (H + 1)), IB = new Float64Array(W1 * (H + 1)), IN = new Float64Array(W1 * (H + 1)), IA = new Float64Array(W1 * (H + 1));
    for (var y = 0; y < H; y++) {
      var sr = 0, sg = 0, sb = 0, sn = 0, sa = 0;
      for (var x = 0; x < W; x++) {
        var j = (y * W + x) * 4, mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]), c = mx - mn > 26 && mx > 90 ? 1 : 0;
        sr += d[j] * c; sg += d[j + 1] * c; sb += d[j + 2] * c; sn += c; sa += 1;
        var k = (y + 1) * W1 + x + 1, u = y * W1 + x + 1;
        IR[k] = IR[u] + sr; IG[k] = IG[u] + sg; IB[k] = IB[u] + sb; IN[k] = IN[u] + sn; IA[k] = IA[u] + sa;
      }
    }
    var enc = enclosed(img, Math.round(Math.max(W, H) / 60));
    var box = function (I, x0, y0, x1, y1) { return I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]; };
    for (var py = 0; py < H; py++) {
      var y0 = Math.max(0, py - r), y1 = Math.min(H, py + r + 1);
      for (var px = 0; px < W; px++) {
        var x0 = Math.max(0, px - r), x1 = Math.min(W, px + r + 1), n = box(IN, x0, y0, x1, y1), all = box(IA, x0, y0, x1, y1);
        if (n < all * .45 || !enc[py * W + px]) continue; // まわりが塗られていない
        var mr = box(IR, x0, y0, x1, y1) / n, mg = box(IG, x0, y0, x1, y1) / n, mb = box(IB, x0, y0, x1, y1) / n;
        var q = (py * W + px) * 4, R = d[q], G = d[q + 1], B = d[q + 2], sat = Math.max(R, G, B) - Math.min(R, G, B), msat = Math.max(mr, mg, mb) - Math.min(mr, mg, mb);
        var lum = (R + G + B) / 3, mlum = (mr + mg + mb) / 3;
        if (lum < mlum + 6 || sat > msat * .8 || msat < 32) continue;
        if (Math.max(R, G, B) < 70) continue;
        var t = Math.min(1, (msat * .8 - sat) / (msat * .5)) * Math.min(1, (lum - mlum) / 35) * Math.min(1, (n / all - .45) / .3) * strength;
        d[q] = R + (mr - R) * t; d[q + 1] = G + (mg - G) * t; d[q + 2] = B + (mb - B) * t;
      }
    }
  }
  // 紙のふちに細く入ったテーブルなど（紙の外）を白にする。辺に沿って続いているときだけ
  function cleanEdges(img) {
    var W = img.width, H = img.height, d = img.data, ls = [];
    for (var y = Math.floor(H * .2); y < H * .8; y += 3) for (var x = Math.floor(W * .2); x < W * .8; x += 3) { var j = (y * W + x) * 4, mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]); if (mx - mn < 30) ls.push(mx); }
    ls.sort(function (a, b) { return a - b; }); var paper = ls.length ? ls[Math.floor(ls.length * .9)] : 220;
    var tbl = function (x, y) { var j = (y * W + x) * 4, r = d[j], g = d[j + 1], b = d[j + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx - mn, lum = (r + g + b) / 3; if (sat < 30 && mx > paper * .72) return false; if (lum < 95 && sat < 40) return false; return true; };
    function side(len, depth, at) {
      var wd = new Array(len), cov = 0;
      for (var i = 0; i < len; i++) { var k = 0; while (k < depth && at(i, k)) k++; wd[i] = k >= depth ? 0 : k; if (wd[i] >= 2) cov++; }
      if (cov < len * .5) return null;
      var o = new Array(len); for (var i2 = 0; i2 < len; i2++) { var a = []; for (var t = -7; t <= 7; t++) { var q = i2 + t; if (q >= 0 && q < len) a.push(wd[q]); } a.sort(function (p, q) { return p - q; }); o[i2] = a[Math.floor(a.length * .7)] + 1; }
      return o;
    }
    var dw = Math.round(W * .045), dh = Math.round(H * .045), paint = function (x, y) { var j = (y * W + x) * 4; d[j] = d[j + 1] = d[j + 2] = paper; };
    var L = side(H, dw, function (y, k) { return tbl(k, y); }), Rr = side(H, dw, function (y, k) { return tbl(W - 1 - k, y); });
    var T = side(W, dh, function (x, k) { return tbl(x, k); }), Bb = side(W, dh, function (x, k) { return tbl(x, H - 1 - k); });
    for (var y = 0; y < H; y++) { if (L) for (var x = 0; x < L[y]; x++) paint(x, y); if (Rr) for (var x2 = 0; x2 < Rr[y]; x2++) paint(W - 1 - x2, y); }
    for (var xx = 0; xx < W; xx++) { if (T) for (var y2 = 0; y2 < T[xx]; y2++) paint(xx, y2); if (Bb) for (var y3 = 0; y3 < Bb[xx]; y3++) paint(xx, H - 1 - y3); }
  }
  function bright(img, b) {
    if (!b) return; var gm = Math.pow(2, -b / 40), lut = new Uint8ClampedArray(256);
    for (var i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, gm);
    var d = img.data; for (var j = 0; j < d.length; j += 4) { d[j] = lut[d[j]]; d[j + 1] = lut[d[j + 1]]; d[j + 2] = lut[d[j + 2]]; }
  }
  function vivid(img, k, wh) {
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], g = d[i + 1], b = d[i + 2], l = .299 * r + .587 * g + .114 * b, sat = Math.max(r, g, b) - Math.min(r, g, b);
      var kk = 1 + (k - 1) * Math.min(1, Math.max(0, (sat - 12) / 30));
      r = l + (r - l) * kk; g = l + (g - l) * kk; b = l + (b - l) * kk;
      if (wh > 0 && sat < 14 && l > 222) { var t = Math.min(1, (l - 222) / 25); t = t * t * (3 - 2 * t) * (1 - sat / 14) * wh; r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t; }
      d[i] = Math.max(0, Math.min(255, r)); d[i + 1] = Math.max(0, Math.min(255, g)); d[i + 2] = Math.max(0, Math.min(255, b));
    }
  }
  /* ---------- 位置合わせ（写真の線と線画を重ねる） ---------- */
  function lineMap(W, H, blur) {
    var R = st.lineRect, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); if (blur) x.filter = "blur(" + blur + "px)";
    x.drawImage(st.line, R.x, R.y, R.w, R.h, 0, 0, W, H); x.filter = "none";
    return x.getImageData(0, 0, W, H).data;
  }
  function refine(pts) {
    var R = st.lineRect, Ws = 300, Hs = Math.round(Ws * R.h / R.w), k = Math.min(1, 900 / Math.max(st.img.width, st.img.height));
    var sc = document.createElement("canvas"); sc.width = Math.round(st.img.width * k); sc.height = Math.round(st.img.height * k);
    sc.getContext("2d").drawImage(st.img, 0, 0, sc.width, sc.height);
    var sw = sc.width, sh = sc.height, sd = sc.getContext("2d").getImageData(0, 0, sw, sh).data, dk = new Float32Array(sw * sh);
    for (var i = 0; i < sw * sh; i++) { var r = sd[i * 4], g = sd[i * 4 + 1], b = sd[i * 4 + 2], gy = (r + g + b) / 3, sat = Math.max(r, g, b) - Math.min(r, g, b); dk[i] = Math.max(0, (150 - gy) / 150) * Math.max(0, 1 - sat / 70); }
    var lm = lineMap(Ws, Hs, 1.2), L = new Float32Array(Ws * Hs), ll = 0;
    for (var j = 0; j < Ws * Hs; j++) { L[j] = 1 - lm[j * 4] / 255; ll += L[j] * L[j]; }
    function score(P) {
      var h = homography([[0, 0], [Ws, 0], [Ws, Hs], [0, Hs]], P), s1 = 0, dd = 0;
      for (var v = 0; v < Hs; v += 1) for (var u = 0; u < Ws; u += 1) {
        var z = h[6] * u + h[7] * v + 1, X = Math.round((h[0] * u + h[1] * v + h[2]) / z), Y = Math.round((h[3] * u + h[4] * v + h[5]) / z);
        if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; var dv = dk[Y * sw + X]; s1 += dv * L[v * Ws + u]; dd += dv * dv;
      }
      return dd ? s1 / Math.sqrt(dd * ll) : 0;
    }
    // 四隅は紙のふち。印刷された線画（枠）は紙の内側にあり、プリンターの余白で少し縮むこともある。
    // 紙全体→写真の対応から、縮み具合をいくつか試して、写真の線にいちばん合う位置から始める
    var cw = st.line.width, chh = st.line.height, pg = homography([[0, 0], [cw, 0], [cw, chh], [0, chh]], pts.map(function (q) { return [q[0] * k, q[1] * k]; }));
    var mapPg = function (x, y) { var z = pg[6] * x + pg[7] * y + 1; return [(pg[0] * x + pg[1] * y + pg[2]) / z, (pg[3] * x + pg[4] * y + pg[5]) / z]; };
    var cands = [pts.map(function (q) { return [q[0] * k, q[1] * k]; })];
    for (var sc0 = .86; sc0 <= 1.001; sc0 += .02) {
      var cx0 = cw / 2, cy0 = chh / 2, f0 = function (x, y) { return mapPg(cx0 + (x - cx0) * sc0, cy0 + (y - cy0) * sc0); };
      cands.push([f0(R.x, R.y), f0(R.x + R.w, R.y), f0(R.x + R.w, R.y + R.h), f0(R.x, R.y + R.h)]);
    }
    var P = cands[0], best = -1;
    cands.forEach(function (c0) { var v0 = score(c0); if (v0 > best) { best = v0; P = c0; } });
    // 位置の細かいずれ（上下左右）も粗く探す
    var stp0 = Math.max(sw, sh) * .01;
    for (var ty0 = -3; ty0 <= 3; ty0++) for (var tx0 = -3; tx0 <= 3; tx0++) { if (!tx0 && !ty0) continue; var c1 = P.map(function (q) { return [q[0] + tx0 * stp0, q[1] + ty0 * stp0]; }), v1 = score(c1); if (v1 > best) { best = v1; P = c1; } }
    var P0 = P.map(function (q) { return q.slice(); }), lim = Math.max(sw, sh) * .04;
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    [6, 3, 1.5, .75].forEach(function (stp) {
      for (var pass = 0; pass < 5; pass++) {
        var moved = false;
        for (var c = 0; c < 4; c++) D.forEach(function (dv) {
          var t = P.map(function (q) { return q.slice(); }); t[c][0] += dv[0] * stp; t[c][1] += dv[1] * stp;
          if (Math.abs(t[c][0] - P0[c][0]) > lim || Math.abs(t[c][1] - P0[c][1]) > lim) return;
          var sv = score(t); if (sv > best + 1e-5) { best = sv; P = t; moved = true; }
        });
        if (!moved) break;
      }
    });
    st.fit = fitScore(P);
    return P.map(function (q) { return [q[0] / k, q[1] / k]; });
    // 線画の線のうち、写真の同じ場所（ほぼ近く）にも線がある割合。違う版の塗り絵だと低くなる
    function fitScore(P) {
      var h = homography([[0, 0], [Ws, 0], [Ws, Hs], [0, Hs]], P), on = 0, hit = 0, r = Math.max(1, Math.round(sw / 300));
      for (var v = 0; v < Hs; v++) for (var u = 0; u < Ws; u++) {
        if (L[v * Ws + u] < .35) continue;
        var z = h[6] * u + h[7] * v + 1, X = Math.round((h[0] * u + h[1] * v + h[2]) / z), Y = Math.round((h[3] * u + h[4] * v + h[5]) / z);
        if (X < r || Y < r || X >= sw - r || Y >= sh - r) continue; on++;
        var m = 0; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) m = Math.max(m, dk[(Y + dy) * sw + X + dx]);
        if (m > .18) hit++;
      }
      return on ? hit / on : 0;
    }
  }
  /* ---------- 線の下のにじみを周りの色で埋める ---------- */
  function fillHoles(d, hole, W, H) {
    var lv = [{ w: W, h: H, r: new Float32Array(W * H), g: new Float32Array(W * H), b: new Float32Array(W * H), a: new Float32Array(W * H) }];
    for (var i = 0; i < W * H; i++) { var on = hole[i] ? 0 : 1; lv[0].a[i] = on; lv[0].r[i] = d[i * 4] * on; lv[0].g[i] = d[i * 4 + 1] * on; lv[0].b[i] = d[i * 4 + 2] * on; }
    while (lv[lv.length - 1].w > 2 && lv[lv.length - 1].h > 2) {
      var p = lv[lv.length - 1], w2 = Math.ceil(p.w / 2), h2 = Math.ceil(p.h / 2), n = { w: w2, h: h2, r: new Float32Array(w2 * h2), g: new Float32Array(w2 * h2), b: new Float32Array(w2 * h2), a: new Float32Array(w2 * h2) };
      for (var y = 0; y < p.h; y++) for (var x = 0; x < p.w; x++) { var s = y * p.w + x, t = (y >> 1) * w2 + (x >> 1); n.r[t] += p.r[s]; n.g[t] += p.g[s]; n.b[t] += p.b[s]; n.a[t] += p.a[s]; }
      for (var q = 0; q < w2 * h2; q++) if (n.a[q] > 1) { var f = 1 / n.a[q]; n.r[q] *= f; n.g[q] *= f; n.b[q] *= f; n.a[q] = 1; }
      lv.push(n);
    }
    for (var L = lv.length - 2; L >= 0; L--) {
      var c = lv[L], u = lv[L + 1];
      for (var y2 = 0; y2 < c.h; y2++) for (var x2 = 0; x2 < c.w; x2++) {
        var k = y2 * c.w + x2; if (c.a[k] >= 1) continue;
        // 一段粗い層から、なめらかに（双線形で）色をもらう。最近傍だとブロック状になる
        var sx = Math.max(0, Math.min(u.w - 1, (x2 + .5) / 2 - .5)), sy = Math.max(0, Math.min(u.h - 1, (y2 + .5) / 2 - .5)), ax = Math.floor(sx), ay = Math.floor(sy), bx2 = Math.min(u.w - 1, ax + 1), by2 = Math.min(u.h - 1, ay + 1), tx = sx - ax, ty = sy - ay;
        var q00 = ay * u.w + ax, q10 = ay * u.w + bx2, q01 = by2 * u.w + ax, q11 = by2 * u.w + bx2, w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty, m = 1 - c.a[k];
        c.r[k] += (u.r[q00] * w00 + u.r[q10] * w10 + u.r[q01] * w01 + u.r[q11] * w11) * m;
        c.g[k] += (u.g[q00] * w00 + u.g[q10] * w10 + u.g[q01] * w01 + u.g[q11] * w11) * m;
        c.b[k] += (u.b[q00] * w00 + u.b[q10] * w10 + u.b[q01] * w01 + u.b[q11] * w11) * m; c.a[k] = 1;
      }
    }
    var z = lv[0];
    for (var j = 0; j < W * H; j++) if (hole[j]) { d[j * 4] = z.r[j]; d[j * 4 + 1] = z.g[j]; d[j * 4 + 2] = z.b[j]; }
  }

  /* ---------- かたむき ---------- */
  st.rot = 0;
  function rotPts(P, deg) {
    if (!deg) return P;
    var cx = 0, cy = 0; P.forEach(function (q) { cx += q[0] / 4; cy += q[1] / 4; });
    var a = deg * Math.PI / 180, c = Math.cos(a), s2 = Math.sin(a);
    // 回すと四すみに外側（テーブル）が入るので、入らない大きさまで少し内側を使う
    var w = (Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) + Math.hypot(P[2][0] - P[3][0], P[2][1] - P[3][1])) / 2, h = (Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]) + Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])) / 2;
    var ac = Math.abs(c), as = Math.abs(s2), k = Math.min(w / (w * ac + h * as), h / (w * as + h * ac));
    return P.map(function (q) { var x = (q[0] - cx) * k, y = (q[1] - cy) * k; return [cx + x * c - y * s2, cy + x * s2 + y * c]; });
  }
  var gridT = null;
  function setRot(v) {
    st.rot = Math.max(-8, Math.min(8, v)); $("aRot").value = st.rot;
    var g = $("rgrid"); g.classList.add("on"); clearTimeout(gridT); gridT = setTimeout(function () { g.classList.remove("on"); }, 2500);
  }
  /* ---------- 仕上げ ---------- */
  var ptsUsed = null;
  function build() {
    var p = rotPts(st.pts, st.rot || 0), wTop = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), hL = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]);
    var R = st.lineRect, useLine = st.line && R && $("oLine").checked, fk = JSON.stringify(p) + (useLine ? st.pick.file : "");
    // 写真の傾き・位置は利用者が決めた四隅のまま。線画のほうを写真に合わせて動かす
    if (useLine) {
      if (!ptsUsed || ptsUsed.key !== fk) ptsUsed = { key: fk, pts: refine(p), fit: st.fit };
      st.lineBad = ptsUsed.fit < .7;
      if (st.lineBad) {
        useLine = false;
        if (st.badWarned !== fk) { st.badWarned = fk; toast("選んだ塗り絵と写真の線が合いません", "同じ題名でも版が違うことがあります。線を重ねずに、写真だけで仕上げました"); }
      }
    } else st.lineBad = false;
    var lw = $("oLineW"); if (lw) lw.classList.toggle("bad", !!st.lineBad);
    var wB = Math.hypot(p[2][0] - p[3][0], p[2][1] - p[3][1]), hR = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
    var aw = (wTop + wB) / 2, ah = (hL + hR) / 2, W, H;
    var srcLong = Math.max(aw, ah) * (st.img.srcScale || 1), long = useLine ? 1800 : Math.round(Math.max(600, Math.min(1800, srcLong * 1.5)));
    // A4に合わせる: 大きさは写真の紙の大きさから決め、形だけA4にする
    var note = "";
    if ((st.shape === "a4" || st.shape === "a4fix") && !useLine) {
      var pr = paperRatio(p, st.img.width, st.img.height);
      if (st.shape === "a4fix") { aw = pr.est >= 1 ? Math.SQRT2 : 1 / Math.SQRT2; note = "A4などの比（1:1.41）で直しました。"; }
      else { aw = pr.r; note = pr.name ? "見つけた紙の形：" + pr.name + "。ちがっていたら「A4」を選んでください。" : "紙の形を写真から計算しました（縦横 1:" + Math.max(pr.r, 1 / pr.r).toFixed(2) + "）。"; }
      ah = 1;
    }
    if ($("shpNote")) $("shpNote").textContent = note;
    if (aw >= ah) { W = long; H = Math.round(long * ah / aw); } else { H = long; W = Math.round(long * aw / ah); }
    var eg = edgesNow(), wkey = JSON.stringify(p) + "|" + W + "x" + H + (eg ? "|e" : ""), img;
    if (st.wc && st.wc.key === wkey) img = new ImageData(new Uint8ClampedArray(st.wc.data.data), W, H);
    else { img = warp(st.img, p, W, H, eg); st.wc = { key: wkey, data: new ImageData(new Uint8ClampedArray(img.data), W, H) }; }
    var A = st.adj, ld = null, lineMask = new Uint8Array(W * H), i;
    if (useLine) {
      ld = placeLine(ptsUsed.pts, p, W, H); if (!st.noMesh) ld = meshAlign(ld, img, W, H);
      for (i = 0; i < W * H; i++) lineMask[i] = ld.data[i * 4] < 170 ? 1 : 0;
    }
    // 標準は形だけ直して、塗り絵の色には手を加えない。「影を消す」を上げたときだけ、白の基準・影・くっきりをかける
    if (A.s > 0) whiteBal(img, !!eg);
    // 紙のふちが見つかっているときは、机は写っていないので消す処理はいらない
    if (!eg || A.s > 0) cleanEdges(img);
    shade(img, A.s / 100);
    // 線画があるときは、線で囲まれた場所ごとに埋める glareFill だけで十分（区画ごとの処理は色が隣にはみ出す）
    unwhite(img, A.g / 100);
    if (!useLine) despeckle(img, A.g / 100);
    if (!useLine) { var d0 = img.data; for (i = 0; i < W * H; i++) { var j = i * 4, mx = Math.max(d0[j], d0[j + 1], d0[j + 2]), mn = Math.min(d0[j], d0[j + 1], d0[j + 2]); lineMask[i] = mx < 125 && mx - mn < 75 ? 1 : 0; } lineMask = dilate(lineMask, W, H, 1); }
    glareFill(img, lineMask, A.g / 100);
    bright(img, A.b);
    vivid(img, A.c / 100, A.s / 100);
    if (A.s > 0) crisp(img, .55 * A.s / 100);
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    if (useLine) {
      var rad = Math.max(2, Math.round(W / 420)), hole = dilate(lineMask, W, H, rad), near = dilate(lineMask, W, H, rad * 4), pd = img.data;
      // 線画の近くに残った写真の線（少しずれた線の切れ端）も消す。残すと点々になる
      for (i = 0; i < W * H; i++) if (near[i] && !hole[i]) { var q = i * 4, mxq = Math.max(pd[q], pd[q + 1], pd[q + 2]), mnq = Math.min(pd[q], pd[q + 1], pd[q + 2]); if (mxq < 135 && mxq - mnq < 70) hole[i] = 1; }
      hole = dilate(hole, W, H, 1);
      fillHoles(img.data, hole, W, H);
      x.putImageData(img, 0, 0);
      var lc = document.createElement("canvas"); lc.width = W; lc.height = H; lc.getContext("2d").putImageData(ld, 0, 0);
      x.globalCompositeOperation = "multiply"; x.drawImage(lc, 0, 0); x.globalCompositeOperation = "source-over";
    } else x.putImageData(img, 0, 0);
    st.base = c; compose();
  }
  function dilate(m, W, H, r) {
    var t = new Uint8Array(W * H), o = new Uint8Array(W * H), x, y, k;
    for (y = 0; y < H; y++) { var run = -1e9; for (x = 0; x < W; x++) { if (m[y * W + x]) run = x; if (x - run <= r) t[y * W + x] = 1; } run = 1e9; for (x = W - 1; x >= 0; x--) { if (m[y * W + x]) run = x; if (run - x <= r) t[y * W + x] = 1; } }
    for (x = 0; x < W; x++) { var rn = -1e9; for (y = 0; y < H; y++) { if (t[y * W + x]) rn = y; if (y - rn <= r) o[y * W + x] = 1; } rn = 1e9; for (y = H - 1; y >= 0; y--) { if (t[y * W + x]) rn = y; if (rn - y <= r) o[y * W + x] = 1; } }
    return o;
  }
  // 線画を小さな区画ごとに少しずつずらして、写真の線にぴったり重ねる（紙のたわみ・レンズのゆがみ対策）
  function meshAlign(ld, photo, W, H) {
    var f = 4, w = Math.ceil(W / f), h = Math.ceil(H / f), Lm = new Float32Array(w * h), Dm = new Float32Array(w * h), ld0 = ld.data, pd = photo.data, x, y, i;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var k = (y * W + x) * 4, t = ((y / f) | 0) * w + ((x / f) | 0), r = pd[k], g = pd[k + 1], b = pd[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      Lm[t] += (255 - ld0[k]) / 255 / (f * f);
      Dm[t] += Math.max(0, (150 - (r + g + b) / 3) / 150) * Math.max(0, 1 - (mx - mn) / 80) / (f * f);
    }
    var gx = 20, gy = Math.max(6, Math.round(gx * h / w)), S = Math.max(4, Math.round(w / 70)), win = Math.round(Math.max(w / gx, h / gy) * 1.1);
    var ox = new Float32Array((gx + 1) * (gy + 1)), oy = new Float32Array(ox.length), cf = new Float32Array(ox.length);
    for (var j = 0; j <= gy; j++) for (var a = 0; a <= gx; a++) {
      var cx = Math.round(a * (w - 1) / gx), cy = Math.round(j * (h - 1) / gy), x0 = Math.max(S, cx - win), x1 = Math.min(w - S - 1, cx + win), y0 = Math.max(S, cy - win), y1 = Math.min(h - S - 1, cy + win);
      var best = -1, bx = 0, by = 0, sum0 = 0, ink = 0, sc = {};
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) ink += Lm[y * w + x];
      if (ink < win * .6) continue;
      for (var dy = -S; dy <= S; dy++) for (var dx = -S; dx <= S; dx++) {
        var s1 = 0;
        for (y = y0; y <= y1; y++) { var ro = y * w, rd = (y + dy) * w + dx; for (x = x0; x <= x1; x++) { var l = Lm[ro + x]; if (l > .05) s1 += l * Dm[rd + x]; } }
        sc[dx + "," + dy] = s1; sum0 += s1;
        if (s1 > best) { best = s1; bx = dx; by = dy; }
      }
      var mean = sum0 / ((2 * S + 1) * (2 * S + 1)); if (best <= mean * 1.15) continue;
      // 小数点以下まで（放物線で頂点を推定）
      var sub = function (m, c, p) { var dn = m - 2 * c + p; return dn < 0 ? .5 * (m - p) / dn : 0; };
      var ex = Math.abs(bx) < S ? sub(sc[(bx - 1) + "," + by], best, sc[(bx + 1) + "," + by]) : 0, ey = Math.abs(by) < S ? sub(sc[bx + "," + (by - 1)], best, sc[bx + "," + (by + 1)]) : 0;
      var n = j * (gx + 1) + a; ox[n] = (bx + ex) * f; oy[n] = (by + ey) * f; cf[n] = Math.min(1, (best / mean - 1.15) * 2) * Math.min(1, ink / (win * 3));
    }
    // 自信のない点は周りから補い、なめらかにする
    for (var it = 0; it < 12; it++) {
      var nx = new Float32Array(ox.length), ny = new Float32Array(ox.length);
      for (j = 0; j <= gy; j++) for (a = 0; a <= gx; a++) {
        n = j * (gx + 1) + a; var sw = cf[n] * 4, sx = ox[n] * sw, sy = oy[n] * sw;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var A = a + d[0], J = j + d[1]; if (A < 0 || J < 0 || A > gx || J > gy) return; var m = J * (gx + 1) + A; sx += ox[m]; sy += oy[m]; sw += 1; });
        nx[n] = sx / sw; ny[n] = sy / sw;
      }
      ox = nx; oy = ny;
    }
    var out = new ImageData(W, H), o = out.data;
    for (y = 0; y < H; y++) {
      var fy = y / (H - 1) * gy, j0 = Math.min(gy - 1, fy | 0), ty = fy - j0;
      for (x = 0; x < W; x++) {
        var fx = x / (W - 1) * gx, a0 = Math.min(gx - 1, fx | 0), tx = fx - a0, n0 = j0 * (gx + 1) + a0, n1 = n0 + gx + 1;
        var dxv = (ox[n0] * (1 - tx) + ox[n0 + 1] * tx) * (1 - ty) + (ox[n1] * (1 - tx) + ox[n1 + 1] * tx) * ty;
        var dyv = (oy[n0] * (1 - tx) + oy[n0 + 1] * tx) * (1 - ty) + (oy[n1] * (1 - tx) + oy[n1 + 1] * tx) * ty;
        var X = x - dxv, Y = y - dyv, X0 = Math.floor(X), Y0 = Math.floor(Y), u = X - X0, v = Y - Y0, di = (y * W + x) * 4; o[di + 3] = 255;
        if (X0 < 0 || Y0 < 0 || X0 >= W - 1 || Y0 >= H - 1) { o[di] = o[di + 1] = o[di + 2] = 255; continue; }
        var i0 = (Y0 * W + X0) * 4, i1 = i0 + W * 4;
        for (var ch = 0; ch < 3; ch++) o[di + ch] = (ld0[i0 + ch] * (1 - u) + ld0[i0 + 4 + ch] * u) * (1 - v) + (ld0[i1 + ch] * (1 - u) + ld0[i1 + 4 + ch] * u) * v;
      }
    }
    st.mesh = { ox: ox, oy: oy };
    return out;
  }
  // 線画の四隅が写真のどこに来るか(Q)を、仕上がり画像の座標に直して線画を置く
  function placeLine(Q, p, W, H) {
    var R = st.lineRect, toOut = homography(p, [[0, 0], [W, 0], [W, H], [0, H]]);
    var q = Q.map(function (a) { var z = toOut[6] * a[0] + toOut[7] * a[1] + 1; return [(toOut[0] * a[0] + toOut[1] * a[1] + toOut[2]) / z, (toOut[3] * a[0] + toOut[4] * a[1] + toOut[5]) / z]; });
    if (!st.lineSrc || st.lineSrc.key !== st.pick.file) {
      var k = Math.min(1, 2400 / Math.max(R.w, R.h)), lc = document.createElement("canvas"); lc.width = Math.round(R.w * k); lc.height = Math.round(R.h * k);
      var lx = lc.getContext("2d"); lx.fillStyle = "#fff"; lx.fillRect(0, 0, lc.width, lc.height); lx.drawImage(st.line, R.x, R.y, R.w, R.h, 0, 0, lc.width, lc.height);
      // 塗り絵の外枠の線は消す（写真に合わせてずらすと、ふちに枠の線が出てしまうため）
      var bm = Math.round(Math.max(lc.width, lc.height) * .018); lx.fillRect(0, 0, lc.width, bm); lx.fillRect(0, lc.height - bm, lc.width, bm); lx.fillRect(0, 0, bm, lc.height); lx.fillRect(lc.width - bm, 0, bm, lc.height);
      st.lineSrc = { key: st.pick.file, c: lc };
    }
    var c = st.lineSrc.c, lw = c.width, lh = c.height, sd = c.getContext("2d").getImageData(0, 0, lw, lh).data;
    var h = homography(q, [[0, 0], [lw, 0], [lw, lh], [0, lh]]), out = new ImageData(W, H), o = out.data;
    for (var v = 0; v < H; v++) for (var u = 0; u < W; u++) {
      var z = h[6] * u + h[7] * v + 1, X = (h[0] * u + h[1] * v + h[2]) / z, Y = (h[3] * u + h[4] * v + h[5]) / z, di = (v * W + u) * 4;
      var x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0; o[di + 3] = 255;
      if (x0 < 0 || y0 < 0 || x0 >= lw - 1 || y0 >= lh - 1) { o[di] = o[di + 1] = o[di + 2] = 255; continue; }
      var i00 = (y0 * lw + x0) * 4, i01 = i00 + lw * 4;
      for (var ch = 0; ch < 3; ch++) o[di + ch] = (sd[i00 + ch] * (1 - fx) + sd[i00 + 4 + ch] * fx) * (1 - fy) + (sd[i01 + ch] * (1 - fx) + sd[i01 + 4 + ch] * fx) * fy;
    }
    return out;
  }
  // 線で囲まれた一つ一つの場所ごとに、ほとんどが塗られているのに白っぽく光っている所を、その場所の色で埋める
  function glareFill(img, lineMask, strength) {
    if (strength <= 0) return;
    var W = img.width, H = img.height, N = W * H, d = img.data, wall = dilate(lineMask, W, H, 1), lab = new Int32Array(N).fill(-1), stack = new Int32Array(N), nreg = 0, i;
    var L = new Uint8Array(N), S = new Uint8Array(N);
    for (i = 0; i < N; i++) { var j = i * 4, mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]); L[i] = (mx + mn) >> 1; S[i] = mx - mn; }
    var hole = new Uint8Array(N), any = false;
    for (var s0 = 0; s0 < N; s0++) {
      if (wall[s0] || lab[s0] >= 0) continue;
      var sp = 0, members = []; stack[sp++] = s0; lab[s0] = nreg;
      while (sp) { var q = stack[--sp]; members.push(q); var qx = q % W;
        if (qx > 0 && !wall[q - 1] && lab[q - 1] < 0) { lab[q - 1] = nreg; stack[sp++] = q - 1; }
        if (qx < W - 1 && !wall[q + 1] && lab[q + 1] < 0) { lab[q + 1] = nreg; stack[sp++] = q + 1; }
        if (q >= W && !wall[q - W] && lab[q - W] < 0) { lab[q - W] = nreg; stack[sp++] = q - W; }
        if (q < N - W && !wall[q + W] && lab[q + W] < 0) { lab[q + W] = nreg; stack[sp++] = q + W; } }
      nreg++;
      var n = members.length; if (n < 150 || n > N * .25) continue;
      var col = 0, sl = [], ss = [];
      for (var m = 0; m < n; m += 3) { var t = members[m]; if (S[t] > 45) { col++; sl.push(L[t]); ss.push(S[t]); } }
      if (col < n / 3 * .55) continue; // 半分以上しっかり塗られている場所だけ
      sl.sort(function (a, b) { return a - b; }); ss.sort(function (a, b) { return a - b; });
      var ml = sl[sl.length >> 1], ms = ss[ss.length >> 1], dl = 22 + 30 * (1 - strength), ks = .45 + .3 * (1 - strength);
      for (m = 0; m < n; m++) { t = members[m]; if (L[t] > ml + dl && S[t] < ms * ks) { hole[t] = 1; any = true; } }
    }
    if (!any) return;
    hole = dilate(hole, W, H, 1);
    var fill = new Uint8ClampedArray(d), fh = new Uint8Array(N); for (i = 0; i < N; i++) fh[i] = hole[i] || wall[i] ? 1 : 0;
    fillHoles(fill, fh, W, H);
    for (i = 0; i < N; i++) if (hole[i] && !wall[i]) { var k = i * 4, g = (Math.random() - .5) * 10; d[k] = fill[k] + g; d[k + 1] = fill[k + 1] + g; d[k + 2] = fill[k + 2] + g; }
  }

  /* ---------- 文字と枠 ---------- */
  st.texts = []; st.sel = -1; st.frame = "none"; st.shape = "photo"; st.adj = { b: 0, s: 0, c: 100, g: 0 };
  var TFONT = '"Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
  var COLS = ["#222222", "#5A3A22", "#C8612A", "#D7262E", "#2F6FB5", "#3C8A4E", "#FFFFFF"];
  function frameM(W) { return st.frame === "gaku" ? Math.round(W * .075) : st.frame === "thin" ? Math.round(W * .035) : 0; }
  function compose(ui) {
    var b = st.base; if (!b) return;
    var m = frameM(b.width), W = b.width + m * 2, H = b.height + m * 2, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    if (st.frame === "gaku") {
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#8A5A34"); g.addColorStop(.5, "#B07A4A"); g.addColorStop(1, "#6E4527");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = m * .12; x.strokeRect(m * .06, m * .06, W - m * .12, H - m * .12);
      x.fillStyle = "#F3E9D6"; x.fillRect(m * .72, m * .72, W - m * 1.44, H - m * 1.44);
      x.strokeStyle = "#C9A54A"; x.lineWidth = m * .06; x.strokeRect(m * .7, m * .7, W - m * 1.4, H - m * 1.4);
      x.drawImage(b, m, m);
    } else if (st.frame === "thin") {
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.drawImage(b, m, m);
      x.strokeStyle = "#cfc6ba"; x.lineWidth = 2; x.strokeRect(m * .45, m * .45, W - m * .9, H - m * .9);
    } else x.drawImage(b, 0, 0);
    st.boxes = [];
    st.texts.forEach(function (t, i) {
      var fs = Math.round(t.size / 100 * W); x.font = "700 " + fs + "px " + TFONT; x.textAlign = "center"; x.textBaseline = "middle";
      var tw = x.measureText(t.t || " ").width, cx = t.x * W, cy = t.y * H, pw = fs * .45, ph = fs * .3;
      var bx = [cx - tw / 2 - pw, cy - fs / 2 - ph, tw + pw * 2, fs + ph * 2]; st.boxes[i] = bx;
      if (t.bg) { x.fillStyle = "rgba(255,255,255,.88)"; rr(x, bx[0], bx[1], bx[2], bx[3], fs * .35); x.fill(); }
      if (t.c === "#FFFFFF") { x.lineWidth = fs * .12; x.strokeStyle = "rgba(0,0,0,.55)"; x.lineJoin = "round"; x.strokeText(t.t, cx, cy + fs * .04); }
      x.fillStyle = t.c; x.fillText(t.t, cx, cy + fs * .04);
      if (ui && i === st.sel) { x.setLineDash([W * .01, W * .007]); x.lineWidth = Math.max(2, W * .003); x.strokeStyle = "#C8612A"; x.strokeRect(bx[0], bx[1], bx[2], bx[3]); x.setLineDash([]); }
    });
    if (!ui) st.out = c;
    return c;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  var oc = $("oc"), viewAfter = true;
  function show(after) {
    viewAfter = after; var c = after ? compose(true) : st.img; if (!c) return;
    if (after) compose(false);
    oc.width = c.width; oc.height = c.height; oc.getContext("2d").drawImage(c, 0, 0);
    $("tA").setAttribute("aria-pressed", String(after)); $("tB").setAttribute("aria-pressed", String(!after));
  }
  function redraw() { if (viewAfter) show(true); }
  $("tA").onclick = function () { show(true); }; $("tB").onclick = function () { show(false); };
  function shpSync() { var on = st.pick && $("oLine").checked; $("shpw").hidden = !!on; $("oLineW").hidden = !st.pick; }
  $("oLine").onchange = function () { shpSync(); if (this.checked && !st.line) { toast("塗り絵の線を読み込み中です", "少し待ってからもう一度押してください"); this.checked = false; shpSync(); return; } busy(function () { build(); show(true); }); };
  var adjT = null;
  [["aB", "b"], ["aS", "s"], ["aG", "g"], ["aC", "c"]].forEach(function (z) { $(z[0]).value = st.adj[z[1]]; $(z[0]).oninput = function () { st.adj[z[1]] = +this.value; clearTimeout(adjT); adjT = setTimeout(function () { build(); show(true); }, 120); }; });
  $("aRot").oninput = function () { setRot(+this.value); clearTimeout(adjT); adjT = setTimeout(function () { build(); show(true); }, 150); };
  // 横向きに撮った写真を、四隅の順番を1つずらして90°回す（ふちの曲がりも一緒に）
  $("turn90").onclick = function () {
    var e = edgesNow(), p = st.pts; st.pts = [p[3], p[0], p[1], p[2]];
    if (e) { st.edges = [e[3], e[0], e[1], e[2]]; st.edgeKey = JSON.stringify(st.pts); }
    busy(function () { build(); show(true); });
  };
  $("rot0").onclick = function () { setRot(0); busy(function () { build(); show(true); }); };
  $("aR").onclick = function () { st.adj = { b: 0, s: 0, c: 100, g: 0 }; $("aB").value = 0; $("aS").value = 0; $("aC").value = 100; $("aG").value = 0; busy(function () { build(); show(true); }); };
  function busy(fn) { $("outw").classList.add("busy"); setTimeout(function () { try { fn(); } finally { $("outw").classList.remove("busy"); } }, 40); }
  function today() { var d = new Date(); return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  document.querySelectorAll("[data-add]").forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.add, n = st.texts.length;
      var t = k === "name" ? { t: "〇〇 さん", x: .5, y: .93, size: 5, c: "#222222", bg: true } : k === "date" ? { t: today(), x: .78, y: .06, size: 3.2, c: "#5A3A22", bg: true } : { t: "文字を入れてください", x: .5, y: .5, size: 5, c: "#C8612A", bg: true };
      if (k === "free") t.y = .45 + (n % 3) * .05;
      st.texts.push(t); select(st.texts.length - 1); redraw();
      if (k !== "date") { $("tt").focus(); $("tt").select(); }
    };
  });
  (function () { var cw = $("tcol"); COLS.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.style.background = c; b.dataset.c = c; b.setAttribute("aria-label", "色"); b.onclick = function () { if (st.sel < 0) return; st.texts[st.sel].c = c; select(st.sel); redraw(); }; cw.appendChild(b); }); })();
  function select(i) {
    st.sel = i; var t = st.texts[i]; $("tedit").hidden = !t; if (!t) return;
    $("tt").value = t.t; $("tsz").value = t.size; $("tbg").checked = !!t.bg;
    $("tcol").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.c === t.c)); });
  }
  $("tt").oninput = function () { if (st.sel < 0) return; st.texts[st.sel].t = this.value; redraw(); };
  $("tsz").oninput = function () { if (st.sel < 0) return; st.texts[st.sel].size = +this.value; redraw(); };
  $("tbg").onchange = function () { if (st.sel < 0) return; st.texts[st.sel].bg = this.checked; redraw(); };
  $("tdel").onclick = function () { if (st.sel < 0) return; st.texts.splice(st.sel, 1); select(-1); redraw(); };
  $("shp").querySelectorAll("button").forEach(function (b) { b.onclick = function () { setShape(b.dataset.s); busy(function () { build(); show(true); }); }; });
  $("frm").querySelectorAll("button").forEach(function (b) { b.onclick = function () { st.frame = b.dataset.f; $("frm").querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); }); redraw(); }; });
  var dragT = null;
  function opos(e) { var r = oc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * oc.width, (e.clientY - r.top) / r.height * oc.height]; }
  oc.addEventListener("pointerdown", function (e) {
    if (!viewAfter || !st.boxes) return; var p = opos(e), hit = -1;
    for (var i = st.boxes.length - 1; i >= 0; i--) { var b = st.boxes[i]; if (b && p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3]) { hit = i; break; } }
    select(hit); redraw(); if (hit < 0) return;
    var t = st.texts[hit]; dragT = { i: hit, dx: t.x * oc.width - p[0], dy: t.y * oc.height - p[1] }; oc.setPointerCapture(e.pointerId); e.preventDefault(); oc.style.cursor = "grabbing";
  });
  oc.addEventListener("pointermove", function (e) {
    if (!dragT) { if (viewAfter && st.boxes) { var p0 = opos(e), on = st.boxes.some(function (b) { return b && p0[0] >= b[0] && p0[0] <= b[0] + b[2] && p0[1] >= b[1] && p0[1] <= b[1] + b[3]; }); oc.style.cursor = on ? "grab" : "default"; } return; }
    var p = opos(e), t = st.texts[dragT.i]; t.x = Math.max(.02, Math.min(.98, (p[0] + dragT.dx) / oc.width)); t.y = Math.max(.02, Math.min(.98, (p[1] + dragT.dy) / oc.height)); redraw();
  });
  var endT = function () { dragT = null; oc.style.cursor = "default"; };
  oc.addEventListener("pointerup", endT); oc.addEventListener("pointercancel", endT);

  /* ---------- 保存・印刷 ---------- */
  function fname() { var nm = (st.texts.find(function (t) { return /さん$/.test(t.t); }) || {}).t || ""; return "作品" + (st.pick ? "_" + st.pick.title : "") + (nm && nm !== "〇〇 さん" ? "_" + nm : "") + ".jpg"; }
  function log(pr) {
    try {
      var A = st.adj, fr = { none: "なし", thin: "白ふち", gaku: "額縁" }[st.frame] || "", q = "枠" + fr + "/文字" + st.texts.length + "/明" + A.b + "影" + A.s + "テ" + A.g + "色" + A.c;
      RK.logSave("gen:art:" + (st.pick ? st.pick.file : "-"), pr ? "print" : "gen", { q: q.slice(0, 30), lp: st.pick ? (st.line && $("oLine").checked && !st.lineBad ? "line" : "noline") : (st.shape === "a4" ? "a4" : "photo") });
    } catch (e) {}
  }
  $("save").onclick = function () {
    compose(false); if (!st.out) return;
    st.out.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast("作品の画像を保存しました"); log(false); }, "image/jpeg", .92);
  };
  $("prt").onclick = function () {
    compose(false); if (!st.out) return; log(true); try { RK.flushLogs(); } catch (e) {} var w = window.open("", "_blank"); if (w) w.document.write('<p style="font:16px sans-serif;padding:24px">印刷用のPDFを作成しています…</p>');
    RK.loadPdf().then(function (P) {
      var c = st.out, land = c.width > c.height, d = new P({ orientation: land ? "l" : "p", unit: "mm", format: "a4" }), pw = land ? 297 : 210, ph = land ? 210 : 297, m = 8;
      var k = Math.min((pw - 2 * m) / c.width, (ph - 2 * m) / c.height), iw = c.width * k, ih = c.height * k;
      d.addImage(c.toDataURL("image/jpeg", .92), "JPEG", (pw - iw) / 2, (ph - ih) / 2, iw, ih); d.autoPrint();
      var u = d.output("bloburl"); if (w) w.location.href = u; else location.href = u;
    }).catch(function () { if (w) w.close(); toast("印刷用のPDFを作れませんでした", "画像で保存してから印刷してください"); });
  };

  /* ---------- 画面の切り替え ---------- */
  var curStep = 1;
  function onPickChange() { if ($("pickbox").classList.contains("closed")) pbSet(false);
    shpSync();
    if (curStep === 3 && st.img && (!st.pick || st.line)) busy(function () { build(); show(true); });
    if (curStep === 2) drawEdit();
  }
  function step(n) {
    curStep = n; var slot = $("slot" + n); if (slot) slot.appendChild($("pickbox"));
    $("oLineW").hidden = !st.pick;
    [1, 2, 3].forEach(function (i) { $("p" + i).hidden = i !== n; $("s" + i).classList.toggle("on", i === n); });
    $("v1").hidden = n !== 1 || !!st.img; $("v2").hidden = n !== 2; $("v3").hidden = n !== 3;
    if (n === 1 && st.img) { $("v3").hidden = false; show(false); }
    if (n === 2) { hint(); requestAnimationFrame(drawEdit); }
    scrollTo({ top: Math.max(0, document.querySelector(".steps").getBoundingClientRect().top + scrollY - 90), behavior: "smooth" });
  }
  $("go").onclick = function () { shpSync(); if (st.pick && $("oLine").checked && !st.line) toast("塗り絵の線を読み込み中です", "少し待ってからもう一度押してください"); else { step(3); busy(function () { build(); show(true); }); } };
  $("back1").onclick = function () { st.img = null; step(1); $("v1").hidden = false; $("v3").hidden = true; };
  $("back2").onclick = function () { step(2); };
  $("again").onclick = function () { st.img = null; st.out = null; st.base = null; st.pick = null; st.line = null; st.texts = []; select(-1); $("pk").innerHTML = ""; $("pq").hidden = false; step(1); $("v1").hidden = false; $("v3").hidden = true; };
  var qp = new URLSearchParams(location.search).get("f");
  if (qp) { var n0 = LIST.find(function (n) { return n.file === qp; }); if (n0) choose(n0); }
  /* 「レクプリの塗り絵ですか？」の開け閉め */
  function pbSet(open) {
    $("pickbox").classList.toggle("closed", !open); $("pbtog").textContent = open ? "閉じる ▲" : "開く ▼"; $("pbtog").setAttribute("aria-expanded", open);
    $("pbsum").textContent = !open && st.pick ? "✓ " + st.pick.title + (st.pick.diff ? "（" + st.pick.diff + "）" : "") : "";
    try { localStorage.setItem("sakuhin_pb_open", open ? "1" : ""); } catch (e) {}
  }
  $("pbtog").onclick = function () { pbSet($("pickbox").classList.contains("closed")); };
  (function () { var o = false; try { o = !!localStorage.getItem("sakuhin_pb_open"); } catch (e) {} pbSet(o); })();
  window.SAKUHIN = { paperRatio: paperRatio, refineByLines: refineByLines, aiCorners: aiCorners, lineQuad: lineQuad, coarseFromBorder: coarseFromBorder, guessCorners: guessCorners, snapEdges: snapEdges, rotPts: rotPts, meshOf: function(){ return st.mesh; }, fitOf: function(){ return st.fit; }, st: st, build: build, frameRect: frameRect, step: step, refine: refine, compose: compose, show: show };
})();

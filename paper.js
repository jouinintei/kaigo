/* 作品写真の共通部品：写真から紙を見つけて、まっすぐな画像にする。
   作品写真のページ（sakuhin.js）と、作品を台紙に並べるページ（daishi.js）で使う。写真は端末の中だけで処理する。 */
(function () {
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
  function poly(p) { var a = 0; for (var i = 0; i < 4; i++) { var j = (i + 1) % 4; a += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return a / 2; }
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

  /* ---------- まとめて使う入口 ---------- */
  // 写真(canvas)から紙をさがす。AIが読めればAIも使う。{ pts, edges, found, ai }
  function detectCalc(c) {
    var pts = guessCorners(c), r = snapEdges(c, pts, false);
    if (!r.all) { var cb = coarseFromBorder(c); if (cb) { var r2 = snapEdges(c, cb, false); if (r2.edges.filter(Boolean).length > r.edges.filter(Boolean).length) r = r2; } }
    if (r.all) return { pts: r.pts, edges: r.edges, found: true, ai: false };
    var lq = lineQuad(c);
    if (lq) { var rl = snapEdges(c, lq, true); return { pts: lq, edges: rl.edges, found: true, ai: false }; }
    if (r.edges.filter(Boolean).length >= 2) return { pts: r.pts, edges: r.edges, found: false, ai: false };
    return { pts: pts, edges: null, found: false, ai: false };
  }
  // AIの四隅を、紙のふちにぴったり合わせる（合わなければ AI の四隅のまま）
  function fromAI(c, q) {
    var L = Math.max(c.width, c.height), s1 = snapEdges(c, q, false);
    var near = s1.all && s1.pts.every(function (p, i) { return Math.hypot(p[0] - q[i][0], p[1] - q[i][1]) < L * .025; });
    if (near) return { pts: s1.pts, edges: s1.edges, found: true, ai: true };
    var rf = refineByLines(c, q); if (rf.used === 4) q = rf.pts;
    var s2 = snapEdges(c, q, true);
    return { pts: q, edges: s2.edges.map(function (e, i) { return e || (rf.used === 4 ? rf.edges[i] : null); }), found: true, ai: true };
  }
  function aiOK(c, r) { return r && r.score >= .5 && Math.abs(poly(r.pts)) > c.width * c.height * .06; }
  function detect(c) {
    var base = detectCalc(c);
    if (typeof Promise === "undefined") return { then: function (f) { f(base); } };
    return aiCorners(c).then(function (r) { return aiOK(c, r) ? fromAI(c, r.pts) : base; }, function () { return base; });
  }
  // 見つけた紙を、まっすぐな画像(canvas)にする。shape: "paper"（紙の形）/ "a4" / "photo"（四隅の形のまま）
  function digitize(c, det, opt) {
    opt = opt || {};
    var p = det.pts, d = function (a, b) { return Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]); };
    var aw = (d(0, 1) + d(3, 2)) / 2, ah = (d(0, 3) + d(1, 2)) / 2, shape = opt.shape || (det.found ? "paper" : "photo");
    var srcLong = Math.max(aw, ah) * (c.srcScale || 1), long = Math.round(Math.max(600, Math.min(opt.max || 1800, srcLong * 1.5))), r = aw / ah, info = null;
    if (shape === "paper" || shape === "a4") { info = paperRatio(p, c.width, c.height); r = shape === "a4" ? (info.est >= 1 ? Math.SQRT2 : 1 / Math.SQRT2) : info.r; }
    var W, H; if (r >= 1) { W = long; H = Math.round(long / r); } else { H = long; W = Math.round(long * r); }
    var img = warp(c, p, W, H, det.edges || null), o = document.createElement("canvas"); o.width = W; o.height = H; o.getContext("2d").putImageData(img, 0, 0);
    o.paperName = info ? info.name : ""; return o;
  }
  // 写真ファイル → 端末の向きを反映した canvas（長い辺 max まで）
  function loadPhoto(file, max) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var k = Math.min(1, (max || 2000) / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); c.srcScale = 1 / k; URL.revokeObjectURL(u); res(c); };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("読み込めない画像です")); };
      im.src = u;
    });
  }
  window.PAPER = { guessCorners: guessCorners, scoreMap: scoreMap, snapSide: snapSide, solve3: solve3, fitLine: fitLine, cross2: cross2, snapEdges: snapEdges, lineQuad: lineQuad, coarseFromBorder: coarseFromBorder,
    aiCorners: aiCorners, refineByLines: refineByLines, paperRatio: paperRatio, poly: poly, solve: solve, homography: homography, edgeRes: edgeRes, warp: warp,
    detect: detect, detectCalc: detectCalc, fromAI: fromAI, aiOK: aiOK, digitize: digitize, loadPhoto: loadPhoto };
})();

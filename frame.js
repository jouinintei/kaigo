(function () {
  var CFG = {
    inset: 0.008,
    line: 14,
    radius: 28,
    pad: 0.012,
    label: "rekupuri.com",
    logoH: 0.022,
    logoColor: "#6b6b6b",
    logoRight: 0.035,
    ownCover: 0.85,
    maxCut: 0.02,
    maxStretch: 0.05
  };
  var A4L = [3508, 2480];
  var A4P = [2480, 3508];

  function loadBitmap(blob) {
    if (window.createImageBitmap) {
      return createImageBitmap(blob).catch(function () { return loadImg(blob); });
    }
    return loadImg(blob);
  }
  function loadImg(blob) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(blob);
      var i = new Image();
      i.onload = function () { res(i); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
      i.onerror = function () { URL.revokeObjectURL(u); rej(new Error("img")); };
      i.src = u;
    });
  }

  function darkMap(src, sx, sy, sw, sh) {
    var s = Math.min(1, 1800 / Math.max(sw, sh));
    var aw = Math.max(1, Math.round(sw * s)), ah = Math.max(1, Math.round(sh * s));
    var c = document.createElement("canvas");
    c.width = aw; c.height = ah;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff";
    x.fillRect(0, 0, aw, ah);
    x.imageSmoothingQuality = "high";
    x.drawImage(src, sx, sy, sw, sh, 0, 0, aw, ah);
    var d = x.getImageData(0, 0, aw, ah).data;
    var dark = new Uint8Array(aw * ah);
    var x0 = aw, y0 = ah, x1 = -1, y1 = -1;
    for (var yy = 0; yy < ah; yy++) {
      for (var xx = 0; xx < aw; xx++) {
        var i = (yy * aw + xx) * 4;
        if (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114 < 200) {
          dark[yy * aw + xx] = 1;
          if (xx < x0) x0 = xx;
          if (xx > x1) x1 = xx;
          if (yy < y0) y0 = yy;
          if (yy > y1) y1 = yy;
        }
      }
    }
    return { dark: dark, aw: aw, ah: ah, s: s, box: x1 < 0 ? null : [x0, y0, x1, y1] };
  }

  function hasGutter(get, start, n, short) {
    var arr = new Array(n);
    for (var i = 0; i < n; i++) arr[i] = get(start + i);
    var m = Math.max(3, Math.round(n * 0.08));
    var k = Math.max(2, Math.round(short * 0.03));
    var i2 = m;
    while (i2 < n - m) {
      if (arr[i2] === 0) {
        var j = i2;
        while (j < n && arr[j] === 0) j++;
        if (j - i2 >= n * 0.01) {
          var before = 0, after = 0;
          for (var a = Math.max(0, i2 - k); a < i2; a++) before = Math.max(before, arr[a]);
          for (var b2 = j; b2 < Math.min(n, j + k); b2++) after = Math.max(after, arr[b2]);
          if (before >= 0.95 && after >= 0.95) return true;
        }
        i2 = j;
      } else {
        i2++;
      }
    }
    return false;
  }

  function tryStrip(src, r) {
    var m = darkMap(src, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    if (!m.box) return null;
    var dark = m.dark, aw = m.aw;
    var x0 = m.box[0], y0 = m.box[1], x1 = m.box[2], y1 = m.box[3];
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    var band = Math.max(2, Math.round(Math.min(m.aw, m.ah) * 0.015));
    function rowAny(ya, yb) {
      var n = 0;
      for (var xx = x0; xx <= x1; xx++) for (var yy = ya; yy <= yb; yy++) if (dark[yy * aw + xx]) { n++; break; }
      return n / bw;
    }
    function colAny(xa, xb) {
      var n = 0;
      for (var yy = y0; yy <= y1; yy++) for (var xx = xa; xx <= xb; xx++) if (dark[yy * aw + xx]) { n++; break; }
      return n / bh;
    }
    var cover = Math.min(
      rowAny(y0, Math.min(y1, y0 + band - 1)), rowAny(Math.max(y0, y1 - band + 1), y1),
      colAny(x0, Math.min(x1, x0 + band - 1)), colAny(Math.max(x0, x1 - band + 1), x1));
    if (cover < CFG.ownCover) return null;
    function rowMean(yy) { var n = 0; for (var xx = x0; xx <= x1; xx++) n += dark[yy * aw + xx]; return n / bw; }
    function colMean(xx) { var n = 0; for (var yy = y0; yy <= y1; yy++) n += dark[yy * aw + xx]; return n / bh; }
    if (hasGutter(rowMean, y0, bh, Math.min(bw, bh)) || hasGutter(colMean, x0, bw, Math.min(bw, bh))) return null;
    var lim = Math.round(Math.min(bw, bh) * 0.08);
    function strip(get, start, dir, len) {
      var seen = false, last = 0;
      for (var k = 0; k < Math.min(lim, len); k++) {
        if (get(start + dir * k) >= 0.6) { seen = true; last = k; }
        else if (seen && k - last > 2) break;
      }
      return seen ? last + 2 : 0;
    }
    var t0 = strip(rowMean, y0, 1, bh), t1 = strip(rowMean, y1, -1, bh);
    var l0 = strip(colMean, x0, 1, bw), l1 = strip(colMean, x1, -1, bw);
    if (!(t0 && t1 && l0 && l1)) return null;
    var ix0 = x0 + l0, ix1 = x1 - l1, iy0 = y0 + t0, iy1 = y1 - t1;
    if (ix1 <= ix0 || iy1 <= iy0) return null;
    var iw = ix1 - ix0 + 1, ih = iy1 - iy0 + 1;
    var mx = Math.max(3, Math.round(iw * 0.04));
    for (var xx = ix0 + mx; xx <= ix1 - mx; xx++) {
      var n = 0;
      for (var yy = iy0; yy <= iy1; yy++) n += dark[yy * aw + xx];
      if (n / ih >= 0.9) return null;
    }
    var s = m.s;
    return [r[0] + ix0 / s, r[1] + iy0 / s, r[0] + (ix1 + 1) / s, r[1] + (iy1 + 1) / s];
  }

  // 元の絵に最初から枠線があるか（外周4辺に線がそろっているか）を調べる
  function ownFrame(src) {
    var m = darkMap(src, 0, 0, src.width, src.height);
    if (!m.box) return null;
    var dark = m.dark, aw = m.aw;
    var x0 = m.box[0], y0 = m.box[1], x1 = m.box[2], y1 = m.box[3];
    // 紙の端ぴったりに描かれた線は、印刷すると消えるので枠と見なさない（サイトの枠を付ける）
    if (x0 <= 0 || y0 <= 0 || x1 >= m.aw - 1 || y1 >= m.ah - 1) return null;
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    var band = Math.max(2, Math.round(Math.min(m.aw, m.ah) * 0.015));
    function rowAny(ya, yb) { var n = 0; for (var xx = x0; xx <= x1; xx++) for (var yy = ya; yy <= yb; yy++) if (dark[yy * aw + xx]) { n++; break; } return n / bw; }
    function colAny(xa, xb) { var n = 0; for (var yy = y0; yy <= y1; yy++) for (var xx = xa; xx <= xb; xx++) if (dark[yy * aw + xx]) { n++; break; } return n / bh; }
    var cover = Math.min(
      rowAny(y0, Math.min(y1, y0 + band - 1)), rowAny(Math.max(y0, y1 - band + 1), y1),
      colAny(x0, Math.min(x1, x0 + band - 1)), colAny(Math.max(x0, x1 - band + 1), x1));
    if (cover < CFG.ownCover) return null;
    function rowMean(yy) { var n = 0; for (var xx = x0; xx <= x1; xx++) n += dark[yy * aw + xx]; return n / bw; }
    function colMean(xx) { var n = 0; for (var yy = y0; yy <= y1; yy++) n += dark[yy * aw + xx]; return n / bh; }
    if (hasGutter(rowMean, y0, bh, Math.min(bw, bh)) || hasGutter(colMean, x0, bw, Math.min(bw, bh))) return null;
    var lim = Math.round(Math.min(bw, bh) * 0.08);
    function strip(get, start, dir, len) {
      var seen = false, last = 0;
      for (var k = 0; k < Math.min(lim, len); k++) {
        if (get(start + dir * k) >= 0.6) { seen = true; last = k; }
        else if (seen && k - last > 2) break;
      }
      return seen ? last + 1 : 0;
    }
    var bot = strip(rowMean, y1, -1, bh);
    if (!(strip(rowMean, y0, 1, bh) && bot && strip(colMean, x0, 1, bw) && strip(colMean, x1, -1, bw))) return null;
    var s = m.s;
    return { box: [x0 / s, y0 / s, (x1 + 1) / s, (y1 + 1) / s], bottom: bot / s };
  }

  // 元の枠線をそのまま使い、下の枠線の右寄りに rekupuri.com を載せる
  function drawOnOwnFrame(src, of, W, H, pic) {
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    var b, dx, dy, dw, dh;
    if (Math.abs((src.width / src.height) / (W / H) - 1) <= 0.03) {
      // もともとA4の比率なら、余白も枠の位置もそのまま使う（伸ばさない）
      b = [0, 0, src.width, src.height];
      dx = 0; dy = 0; dw = W; dh = H;
    } else {
      b = of.box;
      var bw0 = b[2] - b[0], bh0 = b[3] - b[1];
      var mg = Math.round(Math.min(W, H) * 0.02);
      var aw = W - 2 * mg, ah = H - 2 * mg;
      var k = Math.min(aw / bw0, ah / bh0);
      dw = bw0 * k; dh = bh0 * k; dx = (W - dw) / 2; dy = (H - dh) / 2;
    }
    var w = b[2] - b[0], h = b[3] - b[1];
    ctx.drawImage(src, b[0], b[1], w, h, dx, dy, dw, dh);
    var ky = dh / h, kx = dw / w;
    var fBot = dy + (of.box[3] - b[1]) * ky;
    var fRight = dx + (of.box[2] - b[0]) * kx;

    var label = CFG.label;
    var lh = Math.round(Math.min(W, H) * CFG.logoH);
    var fs = Math.round(lh * 0.95);
    ctx.font = "bold " + fs + "px 'Helvetica Neue', Arial, 'Hiragino Sans', sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    var lw = Math.ceil(ctx.measureText(label).width);
    var gap = Math.round(lh * 0.35), vg = Math.round(lh * 0.15);
    var bandH = of.bottom * ky;
    var cy = Math.round(fBot - bandH / 2);
    var boxW = lw + gap * 2, boxH = lh + vg * 2;
    var top = Math.max(0, Math.min(H - boxH, Math.round(cy - boxH / 2)));
    // 角の飾りや絵にかぶらない位置まで左へずらす
    var bandTop = fBot - bandH - 2, bandBot = fBot + 2;
    var scanW = Math.min(W, Math.round(Math.min(W, H) * 0.6) + boxW);
    var sx0 = Math.round(fRight - scanW);
    var img = ctx.getImageData(sx0, top, scanW, boxH).data;
    function busy(right) {
      var n = 0, t = 0;
      for (var yy = 0; yy < boxH; yy++) {
        var gy = top + yy;
        if (gy >= bandTop && gy <= bandBot) continue;
        for (var xx = right - boxW - gap; xx < right + gap; xx++) {
          var lx = xx - sx0; if (lx < 0 || lx >= scanW) continue;
          var i = (yy * scanW + lx) * 4;
          t++;
          if (img[i] * 0.299 + img[i + 1] * 0.587 + img[i + 2] * 0.114 < 200) n++;
        }
      }
      return t ? n / t : 0;
    }
    var right = Math.round(fRight - Math.min(W, H) * CFG.logoRight);
    var minRight = Math.max(sx0 + boxW, Math.round(fRight - Math.min(W, H) * 0.6));
    right = bestSpot(busy, right, minRight, Math.max(4, Math.round(lh * 0.25)));
    if (pic && pic !== src) {
      // 色見本は線画と同じ位置・大きさで描き直す（重ねてぴったり合うように）
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);
      var px = pic.width / src.width, py = pic.height / src.height;
      ctx.drawImage(pic, b[0] * px, b[1] * py, w * px, h * py, dx, dy, dw, dh);
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(right - boxW, top, boxW, boxH);
    ctx.fillStyle = CFG.logoColor;
    ctx.fillText(label, right - boxW + gap, top + vg + lh / 2 + 1);
    return c;
  }

  // 右から左へ探して、絵にかぶらない（いちばん空いている）位置を選ぶ
  function bestSpot(busy, right, minRight, step) {
    var best = right, bv = busy(right);
    if (bv <= 0.04) return right;
    for (var r = right - step; r > minRight; r -= step) {
      var v = busy(r);
      if (v <= 0.04) return r;
      if (v < bv - 0.005) { bv = v; best = r; }
    }
    return best;
  }


  // 絵が途中でぶつ切れになっている辺（背景の線が何本も同じ直線で切れている辺）を探す。
  // 画像の端に触れている辺もふくめて、枠をぴったり合わせる辺として返す（左右に切れ目がなければ null）。
  function cutSides(m) {
    var d = m.dark, aw = m.aw, ah = m.ah, b = m.box, tol = 0.01, K = 2;
    function segs(get, n) {
      var cnt = 0, first = -1, last = -1, prev = -10, i;
      for (i = 0; i < n; i++) {
        if (get(i)) {
          if (i - prev > 3) cnt++;
          if (first < 0) first = i;
          last = i; prev = i;
        }
      }
      return { n: cnt, span: first < 0 ? 0 : (last - first + 1) / n };
    }
    function col(x0) { return function (i) { var y = b[1] + i; for (var k = 0; k < K; k++) if (d[y * aw + x0 + k]) return 1; return 0; }; }
    function row(y0) { return function (i) { var x = b[0] + i; for (var k = 0; k < K; k++) if (d[(y0 + k) * aw + x]) return 1; return 0; }; }
    var bh = b[3] - b[1] + 1, bw = b[2] - b[0] + 1;
    var mg = { L: b[0] / aw, R: (aw - 1 - b[2]) / aw, T: b[1] / ah, B: (ah - 1 - b[3]) / ah };
    var st = {
      L: segs(col(b[0]), bh), R: segs(col(b[2] - K + 1), bh),
      T: segs(row(b[1]), bw), B: segs(row(b[3] - K + 1), bw)
    };
    var cut = function (k) { return st[k].n >= 5 && st[k].span >= 0.25; };
    var h = {};
    ["L", "R", "T", "B"].forEach(function (k) { h[k] = mg[k] <= tol; });
    var lr = (!h.L && cut("L")) || (!h.R && cut("R"));
    // 左右のどちらかが背景ごとぶつ切れのときだけ合わせる（1辺だけ端に触れている絵は今までどおり真ん中に置く）
    if (!lr) return null;
    ["L", "R", "T", "B"].forEach(function (k) { if (!h[k] && cut(k)) h[k] = true; });
    return h;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  async function frameBlob(blob, overBlob, type) {
    var src = await loadBitmap(blob);
    // overBlob があれば、配置は線画(blob)で決めて、描くのは overBlob（色見本）
    var pic = overBlob ? await loadBitmap(overBlob) : src;
    var PX = pic.width / src.width, PY = pic.height / src.height;
    var calls = [];
    function put(ctx, sx, sy, sw, sh, dx, dy, dw, dh) { calls.push([sx, sy, sw, sh, dx, dy, dw, dh]); ctx.drawImage(pic, sx * PX, sy * PY, sw * PX, sh * PY, dx, dy, dw, dh); }
    var mime = type || "image/png", q = mime === "image/jpeg" ? 0.92 : undefined;
    var size = src.width >= src.height ? A4L : A4P;
    var W = size[0], H = size[1];

    var of = ownFrame(src);
    if (of) {
      var oc = drawOnOwnFrame(src, of, W, H, pic);
      if (src.close) { try { src.close(); } catch (e) {} }
      if (pic !== src && pic.close) { try { pic.close(); } catch (e) {} }
      return await new Promise(function (res, rej) {
        oc.toBlob(function (b) { b ? res(b) : rej(new Error("toBlob")); }, mime, q);
      });
    }

    var r = [0, 0, src.width, src.height];
    for (var it = 0; it < 3; it++) {
      var nr = tryStrip(src, r);
      if (!nr) break;
      r = nr;
    }
    var w = r[2] - r[0], h = r[3] - r[1];
    var m = darkMap(src, r[0], r[1], w, h);

    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);

    var L = CFG.line;
    var mg = Math.round(Math.min(W, H) * CFG.inset);
    var lh = Math.round(Math.min(W, H) * CFG.logoH);
    var fx = mg, fy = mg, fw = W - 2 * mg, fh = H - 2 * mg;
    var ix = fx + L, iy = fy + L, iw = fw - 2 * L, ih = fh - 2 * L;

    var edge = true;
    if (m.box) {
      var tol = 0.01;
      edge = [m.box[0] <= m.aw * tol, m.box[1] <= m.ah * tol,
        m.aw - 1 - m.box[2] <= m.aw * tol, m.ah - 1 - m.box[3] <= m.ah * tol].filter(Boolean).length >= 2;
    }

    // 絵の範囲（白い帯・余白を除いた部分）を求め、枠はその縦横比に合わせてぎりぎりに引く。
    // 引き伸ばしも切り落としもしない。
    var sx = r[0], sy = r[1], sw = w, sh = h, p = 0;
    if (m.box) {
      var s = m.s;
      var bx0 = m.box[0] / s, by0 = m.box[1] / s, bx1 = (m.box[2] + 1) / s, by1 = (m.box[3] + 1) / s;
      var hug = edge ? null : cutSides(m);
      if (edge) {
        sx = r[0] + bx0; sy = r[1] + by0; sw = bx1 - bx0; sh = by1 - by0;
      } else if (hug) {
        // ぶつ切れの辺は絵の端ぴったり、それ以外の辺は少し余白を残す
        var gp = Math.min(w, h) * 0.02;
        var cx0 = hug.L ? bx0 : Math.max(0, bx0 - gp), cy0 = hug.T ? by0 : Math.max(0, by0 - gp);
        var cx1 = hug.R ? bx1 : Math.min(w, bx1 + gp), cy1 = hug.B ? by1 : Math.min(h, by1 + gp);
        sx = r[0] + cx0; sy = r[1] + cy0; sw = cx1 - cx0; sh = cy1 - cy0;
        edge = true;
      } else {
        var px = w * 0.004, py = h * 0.004;
        var ox = Math.max(0, bx0 - px), oy = Math.max(0, by0 - py);
        sw = Math.min(w, bx1 + px) - ox; sh = Math.min(h, by1 + py) - oy;
        sx = r[0] + ox; sy = r[1] + oy;
        p = Math.round(Math.min(W, H) * CFG.pad);
      }
    }
    var aiw = iw - 2 * p, aih = ih - 2 * p;
    var s3 = Math.min(aiw / sw, aih / sh);
    var mw = Math.round(sw * s3), mh = Math.round(sh * s3);
    var dx = ix + (iw - mw) / 2, dy = iy + (ih - mh) / 2;
    if (edge) {
      // 端まで描いた絵：枠を絵の端ぎりぎりに合わせる（中央にまとまった絵はA4いっぱいの枠のまま）
      iw = mw; ih = mh; fw = iw + 2 * L; fh = ih + 2 * L;
      fx = Math.round((W - fw) / 2); fy = Math.round((H - fh) / 2);
      ix = fx + L; iy = fy + L; dx = ix; dy = iy;
    }

    ctx.save();
    roundRect(ctx, fx, fy, fw, fh, CFG.radius);
    ctx.clip();
    put(ctx, sx, sy, sw, sh, dx, dy, mw, mh);
    ctx.restore();

    ctx.lineWidth = L;
    ctx.strokeStyle = "#000";
    roundRect(ctx, fx + L / 2, fy + L / 2, fw - L, fh - L, Math.max(0, CFG.radius - L / 2));
    ctx.stroke();

    var label = CFG.label;
    if (label) {
      var fs = Math.round(lh * 0.95);
      ctx.font = "bold " + fs + "px 'Helvetica Neue', Arial, 'Hiragino Sans', sans-serif";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      var lw = Math.ceil(ctx.measureText(label).width);
      var gap = Math.round(lh * 0.35);
      var vg = Math.round(lh * 0.15);
      var lx = fx + fw - Math.round(Math.min(W, H) * CFG.logoRight) - lw;
      var ly = Math.min(Math.round(fy + fh - L / 2 - lh / 2), H - lh - vg - 4);
      (function () {
        var bw2 = lw + gap * 2, bh2 = lh + vg * 2, top2 = ly - vg, b0 = fy + fh - L - 3, b1 = fy + fh + 3;
        var sw2 = Math.min(W, Math.round(Math.min(W, H) * 0.6) + bw2), sx2 = Math.max(0, lx + lw + gap - sw2);
        var g2 = ctx;
        if (pic !== src) {
          // 色見本のときも、位置は線画で決める（線画と同じ場所に入るように）
          var tc = document.createElement("canvas"); tc.width = W; tc.height = H;
          g2 = tc.getContext("2d", { willReadFrequently: true }); g2.fillStyle = "#fff"; g2.fillRect(0, 0, W, H);
          calls.forEach(function (a) { g2.drawImage(src, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]); });
        }
        var d2 = g2.getImageData(sx2, top2, sw2, bh2).data;
        function busy2(right) {
          var n = 0, t = 0;
          for (var yy = 0; yy < bh2; yy++) {
            var gy = top2 + yy; if (gy >= b0 && gy <= b1) continue;
            for (var xx = right - bw2; xx < right; xx++) {
              var lx2 = xx - sx2; if (lx2 < 0 || lx2 >= sw2) continue;
              var i = (yy * sw2 + lx2) * 4; t++;
              if (d2[i] * 0.299 + d2[i + 1] * 0.587 + d2[i + 2] * 0.114 < 200) n++;
            }
          }
          return t ? n / t : 0;
        }
        var r0 = lx + lw + gap;
        var r = bestSpot(busy2, r0, Math.max(sx2 + bw2, Math.round(r0 - Math.min(W, H) * 0.6)), Math.max(4, Math.round(lh * 0.25)));
        lx = r - gap - lw;
      })();
      ctx.fillStyle = "#fff";
      ctx.fillRect(lx - gap, ly - vg, lw + gap * 2, lh + vg * 2);
      ctx.fillStyle = CFG.logoColor;
      ctx.fillText(label, lx, ly + lh / 2 + 1);
    }
    if (src.close) { try { src.close(); } catch (e) {} }
    if (pic !== src && pic.close) { try { pic.close(); } catch (e) {} }

    return await new Promise(function (res, rej) {
      c.toBlob(function (b) { b ? res(b) : rej(new Error("toBlob")); }, mime, q);
    });
  }

  window.rekupuriOwnFrame = function (src) { try { return ownFrame(src); } catch (e) { return null; } };
  window.rekupuriStamp = async function (blob) {
    try {
      var src = await loadBitmap(blob), W = src.width, H = src.height, m = Math.min(W, H);
      var c = document.createElement("canvas"); c.width = W; c.height = H;
      var ctx = c.getContext("2d", { willReadFrequently: true }); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.drawImage(src, 0, 0);
      var lh = Math.round(m * CFG.logoH), fs = Math.round(lh * 0.95), label = CFG.label;
      ctx.font = "bold " + fs + "px 'Helvetica Neue', Arial, 'Hiragino Sans', sans-serif";
      ctx.textBaseline = "middle"; ctx.textAlign = "left";
      var lw = Math.ceil(ctx.measureText(label).width), gap = Math.round(lh * 0.35), vg = Math.round(lh * 0.15);
      var lx = W - Math.round(m * CFG.logoRight) - lw, ly = H - Math.round(m * 0.03) - lh;
      var bw = lw + gap * 2, bh = lh + vg * 2;
      function busyAt(x, y) {
        var d = ctx.getImageData(x, y, bw, bh).data, n = 0;
        for (var i = 0; i < d.length; i += 4) if (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114 < 200) n++;
        return n / (d.length / 4);
      }
      if (busyAt(lx - gap, ly - vg) > 0.01) {
        // 右下が文字や絵でふさがっているときは、絵を少し縮めて下に余白を作る
        var need = H - (ly - vg) + Math.round(m * 0.01), sc = (H - need) / H;
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(src, (W - W * sc) / 2, 0, W * sc, H * sc);
      }
      ctx.fillStyle = "#fff"; ctx.fillRect(lx - gap, ly - vg, lw + gap * 2, lh + vg * 2);
      ctx.fillStyle = CFG.logoColor; ctx.fillText(label, lx, ly + lh / 2 + 1);
      if (src.close) { try { src.close(); } catch (e) {} }
      return await new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error("toBlob")); }, "image/png"); });
    } catch (e) { return blob; }
  };

  // 色見本：線画と同じ枠・同じ配置で保存する（重ねるとぴったり合う）
  window.rekupuriFrameSample = async function (lineBlob, sampleBlob) {
    try {
      return await frameBlob(lineBlob, sampleBlob, "image/jpeg");
    } catch (e) {
      return null;
    }
  };

  // 枠を付けた塗り絵の下に、題名・名前・日付を書く欄を足す（mode: "t"=題名入り / "b"=題名は空欄）
  window.rekupuriName = async function (blob, mode, title) {
    try {
      var src = await loadBitmap(blob), W = src.width, H = src.height;
      var mm = Math.max(W, H) / 297, m = darkMap(src, 0, 0, W, H);
      if (!m.box) return blob;
      var b = [Math.max(0, m.box[0] / m.s - 1), Math.max(0, m.box[1] / m.s - 1), Math.min(W, (m.box[2] + 1) / m.s + 1), Math.min(H, (m.box[3] + 1) / m.s + 1)];
      var bw = b[2] - b[0], bh = b[3] - b[1], mg = Math.round(Math.min(W, H) * CFG.inset), low = 14 * mm;
      var k = Math.min(1, (W - 2 * mg) / bw, (H - mg - low) / bh), w = bw * k, h = bh * k;
      var c = document.createElement("canvas"); c.width = W; c.height = H;
      var x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      x.drawImage(src, b[0], b[1], bw, bh, (W - w) / 2, mg + Math.max(0, (H - mg - low - h) / 2), w, h);
      if (src.close) { try { src.close(); } catch (e) {} }
      var fam = "px 'Hiragino Sans', 'Yu Gothic', 'YuGothic', Meiryo, 'Noto Sans JP', sans-serif";
      var y = H - 5 * mm, x0 = 6 * mm, x1 = W - 6 * mm, T = x1 - x0, gap = 5 * mm, up = 1.1 * mm;
      x.fillStyle = "#333"; x.strokeStyle = "#555"; x.lineWidth = 4; x.textBaseline = "alphabetic"; x.textAlign = "left";
      function rule(a, z) { x.beginPath(); x.moveTo(a, y); x.lineTo(z, y); x.stroke(); }
      function field(a, z, lab, val) {
        x.font = Math.round(3.9 * mm) + fam; if (lab) x.fillText(lab, a, y - up);
        var s = lab ? a + x.measureText(lab).width + 1.6 * mm : a; rule(s, z);
        if (val) {
          var fs = 5.4 * mm, room = z - s - 2 * mm; x.font = "bold " + Math.round(fs) + fam;
          var tw = x.measureText(val).width; if (tw > room) { fs = Math.max(2.6 * mm, fs * room / tw); x.font = "bold " + Math.round(fs) + fam; }
          x.fillText(val, s + 1 * mm, y - up, room);
        }
      }
      var e1 = x0 + T * 0.42, e2 = x0 + T * 0.73;
      field(x0, e1 - gap, "", mode === "t" ? title : "");
      field(e1, e2 - gap, "名前", "");
      x.font = Math.round(3.9 * mm) + fam;
      var part = (x1 - e2) / 3.25, px = e2;
      ["年", "月", "日"].forEach(function (u, i) {
        var pw = part * (i ? 1 : 1.25), uw = x.measureText(u).width;
        rule(px + (i ? 0.8 * mm : 0), px + pw - uw - 0.6 * mm); x.fillText(u, px + pw - uw, y - up); px += pw;
      });
      return await new Promise(function (res, rej) { c.toBlob(function (o) { o ? res(o) : rej(new Error("toBlob")); }, "image/png"); });
    } catch (e) { return blob; }
  };

  window.rekupuriFrame = async function (blob) {
    try {
      return await frameBlob(blob);
    } catch (e) {
      return blob;
    }
  };
})();

(function () {
  if (!/YJApp/i.test(navigator.userAgent || "")) return;
  var box = null, list = null;
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  var BTN = "display:block;width:100%;box-sizing:border-box;min-height:50px;margin:10px 0 0;border-radius:10px;font:bold 17px sans-serif;cursor:pointer;";
  function open() {
    if (box) return;
    box = el("div", "position:fixed;inset:0;z-index:9999;background:#faf6ef;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 16px 40px;box-sizing:border-box;color:#3a3a3a;font-family:sans-serif;line-height:1.6");
    box.id = "rk-appsave"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "画像の保存");
    box.appendChild(el("div", "font-size:20px;font-weight:bold", "画像を長押しして保存してください"));
    box.appendChild(el("div", "font-size:15px;margin-top:4px", "Yahoo!アプリでは保存ボタンが使えないことがあるため、この画面を出しています。うまくいかないときは、SafariやChromeで「介護のレクプリ」を開いてください。"));
    list = el("div"); box.appendChild(list);
    var c = el("button", BTN + "background:#fff;color:#3a3a3a;border:2px solid #b9ae9d;margin-top:22px", "閉じる"); c.type = "button"; c.onclick = close; box.appendChild(c);
    document.body.appendChild(box); document.documentElement.style.overflow = "hidden";
  }
  function close() { if (box) box.remove(); box = list = null; document.documentElement.style.overflow = ""; }
  window.rekupuriAppSave = async function (blob, name) {
    if (!blob || !/^image\//.test(blob.type)) return false;
    var url;
    try { url = await new Promise(function (ok, ng) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = ng; r.readAsDataURL(blob); }); } catch (e) { return false; }
    open();
    var it = el("div", "margin-top:18px");
    it.appendChild(el("div", "font-size:16px;font-weight:bold;margin-bottom:6px", name.replace(/\.[a-z]+$/i, "")));
    var im = el("img", "display:block;width:100%;height:auto;background:#fff;border:1px solid #ddd3c4;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto"); im.alt = name; im.src = url; it.appendChild(im);
    var f = null; try { f = new File([blob], name, { type: blob.type }); if (!(navigator.canShare && navigator.canShare({ files: [f] }))) f = null; } catch (e) { f = null; }
    if (f) { var s = el("button", BTN + "background:#C8612A;color:#fff;border:0", "写真に保存・共有する"); s.type = "button"; s.onclick = function () { navigator.share({ files: [f] }).catch(function () {}); }; it.appendChild(s); }
    var d = el("button", BTN + "background:#fff;color:#C8612A;border:2px solid #C8612A", "いつもの方法で保存する"); d.type = "button";
    d.onclick = function () { var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; a.dataset.direct = "1"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); };
    it.appendChild(d); list.appendChild(it);
    return true;
  };
})();

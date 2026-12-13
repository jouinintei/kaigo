(function () {
  var W = 1414, H = 2000, FONT = '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
  var RED = "#D7262E";
  if (!document.querySelector('link[data-kfont]')) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-kfont", "1");
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap";
    document.head.appendChild(l);
  }
  var logo = new Image(); logo.src = "/noutore-logo.png";
  var rp = null;
  function ready() {
    return rp || (rp = Promise.all([
      logo.decode ? logo.decode().catch(function () {}) : Promise.resolve(),
      document.fonts ? Promise.all([
        document.fonts.load('700 48px "Noto Sans JP"', "0123456789時分何円曜日月火水木金土答え点図形迷路数独記号文字探し並びスタートゴール見本大犬木本日目ぬめわれはほ田由末未土士シツソン人入ねパン"),
        document.fonts.load('400 30px "Noto Sans JP"', "0123456789"),
        document.fonts.load('700 48px "Noto Sans JP"', CHALL + "○●◎△▲▽▼□■☆★◇◆（）＝の数「」足した数さがしとなりの向きたてよこななめ組全部あります")
      ]).catch(function () {}) : Promise.resolve()
    ]));
  }

  function rng(seed) {
    var a = seed >>> 0;
    var f = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.int = function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); };
    f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    f.shuffle = function (arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    return f;
  }

  function header(x, title, ans, instr) {
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    if (logo.complete && logo.naturalWidth) x.drawImage(logo, 36, 66, 148, 128);
    x.fillStyle = "#111"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = "700 50px " + FONT;
    var tw = x.measureText(title).width; x.fillText(title, 200, 178);
    var ue = Math.max(1000, 200 + tw + 40); x.strokeStyle = "#111"; x.lineWidth = 4; x.beginPath(); x.moveTo(190, 200); x.lineTo(ue, 200); x.stroke();
    x.beginPath(); x.arc(ue, 200, 9, 0, Math.PI * 2); x.fill();
    if (ans) { x.fillStyle = RED; x.font = "700 66px " + FONT; x.fillText("答え", Math.min(ue + 50, W - 160), 188); }
    x.fillStyle = "#111"; x.font = "700 34px " + FONT;
    var lines = [].concat(instr);
    lines.forEach(function (s, i) { x.fillText(s, 100, 300 + i * 48); });
  }
  function foot(x) { x.textAlign = "right"; x.textBaseline = "alphabetic"; x.fillStyle = "#6b6b6b"; x.font = "400 26px " + FONT; x.fillText("rekupuri.com", W - 50, H - 40); x.textAlign = "left"; }
  function numCircle(x, cx, cy, n, r) {
    r = r || 30; x.lineWidth = 2.5; x.strokeStyle = "#111"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 " + (n > 9 ? r * .9 : r * 1.1) + "px " + FONT; x.fillText(String(n), cx, cy + 1); x.textAlign = "left";
  }
  function ansBox(x, bx, cy, bw, bh, txt, fs) {
    x.lineWidth = 2.5; x.strokeStyle = "#111"; x.strokeRect(bx, cy - bh / 2, bw, bh);
    if (txt != null) {
      x.fillStyle = RED; x.textAlign = "center"; x.textBaseline = "middle"; var f = fs || 40; x.font = "700 " + f + "px " + FONT;
      while (x.measureText(txt).width > bw - 16 && f > 18) { f -= 2; x.font = "700 " + f + "px " + FONT; }
      x.fillText(txt, bx + bw / 2, cy + 2); x.textAlign = "left"; x.fillStyle = "#111";
    }
  }
  function fitText(x, s, maxW, f, wgt) { x.font = (wgt || 700) + " " + f + "px " + FONT; while (x.measureText(s).width > maxW && f > 20) { f -= 2; x.font = (wgt || 700) + " " + f + "px " + FONT; } return f; }
  // 文字の行 + 右の答え枠（お買い物・時間・カレンダー）
  function textRows(x, rows, ans, bw) {
    bw = bw || 240; var top = 430, gap = Math.min(180, 1450 / rows.length);
    rows.forEach(function (r, i) {
      var y = top + i * gap; numCircle(x, 110, y, i + 1);
      var mw = W - 100 - bw - 50 - 170; x.fillStyle = "#111"; x.textBaseline = "middle";
      var f = fitText(x, r.q, mw, 40);
      if (f < 34) {
        var sp = r.q.split(" "), best = 1, bd = 1e9;
        for (var k = 1; k < sp.length; k++) { var dd = Math.abs(sp.slice(0, k).join(" ").length - sp.slice(k).join(" ").length); if (dd < bd) { bd = dd; best = k; } }
        var l1 = sp.slice(0, best).join(" "), l2 = sp.slice(best).join(" "); f = Math.min(fitText(x, l1, mw, 38), fitText(x, l2, mw, 38)); x.font = "700 " + f + "px " + FONT;
        x.fillText(l1, 170, y - f * .6); x.fillText(l2, 170, y + f * .7);
      } else x.fillText(r.q, 170, y + 2);
      ansBox(x, W - 100 - bw, y, bw, 96, ans ? r.a : null, 40);
    });
  }

  /* ---------- 点図形 ---------- */
  function genTenzu(lv, R) {
    var n = { "1": 3, "2": 4, "3": 5 }[lv], L = { "1": 4, "2": 7, "3": 11 }[lv], cnt = lv === "3" ? 2 : 3, out = [];
    for (var k = 0; k < cnt; k++) {
      var segs, tries = 0;
      do {
        segs = []; var used = {}, cx = R.int(0, n - 1), cy = R.int(0, n - 1), px = -1, py = -1, g = 0;
        while (segs.length < L && g++ < 400) {
          var dx = R.int(-1, 1), dy = R.int(-1, 1); if (!dx && !dy) continue;
          var nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
          if (nx === px && ny === py) continue;
          var key = [Math.min(cx * 9 + cy, nx * 9 + ny), Math.max(cx * 9 + cy, nx * 9 + ny)].join();
          if (used[key]) continue;
          if (dx && dy) { var cross = [Math.min(cx * 9 + ny, nx * 9 + cy), Math.max(cx * 9 + ny, nx * 9 + cy)].join(); if (used[cross]) continue; }
          used[key] = 1; segs.push([cx, cy, nx, ny]); px = cx; py = cy; cx = nx; cy = ny;
        }
      } while (segs.length < L && ++tries < 50);
      out.push(segs);
    }
    return { n: n, ps: out };
  }
  function drawTenzu(x, d, ans) {
    var cnt = d.ps.length, S = cnt === 2 ? 560 : 420, gap = cnt === 2 ? 720 : 500, top = 420;
    d.ps.forEach(function (segs, k) {
      var y0 = top + k * gap; numCircle(x, 90, y0 + S / 2, k + 1);
      [[150, false], [150 + S + 120, true]].forEach(function (p) {
        var gx = p[0], st = S / (d.n - 1) * .86, ox = gx + S * .07, oy = y0 + S * .07;
        x.strokeStyle = "#bbb"; x.lineWidth = 2; x.strokeRect(gx, y0, S, S);
        if (!p[1] || ans) {
          x.strokeStyle = p[1] ? RED : "#111"; x.lineWidth = 9; x.lineCap = "round";
          segs.forEach(function (s) { x.beginPath(); x.moveTo(ox + s[0] * st, oy + s[1] * st); x.lineTo(ox + s[2] * st, oy + s[3] * st); x.stroke(); });
          x.lineCap = "butt";
        }
        x.fillStyle = "#111";
        for (var i = 0; i < d.n; i++) for (var j = 0; j < d.n; j++) { x.beginPath(); x.arc(ox + i * st, oy + j * st, 10, 0, Math.PI * 2); x.fill(); }
      });
      x.fillStyle = "#555"; x.font = "700 26px " + FONT; x.textBaseline = "alphabetic"; x.fillText("見本", 150, y0 - 10); x.fillText("ここに写す", 150 + S + 120, y0 - 10);
    });
  }

  /* ---------- 迷路 ---------- */
  function genMeiro(lv, R) {
    var c = { "1": [8, 10], "2": [12, 15], "3": [17, 21] }[lv], cols = c[0], rows = c[1];
    var wall = []; for (var i = 0; i < rows * cols; i++) wall.push(15);
    var seen = new Array(rows * cols).fill(false), st = [0]; seen[0] = true;
    var D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (st.length) {
      var cur = st[st.length - 1], cx = cur % cols, cy = Math.floor(cur / cols), opts = [];
      D.forEach(function (dd) { var nx = cx + dd[0], ny = cy + dd[1]; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx]) opts.push(dd); });
      if (!opts.length) { st.pop(); continue; }
      var o = R.pick(opts), ni = (cy + o[1]) * cols + cx + o[0];
      wall[cur] &= ~o[2]; wall[ni] &= ~o[3]; seen[ni] = true; st.push(ni);
    }
    return { cols: cols, rows: rows, w: wall };
  }
  function mazePath(d) {
    var n = d.cols * d.rows, prev = new Array(n).fill(-1), q = [0]; prev[0] = 0;
    var D = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]];
    while (q.length) { var c = q.shift(), cx = c % d.cols, cy = Math.floor(c / d.cols); D.forEach(function (dd) { if (d.w[c] & dd[2]) return; var ni = (cy + dd[1]) * d.cols + cx + dd[0]; if (prev[ni] < 0) { prev[ni] = c; q.push(ni); } }); }
    var p = [], t = n - 1; while (t !== 0) { p.push(t); t = prev[t]; if (t < 0) return []; } p.push(0); return p.reverse();
  }
  function drawMeiro(x, d, ans) {
    var cs = Math.min(1180 / d.cols, 1400 / d.rows), mw = cs * d.cols, mh = cs * d.rows, ox = (W - mw) / 2, oy = 470;
    x.fillStyle = "#111"; x.font = "700 34px " + FONT; x.textBaseline = "alphabetic"; x.textAlign = "left";
    x.fillText("スタート", ox, oy - 18); x.textAlign = "right"; x.fillText("ゴール", ox + mw, oy + mh + 50); x.textAlign = "left";
    if (ans) {
      var p = mazePath(d); x.strokeStyle = RED; x.lineWidth = Math.max(5, cs * .25); x.lineJoin = "round"; x.lineCap = "round"; x.beginPath();
      x.moveTo(ox + cs / 2, oy - cs * .4);
      p.forEach(function (c) { x.lineTo(ox + (c % d.cols + .5) * cs, oy + (Math.floor(c / d.cols) + .5) * cs); });
      x.lineTo(ox + mw - cs / 2, oy + mh + cs * .4); x.stroke(); x.lineCap = "butt";
    }
    x.strokeStyle = "#111"; x.lineWidth = cs > 90 ? 6 : 4; x.lineCap = "square"; x.beginPath();
    for (var r = 0; r < d.rows; r++) for (var c = 0; c < d.cols; c++) {
      var w = d.w[r * d.cols + c], X = ox + c * cs, Y = oy + r * cs;
      if ((w & 1) && !(r === 0 && c === 0)) { x.moveTo(X, Y); x.lineTo(X + cs, Y); }
      if (w & 8) { x.moveTo(X, Y); x.lineTo(X, Y + cs); }
      if (c === d.cols - 1 && (w & 2)) { x.moveTo(X + cs, Y); x.lineTo(X + cs, Y + cs); }
      if (r === d.rows - 1 && (w & 4) && !(c === d.cols - 1)) { x.moveTo(X, Y + cs); x.lineTo(X + cs, Y + cs); }
    }
    x.stroke(); x.lineCap = "butt";
  }

  /* ---------- ミニ数独 ---------- */
  function sdkDim(n) { return n === 4 ? [2, 2] : [2, 3]; }
  function sdkSolve(g, n, limit) {
    var b = sdkDim(n), cnt = 0, a = g.slice();
    function ok(i, v) { var r = Math.floor(i / n), c = i % n; for (var k = 0; k < n; k++) { if (a[r * n + k] === v || a[k * n + c] === v) return false; }
      var br = r - r % b[0], bc = c - c % b[1]; for (var y = 0; y < b[0]; y++) for (var z = 0; z < b[1]; z++) if (a[(br + y) * n + bc + z] === v) return false; return true; }
    function rec() { var i = a.indexOf(0); if (i < 0) { cnt++; return cnt >= limit; } for (var v = 1; v <= n; v++) if (ok(i, v)) { a[i] = v; if (rec()) return true; a[i] = 0; } return false; }
    rec(); return cnt;
  }
  function genSudoku(lv, R) {
    var n = lv === "1" ? 4 : 6, b = sdkDim(n), cnt = lv === "1" ? 4 : 2, keep = { "1": 8, "2": 18, "3": 13 }[lv], out = [];
    for (var k = 0; k < cnt; k++) {
      var dig = R.shuffle([1, 2, 3, 4, 5, 6].slice(0, n)), sol = [];
      var rowsO = []; R.shuffle(Array.from({ length: n / b[0] }, function (_, i) { return i; })).forEach(function (bd) { R.shuffle(Array.from({ length: b[0] }, function (_, i) { return i; })).forEach(function (rr) { rowsO.push(bd * b[0] + rr); }); });
      var colsO = []; R.shuffle(Array.from({ length: n / b[1] }, function (_, i) { return i; })).forEach(function (sk) { R.shuffle(Array.from({ length: b[1] }, function (_, i) { return i; })).forEach(function (cc) { colsO.push(sk * b[1] + cc); }); });
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var rr = rowsO[r], cc = colsO[c]; sol.push(dig[(b[1] * (rr % b[0]) + Math.floor(rr / b[0]) + cc) % n]); }
      var g = sol.slice(), order = R.shuffle(Array.from({ length: n * n }, function (_, i) { return i; })), filled = n * n;
      for (var t = 0; t < order.length && filled > keep; t++) { var i = order[t], v = g[i]; g[i] = 0; if (sdkSolve(g, n, 2) !== 1) g[i] = v; else filled--; }
      out.push({ g: g, s: sol });
    }
    return { n: n, ps: out };
  }
  function drawSudoku(x, d, ans) {
    var n = d.n, b = sdkDim(n), cnt = d.ps.length;
    var S = n === 4 ? 500 : 640, pos = cnt === 4 ? [[120, 440], [W - 120 - S, 440], [120, 1100], [W - 120 - S, 1100]] : [[(W - S) / 2, 430], [(W - S) / 2, 1170]];
    d.ps.forEach(function (p, k) {
      var gx = pos[k][0], gy = pos[k][1], cs = S / n;
      numCircle(x, gx - 2, gy - 34, k + 1, 26);
      x.textAlign = "center"; x.textBaseline = "middle";
      for (var i = 0; i < n * n; i++) {
        var r = Math.floor(i / n), c = i % n, cx = gx + (c + .5) * cs, cy = gy + (r + .5) * cs;
        if (p.g[i]) { x.fillStyle = "#111"; x.font = "700 " + Math.round(cs * .55) + "px " + FONT; x.fillText(String(p.g[i]), cx, cy + 2); }
        else if (ans) { x.fillStyle = RED; x.font = "700 " + Math.round(cs * .55) + "px " + FONT; x.fillText(String(p.s[i]), cx, cy + 2); }
      }
      x.strokeStyle = "#111";
      for (var j = 0; j <= n; j++) {
        x.lineWidth = j % b[0] === 0 ? 6 : 2; x.beginPath(); x.moveTo(gx, gy + j * cs); x.lineTo(gx + S, gy + j * cs); x.stroke();
        x.lineWidth = j % b[1] === 0 ? 6 : 2; x.beginPath(); x.moveTo(gx + j * cs, gy); x.lineTo(gx + j * cs, gy + S); x.stroke();
      }
      x.textAlign = "left";
    });
  }

  /* ---------- 記号さがし ---------- */
  var SYM = { circle: "○", dot: "●", dbl: "◎", tri: "△", triF: "▲", itri: "▽", itriF: "▼", square: "□", sqF: "■", star: "☆", starF: "★", dia: "◇", diaF: "◆" };
  var SYMSET = { "1": [["circle", "tri", "square", "star"], ["circle", "square", "dia", "tri"], ["star", "circle", "tri", "dia"]],
    "2": [["circle", "dot", "dbl"], ["square", "sqF", "dia"], ["tri", "triF", "star"], ["star", "starF", "dia"]],
    "3": [["circle", "dot", "dbl", "square", "sqF"], ["star", "starF", "tri", "triF"], ["dia", "diaF", "square", "sqF", "dbl"], ["circle", "dbl", "dia", "diaF"]] };
  function shape(x, k, cx, cy, s) {
    var fill = /F$|^dot$/.test(k), b = k.replace(/F$/, "");
    x.beginPath();
    if (b === "circle" || b === "dot") x.arc(cx, cy, s * .44, 0, Math.PI * 2);
    else if (b === "dbl") { x.arc(cx, cy, s * .46, 0, Math.PI * 2); x.moveTo(cx + s * .24, cy); x.arc(cx, cy, s * .24, 0, Math.PI * 2); }
    else if (b === "tri") { x.moveTo(cx, cy - s * .48); x.lineTo(cx + s * .48, cy + s * .38); x.lineTo(cx - s * .48, cy + s * .38); x.closePath(); }
    else if (b === "itri") { x.moveTo(cx, cy + s * .48); x.lineTo(cx + s * .48, cy - s * .38); x.lineTo(cx - s * .48, cy - s * .38); x.closePath(); }
    else if (b === "sq" || b === "square") x.rect(cx - s * .4, cy - s * .4, s * .8, s * .8);
    else if (b === "dia") { x.moveTo(cx, cy - s * .5); x.lineTo(cx + s * .38, cy); x.lineTo(cx, cy + s * .5); x.lineTo(cx - s * .38, cy); x.closePath(); }
    else if (b === "star") { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * .21 : s * .5; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); }
    if (fill) x.fill(); else x.stroke();
  }
  function genKigou(lv, R) {
    var c = { "1": [8, 10], "2": [10, 12], "3": [10, 13] }[lv], set = R.pick(SYMSET[lv]), tg = R.int(0, set.length - 1), n = c[0] * c[1], cells = [];
    var want = Math.round(n * (lv === "1" ? .15 : .14));
    for (var i = 0; i < n; i++) { var v; do { v = R.int(0, set.length - 1); } while (v === tg); cells.push(v); }
    R.shuffle(Array.from({ length: n }, function (_, i) { return i; })).slice(0, want + R.int(-3, 3)).forEach(function (i) { cells[i] = tg; });
    return { cols: c[0], rows: c[1], k: set, t: tg, c: cells };
  }
  function drawKigou(x, d, ans) {
    var bw = 1100, cs = Math.min(bw / d.cols, 1380 / d.rows), gw = cs * d.cols, gh = cs * d.rows, ox = (W - gw) / 2, oy = 380;
    x.strokeStyle = "#111"; x.lineWidth = 4; x.strokeRect(ox - 20, oy - 10, gw + 40, gh + 20);
    x.fillStyle = "#111"; x.lineWidth = 5;
    d.c.forEach(function (v, i) { shape(x, d.k[v], ox + (i % d.cols + .5) * cs, oy + (Math.floor(i / d.cols) + .5) * cs, cs * .62); });
    var cnt = d.c.filter(function (v) { return v === d.t; }).length;
    if (ans) { x.strokeStyle = RED; x.lineWidth = 5; d.c.forEach(function (v, i) { if (v === d.t) { x.beginPath(); x.arc(ox + (i % d.cols + .5) * cs, oy + (Math.floor(i / d.cols) + .5) * cs, cs * .45, 0, Math.PI * 2); x.stroke(); } }); }
    var y = oy + gh + 90, g = SYM[d.k[d.t]];
    x.fillStyle = "#111"; x.font = "700 42px " + FONT; x.textBaseline = "middle"; x.textAlign = "right"; x.fillText("「" + g + "」の数", 820, y + 2); x.textAlign = "left";
    ansBox(x, 850, y, 280, 104, ans ? String(cnt) : null, 54); x.fillStyle = "#111"; x.font = "700 42px " + FONT; x.fillText("こ", 1150, y + 2);
  }

  /* ---------- 記号さがし 上級（数えて計算） ---------- */
  var KJPOOL = ["dot", "star", "circle", "tri", "triF", "itri", "itriF", "dia", "diaF", "square", "sqF", "starF"];
  var KJFAM = [["tri", "triF", "itri", "itriF", "dia", "diaF"], ["circle", "dot", "square", "sqF", "star", "starF"], ["dia", "diaF", "square", "sqF", "circle", "dot"], ["star", "starF", "tri", "triF", "itri", "itriF"]];
  function genKigouJ(lv, R) {
    var dim = { "1": [8, 8], "2": [10, 9], "3": [10, 10] }[lv], N = dim[0] * dim[1], nd = { "1": 0, "2": 1, "3": 2 }[lv];
    var kinds = lv === "3" ? R.shuffle(R.pick(KJFAM).slice()) : R.shuffle(KJPOOL.slice()).slice(0, 4 + nd);
    var T = kinds.slice(0, 4), cnt, g = 0;
    do {
      cnt = [0, 0, 0, 0];
      if (lv === "1") { cnt[0] = R.int(14, 22); cnt[1] = R.int(6, cnt[0] - 3); cnt[2] = R.int(8, 16); cnt[3] = N - cnt[0] - cnt[1] - cnt[2]; }
      else { cnt[3] = R.int(3, 8); cnt[0] = cnt[3] * R.int(2, Math.floor(30 / cnt[3])); cnt[1] = R.int(4, cnt[0] - 2); cnt[2] = R.int(4, 14); }
    } while ((cnt[3] < 4 || cnt.reduce(function (a, b) { return a + b; }, 0) > N - nd * 4 || cnt[1] >= cnt[0]) && ++g < 500);
    var cells = []; cnt.forEach(function (c, i) { for (var k = 0; k < c; k++) cells.push(i); });
    while (cells.length < N) cells.push(4 + R.int(0, nd - 1));
    R.shuffle(cells);
    var ops = lv === "1" ? [[0, "+", 1], [0, "−", 1], [2, "+", 3], [2, "+", 1]] : [[0, "+", 1], [0, "−", 1], [2, "×", 3], [0, "÷", 3]];
    if (lv === "1" && cnt[2] <= cnt[3]) ops[2] = [3, "−", 2]; else if (lv === "1") ops[2] = [2, "−", 3];
    if (lv === "1" && cnt[2] === cnt[3]) ops[2] = [2, "+", 3];
    return { cols: dim[0], rows: dim[1], k: kinds, c: cells, n: cnt, ops: ops };
  }
  function drawKigouJ(x, d, ans) {
    var cs = Math.min(940 / d.cols, 880 / d.rows), gw = cs * d.cols, gh = cs * d.rows, ox = (W - gw) / 2, oy = 390;
    x.strokeStyle = "#111"; x.lineWidth = 4; x.strokeRect(ox - 14, oy - 8, gw + 28, gh + 16);
    x.fillStyle = "#111"; x.lineWidth = 3.5;
    d.c.forEach(function (v, i) { shape(x, d.k[v], ox + (i % d.cols + .5) * cs, oy + (Math.floor(i / d.cols) + .5) * cs, cs * .56); });
    var y = oy + gh + 80;
    for (var j = 0; j < 4; j++) {
      var gx = 130 + j * 300; x.strokeStyle = "#111"; x.fillStyle = "#111"; x.lineWidth = 3; shape(x, d.k[j], gx, y, 46);
      ansBox(x, gx + 40, y, 150, 80, ans ? String(d.n[j]) : null, 44);
      x.fillStyle = "#111"; x.font = "700 36px " + FONT; x.textBaseline = "middle"; x.fillText("こ", gx + 200, y + 2);
    }
    d.ops.forEach(function (o, i) {
      var yy = y + 140 + i * 118; numCircle(x, 110, yy, i + 1, 28);
      x.fillStyle = "#111"; x.font = "700 38px " + FONT; x.textBaseline = "middle"; x.textAlign = "left";
      var term = function (k, px) { x.fillStyle = "#111"; x.fillText("（", px, yy + 2); var w1 = x.measureText("（").width; x.strokeStyle = "#111"; x.lineWidth = 3; shape(x, k, px + w1 + 20, yy, 38); x.fillStyle = "#111"; x.font = "700 38px " + FONT; x.fillText("の数）", px + w1 + 44, yy + 2); };
      term(d.k[o[0]], 160); x.textAlign = "center"; x.fillText(o[1], 480, yy + 2); x.textAlign = "left";
      term(d.k[o[2]], 530); x.fillText("＝", 830, yy + 2);
      var a = d.n[o[0]], b = d.n[o[2]], r = o[1] === "+" ? a + b : o[1] === "−" ? a - b : o[1] === "×" ? a * b : a / b;
      ansBox(x, 880, yy, 230, 90, ans ? String(r) : null, 46);
    });
  }

  /* ---------- 足した数さがし ---------- */
  var SUMS = [{ id: "10", name: "10" }, { id: "15", name: "15" }, { id: "20", name: "20" }, { id: "30", name: "30" }, { id: "50", name: "50" }, { id: "100", name: "100" }];
  var DIRS = [{ id: "hv", name: "たて・よこ" }, { id: "all", name: "ななめも" }];
  function juuVals(S) { var v = []; if (S >= 100) { for (var i = 5; i < S; i += 5) v.push(i); } else for (var j = 1; j < S; j++) v.push(j); return v; }
  function juuPairs(d) {
    var n = d.n, p = [], A = d.a, S = d.S || 10, dg = d.dg;
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n;
      if (c < n - 1 && A[i] + A[i + 1] === S) p.push([i, i + 1]);
      if (r < n - 1 && A[i] + A[i + n] === S) p.push([i, i + n]);
      if (dg && r < n - 1 && c < n - 1 && A[i] + A[i + n + 1] === S) p.push([i, i + n + 1]);
      if (dg && r < n - 1 && c > 0 && A[i] + A[i + n - 1] === S) p.push([i, i + n - 1]);
    }
    return p;
  }
  function juuNb(n, i, dg) { var r = Math.floor(i / n), c = i % n, o = []; [[0, 1], [1, 0], [0, -1], [-1, 0]].concat(dg ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : []).forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && cc >= 0 && rr < n && cc < n) o.push(rr * n + cc); }); return o; }
  function genJuu(lv, R, o) {
    var n = { "1": 6, "2": 8, "3": 10 }[lv], S = +((o && o.sum) || 10), dg = (o && o.dir) === "all", V = juuVals(S);
    var lo = { 6: 4, 8: 8, 10: 12 }[n], hi = { 6: 8, 8: 14, 10: 20 }[n], d = { n: n, S: S, dg: dg, a: [] };
    for (var i = 0; i < n * n; i++) d.a.push(R.pick(V));
    for (var g = 0; g < 400; g++) {
      var k = juuPairs(d).length; if (k >= lo && k <= hi) break;
      if (k < lo) { var x = R.int(0, n * n - 1), nb = R.pick(juuNb(n, x, dg)); d.a[nb] = S - d.a[x]; }
      else { var pr = R.pick(juuPairs(d)); d.a[pr[R.int(0, 1)]] = R.pick(V); }
    }
    return d;
  }
  function drawJuu(x, d, ans) {
    var n = d.n, S = 1100, cs = S / n, ox = (W - S) / 2, oy = 470, P = juuPairs(d);
    x.fillStyle = "#111"; x.font = "700 40px " + FONT; x.textBaseline = "middle"; x.textAlign = "center";
    x.fillText("足して" + (d.S || 10) + "になる組が、全部で " + P.length + "組 あります。", W / 2, 410);
    if (ans) {
      x.strokeStyle = RED; x.lineWidth = 5;
      P.forEach(function (p) {
        var x1 = ox + (p[0] % n + .5) * cs, y1 = oy + (Math.floor(p[0] / n) + .5) * cs, x2 = ox + (p[1] % n + .5) * cs, y2 = oy + (Math.floor(p[1] / n) + .5) * cs;
        var len = Math.hypot(x2 - x1, y2 - y1); x.beginPath(); x.ellipse((x1 + x2) / 2, (y1 + y2) / 2, len / 2 + cs * .4, cs * .36, Math.atan2(y2 - y1, x2 - x1), 0, Math.PI * 2); x.stroke();
      });
    }
    x.fillStyle = "#111"; var big = d.a.some(function (v) { return v >= 10; }); x.font = "700 " + Math.round(cs * (big ? .42 : .5)) + "px " + FONT;
    d.a.forEach(function (v, i) { x.fillText(String(v), ox + (i % n + .5) * cs, oy + (Math.floor(i / n) + .5) * cs + 2); });
    x.textAlign = "left";
  }

  /* ---------- 違う文字さがし ---------- */
  // [ふつうの文字, 違う文字, 見分けにくさ1〜3]
  var CH = {
    hira: [["あ", "お", 1], ["い", "こ", 1], ["う", "ら", 1], ["く", "へ", 1], ["こ", "て", 1], ["し", "つ", 1], ["す", "む", 1], ["た", "な", 1], ["の", "め", 1], ["ま", "も", 2], ["け", "は", 2], ["き", "さ", 2], ["さ", "ち", 2], ["ぬ", "め", 2], ["ね", "れ", 2], ["は", "ほ", 2], ["る", "ろ", 2], ["わ", "れ", 3], ["ぬ", "ね", 3], ["ね", "わ", 3], ["い", "り", 3], ["ば", "ぱ", 3], ["ぎ", "き", 3]],
    kata: [["ア", "マ", 1], ["コ", "ユ", 1], ["ナ", "メ", 1], ["カ", "力", 3], ["ウ", "ワ", 2], ["ク", "タ", 2], ["ケ", "ク", 2], ["ス", "ヌ", 2], ["セ", "ヤ", 2], ["チ", "テ", 2], ["フ", "ワ", 2], ["ノ", "メ", 1], ["ヒ", "ビ", 3], ["ハ", "パ", 3], ["シ", "ツ", 3], ["ソ", "ン", 3], ["ン", "ソ", 3], ["ツ", "シ", 3], ["ホ", "ボ", 3]],
    kan: [["大", "犬", 1], ["木", "本", 1], ["日", "目", 1], ["王", "玉", 1], ["田", "由", 1], ["白", "百", 1], ["自", "白", 1], ["大", "太", 1], ["王", "主", 1], ["小", "少", 1], ["子", "字", 1], ["米", "来", 1], ["生", "牛", 1], ["母", "毎", 1], ["犬", "太", 1], ["目", "自", 1], ["上", "止", 1], ["日", "旧", 1], ["子", "了", 1], ["毛", "手", 1], ["十", "千", 1], ["川", "州", 1], ["土", "工", 1], ["人", "入", 2], ["右", "石", 2], ["天", "夫", 2], ["刀", "力", 2], ["牛", "午", 2], ["土", "士", 2], ["末", "未", 2], ["干", "千", 2], ["矢", "失", 2], ["貝", "見", 2], ["休", "体", 2], ["問", "間", 2], ["待", "持", 2], ["今", "令", 2], ["田", "甲", 2], ["由", "申", 2], ["甲", "申", 2], ["気", "汽", 2], ["区", "匹", 2], ["爪", "瓜", 2], ["東", "束", 2], ["束", "来", 2], ["雪", "雷", 2], ["宇", "字", 2], ["官", "宮", 2], ["鳴", "鳥", 2], ["鳥", "島", 2], ["列", "例", 2], ["低", "底", 2], ["刃", "刀", 2], ["丸", "九", 2], ["夫", "失", 2], ["牧", "枚", 2], ["材", "村", 2], ["姉", "妹", 2], ["苦", "若", 2], ["清", "晴", 2], ["情", "晴", 2], ["拾", "捨", 2], ["抜", "技", 2], ["線", "綿", 2], ["練", "錬", 2], ["治", "始", 2], ["低", "抵", 2], ["住", "往", 3], ["鳥", "烏", 3], ["札", "礼", 3], ["輪", "輸", 3], ["綱", "網", 3], ["栗", "粟", 3], ["侍", "待", 3], ["幸", "辛", 3], ["己", "巳", 3], ["険", "検", 3], ["検", "験", 3], ["績", "積", 3], ["微", "徴", 3], ["復", "複", 3], ["側", "測", 3], ["帳", "張", 3], ["博", "薄", 3], ["憶", "億", 3], ["識", "織", 3], ["講", "購", 3], ["幣", "弊", 3], ["壁", "璧", 3], ["惜", "借", 3], ["季", "李", 3], ["崇", "祟", 3], ["撤", "徹", 3], ["遣", "遺", 3], ["候", "侯", 3], ["恨", "根", 3], ["析", "折", 3], ["斥", "斤", 3], ["慢", "漫", 3], ["衰", "哀", 3], ["迫", "追", 3], ["暑", "署", 3], ["墓", "幕", 3], ["浅", "残", 3]],
    num: [["3", "8", 1], ["1", "7", 1], ["6", "9", 1], ["5", "6", 2], ["0", "8", 2], ["6", "8", 2], ["E", "F", 2], ["O", "Q", 2], ["b", "d", 3], ["p", "q", 3], ["m", "n", 2], ["C", "G", 3]]
  };
  var CHK = [{ id: "mix", name: "まぜる" }, { id: "hira", name: "ひらがな" }, { id: "kata", name: "カタカナ" }, { id: "kan", name: "漢字" }, { id: "num", name: "数字・英字" }];
  var CHALL = ""; Object.keys(CH).forEach(function (k) { CH[k].forEach(function (p) { CHALL += p[0] + p[1]; }); });
  function genChigau(lv, R, o) {
    var c = { "1": [8, 6], "2": [10, 8], "3": [12, 10] }[lv], k = (o && o.ch) || "mix", L = +lv, pool = [];
    (k === "mix" ? Object.keys(CH) : [k]).forEach(function (kk) { (CH[kk] || CH.kan).forEach(function (p) { if (p[2] === L || (L === 1 && p[2] === 1) || (p[2] < L && R() < .35)) pool.push(p); }); });
    if (pool.length < 3) (CH[k] || CH.kan).forEach(function (p) { if (p[2] <= L) pool.push(p); });
    var ps = R.shuffle(pool).slice(0, 2), out = [];
    ps.forEach(function (p) { var sw = R() < .3; out.push({ m: sw ? p[1] : p[0], o: sw ? p[0] : p[1], at: R.int(0, c[0] * c[1] - 1) }); });
    return { cols: c[0], rows: c[1], ps: out };
  }
  function drawChigau(x, d, ans) {
    var areaH = 700, cs = Math.min(1180 / d.cols, (areaH - 20) / d.rows), gw = cs * d.cols;
    d.ps.forEach(function (p, k) {
      var ox = (W - gw) / 2 + 20, oy = 420 + k * (areaH + 70);
      numCircle(x, ox - 50, oy + 20, k + 1, 28);
      x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 " + Math.round(cs * .62) + "px " + FONT;
      for (var i = 0; i < d.cols * d.rows; i++) x.fillText(i === p.at ? p.o : p.m, ox + (i % d.cols + .5) * cs, oy + (Math.floor(i / d.cols) + .5) * cs + 2);
      if (ans) { x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.arc(ox + (p.at % d.cols + .5) * cs, oy + (Math.floor(p.at / d.cols) + .5) * cs, cs * .5, 0, Math.PI * 2); x.stroke(); }
      x.textAlign = "left";
    });
  }

  /* ---------- 時計クイズ ---------- */
  function genTokei(lv, R) {
    var a = [], seen = {};
    while (a.length < 6) { var h = R.int(1, 12), m = lv === "1" ? R.pick([0, 30]) : lv === "2" ? R.int(0, 11) * 5 : R.int(0, 59), k = h + ":" + m; if (seen[k]) continue; seen[k] = 1; a.push([h, m]); }
    return { a: a };
  }
  function clock(x, cx, cy, r, h, m) {
    x.lineWidth = 7; x.strokeStyle = "#111"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
    for (var i = 0; i < 60; i++) { var a = i / 60 * Math.PI * 2, l = i % 5 ? r * .05 : r * .1; x.lineWidth = i % 5 ? 2 : 4; x.beginPath(); x.moveTo(cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6)); x.lineTo(cx + Math.sin(a) * (r - 6 - l), cy - Math.cos(a) * (r - 6 - l)); x.stroke(); }
    x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 " + Math.round(r * .2) + "px " + FONT;
    for (var j = 1; j <= 12; j++) { var b = j / 12 * Math.PI * 2; x.fillText(String(j), cx + Math.sin(b) * r * .74, cy - Math.cos(b) * r * .74 + 2); }
    var ha = ((h % 12) + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2;
    x.lineCap = "round"; x.lineWidth = 14; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(ha) * r * .48, cy - Math.cos(ha) * r * .48); x.stroke();
    x.lineWidth = 8; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(ma) * r * .78, cy - Math.cos(ma) * r * .78); x.stroke(); x.lineCap = "butt";
    x.beginPath(); x.arc(cx, cy, 12, 0, Math.PI * 2); x.fill(); x.textAlign = "left";
  }
  function drawTokei(x, d, ans) {
    d.a.forEach(function (t, i) {
      var col = i % 2, row = Math.floor(i / 2), cx = 380 + col * 660, cy = 590 + row * 480, r = 175;
      numCircle(x, cx - r - 30, cy - r + 10, i + 1, 28);
      clock(x, cx, cy, r, t[0], t[1]);
      ansBox(x, cx - 150, cy + r + 75, 300, 92, ans ? t[0] + "時" + (t[1] ? t[1] + "分" : "") : null, 44);
    });
  }

  /* ---------- お買い物計算 ---------- */
  var ITEMS = [["パン", 120, 220], ["ぎゅうにゅう", 150, 250], ["みかん", 40, 80], ["たまご", 180, 280], ["おかし", 60, 150], ["ジュース", 100, 160], ["りんご", 80, 200], ["とうふ", 50, 120], ["だいこん", 120, 200], ["おにぎり", 110, 180], ["コロッケ", 60, 120], ["お茶", 100, 160], ["バナナ", 120, 240], ["あんぱん", 100, 160], ["かまぼこ", 150, 300], ["納豆", 80, 130]];
  function price(R, it, step) { var lo = Math.ceil(it[1] / step), hi = Math.floor(it[2] / step); return R.int(lo, hi) * step; }
  function genOkaimono(lv, R) {
    var step = lv === "1" ? 10 : lv === "2" ? 10 : 5, kinds = lv === "1" ? ["add", "chg", "add", "chg"] : lv === "2" ? ["add", "chg", "mul", "mul2", "half"] : ["mul2", "chgmul", "add3", "half", "chg", "mul"];
    var out = [], seen = {}, g = 0;
    while (out.length < 8 && g++ < 500) {
      var k = kinds[out.length % kinds.length], a = R.pick(ITEMS), b = R.pick(ITEMS), c = R.pick(ITEMS); if (a === b || b === c || a === c) continue;
      var pa = price(R, a, step), pb = price(R, b, step), pc = price(R, c, step), q, ans, n = R.int(2, lv === "3" ? 5 : 4), m;
      if (k === "add") { q = a[0] + pa + "円と " + b[0] + pb + "円で？"; ans = pa + pb; }
      else if (k === "add3") { q = a[0] + pa + "円と " + b[0] + pb + "円と " + c[0] + pc + "円で？"; ans = pa + pb + pc; }
      else if (k === "chg") { m = pa + pb > 1000 ? 2000 : pa + pb > 500 ? 1000 : R.pick([500, 1000]); q = m + "円で " + a[0] + pa + "円と " + b[0] + pb + "円を買うと、おつりは？"; ans = m - pa - pb; if (lv === "1") { m = pa > 500 ? 1000 : 500; q = m + "円で " + a[0] + pa + "円を買うと、おつりは？"; ans = m - pa; } }
      else if (k === "mul") { q = a[0] + pa + "円を " + n + "こ買うと？"; ans = pa * n; }
      else if (k === "mul2") { q = a[0] + pa + "円を " + n + "こと " + b[0] + pb + "円で？"; ans = pa * n + pb; }
      else if (k === "chgmul") { m = pa * n > 1000 ? 2000 : 1000; q = m + "円で " + a[0] + pa + "円を " + n + "こ買うと、おつりは？"; ans = m - pa * n; }
      else { var p2 = Math.round(pa * 2 / 20) * 20; q = a[0] + p2 + "円を 半額で買うと？"; ans = p2 / 2; }
      if (ans <= 0 || seen[q]) continue; seen[q] = 1; out.push({ q: q, a: ans + "円" });
    }
    return { r: out };
  }

  /* ---------- 時間の計算 ---------- */
  function hm(t) { t = ((t % 720) + 720) % 720; var h = Math.floor(t / 60), m = t % 60; return (h === 0 ? 12 : h) + "時" + (m ? m + "分" : ""); }
  function hmFull(t) { t = ((t % 720) + 720) % 720; var h = Math.floor(t / 60), m = t % 60; return (h === 0 ? 12 : h) + "時" + (m ? m + "分" : ""); }
  function durTxt(d) { var h = Math.floor(d / 60), m = d % 60; return (h ? h + "時間" : "") + (m ? m + "分" : ""); }
  function genJikan(lv, R) {
    var out = [], seen = {}, g = 0;
    while (out.length < 8 && g++ < 500) {
      var st = (R.int(1, 12) % 12) * 60 + (lv === "1" ? R.pick([0, 30]) : R.int(0, 11) * 5), d;
      if (lv === "1") d = R.pick([60, 120, 180, 240, 30]); else if (lv === "2") d = R.pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 90, 120]); else d = R.int(1, 3) * 60 + R.int(1, 11) * 5;
      var back = lv !== "1" && R() < .35, q = hmFull(st) + "の " + durTxt(d) + (back ? "前" : "後") + "は？", a = hm(st + (back ? -d : d));
      if (seen[q]) continue; seen[q] = 1; out.push({ q: q, a: a });
    }
    return { r: out };
  }

  /* ---------- カレンダー計算 ---------- */
  var WD = ["日", "月", "火", "水", "木", "金", "土"], ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function addDays(M, D, n) { D += n; while (D > ML[M - 1]) { D -= ML[M - 1]; M = M % 12 + 1; } while (D < 1) { M = M === 1 ? 12 : M - 1; D += ML[M - 1]; } return [M, D]; }
  function genCal(lv, R) {
    var out = [], seen = {}, g = 0, kinds = lv === "1" ? ["wa", "wa", "wb"] : lv === "2" ? ["wa", "wb", "da", "m1"] : ["wa", "da", "db", "m1", "wk"];
    while (out.length < 8 && g++ < 500) {
      var k = kinds[out.length % kinds.length], w = R.int(0, 6), q, a, M = R.int(1, 12), D, n, r;
      if (k === "wa") { n = lv === "1" ? R.int(1, 6) : R.int(2, 20); q = "今日は" + WD[w] + "曜日。" + n + "日後は何曜日？"; a = WD[(w + n) % 7] + "曜日"; }
      else if (k === "wb") { n = lv === "1" ? R.int(1, 6) : R.int(2, 15); q = "今日は" + WD[w] + "曜日。" + n + "日前は何曜日？"; a = WD[((w - n) % 7 + 7) % 7] + "曜日"; }
      else if (k === "da") { D = R.int(1, ML[M - 1]); n = lv === "2" ? R.int(2, 10) : R.int(5, 25); r = addDays(M, D, n); if (lv === "2" && r[0] !== M) continue; q = M + "月" + D + "日の " + n + "日後は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      else if (k === "db") { D = R.int(1, ML[M - 1]); n = R.int(3, 20); r = addDays(M, D, -n); q = M + "月" + D + "日の " + n + "日前は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      else if (k === "m1") { D = R.int(5, ML[M - 1]); q = M + "月1日が" + WD[w] + "曜日。" + M + "月" + D + "日は何曜日？"; a = WD[(w + D - 1) % 7] + "曜日"; }
      else { D = R.int(1, ML[M - 1]); n = R.int(1, 3); r = addDays(M, D, n * 7); q = "今日は" + M + "月" + D + "日。" + n + "週間後は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      if (seen[q]) continue; seen[q] = 1; out.push({ q: q, a: a });
    }
    return { r: out };
  }

  /* ---------- 数の並び ---------- */
  function seq(lv, R) {
    var t = [], s, d;
    if (lv === "1") { d = R.pick([1, 2, 5, 10]); s = R.int(1, 20); if (R() < .3) { s = s + d * 6; d = -d; } }
    else if (lv === "2") { d = R.pick([3, 4, 6, 7, 8, 9, 11, 12, 15, 20, 25, 50]); s = R.int(1, 60); if (R() < .4) { s = s + d * 6; d = -d; } }
    else {
      var k = R.int(0, 3);
      if (k === 0) { s = R.int(1, 5); for (var i = 0; i < 5; i++) t.push(s * Math.pow(2, i)); return t; }
      if (k === 1) { s = R.int(1, 3); for (var j = 0; j < 5; j++) t.push(s * Math.pow(3, j)); return t; }
      if (k === 2) { s = R.int(1, 10); var st = R.int(1, 3); t.push(s); for (var u = 0; u < 4; u++) t.push(t[u] + st + u); return t; }
      d = R.pick([13, 17, 25, 50, 75, 125]); s = R.int(10, 200); if (R() < .4) { s = s + d * 6; d = -d; }
    }
    for (var z = 0; z < 5; z++) t.push(s + d * z); return t;
  }
  function genNarabi(lv, R, hole) {
    var out = [], seen = {}, g = 0;
    while (out.length < 8 && g++ < 500) { var t = seq(lv, R); if (t.some(function (v) { return v < 0; })) continue; var k = t.join(); if (seen[k]) continue; seen[k] = 1; out.push({ t: t, h: hole ? R.int(0, 4) : 4 }); }
    return { r: out };
  }
  function drawNarabi(x, d, ans) {
    var top = 440, gap = 180;
    d.r.forEach(function (r, i) {
      var y = top + i * gap; numCircle(x, 110, y, i + 1);
      var cx = 200, bw = 170, f = 46; x.textBaseline = "middle";
      r.t.forEach(function (v, j) {
        if (j) { x.fillStyle = "#111"; x.font = "700 " + f + "px " + FONT; x.fillText("、", cx, y + 6); cx += 56; }
        if (j === r.h) { ansBox(x, cx, y, bw, 96, ans ? String(v) : null, 44); cx += bw; }
        else { x.fillStyle = "#111"; x.font = "700 " + f + "px " + FONT; x.textAlign = "center"; x.fillText(String(v), cx + bw / 2, y + 2); x.textAlign = "left"; cx += bw; }
      });
    });
  }

  /* ---------- 数字探し ---------- */
  function genSuuji(lv, R) {
    var N = { "1": 30, "2": 50, "3": 80 }[lv], pts = [], md = { "1": 150, "2": 118, "3": 92 }[lv], g = 0;
    while (pts.length < N && g++ < 40000) {
      var px = R.int(150, 1270), py = R.int(420, 1870), ok = true;
      for (var i = 0; i < pts.length; i++) { var dx = pts[i][0] - px, dy = pts[i][1] - py; if (dx * dx + dy * dy < md * md) { ok = false; break; } }
      if (ok) pts.push([px, py, R.int(0, 2)]);
    }
    if (pts.length < N) return genSuuji(lv, rng(Math.floor(R() * 1e9)));
    return { N: N, p: pts };
  }
  function drawSuuji(x, d, ans) {
    var sz = d.N > 60 ? [34, 42, 52] : [38, 50, 62];
    if (ans) { x.strokeStyle = "rgba(215,38,46,.55)"; x.lineWidth = 4; x.beginPath(); d.p.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); }
    x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle";
    d.p.forEach(function (p, i) { x.font = "700 " + sz[p[2]] + "px " + FONT; x.fillText(String(i + 1), p[0], p[1]); });
    x.textAlign = "left";
  }


  /* ---------- ことば作り（並んだひらがなを1回ずつ使って言葉を作る） ---------- */
  var KW = "いぬ ねこ うし うま とり さる くま しか たぬき きつね うさぎ かめ かに たこ いか えび さかな くじら いるか からす すずめ はと つる かも あひる ひつじ やぎ ぶた ねずみ りす へび かえる とんぼ せみ はち あり あめ ゆき かぜ くも そら うみ やま かわ いけ もり はな くさ いし すな つき ほし にじ なみ しま たき さか みち はし さくら うめ きく ばら ゆり つばき すみれ あさがお ひまわり すいせん りんご みかん かき なし ぶどう いちご すいか めろん れもん くり うり なす かぶ ねぎ いも まめ ごま のり こめ もち たまご にく さけ たい あじ さば いわし さんま ぶり うなぎ すし そば うどん みそ しお さとう だんご おかし せんべい かれい てんぷら おでん おにぎり ごはん みそしる なべ からあげ やきとり さしみ つけもの うめぼし たくあん とうふ いす つくえ かさ かばん くつ ぼうし めがね とけい はさみ のこぎり かなづち くし かがみ たんす ふとん まくら まど とびら かべ やね にわ いえ へや だいどころ ふろ おけ かま さら わん ゆのみ やかん ほうき ぞうきん ろうそく うちわ せんす てぬぐい たおる ふね くるま ばす ひこうき えき みせ まち むら はたけ たんぼ おてら こうえん あし くち かお あたま かた うで ゆび ひざ せなか おなか かみ ひげ あか あお しろ くろ きいろ みどり むらさき はる なつ あき ふゆ あさ ひる よる ゆうひ あさひ おや こども まご あに あね いもうと そふ そぼ ともだち うた おどり えほん てがみ はがき ほん ふで すみ えんぴつ こま まり けんだま おはじき すごろく かるた ごいし まつり はなび おみこし たいこ ふえ ぼんおどり ひなまつり こいのぼり おつきみ もちつき おせち かどまつ かいもの さんぽ ひるね おふろ たび うみべ みず おゆ こおり かさね たね のこ あい いと うそ えさ おか かね きた くに けむり こい こえ こし こな さい さと しも すき せき そと たけ たな ちず ちえ つな つの つめ てら とし なか にし ぬの ねつ のど はこ はた はら ひと ふた へそ ほね まえ みなと むね もの やど ゆめ よこ わた わな いた うら おに かい きぬ けいと こけ さお しかく すいとう たから つくし てまり なわ にもつ ぬりえ はかま ひもの ふくろ ほたる まつ めだか もみじ やなぎ ゆかた わかめ あしか いなか えのぐ おまつり かたな きのこ こたつ しめなわ すもう たけのこ ちくわ つみき てぶくろ なまこ ぬかみそ のはら ひのき ふうりん へちま まきもの みのむし むかし めいし やきいも ゆでたまご よもぎ わらび".split(" ");
  var DAK = "がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
  var KFREQ = null;
  function genKotoba(l, R) {
    // 3文字以上の言葉だけ数える。作れる数が多すぎず少なすぎない組み合わせを選ぶ
    var N = { 1: 10, 2: 9, 3: 8 }[l] || 9, lo = { 1: 10, 2: 8, 3: 6 }[l] || 8, hi = { 1: 16, 2: 11, 3: 8 }[l] || 11;
    if (!KFREQ) { KFREQ = {}; KW.forEach(function (w) { for (var i = 0; i < w.length; i++) KFREQ[w[i]] = (KFREQ[w[i]] || 0) + 1; }); }
    var pool = []; Object.keys(KFREQ).forEach(function (c) { if (DAK.indexOf(c) < 0) for (var k = 0; k < KFREQ[c]; k++) pool.push(c); });
    var best = null;
    for (var tr = 0; tr < 600; tr++) {
      var set = {}, n = 0, dk = 0;
      var add = function (c) { if (set[c]) return true; if (DAK.indexOf(c) >= 0) { if (dk >= 1) return false; dk++; } set[c] = 1; n++; return true; };
      var seeds = KW.filter(function (w) { return w.length >= 3; });
      for (var s = 0; s < 3 && n < N; s++) {
        var w = R.pick(seeds), cs = w.split("").filter(function (c) { return !set[c]; });
        if (n + cs.length > N) continue;
        var ok = true, save = JSON.stringify(set), sn = n, sd = dk;
        cs.forEach(function (c) { if (!add(c)) ok = false; });
        if (!ok) { set = JSON.parse(save); n = sn; dk = sd; }
      }
      var guard = 0; while (n < N && guard++ < 200) add(R.pick(pool));
      var hit = KW.filter(function (w) { if (w.length < 3) return false; for (var i = 0; i < w.length; i++) if (!set[w[i]]) return false; return true; });
      var sc = hit.length < lo ? hit.length - lo : hit.length > hi ? hi - hit.length : 1;
      if (!best || sc > best.sc) best = { set: Object.keys(set), hit: hit, sc: sc };
      if (sc === 1) break;
    }
    var letters = R.shuffle(best.set.slice());
    var ex = best.hit.slice().sort(function (a, b) { return b.length - a.length || (a < b ? -1 : 1); });
    return { L: letters, ex: ex };
  }
  function drawKotoba(x, d, ans) {
    var n = d.L.length, cols = Math.ceil(n / 2), tile = Math.min(150, Math.floor((W - 240) / cols) - 16), gap = 16, tw = cols * tile + (cols - 1) * gap, x0 = (W - tw) / 2;
    x.textAlign = "center"; x.textBaseline = "middle";
    d.L.forEach(function (c, i) {
      var r = Math.floor(i / cols), k = i % cols, rowN = r ? n - cols : cols, ox = (W - (rowN * tile + (rowN - 1) * gap)) / 2;
      var bx = ox + k * (tile + gap), by = 420 + r * (tile + gap);
      x.fillStyle = "#fff8ec"; x.fillRect(bx, by, tile, tile); x.lineWidth = 4; x.strokeStyle = "#111"; x.strokeRect(bx, by, tile, tile);
      x.fillStyle = "#111"; x.font = "700 " + Math.round(tile * .62) + "px " + FONT; x.fillText(c, bx + tile / 2, by + tile / 2 + 4);
    });
    x.textAlign = "left";
    var top = 420 + 2 * (tile + gap) + 90, bw = 520, bh = 130, rowGap = (H - 260 - top) / 3;
    for (var i = 0; i < 6; i++) {
      var c = i % 2, r = Math.floor(i / 2), cx = c ? W / 2 + 60 : 150, cy = top + rowGap * r + rowGap / 2;
      numCircle(x, cx, cy, i + 1); ansBox(x, cx + 50, cy, bw, bh, ans ? (d.ex[i] || "") : null, 54);
    }
    if (ans && d.ex.length > 6) {
      var more = d.ex.slice(6, 30).join("・"); x.fillStyle = RED; x.textBaseline = "alphabetic";
      var f = fitText(x, "ほかにも：" + more, W - 200, 32); x.font = "700 " + f + "px " + FONT;
      // 長いときは2行に
      var s = "ほかにも：" + more;
      if (x.measureText(s).width > W - 200) { var h = Math.ceil(s.length / 2); x.fillText(s.slice(0, h), 100, H - 150); x.fillText(s.slice(h), 100, H - 105); }
      else x.fillText(s, 100, H - 120);
      x.fillStyle = "#111";
    }
  }

  var LV3 = [{ id: "1", name: "初級" }, { id: "2", name: "中級" }, { id: "3", name: "上級" }];
  var TYPES = [
    { id: "tenzu", name: "点図形", fresh: 1, lv: LV3, gen: genTenzu, draw: drawTenzu, ins: "▶左の見本と同じ形を、右の点をつないで写しましょう。" },
    { id: "meiro", name: "迷路", fresh: 1, lv: LV3, gen: genMeiro, draw: drawMeiro, ins: "▶スタートからゴールまで、線でたどりましょう。" },
    { id: "sudoku", name: "ミニ数独", fresh: 1, lv: [{ id: "1", name: "4×4" }, { id: "2", name: "6×6" }, { id: "3", name: "6×6 上級" }], gen: genSudoku, draw: drawSudoku, ins: ["▶たて・よこ・太線の囲みの中に、同じ数字が入らないように", "　空いているマスに数字を入れましょう。"], tt: function (l) { return "ミニ数独 " + l.name; } },
    { id: "kigou", name: "記号さがし", lv: LV3, gen: genKigou, draw: drawKigou, ins: function () { return ""; }, insD: function (d) { var g = SYM[d.k[d.t]]; return ["▶下の中から「" + g + "」をさがして○でかこみましょう。", "　「" + g + "」はいくつありましたか？右下の枠に書きましょう。"]; } },
    { id: "kigoujo", name: "記号さがし 上級", lv: [{ id: "1", name: "かんたん" }, { id: "2", name: "ふつう" }, { id: "3", name: "むずかしい" }], gen: genKigouJ, draw: drawKigouJ, ins: ["▶下の記号の数をかぞえて、それぞれの枠に書きましょう。", "　その数を使って、計算もしてみましょう。"] },
    { id: "juu", name: "足した数さがし", fresh: 1, lv: [{ id: "1", name: "6×6" }, { id: "2", name: "8×8" }, { id: "3", name: "10×10" }], opts: [{ id: "sum", name: "足して", items: SUMS }, { id: "dir", name: "となりの向き", items: DIRS }], gen: genJuu, draw: drawJuu, ins: function (o) { return ["▶となり合う2つの数（" + ((o && o.dir) === "all" ? "たて・よこ・ななめ" : "たて・よこ") + "）で、足して" + ((o && o.sum) || 10) + "になる組を", "　○で囲みましょう。"]; }, tt: function (l, o) { return "足した数さがし（足して" + ((o && o.sum) || 10) + "）"; } },
    { id: "chigau", name: "違う文字さがし", fresh: 1, lv: LV3, opts: [{ id: "ch", name: "文字の種類", items: CHK }], gen: genChigau, draw: drawChigau, ins: "▶1つだけ違う文字があります。見つけて○で囲みましょう。" },
    { id: "kotoba", name: "ことば作り", fresh: 1, lv: [{ id: "1", name: "初級（10文字）" }, { id: "2", name: "中級（9文字）" }, { id: "3", name: "上級（8文字）" }], gen: genKotoba, draw: drawKotoba, ins: ["▶上のひらがなを使って、3文字以上の言葉を6つ作りましょう。", "　1つの言葉の中で、同じ字は1回ずつしか使えません。"], tt: function (l) { return "ことば作り " + l.name.replace(/（.*/, ""); } },
    { id: "tokei", name: "時計クイズ", lv: LV3, gen: genTokei, draw: drawTokei, ins: "▶何時何分か、時計の下に書きましょう。" },
    { id: "okaimono", name: "お買い物計算", lv: LV3, gen: genOkaimono, draw: function (x, d, a) { textRows(x, d.r, a, 230); }, ins: "▶いくらになるか、右の枠に書きましょう。" },
    { id: "jikan", name: "時間の計算", lv: LV3, gen: genJikan, draw: function (x, d, a) { textRows(x, d.r, a, 260); }, ins: "▶何時何分になるか、右の枠に書きましょう。" },
    { id: "cal", name: "カレンダー計算", lv: LV3, gen: genCal, draw: function (x, d, a) { textRows(x, d.r, a, 260); }, ins: "▶答えを右の枠に書きましょう。" },
    { id: "tsugi", name: "数の並び 次は何?", lv: LV3, gen: function (l, R) { return genNarabi(l, R, false); }, draw: drawNarabi, ins: "▶きまりを見つけて、□に入る数を書きましょう。" },
    { id: "ana", name: "数の並び 穴あき", lv: LV3, gen: function (l, R) { return genNarabi(l, R, true); }, draw: drawNarabi, ins: "▶きまりを見つけて、□に入る数を書きましょう。" },
    { id: "suuji", name: "数字探し", lv: [{ id: "1", name: "1〜30" }, { id: "2", name: "1〜50" }, { id: "3", name: "1〜80" }], gen: genSuuji, draw: drawSuuji, noAns: 1, ins: "▶1から順番に、数字を指でたどりましょう。", tt: function (l) { return "数字探し " + l.name; } }
  ];
  function type(id) { return TYPES.find(function (t) { return t.id === id; }) || TYPES[0]; }
  function lvOf(t, id) { return t.lv.find(function (l) { return l.id === id; }) || t.lv[0]; }
  function opt(t, os) {
    var o = {}, parts = String(os || "").split("-");
    (t.opts || []).forEach(function (g, i) { var v = parts[i]; o[g.id] = g.items.some(function (it) { return it.id === v; }) ? v : g.items[0].id; });
    return o;
  }
  function optStr(t, o) { return (t.opts || []).map(function (g) { return (o && o[g.id]) || g.items[0].id; }).join("-"); }
  function describe(tid, lid, os) {
    var t = type(tid), l = lvOf(t, lid), o = opt(t, os), parts = [(tid === "juu" ? "マス" : "難しさ") + "：" + l.name];
    (t.opts || []).forEach(function (g) { var it = g.items.find(function (i) { return i.id === o[g.id]; }); parts.push(g.name + "：" + (it ? it.name : "")); });
    return t.name + "（" + parts.join("・") + "）";
  }
  function title(tid, lid, os) { var t = type(tid), l = lvOf(t, lid); return t.tt ? t.tt(l, opt(t, os)) : t.name + "（" + l.name + "）"; }
  function make(tid, lid, seed, os) { var t = type(tid); return t.gen(lvOf(t, lid).id, rng(seed), opt(t, os)); }
  function draw(cv, o) {
    var SC = o.scale || 2, t = type(o.t); cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
    var x = cv.getContext("2d"); x.setTransform(SC, 0, 0, SC, 0, 0);
    var d = o.data || make(o.t, o.lv, o.seed, o.o);
    header(x, title(o.t, o.lv, o.o), o.ans, t.insD ? t.insD(d) : typeof t.ins === "function" ? t.ins(opt(t, o.o)) : t.ins); t.draw(x, d, o.ans); foot(x);
  }
  var jp = null;
  function loadPdf() { return jp || (jp = new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = function () { res(window.jspdf.jsPDF); }; s.onerror = rej; document.head.appendChild(s); })); }
  function pdf(o) {
    return ready().then(loadPdf).then(function (P) {
      var d = new P({ orientation: "p", unit: "mm", format: "a4" }), data = make(o.t, o.lv, o.seed, o.o);
      (type(o.t).noAns ? [false] : o.mode === "q" ? [false] : o.mode === "a" ? [true] : [false, true]).forEach(function (a, i) { var c = document.createElement("canvas"); draw(c, { t: o.t, lv: o.lv, seed: o.seed, o: o.o, data: data, ans: a }); if (i) d.addPage("a4", "p"); d.addImage(c.toDataURL("image/jpeg", .92), "JPEG", 0, 0, 210, 297); });
      return d;
    });
  }
  window.NG = { TYPES: TYPES, type: type, title: title, describe: describe, make: make, opt: opt, optStr: optStr, draw: draw, pdf: pdf, ready: ready, rng: rng, _: { sdkSolve: sdkSolve, mazePath: mazePath, juuPairs: juuPairs } };
})();

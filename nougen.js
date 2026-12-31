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
      pics.decode ? pics.decode().catch(function () {}) : Promise.resolve(),
      document.fonts ? Promise.all([
        document.fonts.load('700 48px "Noto Sans JP"', "0123456789時分何円曜日月火水木金土答え点図形迷路数独記号文字探し並びスタートゴール見本大犬木本日目ぬめわれはほ田由末未土士シツソン人入ねパン" + GJ.join("") + DK1 + HD1 + "゛゜→←↑↓「」からつ年以降前偶奇数けたわりきれる足すヒント誕生さんのお誕生日は（）ことわざ季節の言葉食べもの花例入っていませんカレンダーいちばん上段下週間後同じ中です" + Object.keys(AW).map(function (k) { return AW[k].replace(/[|\n]/g, ""); }).join("")),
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
    kata: [["ア", "マ", 1], ["コ", "ユ", 1], ["ナ", "メ", 1], ["ウ", "ワ", 2], ["ク", "タ", 2], ["ケ", "ク", 2], ["ス", "ヌ", 2], ["セ", "ヤ", 2], ["チ", "テ", 2], ["フ", "ワ", 2], ["ノ", "メ", 1], ["ヒ", "ビ", 3], ["ハ", "パ", 3], ["シ", "ツ", 3], ["ソ", "ン", 3], ["ン", "ソ", 3], ["ツ", "シ", 3], ["ホ", "ボ", 3]],
    kan: [["大", "犬", 1], ["木", "本", 1], ["日", "目", 1], ["王", "玉", 1], ["田", "由", 1], ["白", "百", 1], ["自", "白", 1], ["大", "太", 1], ["王", "主", 1], ["小", "少", 1], ["子", "字", 1], ["米", "来", 1], ["生", "牛", 1], ["母", "毎", 1], ["犬", "太", 1], ["目", "自", 1], ["上", "止", 1], ["日", "旧", 1], ["子", "了", 1], ["毛", "手", 1], ["十", "千", 1], ["川", "州", 1], ["土", "工", 1], ["人", "入", 2], ["右", "石", 2], ["天", "夫", 2], ["刀", "力", 2], ["牛", "午", 2], ["土", "士", 2], ["末", "未", 2], ["干", "千", 2], ["矢", "失", 2], ["貝", "見", 2], ["休", "体", 2], ["問", "間", 2], ["待", "持", 2], ["今", "令", 2], ["田", "甲", 2], ["由", "申", 2], ["甲", "申", 2], ["気", "汽", 2], ["区", "匹", 2], ["爪", "瓜", 2], ["東", "束", 2], ["束", "来", 2], ["雪", "雷", 2], ["宇", "字", 2], ["官", "宮", 2], ["鳴", "鳥", 2], ["鳥", "島", 2], ["列", "例", 2], ["低", "底", 2], ["刃", "刀", 2], ["丸", "九", 2], ["夫", "失", 2], ["牧", "枚", 2], ["材", "村", 2], ["姉", "妹", 2], ["苦", "若", 2], ["清", "晴", 2], ["情", "晴", 2], ["拾", "捨", 2], ["抜", "技", 2], ["線", "綿", 2], ["練", "錬", 2], ["治", "始", 2], ["低", "抵", 2], ["住", "往", 3], ["鳥", "烏", 3], ["札", "礼", 3], ["輪", "輸", 3], ["綱", "網", 3], ["侍", "待", 3], ["幸", "辛", 3], ["険", "検", 3], ["検", "験", 3], ["績", "積", 3], ["微", "徴", 3], ["復", "複", 3], ["側", "測", 3], ["帳", "張", 3], ["博", "薄", 3], ["憶", "億", 3], ["識", "織", 3], ["講", "購", 3], ["惜", "借", 3], ["季", "李", 3], ["遣", "遺", 3], ["恨", "根", 3], ["析", "折", 3], ["慢", "漫", 3], ["衰", "哀", 3], ["迫", "追", 3], ["暑", "署", 3], ["墓", "幕", 3], ["浅", "残", 3]],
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
      var k = kinds[out.length % kinds.length], w = R.int(0, 6), q, a, M = R.int(1, 12), D, n, r = null;
      if (k === "wa") { n = lv === "1" ? R.int(1, 6) : R.int(2, 20); q = "今日は" + WD[w] + "曜日。" + n + "日後は何曜日？"; a = WD[(w + n) % 7] + "曜日"; }
      else if (k === "wb") { n = lv === "1" ? R.int(1, 6) : R.int(2, 15); q = "今日は" + WD[w] + "曜日。" + n + "日前は何曜日？"; a = WD[((w - n) % 7 + 7) % 7] + "曜日"; }
      else if (k === "da") { D = R.int(1, ML[M - 1]); n = lv === "2" ? R.int(2, 10) : R.int(5, 25); r = addDays(M, D, n); if (lv === "2" && r[0] !== M) continue; q = M + "月" + D + "日の " + n + "日後は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      else if (k === "db") { D = R.int(1, ML[M - 1]); n = R.int(3, 20); r = addDays(M, D, -n); q = M + "月" + D + "日の " + n + "日前は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      else if (k === "m1") { D = R.int(5, ML[M - 1]); q = M + "月1日が" + WD[w] + "曜日。" + M + "月" + D + "日は何曜日？"; a = WD[(w + D - 1) % 7] + "曜日"; }
      else { D = R.int(1, ML[M - 1]); n = R.int(1, 3); r = addDays(M, D, n * 7); q = "今日は" + M + "月" + D + "日。" + n + "週間後は 何月何日？"; a = r[0] + "月" + r[1] + "日"; }
      if (r && r[0] !== M && (M === 2 || r[0] === 2)) continue;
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
  var KW = "いぬ ねこ うし うま とり さる くま しか たぬき きつね うさぎ かめ かに たこ いか えび さかな くじら いるか からす すずめ はと つる かも あひる ひつじ やぎ ぶた ねずみ りす へび かえる とんぼ せみ はち あり あめ ゆき かぜ くも そら うみ やま かわ いけ もり はな くさ いし すな つき ほし にじ なみ しま たき さか みち はし さくら うめ きく ばら ゆり つばき すみれ あさがお ひまわり すいせん りんご みかん かき なし ぶどう いちご すいか れもん くり うり なす かぶ ねぎ いも まめ ごま のり こめ もち たまご にく さけ たい あじ さば いわし さんま ぶり うなぎ すし そば うどん みそ しお さとう だんご おかし せんべい かれい てんぷら おでん おにぎり ごはん みそしる なべ からあげ やきとり さしみ つけもの うめぼし たくあん とうふ いす つくえ かさ かばん くつ ぼうし めがね とけい はさみ のこぎり かなづち くし かがみ たんす ふとん まくら まど とびら かべ やね にわ いえ へや だいどころ ふろ おけ かま さら わん ゆのみ やかん ほうき ぞうきん ろうそく うちわ せんす てぬぐい ふね くるま ひこうき えき みせ まち むら はたけ たんぼ おてら こうえん あし くち かお あたま かた うで ゆび ひざ せなか おなか かみ ひげ あか あお しろ くろ きいろ みどり むらさき はる なつ あき ふゆ あさ ひる よる ゆうひ あさひ おや こども まご あに あね いもうと そふ そぼ ともだち うた おどり えほん てがみ はがき ほん ふで すみ えんぴつ こま まり けんだま おはじき すごろく かるた ごいし まつり はなび おみこし たいこ ふえ ぼんおどり ひなまつり こいのぼり おつきみ もちつき おせち かどまつ かいもの さんぽ ひるね おふろ たび うみべ みず おゆ こおり たね あい いと うそ えさ おか かね きた くに けむり こい こえ こし こな さい さと しも すき せき そと たけ たな ちず ちえ つな つの つめ てら とし なか にし ぬの ねつ のど はこ はた はら ひと ふた へそ ほね まえ みなと むね もの やど ゆめ よこ わた わな いた うら おに かい きぬ けいと こけ さお しかく すいとう たから つくし てまり なわ にもつ ぬりえ はかま ひもの ふくろ ほたる まつ めだか もみじ やなぎ ゆかた わかめ あしか いなか えのぐ おまつり かたな きのこ こたつ しめなわ すもう たけのこ ちくわ つみき てぶくろ なまこ ぬかみそ のはら ひのき ふうりん へちま まきもの みのむし むかし めいし やきいも ゆでたまご よもぎ わらび".split(" ");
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

  var AW = {
    kw: "さるもきからおちる|猿も木から落ちる|名人でも失敗することがある\nねこのてもかりたい|猫の手も借りたい|とても忙しいこと\nいぬもあるけばぼうにあたる|犬も歩けば棒に当たる|出歩くと思わぬ幸運や災難にあう\nはなよりだんご|花より団子|見た目より実際に役立つものを選ぶ\nいしのうえにもさんねん|石の上にも三年|がまんして続ければ報われる\nいそがばまわれ|急がば回れ|急ぐときほど確実な方法をとるのがよい\nねこにこばん|猫に小判|値打ちがわからない人には役に立たない\nうまのみみにねんぶつ|馬の耳に念仏|いくら言っても効き目がない\nわらうかどにはふくきたる|笑う門には福来る|いつも笑っている家には幸せが来る\nちりもつもればやまとなる|塵も積もれば山となる|小さなことも積み重なれば大きくなる\nななころびやおき|七転び八起き|何度失敗しても立ち上がる\nはやおきはさんもんのとく|早起きは三文の徳|早起きするとよいことがある\nときはかねなり|時は金なり|時間はお金と同じくらい大切\nえびでたいをつる|えびで鯛を釣る|少しの元手で大きな得をする\nおににかなぼう|鬼に金棒|強い者がさらに強くなる\nたなからぼたもち|棚からぼた餅|思いがけない幸運\nなきつらにはち|泣き面に蜂|悪いことが重なる\nこうぼうもふでのあやまり|弘法も筆の誤り|名人でも失敗することがある\nのうあるたかはつめをかくす|能ある鷹は爪を隠す|実力のある人はそれを見せびらかさない\nいのなかのかわずたいかいをしらず|井の中の蛙大海を知らず|せまい世界にいて広い世界を知らない\nかえるのこはかえる|蛙の子は蛙|子は親に似る\nふくすいぼんにかえらず|覆水盆に返らず|一度したことは取り返しがつかない\nほとけのかおもさんど|仏の顔も三度|やさしい人も何度もされれば怒る\nくちはわざわいのもと|口は災いの元|うっかり言ったことが災いを招く\nみからでたさび|身から出たさび|自分の行いのせいで苦しむ\nころばぬさきのつえ|転ばぬ先の杖|失敗しないよう前もって用心する\nそなえあればうれいなし|備えあれば憂いなし|準備しておけば心配ない\nあんずるよりうむがやすし|案ずるより産むが易し|心配するより、やってみると案外たやすい\nらくあればくあり|楽あれば苦あり|楽なことのあとには苦しいこともある\nたびはみちづれよはなさけ|旅は道連れ世は情け|旅も世の中も、助け合いが大切\nとうだいもとくらし|灯台下暗し|身近なことはかえって気づきにくい\nわたるせけんにおにはなし|渡る世間に鬼はなし|世の中には親切な人もいる\nるいはともをよぶ|類は友を呼ぶ|似た者どうしは自然に集まる\nすめばみやこ|住めば都|住み慣れればどこでもよい所になる\nかほうはねてまて|果報は寝て待て|幸運はあせらず待つのがよい\nまてばかいろのひよりあり|待てば海路の日和あり|待っていればよい機会が来る\nまけるがかち|負けるが勝ち|相手に勝ちをゆずるほうが結局は得になる\nしらぬがほとけ|知らぬが仏|知らなければ平気でいられる\nいわぬがはな|言わぬが花|はっきり言わないほうがおもむきがある\nかめのこうよりとしのこう|亀の甲より年の功|年長者の経験は大切\nしたしきなかにもれいぎあり|親しき仲にも礼儀あり|仲がよくても礼儀は大切\nひとのふりみてわがふりなおせ|人のふり見て我がふり直せ|人の行いを見て自分を直す\nなさけはひとのためならず|情けは人のためならず|人への親切はめぐって自分に返ってくる\nでるくいはうたれる|出る杭は打たれる|目立つ人はねたまれやすい\nぜんはいそげ|善は急げ|よいことはすぐにやるのがよい\nせんどうおおくしてふねやまにのぼる|船頭多くして船山に上る|指図する人が多いとまとまらない\nうえにはうえがある|上には上がある|上を見ればきりがない\nにかいからめぐすり|二階から目薬|思うようにいかずもどかしい\nあばたもえくぼ|あばたもえくぼ|好きになると欠点もよく見える\nおびにみじかしたすきにながし|帯に短したすきに長し|中途半端で役に立たない\nはなにあらし|花に嵐|よいことにはじゃまが入りやすい\nこういんやのごとし|光陰矢のごとし|月日がたつのはとても早い\nあとのまつり|後の祭り|時機をのがして手おくれ\nいしばしをたたいてわたる|石橋をたたいて渡る|とても用心深い\nうおごころあればみずごころ|魚心あれば水心|相手の出方しだいでこちらも応じる\nおにのめにもなみだ|鬼の目にも涙|冷たい人にも情けはある\nかわいいこにはたびをさせよ|かわいい子には旅をさせよ|子どもには世の中の苦労をさせるほうがよい\nきをみてもりをみず|木を見て森を見ず|細かい所にとらわれて全体を見ない\nくさいものにふた|臭い物にふた|都合の悪いことを一時しのぎで隠す\nげいはみをたすける|芸は身を助ける|身につけた技がいざという時に役立つ\nころんでもただではおきない|転んでもただでは起きない|失敗しても何か得をしようとする\nさわらぬかみにたたりなし|さわらぬ神にたたりなし|関わらなければ災いを受けない\nじごくでほとけ|地獄で仏|苦しいときに思わぬ助けに会う\nたでくうむしもすきずき|たで食う虫も好き好き|人の好みはさまざま\nたつとりあとをにごさず|立つ鳥跡を濁さず|去るときはきれいに後始末をする\nつるはせんねんかめはまんねん|鶴は千年亀は万年|長生きでめでたいこと\nてんはにぶつをあたえず|天は二物を与えず|一人の人に多くの長所はない\nとおくのしんるいよりちかくのたにん|遠くの親類より近くの他人|いざという時は近所の人が頼りになる\nところかわればしなかわる|所変われば品変わる|土地によって風習がちがう\nとしよりのひやみず|年寄りの冷や水|お年寄りが年に合わない無理をすること\nながいものにはまかれろ|長い物には巻かれろ|力のある人には従ったほうが得\nにどあることはさんどある|二度あることは三度ある|同じことはくり返し起こる\nねみみにみず|寝耳に水|突然の知らせにおどろく\nねこをかぶる|猫をかぶる|本当の性格を隠しておとなしくする\nのどもとすぎればあつさをわすれる|喉元過ぎれば熱さを忘れる|苦しいことも過ぎれば忘れる\nはなをもたせる|花を持たせる|相手に手柄をゆずる\nひのないところにけむりはたたない|火のない所に煙は立たない|うわさには何かしら原因がある\nへたのよこずき|下手の横好き|下手なのにそのことが大好き\nまかぬたねははえぬ|まかぬ種は生えぬ|何もしなければよい結果は出ない\nめはくちほどにものをいう|目は口ほどに物を言う|目は言葉と同じくらい気持ちを伝える\nももくりさんねんかきはちねん|桃栗三年柿八年|何事も実を結ぶまで時間がかかる\nやけいしにみず|焼け石に水|少しの助けでは役に立たない\nやすものかいのぜにうしない|安物買いの銭失い|安物はかえって損をする\nゆだんたいてき|油断大敵|油断はいちばんの敵\nらいねんのことをいうとおにがわらう|来年のことを言うと鬼が笑う|先のことはわからない\nわたりにふね|渡りに船|ちょうどよい時に助けが来る\nあまだれいしをうがつ|雨垂れ石をうがつ|小さな努力も続ければ大きな成果になる\nえんのしたのちからもち|縁の下の力持ち|目立たない所で支える人\nおなじかまのめしをくう|同じ釜の飯を食う|生活を共にした親しい仲\nおぼれるものはわらをもつかむ|おぼれる者はわらをもつかむ|困った時は頼りないものにもすがる\nかねはてんかのまわりもの|金は天下の回り物|お金は人から人へめぐるもの\nきいてごくらくみてじごく|聞いて極楽見て地獄|話と実際は大ちがい\nけんえんのなか|犬猿の仲|とても仲が悪い\nこうかいさきにたたず|後悔先に立たず|済んだことは悔やんでも戻らない\nすてるかみあればひろうかみあり|捨てる神あれば拾う神あり|見捨てる人もいれば助ける人もいる\nせにはらはかえられぬ|背に腹はかえられぬ|大切なことのためには多少の損はしかたない\nたまにきず|玉にきず|ほぼ完全なのに小さな欠点がある\nたんきはそんき|短気は損気|怒りっぽいと損をする\nてしおにかける|手塩にかける|自分で世話をして大切に育てる\nとなりのはなはあかい|隣の花は赤い|他人の物はよく見える\nとらぬたぬきのかわざんよう|捕らぬたぬきの皮算用|手に入る前からあてにする\nないそではふれない|無い袖は振れない|持っていないものは出せない\nにのあしをふむ|二の足を踏む|ためらう\nぬれてであわ|ぬれ手で粟|苦労せずに大もうけする\nねこのひたい|猫の額|とてもせまい\nひとのくちにとはたてられない|人の口に戸は立てられない|うわさは止められない\nふえふけどもおどらず|笛吹けども踊らず|さそっても人が乗ってこない\nふくろのねずみ|袋のねずみ|逃げ場がない\nほねおりぞんのくたびれもうけ|骨折り損のくたびれもうけ|苦労ばかりで得がない\nみのるほどこうべをたれるいなほかな|実るほど頭を垂れる稲穂かな|立派な人ほど謙虚である\nめからうろこがおちる|目からうろこが落ちる|急に物事がよくわかる\nもとのもくあみ|元の木阿弥|元の状態に戻ること\nやぶからぼう|やぶから棒|突然なこと\nよわりめにたたりめ|弱り目にたたり目|困った時に悪いことが重なる\nたていたにみず|立て板に水|すらすらと話す\nおいてはこにしたがえ|老いては子に従え|年を取ったら子に任せるのがよい\nひくれてみちとおし|日暮れて道遠し|年を取ったのに、やることがまだ多い\nどろぼうをとらえてなわをなう|泥棒を捕らえて縄をなう|事が起きてからあわてて準備する\nあたまかくしてしりかくさず|頭隠して尻隠さず|悪事の一部を隠して全部隠したつもりでいる\nいわしのあたまもしんじんから|いわしの頭も信心から|つまらない物も信じれば尊く思える\nうそもほうべん|うそも方便|うそも時には役に立つ\nかぜがふけばおけやがもうかる|風が吹けば桶屋がもうかる|思わぬところに影響が出る\nはらはちぶんめ|腹八分目|食べすぎないのが体によい\nひとはみかけによらぬもの|人は見かけによらぬもの|人は見た目だけではわからない\nみずにながす|水に流す|過去のことをなかったことにする\nまくらをたかくしてねる|枕を高くして寝る|安心して眠る",
    ks: "はつもうで|初詣|冬\nおおみそか|大晦日|冬\nかどまつ|門松|冬\nかがみもち|鏡餅|冬\nおとしだま|お年玉|冬\nななくさがゆ|七草がゆ|冬\nかきぞめ|書き初め|冬\nたこあげ|たこあげ|冬\nはねつき|羽根つき|冬\nすごろく|すごろく|冬\nかるたとり|かるた取り|冬\nゆきだるま|雪だるま|冬\nこたつ|こたつ|冬\nとしこし|年越し|冬\nもちつき|もちつき|冬\nやきいも|焼きいも|冬\nこがらし|木枯らし|冬\nはつゆき|初雪|冬\nしもばしら|霜柱|冬\nゆずゆ|ゆず湯|冬\nとうじ|冬至|冬\nせつぶん|節分|春\nまめまき|豆まき|春\nひなまつり|ひな祭り|春\nひしもち|ひし餅|春\nさくらもち|桜餅|春\nおはなみ|お花見|春\nはなふぶき|花吹雪|春\nたんぽぽ|たんぽぽ|春\nうぐいす|うぐいす|春\nつくし|つくし|春\nなのはな|菜の花|春\nはるかぜ|春風|春\nはるがすみ|春霞|春\nおぼろづき|おぼろ月|春\nしおひがり|潮干狩り|春\nこいのぼり|こいのぼり|春\nかしわもち|かしわ餅|春\nたうえ|田植え|夏\nつゆ|梅雨|夏\nさみだれ|五月雨|夏\nあじさい|あじさい|夏\nほたるがり|ほたる狩り|夏\nたなばた|七夕|夏\nささかざり|笹飾り|夏\nふうりん|風鈴|夏\nすいかわり|すいか割り|夏\nはなびたいかい|花火大会|夏\nぼんおどり|盆踊り|夏\nうちわ|うちわ|夏\nかきごおり|かき氷|夏\nなつまつり|夏祭り|夏\nあさがお|朝顔|夏\nひまわり|ひまわり|夏\nゆうだち|夕立|夏\nゆかた|浴衣|夏\nかとりせんこう|蚊取り線香|夏\nどようのうしのひ|土用の丑の日|夏\nうみびらき|海開き|夏\nなつやすみ|夏休み|夏\nおぼん|お盆|夏\nおつきみ|お月見|秋\nつきみだんご|月見団子|秋\nすすき|すすき|秋\nもみじがり|紅葉狩り|秋\nくりごはん|栗ご飯|秋\nいもほり|芋掘り|秋\nうんどうかい|運動会|秋\nあきまつり|秋祭り|秋\nあかとんぼ|赤とんぼ|秋\nしちごさん|七五三|秋\nいわしぐも|いわし雲|秋\nあきかぜ|秋風|秋\nゆうやけ|夕焼け|秋\nすずむし|鈴虫|秋\nちとせあめ|千歳あめ|秋\nけいろうのひ|敬老の日|秋\nひがんばな|彼岸花|秋\nしんまい|新米|秋\nきのこがり|きのこ狩り|秋\nおちば|落ち葉|秋",
    tb: "おにぎり|おにぎり\nてんぷら|天ぷら\nすきやき|すき焼き\nおこのみやき|お好み焼き\nたこやき|たこ焼き\nみそしる|みそ汁\nちらしずし|ちらし寿司\nいなりずし|いなり寿司\nおはぎ|おはぎ\nぜんざい|ぜんざい\nたいやき|たい焼き\nみたらしだんご|みたらし団子\nきんぴらごぼう|きんぴらごぼう\nとろろそば|とろろそば\nきつねうどん|きつねうどん\nたまごやき|卵焼き\nやきざかな|焼き魚\nぶりだいこん|ぶり大根\nさばのみそに|さばのみそ煮\nおでん|おでん\nちくぜんに|筑前煮\nひじきのにもの|ひじきの煮物\nうめぼし|梅干し\nつけもの|漬物\nたくあん|たくあん\nゆどうふ|湯豆腐\nそうめん|そうめん\nおしるこ|おしるこ\nあんみつ|あんみつ\nどらやき|どら焼き\nかしわもち|かしわ餅\nせきはん|赤飯\nからあげ|から揚げ\nなべやきうどん|鍋焼きうどん\nざるそば|ざるそば\nかまめし|釜飯",
    hn: "さくら|桜\nうめ|梅\nもものはな|桃の花\nつばき|椿\nすみれ|すみれ\nあじさい|あじさい\nあさがお|朝顔\nひまわり|ひまわり\nなでしこ|なでしこ\nすずらん|すずらん\nりんどう|りんどう\nなのはな|菜の花\nたんぽぽ|たんぽぽ\nれんげそう|れんげ草\nふじのはな|藤の花\nかきつばた|かきつばた\nすいせん|水仙\nゆり|百合\nばら|ばら\nきく|菊\nほおずき|ほおずき\nひがんばな|彼岸花\nさざんか|さざんか\nろうばい|ろうばい\nぼたん|ぼたん\nはなみずき|はなみずき\nはぎ|萩\nおみなえし|おみなえし"
  };
  var PICN = "いぬ ねこ うさぎ くま パンダ さる ぞう きりん ライオン とら うし ぶた うま ひつじ にわとり ひよこ ペンギン かめ かえる さかな たこ かに くじら いるか ちょうちょ はち かたつむり てんとうむし きつね ねずみ ふくろう あひる りす へび しまうま わに コアラ しか りんご みかん バナナ ぶどう いちご すいか もも さくらんぼ レモン メロン トマト にんじん とうもろこし なす きゅうり きのこ くり やきいも おにぎり だんご ケーキ パン たまご おちゃ ソフトクリーム ドーナツ すし ラーメン ぎゅうにゅう パイナップル さくら ひまわり チューリップ ばら もみじ サボテン たいよう つき ほし くも にじ ゆきだるま かみなり かさ ふうせん ピアノ かぎ めがね めざましどけい カメラ テレビ でんわ ラジオ はさみ えんぴつ ほん プレゼント ベル リボン ぼうし くつ てぶくろ マフラー ギター たいこ ラッパ ボール こいのぼり ふうりん かどまつ ひなにんぎょう かぼちゃ クリスマスツリー ちょうちん かなづち でんきゅう ろうそく ほうき ポスト うでどけい くつした きもの いす おふろ かご フライパン ふじさん いえ おしろ とりい タワー くるま じてんしゃ でんしゃ ひこうき ふね バス しょうぼうしゃ きゅうきゅうしゃ ロケット いかり トラクター ヨット きしゃ".split(" ");

  /* ---------- 50音表の暗号 ---------- */
  // 列は右から あ=1 … わ=10 ん=11、段は上から 1〜5
  var GJ = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "や　ゆ　よ", "らりるれろ", "わ　　　を", "ん　　　　"];
  var GPOS = {}; GJ.forEach(function (s, c) { for (var r = 0; r < 5; r++) if (s[r] !== "　") GPOS[s[r]] = [c + 1, r + 1]; });
  var DK1 = "がぎぐげござじずぜぞだぢづでどばびぶべぼ", DK0 = "かきくけこさしすせそたちつてとはひふへほ", HD1 = "ぱぴぷぺぽ", HD0 = "はひふへほ";
  function gCode(ch) {
    var i = DK1.indexOf(ch); if (i >= 0) return GPOS[DK0[i]].concat("゛");
    i = HD1.indexOf(ch); if (i >= 0) return GPOS[HD0[i]].concat("゜");
    return GPOS[ch] ? GPOS[ch].concat("") : null;
  }
  var AWC = { kw: "ことわざ", ks: "季節の言葉", tb: "食べもの", hn: "花" }, AWL = null;
  function awList() {
    if (AWL) return AWL; AWL = {};
    Object.keys(AW).forEach(function (k) { AWL[k] = AW[k].split("\n").map(function (l) { var p = l.split("|"); return { y: p[0], k: p[1], m: p[2] || "", c: k }; }).filter(function (w) { return w.y.split("").every(gCode); }); });
    return AWL;
  }
  var AWK = [{ id: "mix", name: "まぜる" }, { id: "kw", name: "ことわざ" }, { id: "ks", name: "季節の言葉" }, { id: "tb", name: "食べもの" }, { id: "hn", name: "花" }];
  function genAngou(lv, R, o) {
    var L = awList(), k = (o && o.cat) || "mix", keys = k === "mix" ? Object.keys(L) : [k];
    var all = []; keys.forEach(function (kk) { all = all.concat(L[kk]); });
    var dak = function (w) { return /[がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ]/.test(w.y); };
    var rules = lv === "1" ? [function (w) { return !dak(w) && w.y.length >= 4 && w.y.length <= 8; }, function (w) { return w.y.length <= 8; }, function () { return true; }]
      : lv === "2" ? [function (w) { return dak(w) && w.y.length >= 5 && w.y.length <= 11; }, function (w) { return w.y.length >= 4 && w.y.length <= 12; }, function () { return true; }]
      : [function (w) { return w.y.length >= 10; }, function (w) { return w.y.length >= 8; }, function () { return true; }];
    var out = [], seen = {};
    // まぜるときは、種類がかたよらないように1問ずつ種類を変える
    var order = k === "mix" ? (lv === "3" ? ["kw", "kw", R.pick(["ks", "tb", "hn"])] : R.shuffle(["kw", R.pick(["ks", "tb", "hn"]), R.pick(["kw", "ks", "tb", "hn"])].concat(lv === "1" ? [R.pick(["ks", "tb", "hn"])] : []))) : lv === "1" ? [k, k, k, k] : [k, k, k];
    var near = function (w) { return out.some(function (o) { return o.y.indexOf(w.y) >= 0 || w.y.indexOf(o.y) >= 0 || o.k === w.k; }); };
    order.forEach(function (ck) {
      var src = L[ck] || all;
      for (var ri = 0; ri < rules.length; ri++) {
        var c = src.filter(function (w) { return !seen[w.y] && !near(w) && rules[ri](w); });
        if (c.length) { var w = R.pick(c); seen[w.y] = 1; out.push(w); return; }
      }
    });
    return { q: out };
  }
  function cnum(x, c, r, mark, cx, y, f) {
    var a = String(c), b = String(r), sep = "-";
    x.font = "700 " + f + "px " + FONT; var wa = x.measureText(a).width, ws = x.measureText(sep).width, wb = x.measureText(b).width, wm = mark ? x.measureText(mark).width * .8 : 0, tw = wa + ws + wb + wm;
    var sx = cx - tw / 2; x.textAlign = "left"; x.textBaseline = "alphabetic";
    x.fillStyle = "#A0522D"; x.fillText(a, sx, y); x.fillStyle = "#333"; x.fillText(sep, sx + wa, y); x.fillStyle = "#2E6DA4"; x.fillText(b, sx + wa + ws, y);
    if (mark) { x.fillStyle = "#111"; x.fillText(mark, sx + wa + ws + wb - 2, y); }
  }
  function drawAngou(x, d, ans) {
    // 50音表
    var cw = 92, rh = 70, cols = 11, tx = (W - (cols + 1) * cw) / 2 + cw, ty = 420;
    x.textAlign = "center"; x.textBaseline = "middle";
    for (var c = 0; c < cols; c++) { var X = tx + (cols - 1 - c) * cw; x.fillStyle = "#A0522D"; x.font = "700 36px " + FONT; x.fillText(String(c + 1), X + cw / 2, ty + 22); }
    for (var r = 0; r < 5; r++) {
      var Y = ty + 46 + r * rh; x.fillStyle = "#2E6DA4"; x.font = "700 36px " + FONT; x.fillText(String(r + 1), tx - cw / 2 + 10, Y + rh / 2);
      for (var c2 = 0; c2 < cols; c2++) {
        var X2 = tx + (cols - 1 - c2) * cw, ch = GJ[c2][r];
        x.fillStyle = c2 % 2 ? "#fff" : "#fbf6ee"; x.fillRect(X2, Y, cw, rh); x.strokeStyle = "#999"; x.lineWidth = 2; x.strokeRect(X2, Y, cw, rh);
        if (ch !== "　") { x.fillStyle = "#111"; x.font = "700 40px " + FONT; x.fillText(ch, X2 + cw / 2, Y + rh / 2 + 2); }
      }
    }
    var top = ty + 46 + 5 * rh + 50, n = d.q.length, RW = d.q.map(function (w) { return w.y.length > 12 ? 2 : 1; }), tr = RW.reduce(function (a, b) { return a + b; }, 0);
    var bs = Math.min(90, (H - 110 - top - n * 84) / tr - 52), pad = (H - 110 - top - n * 84 - tr * (bs + 52)) / n, y0 = top;
    d.q.forEach(function (w, i) {
      if (i) y0 += 84 + RW[i - 1] * (bs + 52) + pad;
      var chars = w.y.split(""), rows = RW[i], per = Math.ceil(chars.length / rows);
      numCircle(x, 110, y0 + 24, i + 1, 26);
      x.fillStyle = "#555"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = "700 30px " + FONT; x.fillText("（" + AWC[w.c] + "）", 150, y0 + 26);
      if (ans) { var t = w.c === "kw" ? w.k + "　… " + w.m : w.k + (w.m ? "（" + w.m + "）" : ""); var f = fitText(x, t, W - 420, 32); x.fillStyle = RED; x.font = "700 " + f + "px " + FONT; x.fillText(t, 150 + x.measureText("（" + AWC[w.c] + "）").width + 0, y0 + 26); }
      var gap = 8;
      for (var rr = 0; rr < rows; rr++) {
        var seg = chars.slice(rr * per, rr * per + per), rowW = seg.length * (bs + gap) - gap, ox = (W - rowW) / 2, by = y0 + 84 + rr * (bs + 52) + 6;
        seg.forEach(function (ch, j) {
          var bx = ox + j * (bs + gap), cd = gCode(ch);
          cnum(x, cd[0], cd[1], cd[2], bx + bs / 2, by - 10, 30);
          x.lineWidth = 3; x.strokeStyle = "#111"; x.strokeRect(bx, by, bs, bs);
          if (ans) { x.fillStyle = RED; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 " + Math.round(bs * .62) + "px " + FONT; x.fillText(ch, bx + bs / 2, by + bs / 2 + 3); }
        });
      }
    });
    x.textAlign = "left";
  }
  function angouIns(d) {
    var dk = d && d.q.some(function (w) { return /[がぎぐげござじずぜぞだぢづでどばびぶべぼ]/.test(w.y); }), hd = d && d.q.some(function (w) { return /[ぱぴぷぺぽ]/.test(w.y); });
    var l = ["▶数字は50音表の場所です。茶色の数字が上の列、青色の数字が左の段。", "　例：2-3は「く」。マスにひらがなを書くと、言葉が出てきます。"];
    if (dk || hd) l.push("　" + (dk ? "「゛」がついていたら にごる字（2-1゛＝が）" : "") + (dk && hd ? "、" : "") + (hd ? "「゜」は ぱ行（6-1゜＝ぱ）" : "") + "です。");
    return l;
  }

  /* ---------- やじるし道たどり ---------- */
  var pics = new Image(), PS = 128, PC = 12; pics.src = "/nougen-pics.webp?v=1";
  function pic(x, i, cx, cy, s) { if (pics.complete && pics.naturalWidth) x.drawImage(pics, (i % PC) * PS, Math.floor(i / PC) * PS, PS, PS, cx - s / 2, cy - s / 2, s, s); }
  var DIRV = { "→": [0, 1], "←": [0, -1], "↑": [-1, 0], "↓": [1, 0] }, HOME = PICN.indexOf("いえ");
  function genMichi(lv, R) {
    var n = { "1": 4, "2": 5, "3": 6 }[lv], nq = lv === "1" ? 3 : 4, mv = { "1": [2, 2], "2": [3, 3], "3": [4, 5] }[lv];
    var pool = []; for (var i = 0; i < PICN.length; i++) if (i !== HOME) pool.push(i);
    var g = R.shuffle(pool).slice(0, n * n), st = null;
    if (lv !== "3") { st = R.int(0, n * n - 1); g[st] = HOME; }
    var qs = [], used = {}, tries = 0;
    while (qs.length < nq && tries++ < 3000) {
      var s = lv === "3" ? R.int(0, n * n - 1) : st, r = Math.floor(s / n), c = s % n, steps = [], prev = null, path = [s], ok = true;
      var m = R.int(mv[0], mv[1]);
      for (var k = 0; k < m; k++) {
        var ds = Object.keys(DIRV).filter(function (dd) {
          if (prev && (DIRV[dd][0] === 0) === (DIRV[prev][0] === 0)) return false;
          var v = DIRV[dd]; return r + v[0] >= 0 && r + v[0] < n && c + v[1] >= 0 && c + v[1] < n;
        });
        if (!ds.length) { ok = false; break; }
        var dd = R.pick(ds), v = DIRV[dd], room = 0;
        while (r + v[0] * (room + 1) >= 0 && r + v[0] * (room + 1) < n && c + v[1] * (room + 1) >= 0 && c + v[1] * (room + 1) < n) room++;
        var cnt = R.int(1, Math.min(room, n - 1));
        for (var z = 0; z < cnt; z++) { r += v[0]; c += v[1]; path.push(r * n + c); }
        steps.push([dd, cnt]); prev = dd;
      }
      var e = r * n + c;
      if (!ok || e === s || used[e]) continue;
      if (lv === "3" && qs.some(function (q) { return q.s === s; })) continue;
      used[e] = 1; qs.push({ s: s, m: steps, e: e, p: path });
    }
    return { n: n, g: g, st: st, q: qs };
  }
  function drawMichi(x, d, ans) {
    var n = d.n, gs = Math.min(1060, 1040), cs = gs / n, ox = (W - gs) / 2, oy = 400;
    for (var i = 0; i < n * n; i++) {
      var X = ox + (i % n) * cs, Y = oy + Math.floor(i / n) * cs;
      x.fillStyle = i === d.st ? "#FFF3C4" : "#fff"; x.fillRect(X, Y, cs, cs);
      x.strokeStyle = "#555"; x.lineWidth = 3; x.strokeRect(X, Y, cs, cs);
      pic(x, d.g[i], X + cs / 2, Y + cs / 2 - (i === d.st ? cs * .06 : 0), cs * (i === d.st ? .6 : .72));
      if (i === d.st) { x.fillStyle = "#A0522D"; x.font = "700 " + Math.round(cs * .15) + "px " + FONT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("スタート", X + cs / 2, Y + cs * .88); }
    }
    var QC = ["rgba(215,38,46,.8)", "rgba(46,109,164,.8)", "rgba(39,140,72,.8)", "rgba(200,97,42,.85)"];
    if (ans) d.q.forEach(function (q, qi) {
      var off = (qi - 1.5) * 6; x.save(); x.translate(off, off);
      x.strokeStyle = QC[qi]; x.lineWidth = 7; x.lineJoin = "round"; x.lineCap = "round"; x.beginPath();
      q.p.forEach(function (c, j) { var px = ox + (c % n + .5) * cs, py = oy + (Math.floor(c / n) + .5) * cs; if (j) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke();
      x.restore(); var ex = ox + (q.e % n + .5) * cs, ey = oy + (Math.floor(q.e / n) + .5) * cs;
      x.lineWidth = 6; x.strokeStyle = QC[qi]; x.beginPath(); x.arc(ex, ey, cs * .44, 0, Math.PI * 2); x.stroke(); x.lineCap = "butt";
      x.fillStyle = QC[qi]; x.beginPath(); x.arc(ex + cs * .34, ey - cs * .34, 22, 0, Math.PI * 2); x.fill(); x.fillStyle = "#fff"; x.font = "700 30px " + FONT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(qi + 1), ex + cs * .34, ey - cs * .34 + 1);
    });
    var top = oy + gs + 40, gap = Math.min(125, (H - 90 - top) / d.q.length);
    d.q.forEach(function (q, i) {
      var y = top + gap * i + gap / 2; numCircle(x, 110, y, i + 1, 28);
      var bw = d.st == null ? 250 : 300, bx = W - 90 - bw, cx = 160, sp = d.st == null ? 22 : 40, f = d.st == null ? 40 : 46;
      x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = "#111";
      var wid = function (ff) { var w0 = 0; x.font = "700 " + (ff + 8) + "px " + FONT; q.m.forEach(function (s) { w0 += x.measureText(s[0]).width + 6; }); x.font = "700 " + ff + "px " + FONT; q.m.forEach(function (s) { w0 += x.measureText(s[1] + "つ").width + sp; }); return w0; };
      var room = bx - 30 - cx - (d.st == null ? 180 : 0); while (f > 26 && wid(f) > room) { f -= 2; sp = Math.max(12, sp - 2); }
      if (d.st == null) { x.font = "700 34px " + FONT; x.fillText("「", cx, y + 2); cx += 30; pic(x, d.g[q.s], cx + 34, y, 66); cx += 72; x.fillText("」から", cx, y + 2); cx += x.measureText("」から").width + 18; }
      q.m.forEach(function (s) { x.font = "700 " + (f + 8) + "px " + FONT; x.fillText(s[0], cx, y + 2); cx += x.measureText(s[0]).width + 6; x.font = "700 " + f + "px " + FONT; var t = s[1] + "つ"; x.fillText(t, cx, y + 4); cx += x.measureText(t).width + sp; }); ansBox(x, bx, y, bw, Math.min(104, gap - 14), null);
      if (ans) { pic(x, d.g[q.e], bx + 48, y, 70); x.fillStyle = RED; var nm = PICN[d.g[q.e]], ff = fitText(x, nm, bw - 104, 34); x.font = "700 " + ff + "px " + FONT; x.fillText(nm, bx + 92, y + 2); }
    });
    x.textAlign = "left";
  }
  function michiIns(d) {
    return d && d.st == null ? ["▶「 」の絵のマスから出発して、やじるしの向きに書いてある数だけ", "　マスを進みます。最後に着いたマスの絵を、右の枠に書きましょう。"]
      : ["▶「スタート」のマスから出発して、やじるしの向きに書いてある数だけ", "　マスを進みます。最後に着いたマスの絵を、右の枠に書きましょう。"];
  }

  /* ---------- お誕生日推理 ---------- */
  var BNAME = ["はなこ", "たろう", "よしこ", "ひろし", "かずこ", "まさお", "ふみこ", "しげる", "きよこ", "いさむ", "みちこ", "すすむ", "せつこ", "まもる", "ひさこ", "たけし", "えいこ", "あきら", "のりこ", "かずお"];
  function bHints(Y, M, nd) {
    var wd = function (dd) { return new Date(Y, M - 1, dd).getDay(); }, H = [];
    var add = function (lv, t, f) { H.push({ lv: lv, t: t, f: f }); };
    WD.forEach(function (w, i) { add(1, w + "曜日です。", function (dd) { return wd(dd) === i; }); add(1, w + "曜日ではありません。", function (dd) { return wd(dd) !== i; }); });
    add(1, "土曜日と日曜日ではありません。", function (dd) { var k = wd(dd); return k !== 0 && k !== 6; });
    add(1, "土曜日か日曜日です。", function (dd) { var k = wd(dd); return k === 0 || k === 6; });
    [5, 8, 10, 12, 15, 18, 20, 22, 25].forEach(function (v) { add(1, v + "日以降です（" + v + "日も入ります）。", function (dd) { return dd >= v; }); add(1, v + "日以前です（" + v + "日も入ります）。", function (dd) { return dd <= v; }); });
    add(1, "偶数の日です（2・4・6…）。", function (dd) { return dd % 2 === 0; });
    add(1, "奇数の日です（1・3・5…）。", function (dd) { return dd % 2 === 1; });
    [1, 2, 3, 5].forEach(function (k) { add(2, "日にちに「" + k + "」の数字が入っています。", function (dd) { return String(dd).indexOf(String(k)) >= 0; }); add(2, "日にちに「" + k + "」の数字は入っていません。", function (dd) { return String(dd).indexOf(String(k)) < 0; }); });
    add(2, "1けたの日です（1日〜9日）。", function (dd) { return dd < 10; });
    add(2, "2けたの日です（10日〜）。", function (dd) { return dd >= 10; });
    add(2, "5でわりきれる日ではありません。", function (dd) { return dd % 5 !== 0; });
    add(2, "カレンダーのいちばん上の段にも、いちばん下の段にもありません。", function (dd) { var f = new Date(Y, M - 1, 1).getDay(), row = Math.floor((f + dd - 1) / 7), last = Math.floor((f + nd - 1) / 7); return row !== 0 && row !== last; });
    add(3, "3でわりきれる日です。", function (dd) { return dd % 3 === 0; });
    add(3, "3でわりきれない日です。", function (dd) { return dd % 3 !== 0; });
    add(3, "4でわりきれる日です。", function (dd) { return dd % 4 === 0; });
    for (var s = 2; s <= 10; s++) (function (s) { add(3, "日にちの数字を足すと " + s + " になります（例：23日なら 2＋3＝5）。", function (dd) { return String(dd).split("").reduce(function (a, b) { return a + +b; }, 0) === s; }); })(s);
    add(3, "日にちの数字を足すと、5より大きくなります（例：23日なら 2＋3＝5）。", function (dd) { return String(dd).split("").reduce(function (a, b) { return a + +b; }, 0) > 5; });
    add(3, "その日の1週間後も、同じ月の中です。", function (dd) { return dd + 7 <= nd; });
    add(3, "その日の1週間前は、前の月です。", function (dd) { return dd - 7 < 1; });
    return H;
  }
  function genTanjou(lv, R) {
    var k = { "1": 3, "2": 4, "3": 5 }[lv], L = +lv;
    for (var tr = 0; tr < 60; tr++) {
      var Y = R.int(2026, 2030), M = R.int(1, 12), nd = new Date(Y, M, 0).getDate(), T = R.int(1, nd), all = bHints(Y, M, nd);
      var cand = all.filter(function (h) { return h.lv <= L && h.f(T) && !(L > 1 && /曜日です。$/.test(h.t)); });
      var days = []; for (var dd = 1; dd <= nd; dd++) days.push(dd);
      for (var it = 0; it < 400; it++) {
        var set = R.shuffle(cand.slice()).slice(0, k);
        if (L > 1 && !set.some(function (h) { return h.lv === L; })) continue;
        var left = days.filter(function (dd) { return set.every(function (h) { return h.f(dd); }); });
        if (left.length !== 1) continue;
        var need = set.every(function (h) { return days.filter(function (dd) { return set.every(function (g) { return g === h || g.f(dd); }); }).length > 1; });
        if (!need) continue;
        // ヒントの順番：かんたんなものから
        set.sort(function (a, b) { return a.lv - b.lv; });
        return { Y: Y, M: M, nd: nd, T: T, nm: R.pick(BNAME), h: set.map(function (h) { return all.indexOf(h); }) };
      }
    }
    return null;
  }
  function drawTanjou(x, d, ans) {
    var all = bHints(d.Y, d.M, d.nd), hs = d.h.map(function (i) { return all[i]; }), f = new Date(d.Y, d.M - 1, 1).getDay(), rows = Math.ceil((f + d.nd) / 7);
    var cw = 160, rh = rows > 5 ? 112 : 132, ox = (W - cw * 7) / 2, oy = 500;
    x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 54px " + FONT; x.fillText(d.Y + "年 " + d.M + "月", W / 2, oy - 34);
    var hy = oy + 20;
    "日月火水木金土".split("").forEach(function (w, i) { x.fillStyle = i === 0 ? "#C0392B" : i === 6 ? "#2E6DA4" : "#333"; x.font = "700 36px " + FONT; x.fillText(w, ox + cw * (i + .5), hy + 22); });
    var gy = hy + 50, left = [];
    for (var dd = 1; dd <= d.nd; dd++) {
      var p = f + dd - 1, c = p % 7, r = Math.floor(p / 7), X = ox + c * cw, Y = gy + r * rh, out = !hs.every(function (h) { return h.f(dd); });
      x.fillStyle = ans && dd === d.T ? "#FDE2E2" : "#fff"; x.fillRect(X, Y, cw, rh);
      x.fillStyle = c === 0 ? "#C0392B" : c === 6 ? "#2E6DA4" : "#111"; x.font = "700 48px " + FONT; x.fillText(String(dd), X + cw / 2, Y + rh / 2 + 2);
      if (ans && out) { x.strokeStyle = "rgba(215,38,46,.45)"; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 30, Y + 18); x.lineTo(X + cw - 30, Y + rh - 18); x.moveTo(X + cw - 30, Y + 18); x.lineTo(X + 30, Y + rh - 18); x.stroke(); }
      if (ans && dd === d.T) { x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.arc(X + cw / 2, Y + rh / 2, rh * .42, 0, Math.PI * 2); x.stroke(); }
    }
    x.strokeStyle = "#888"; x.lineWidth = 2;
    for (var r2 = 0; r2 <= rows; r2++) { x.beginPath(); x.moveTo(ox, gy + r2 * rh); x.lineTo(ox + cw * 7, gy + r2 * rh); x.stroke(); }
    for (var c2 = 0; c2 <= 7; c2++) { x.beginPath(); x.moveTo(ox + c2 * cw, gy); x.lineTo(ox + c2 * cw, gy + rows * rh); x.stroke(); }
    var ty = gy + rows * rh + 75, lg = Math.min(90, (H - 340 - ty) / hs.length);
    x.textAlign = "left";
    hs.forEach(function (h, i) {
      var y = ty + i * lg; x.fillStyle = "#fff8ec"; x.fillRect(100, y - lg / 2 + 6, W - 200, lg - 12);
      x.fillStyle = "#A0522D"; x.font = "700 36px " + FONT; x.fillText("ヒント" + (i + 1), 125, y + 2);
      x.fillStyle = "#111"; var ff = fitText(x, h.t, W - 200 - 200, 38); x.font = "700 " + ff + "px " + FONT; x.fillText(h.t, 290, y + 2);
    });
    var ay = H - 190; x.fillStyle = "#111"; x.font = "700 42px " + FONT; x.textBaseline = "middle";
    var lab = d.nm + "さんのお誕生日は"; x.fillText(lab, 120, ay);
    var lx = 120 + x.measureText(lab).width + 20; x.fillText(d.M + "月", lx, ay); lx += x.measureText(d.M + "月").width + 10;
    ansBox(x, lx, ay, 140, 96, ans ? String(d.T) : null, 52); lx += 150; x.fillStyle = "#111"; x.font = "700 42px " + FONT; x.fillText("日（", lx, ay); lx += x.measureText("日（").width + 6;
    ansBox(x, lx, ay, 120, 96, ans ? WD[new Date(d.Y, d.M - 1, d.T).getDay()] : null, 52); lx += 130; x.fillStyle = "#111"; x.font = "700 42px " + FONT; x.fillText("曜日）", lx, ay);
  }
  function tanjouIns(d) { return ["▶" + (d ? d.nm : "") + "さんのお誕生日は、" + (d ? d.M : "") + "月のどこかです。", "　ヒントを全部使って、カレンダーから1日を見つけましょう。", "　（ちがう日に×をつけていくと、分かりやすいです）"]; }


  /* ---------- 絵ヒントのクロスワード ---------- */
  var CRW = null;
  function crWords() {
    if (CRW) return CRW; CRW = [];
    PICN.forEach(function (n, i) {
      var y = n.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
      if (/[ぁぃぅぇぉっゃゅょゎー]/.test(y) || y.length < 2 || y.length > 7 || i === HOME) return;
      CRW.push({ y: y, i: i });
    });
    return CRW;
  }
  function genCross(lv, R) {
    var N = { "1": 5, "2": 6, "3": 7 }[lv], want = { "1": 5, "2": 7, "3": 9 }[lv], best = null;
    var words = crWords().filter(function (w) { return w.y.length <= N; });
    for (var at = 0; at < 50; at++) {
      var g = {}, cl = {}, pl = [], pool = R.shuffle(words.slice()), used = {};
      var key = function (r, c) { return r + "," + c; };
      var can = function (w, r, c, d) {
        var dr = d === "A" ? 0 : 1, dc = d === "A" ? 1 : 0, L = w.length, er = r + dr * (L - 1), ec = c + dc * (L - 1);
        if (r < 0 || c < 0 || er >= N || ec >= N) return -1;
        var ck = key(r - dr, c - dc); if (g[ck]) return -1;
        if (cl[ck] && (cl[ck].length >= 2 || cl[ck].some(function (q) { return q.d === d; }))) return -1;
        if (g[key(er + dr, ec + dc)]) return -1;
        var cross = 0;
        for (var k = 0; k < L; k++) {
          var rr = r + dr * k, cc = c + dc * k, kk = key(rr, cc);
          if (cl[kk]) return -1;
          if (g[kk]) {
            if (g[kk].ch !== w[k] || g[kk][d]) return -1; cross++;
          } else if (g[key(rr + dc, cc + dr)] || g[key(rr - dc, cc - dr)]) return -1;
        }
        return cross;
      };
      var put = function (w, r, c, d) {
        var dr = d === "A" ? 0 : 1, dc = d === "A" ? 1 : 0;
        for (var k = 0; k < w.y.length; k++) { var kk = key(r + dr * k, c + dc * k); g[kk] = g[kk] || { ch: w.y[k] }; g[kk][d] = 1; }
        var ck = key(r - dr, c - dc); (cl[ck] = cl[ck] || []).push({ d: d, i: w.i });
        pl.push({ y: w.y, i: w.i, r: r, c: c, d: d }); used[w.y] = 1;
      };
      var f = pool.filter(function (w) { return w.y.length >= Math.min(4, N - 1); })[0];
      if (!f) continue;
      put(f, 0, R.int(0, N - f.y.length), "A");
      for (var step = 0; step < 40 && pl.length < want; step++) {
        var cand = [];
        pool.forEach(function (w) {
          if (used[w.y] || pl.some(function (p) { return p.y.indexOf(w.y) >= 0 || w.y.indexOf(p.y) >= 0; })) return;
          ["A", "D"].forEach(function (d) { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var x = can(w.y, r, c, d); if (x >= 1) cand.push([x * 10 + w.y.length + R() * 3, w, r, c, d]); } });
        });
        if (!cand.length) break;
        cand.sort(function (a, b) { return b[0] - a[0]; });
        var pk = cand[R.int(0, Math.min(2, cand.length - 1))]; put(pk[1], pk[2], pk[3], pk[4]);
      }
      var ok = true;
      // 2文字以上つながった並びは、すべて置いた言葉であること
      ["A", "D"].forEach(function (d) {
        var dr = d === "A" ? 0 : 1, dc = d === "A" ? 1 : 0;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (!g[key(r, c)] || g[key(r - dr, c - dc)]) continue;
          var s = "", rr = r, cc = c; while (g[key(rr, cc)]) { s += g[key(rr, cc)].ch; rr += dr; cc += dc; }
          if (s.length >= 2 && !pl.some(function (p) { return p.r === r && p.c === c && p.d === d && p.y === s; })) ok = false;
        }
      });
      if (!ok) continue;
      var sc = pl.length * 100 + Object.keys(g).length;
      if (!best || sc > best.sc) best = { sc: sc, N: N, p: pl.map(function (p) { return [p.y, p.i, p.r, p.c, p.d]; }) };
      if (pl.length >= want) break;
    }
    return best;
  }
  function drawCross(x, d, ans) {
    var N = d.N, g = {}, cl = {}, key = function (r, c) { return r + "," + c; };
    d.p.forEach(function (p) {
      var dr = p[4] === "A" ? 0 : 1, dc = p[4] === "A" ? 1 : 0;
      for (var k = 0; k < p[0].length; k++) g[key(p[2] + dr * k, p[3] + dc * k)] = p[0][k];
      var ck = key(p[2] - dr, p[3] - dc); (cl[ck] = cl[ck] || []).push({ d: p[4], i: p[1] });
    });
    var ks = Object.keys(g).concat(Object.keys(cl)).map(function (k) { return k.split(",").map(Number); });
    var r0 = Math.min.apply(null, ks.map(function (v) { return v[0]; })), r1 = Math.max.apply(null, ks.map(function (v) { return v[0]; }));
    var c0 = Math.min.apply(null, ks.map(function (v) { return v[1]; })), c1 = Math.max.apply(null, ks.map(function (v) { return v[1]; }));
    var nr = r1 - r0 + 1, nc = c1 - c0 + 1, cs = Math.min(1260 / nc, 1330 / nr, 230), ox = (W - cs * nc) / 2, oy = 430 + (1330 - cs * nr) / 2;
    x.textAlign = "center"; x.textBaseline = "middle";
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var X = ox + (c - c0) * cs, Y = oy + (r - r0) * cs, k = key(r, c);
      if (cl[k]) {
        x.fillStyle = "#F6EFE3"; x.fillRect(X + 3, Y + 3, cs - 6, cs - 6);
        var L = cl[k].slice().sort(function (a, b) { return a.d === "A" ? -1 : 1; });
        L.forEach(function (q, j) {
          var h = cs / L.length, cy = Y + h * j + h / 2, ps = Math.min(cs * .7, h * .78);
          pic(x, q.i, X + cs / 2 - (q.d === "A" ? cs * .06 : 0), cy - (q.d === "D" && L.length === 1 ? cs * .05 : 0), ps);
          x.fillStyle = RED; x.beginPath();
          if (q.d === "A") { var ay = cy, ax = X + cs - 6; x.moveTo(ax, ay); x.lineTo(ax - 18, ay - 13); x.lineTo(ax - 18, ay + 13); }
          else { var bx = X + cs / 2, by = Y + h * (j + 1) - 5; x.moveTo(bx, by); x.lineTo(bx - 13, by - 18); x.lineTo(bx + 13, by - 18); }
          x.closePath(); x.fill();
        });
        if (L.length === 2) { x.strokeStyle = "#cdbfa8"; x.lineWidth = 2; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(X + 12, Y + cs / 2); x.lineTo(X + cs - 12, Y + cs / 2); x.stroke(); x.setLineDash([]); }
      } else if (g[k]) {
        x.fillStyle = "#fff"; x.fillRect(X, Y, cs, cs); x.strokeStyle = "#111"; x.lineWidth = 5; x.strokeRect(X, Y, cs, cs);
        if (ans) { x.fillStyle = RED; x.font = "700 " + Math.round(cs * .6) + "px " + FONT; x.fillText(g[k], X + cs / 2, Y + cs / 2 + cs * .03); }
      }
    }
    if (ans) {
      var names = d.p.map(function (p) { return p[0]; }).join("・"), f = fitText(x, names, W - 240, 34);
      x.fillStyle = "#333"; x.textAlign = "center"; x.font = "700 " + f + "px " + FONT; x.fillText(names, W / 2, H - 125);
    }
    x.textAlign = "left";
  }
  function crossIns() { return ["▶絵の名前を、やじるしの向きにマスへ ひらがなで書きましょう。", "　1マスに1文字です。縦と横で同じマスに入る文字は、同じ字になります。"]; }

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
    { id: "angou", name: "50音表の暗号", fresh: 1, lv: LV3, opts: [{ id: "cat", name: "出てくる言葉", items: AWK }], gen: genAngou, draw: drawAngou, ins: "", insD: angouIns, tt: function (l) { return "50音表の暗号（" + l.name + "）"; } },
    { id: "michi", name: "やじるし道たどり", fresh: 1, lv: [{ id: "1", name: "初級（4×4）" }, { id: "2", name: "中級（5×5）" }, { id: "3", name: "上級（6×6）" }], gen: genMichi, draw: drawMichi, ins: "", insD: michiIns, tt: function (l) { return "やじるし道たどり " + l.name.replace(/（.*/, ""); } },
    { id: "cross", name: "絵ヒントのクロスワード", fresh: 1, lv: [{ id: "1", name: "初級（5×5）" }, { id: "2", name: "中級（6×6）" }, { id: "3", name: "上級（7×7）" }], gen: genCross, draw: drawCross, ins: "", insD: crossIns, tt: function (l) { return "絵ヒントのクロスワード " + l.name.replace(/（.*/, ""); } },
    { id: "tanjou", name: "お誕生日推理", fresh: 1, lv: [{ id: "1", name: "初級（ヒント3つ）" }, { id: "2", name: "中級（ヒント4つ）" }, { id: "3", name: "上級（ヒント5つ）" }], gen: genTanjou, draw: drawTanjou, ins: "", insD: tanjouIns, tt: function (l) { return "お誕生日推理 " + l.name.replace(/（.*/, ""); } },
    { id: "tokei", name: "時計クイズ", lv: LV3, gen: genTokei, draw: drawTokei, ins: "▶何時何分か、時計の下に書きましょう。" },
    { id: "okaimono", name: "お買い物計算", lv: LV3, gen: genOkaimono, draw: function (x, d, a) { textRows(x, d.r, a, 230); }, ins: "▶いくらになるか、右の枠に書きましょう。" },
    { id: "jikan", name: "時間の計算", lv: LV3, gen: genJikan, draw: function (x, d, a) { textRows(x, d.r, a, 260); }, ins: "▶何時何分になるか、右の枠に書きましょう。" },
    { id: "cal", name: "カレンダー計算", lv: LV3, gen: genCal, draw: function (x, d, a) { textRows(x, d.r, a, 260); }, ins: "▶答えを右の枠に書きましょう。" },
    { id: "tsugi", name: "数の並び 次は何?", lv: LV3, gen: function (l, R) { return genNarabi(l, R, false); }, draw: drawNarabi, ins: "▶きまりを見つけて、□に入る数を書きましょう。" },
    { id: "ana", name: "数の並び 穴あき", lv: LV3, gen: function (l, R) { return genNarabi(l, R, true); }, draw: drawNarabi, ins: "▶きまりを見つけて、□に入る数を書きましょう。" },
    { id: "suuji", name: "数字探し", lv: [{ id: "1", name: "1〜30" }, { id: "2", name: "1〜50" }, { id: "3", name: "1〜80" }], gen: genSuuji, draw: drawSuuji, noAns: 1, ins: "▶1から順番に、数字を指でたどりましょう。", tt: function (l) { return "数字探し " + l.name; } }
  ];
  var GRP = { cross: "kotoba", kotoba: "kotoba", angou: "kotoba", chigau: "kotoba", tenzu: "miru", meiro: "miru", kigou: "miru", kigoujo: "miru", suuji: "miru", tokei: "miru", sudoku: "kangae", michi: "kangae", tanjou: "kangae", juu: "keisan", okaimono: "keisan", jikan: "keisan", cal: "keisan", tsugi: "keisan", ana: "keisan" };
  var GROUPS = [{ id: "kotoba", name: "ことば" }, { id: "miru", name: "見る・さがす" }, { id: "kangae", name: "考える" }, { id: "keisan", name: "計算・数" }];
  var NEWS = { cross: "2027-01-18", angou: "2027-01-17", michi: "2027-01-17", tanjou: "2027-01-17" };
  TYPES.forEach(function (t) { t.grp = GRP[t.id] || "miru"; t.fresh = NEWS[t.id] && Date.now() < Date.parse(NEWS[t.id]) ? 1 : 0; });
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
      (type(o.t).noAns ? [false] : o.mode === "q" ? [false] : o.mode === "a" ? [true] : [false, true]).forEach(function (a, i) { var c = document.createElement("canvas"); draw(c, { t: o.t, lv: o.lv, seed: o.seed, o: o.o, data: data, ans: a }); if (!a && window.rkNoteRow) c = window.rkNoteRow(c, true); if (i) d.addPage("a4", "p"); d.addImage(c.toDataURL("image/jpeg", .92), "JPEG", 0, 0, 210, 297); });
      return d;
    });
  }
  window.NG = { TYPES: TYPES, GROUPS: GROUPS, type: type, title: title, describe: describe, make: make, opt: opt, optStr: optStr, draw: draw, pdf: pdf, ready: ready, rng: rng, _: { sdkSolve: sdkSolve, mazePath: mazePath, juuPairs: juuPairs } };
})();

/* 作品を台紙に並べる（A4の台紙に、まっすぐにした作品・文字・飾りを置く） */
(function () {
  try { document.getElementById("hd").innerHTML = RK.header("nurie"); document.getElementById("ft").innerHTML = RK.footer("nurie"); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  var toast = function (m, s) { try { RK.toast(m, s); } catch (e) {} };
  var P = window.PAPER;

  /* ---------- 台紙の中身 ----------
     大きさの単位は 0.1mm（A4たて = 2100 × 2970）。作品・文字・飾りは「中心・幅・高さ・回転」で持つ */
  var HAGAKI = window.DAISHI_MODE === "hagaki", SW = HAGAKI ? 1000 : 2100, SL = HAGAKI ? 1480 : 2970; // はがき 100×148mm / A4 210×297mm
  var doc = { land: false, bg: "#FFFFFF", pat: "none", fr: "none", items: [] }, sel = null, nid = 1;
  var PW = function () { return doc.land ? SL : SW; }, PH = function () { return doc.land ? SW : SL; };
  var U = SW / 2100; // A4を1としたときの大きさの倍率（枠・模様・飾りの太さに使う）
  var FONTS = { mincho: "'Zen Antique Soft', 'Hiragino Mincho ProN', serif", gothic: "'Hiragino Kaku Gothic ProN','Hiragino Sans','BIZ UDPGothic','Yu Gothic','Meiryo',sans-serif", maru: "'M PLUS Rounded 1c','Hiragino Maru Gothic ProN',sans-serif" };
  var TCOL = ["#3A2A21", "#222222", "#C0392B", "#D35400", "#2F6FB5", "#3C8A4E", "#8E44AD", "#FFFFFF"];
  var BGCOL = ["#FFFFFF", "#FFF8E7", "#FDEDF0", "#EAF4FB", "#EEF6E9", "#FFF9D6", "#E9D8BF", "#F2F2F2"];
  var DCOL = [null, "#F3A6B8", "#D9472B", "#F0A830", "#F2D33A", "#7FB3E0", "#6BAA5E", "#8E6BB8"];

  function today() { var d = new Date(); return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function month() { return (new Date().getMonth() + 1) + "月"; }
  function mk(o) { o.id = nid++; o.rot = o.rot || 0; return o; }
  function textItem(t, x, y, size, opt) { opt = opt || {}; return mk({ type: "text", text: t, x: x, y: y, size: size, font: opt.font || "maru", color: opt.color || "#3A2A21", outline: !!opt.outline, w: 10, h: 10 }); }
  function slot(x, y, w, h) { return mk({ type: "slot", x: x, y: y, w: w, h: h }); }

  /* ---------- ひな形 ---------- */
  var TPLS = [
    { k: "one", n: "1枚", f: function (W, H, L) {
      return [textItem(month() + "の作品", W / 2, H * .08, L ? 150 : 160), slot(W / 2, H * .5, W * (L ? .62 : .8), H * (L ? .64 : .62)), textItem("　　　さん", W / 2, H * .9, 110)];
    } },
    { k: "two", n: "2枚", f: function (W, H, L) {
      var a = [textItem(month() + "の作品", W / 2, H * .08, 150)];
      if (L) { [.27, .73].forEach(function (x) { a.push(slot(W * x, H * .52, W * .42, H * .66), textItem("　　　さん", W * x, H * .92, 80)); }); }
      else { [.33, .74].forEach(function (y) { a.push(slot(W / 2, H * y, W * .72, H * .33)); }); a.push(textItem("　　　さん", W / 2, H * .935, 90)); }
      return a;
    } },
    { k: "four", n: "4枚", f: function (W, H, L) {
      var a = [textItem(month() + "のみんなの作品", W / 2, H * .075, 140)];
      [[.27, .34], [.73, .34], [.27, .74], [.73, .74]].forEach(function (q) { a.push(slot(W * q[0], H * q[1], W * .42, H * .3), textItem("　　さん", W * q[0], H * (q[1] + .18), 70)); });
      return a;
    } },
    { k: "six", n: "6枚", f: function (W, H, L) {
      var a = [textItem(month() + "のみんなの作品", W / 2, H * .07, 130)], cols = L ? 3 : 2, rows = L ? 2 : 3;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var x = W * (c + .5) / cols, y = H * (.17 + .8 * (r + .45) / rows), sw = W / cols * .84, sh = H * .8 / rows * .72;
        a.push(slot(x, y, sw, sh), textItem("　　さん", x, y + sh / 2 + 55, 60));
      }
      return a;
    } },
    { k: "letter", n: "お便り", f: function (W, H, L) {
      if (L) return [textItem(month() + "の作品", W * .74, H * .14, 140), slot(W * .32, H * .5, W * .52, H * .82),
        textItem("今月は、こんな作品を\n塗りました。\n色えらびにも\nこだわっていました。", W * .74, H * .5, 80, { font: "gothic" }), textItem(today(), W * .74, H * .86, 64, { font: "gothic" })];
      return [textItem(month() + "の作品", W / 2, H * .07, 150), slot(W / 2, H * .38, W * .78, H * .5),
        textItem("今月は、こんな作品を塗りました。\n色えらびにもこだわっていました。", W / 2, H * .75, 80, { font: "gothic" }), textItem(today(), W / 2, H * .9, 64, { font: "gothic" })];
    } },
    { k: "album", n: "作品集", f: function (W, H, L) {
      var a = [textItem("　　　さんの作品集", W / 2, H * .075, 140)], m = new Date().getMonth();
      [[.27, .34], [.73, .34], [.27, .74], [.73, .74]].forEach(function (q, i) { a.push(slot(W * q[0], H * q[1], W * .42, H * .3), textItem(((m - 3 + i + 12) % 12 + 1) + "月", W * q[0], H * (q[1] + .18), 70)); });
      return a;
    } },
    { k: "free", n: "白紙", f: function () { return []; } }
  ];
  /* ---------- 年賀状（はがき）のひな形 ---------- */
  function kanjiNum(n) { var d = "〇一二三四五六七八九"; if (n < 10) return d[n]; if (n < 20) return "十" + (n % 10 ? d[n % 10] : ""); return d[Math.floor(n / 10)] + "十" + (n % 10 ? d[n % 10] : ""); }
  function newYear() { var d = new Date(); return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear(); }
  function gantan() { var r = newYear() - 2018; return "令和" + (r === 1 ? "元" : kanjiNum(r)) + "年　元旦"; }
  var RED = "#C0392B";
  function deco(kind, x, y, w, rot) { return mk({ type: "deco", kind: kind, color: null, x: x, y: y, w: w, h: w, rot: rot || 0 }); }
  if (HAGAKI) TPLS = [
    { k: "kinga", n: "謹賀新年", f: function (W, H, L) {
      if (L) return [textItem("謹賀新年", W * .5, H * .12, 120, { font: "mincho", color: RED }), slot(W * .5, H * .53, W * .6, H * .6),
        textItem("本年もよろしくお願いいたします", W * .5, H * .875, 40, { font: "gothic" }), textItem(gantan(), W * .5, H * .94, 36, { font: "gothic" }),
        deco("ume", W * .1, H * .14, 110, -12), deco("ume", W * .9, H * .14, 90, 18)];
      return [textItem("謹賀新年", W / 2, H * .1, 140, { font: "mincho", color: RED }), slot(W / 2, H * .5, W * .8, H * .6),
        textItem("本年もよろしくお願いいたします", W / 2, H * .86, 46, { font: "gothic" }), textItem(gantan(), W / 2, H * .92, 42, { font: "gothic" }),
        deco("ume", W * .1, H * .065, 120, -12), deco("ume", W * .9, H * .065, 100, 18)];
    } },
    { k: "akeome", n: "あけまして", f: function (W, H, L) {
      if (L) return [textItem("あけまして おめでとうございます", W * .5, H * .11, 64, { color: RED }), slot(W * .5, H * .52, W * .62, H * .6),
        textItem(gantan(), W * .5, H * .9, 40, { font: "gothic" }), deco("matsu", W * .09, H * .84, 190), deco("hinode", W * .91, H * .84, 170)];
      return [textItem("あけまして\nおめでとうございます", W / 2, H * .1, 70, { color: RED }), slot(W / 2, H * .5, W * .8, H * .56),
        textItem(gantan(), W / 2, H * .87, 44, { font: "gothic" }), deco("matsu", W * .15, H * .92, 200), deco("hinode", W * .85, H * .92, 170)];
    } },
    { k: "gasho", n: "賀正", f: function (W, H, L) {
      if (L) return [textItem("賀正", W * .16, H * .45, 170, { font: "mincho", color: RED }), slot(W * .6, H * .47, W * .66, H * .8),
        textItem(gantan(), W * .16, H * .78, 34, { font: "gothic" }), deco("fuji", W * .16, H * .16, 200)];
      return [textItem("賀正", W / 2, H * .1, 190, { font: "mincho", color: RED }), slot(W / 2, H * .53, W * .84, H * .66),
        textItem(gantan(), W / 2, H * .93, 42, { font: "gothic" })];
    } },
    { k: "big", n: "作品を大きく", f: function (W, H, L) {
      return [slot(W / 2, H * .45, W * .9, H * .8), textItem("謹賀新年", W / 2, H * .92, L ? 70 : 80, { font: "mincho", color: RED })];
    } },
    { k: "free", n: "白紙", f: function () { return []; } }
  ];

  /* ---------- 飾りの形（-1〜1 の中に描く） ---------- */
  var DECOS = {
    sakura: { n: "桜", c: "#F3A6B8", f: function (x) { for (var i = 0; i < 5; i++) { x.save(); x.rotate(i * Math.PI * 2 / 5); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-.55, -.25, -.5, -.95, -.12, -.98); x.lineTo(0, -.84); x.lineTo(.12, -.98); x.bezierCurveTo(.5, -.95, .55, -.25, 0, 0); x.fill(); x.restore(); } x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(0, 0, .14, 0, 7); x.fill(); } },
    momiji: { n: "紅葉", c: "#D9472B", f: function (x) { x.beginPath(); var n = 7; for (var i = 0; i <= n * 2; i++) { var a = -Math.PI / 2 + (i - n) * Math.PI / (n * 1.1), r = i % 2 ? .38 : (i === n ? 1 : .9 - Math.abs(i - n) * .045); x.lineTo(Math.cos(a) * r, Math.sin(a) * r * .95 - .05); } x.closePath(); x.fill(); x.lineWidth = .06; x.strokeStyle = x.fillStyle; x.beginPath(); x.moveTo(0, .1); x.lineTo(0, .95); x.stroke(); } },
    snow: { n: "雪", c: "#7FB3E0", f: function (x) { x.strokeStyle = x.fillStyle; x.lineCap = "round"; x.lineWidth = .1; for (var i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -.95); x.moveTo(0, -.55); x.lineTo(-.25, -.78); x.moveTo(0, -.55); x.lineTo(.25, -.78); x.stroke(); x.restore(); } } },
    star: { n: "星", c: "#F2D33A", f: function (x) { x.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + .08); } x.closePath(); x.fill(); } },
    heart: { n: "ハート", c: "#E5677D", f: function (x) { x.beginPath(); x.moveTo(0, .85); x.bezierCurveTo(-1.1, .05, -.75, -.95, 0, -.4); x.bezierCurveTo(.75, -.95, 1.1, .05, 0, .85); x.fill(); } },
    flower: { n: "花", c: "#F0A830", f: function (x) { for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; x.beginPath(); x.arc(Math.cos(a) * .5, Math.sin(a) * .5, .42, 0, 7); x.fill(); } x.fillStyle = "#FFF3C4"; x.beginPath(); x.arc(0, 0, .32, 0, 7); x.fill(); } },
    icho: { n: "いちょう", c: "#F2C230", f: function (x) { x.beginPath(); x.moveTo(0, .55); x.lineTo(-.9, -.35); x.quadraticCurveTo(-.5, -.95, -.05, -.7); x.lineTo(0, -.5); x.lineTo(.05, -.7); x.quadraticCurveTo(.5, -.95, .9, -.35); x.closePath(); x.fill(); x.lineWidth = .07; x.strokeStyle = x.fillStyle; x.beginPath(); x.moveTo(0, .5); x.lineTo(0, 1); x.stroke(); } },
    ume: { n: "梅", c: "#D9475A", f: function (x) { for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * Math.PI * 2 / 5; x.beginPath(); x.arc(Math.cos(a) * .52, Math.sin(a) * .52, .45, 0, 7); x.fill(); } x.fillStyle = "#FFE9A8"; x.beginPath(); x.arc(0, 0, .26, 0, 7); x.fill(); x.fillStyle = "#B8860B"; for (var j = 0; j < 8; j++) { var b = j * Math.PI / 4; x.beginPath(); x.arc(Math.cos(b) * .17, Math.sin(b) * .17, .045, 0, 7); x.fill(); } } },
    matsu: { n: "松", c: "#3C7A4A", f: function (x) { [[0, -.45, .55, .26], [-.38, .02, .6, .27], [.38, .02, .6, .27], [0, .45, .72, .3]].forEach(function (q) { x.beginPath(); x.ellipse(q[0], q[1], q[2], q[3], 0, Math.PI, 0); x.closePath(); x.fill(); }); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = .05; [[0, -.45, .55], [-.38, .02, .6], [.38, .02, .6], [0, .45, .72]].forEach(function (q) { for (var t = -2; t <= 2; t++) { x.beginPath(); x.moveTo(q[0] + t * q[2] * .28, q[1] - .02); x.lineTo(q[0] + t * q[2] * .22, q[1] - .2); x.stroke(); } }); } },
    hinode: { n: "日の出", c: "#D9472B", f: function (x) { x.beginPath(); x.arc(0, -.05, .62, 0, 7); x.fill(); x.fillStyle = "#F4E7D0"; [[-.35, .55, .7, .16], [.42, .72, .58, .14]].forEach(function (q) { x.beginPath(); x.ellipse(q[0], q[1], q[2], q[3], 0, 0, 7); x.fill(); }); } },
    fuji: { n: "富士山", c: "#4F7FB5", f: function (x) { x.beginPath(); x.moveTo(-1, .7); x.lineTo(-.22, -.62); x.lineTo(.22, -.62); x.lineTo(1, .7); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(-.22, -.62); x.lineTo(.22, -.62); x.lineTo(.47, -.2); x.lineTo(.3, -.28); x.lineTo(.15, -.12); x.lineTo(0, -.3); x.lineTo(-.17, -.12); x.lineTo(-.3, -.28); x.lineTo(-.47, -.2); x.closePath(); x.fill(); } },
    note: { n: "音符", c: "#8E6BB8", f: function (x) { x.save(); x.translate(-.25, .55); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, .3, .21, 0, 0, 7); x.fill(); x.restore(); x.fillRect(.0, -.9, .09, 1.45); x.beginPath(); x.moveTo(.09, -.9); x.quadraticCurveTo(.6, -.6, .45, -.1); x.quadraticCurveTo(.45, -.45, .09, -.5); x.fill(); } }
  };

  /* ---------- 描く ---------- */
  var cv = $("cv"), cx = cv.getContext("2d"), K = 1, DPR = 1;
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return "rgb(" + Math.round(r * (1 - f)) + "," + Math.round(g * (1 - f)) + "," + Math.round(b * (1 - f)) + ")"; }
  function frameCol() { return doc.bg === "#FFFFFF" || doc.bg === "#F2F2F2" ? "#B88A5E" : shade(doc.bg, .38); }
  function drawDeco(x, kind, col, cxp, cyp, s, rot) { var d = DECOS[kind]; if (!d) return; x.save(); x.translate(cxp, cyp); x.rotate(rot || 0); x.scale(s, s); x.fillStyle = col || d.c; d.f(x); x.restore(); }
  function textFont(o) { return "700 " + o.size + "px " + FONTS[o.font]; }
  function measure(x, o) {
    x.save(); x.font = textFont(o); var ls = String(o.text).split("\n"), w = 0; ls.forEach(function (l) { w = Math.max(w, x.measureText(l || " ").width); }); x.restore();
    o.w = Math.max(o.size, w + o.size * .3); o.h = ls.length * o.size * 1.35;
  }
  function drawPage(x, k, ui) {
    var W = PW(), H = PH();
    x.save(); x.scale(k, k);
    x.fillStyle = doc.bg; x.fillRect(0, 0, W, H);
    // 模様
    if (doc.pat !== "none") {
      x.save(); x.fillStyle = doc.bg === "#FFFFFF" ? "rgba(184,138,94,.12)" : "rgba(0,0,0,.06)"; x.strokeStyle = x.fillStyle;
      var u = U;
      if (doc.pat === "dots") { for (var yy = 45 * u, r = 0; yy < H; yy += 90 * u, r++) for (var xx = r % 2 ? 90 * u : 45 * u; xx < W; xx += 90 * u) { x.beginPath(); x.arc(xx, yy, 13 * u, 0, 7); x.fill(); } }
      if (doc.pat === "stripe") { x.lineWidth = 34 * u; for (var t = -H; t < W + H; t += 110 * u) { x.beginPath(); x.moveTo(t, 0); x.lineTo(t + H, H); x.stroke(); } }
      if (doc.pat === "check") { for (var y2 = 0, r2 = 0; y2 < H; y2 += 120 * u, r2++) for (var x2 = r2 % 2 ? 120 * u : 0; x2 < W; x2 += 240 * u) x.fillRect(x2, y2, 120 * u, 120 * u); }
      x.restore();
    }
    // まわりの枠
    var fc = frameCol(), q = Math.max(U, .6); // はがきでも枠が細くなりすぎないように
    if (doc.fr === "line") { x.strokeStyle = fc; x.lineWidth = 9 * q; x.strokeRect(70 * q, 70 * q, W - 140 * q, H - 140 * q); }
    if (doc.fr === "double") { x.strokeStyle = fc; x.lineWidth = 9 * q; x.strokeRect(60 * q, 60 * q, W - 120 * q, H - 120 * q); x.lineWidth = 4 * q; x.strokeRect(92 * q, 92 * q, W - 184 * q, H - 184 * q); }
    if (doc.fr === "band") { x.fillStyle = fc; x.fillRect(0, 0, W, 62 * q); x.fillRect(0, H - 62 * q, W, 62 * q); x.fillRect(0, 0, 62 * q, H); x.fillRect(W - 62 * q, 0, 62 * q, H); x.strokeStyle = "#fff"; x.lineWidth = 5 * q; x.strokeRect(80 * q, 80 * q, W - 160 * q, H - 160 * q); }
    if (doc.fr === "sakura" || doc.fr === "momiji" || doc.fr === "snow" || doc.fr === "ume") {
      var kd = doc.fr === "momiji" ? ["momiji", "icho"] : doc.fr === "snow" ? ["snow", "snow"] : doc.fr === "ume" ? ["ume", "ume"] : ["sakura", "sakura"];
      x.strokeStyle = DECOS[kd[0]].c; x.globalAlpha = .55; x.lineWidth = 6 * q; x.strokeRect(70 * q, 70 * q, W - 140 * q, H - 140 * q); x.globalAlpha = 1;
      [[0, 0], [W, 0], [W, H], [0, H]].forEach(function (c, i) {
        var sx = c[0] ? -1 : 1, sy = c[1] ? -1 : 1;
        drawDeco(x, kd[0], null, c[0] + sx * 105 * q, c[1] + sy * 105 * q, 78 * q, i);
        drawDeco(x, kd[1], null, c[0] + sx * 235 * q, c[1] + sy * 70 * q, 46 * q, i + 2);
        drawDeco(x, kd[1], null, c[0] + sx * 70 * q, c[1] + sy * 235 * q, 40 * q, i + 4);
      });
    }
    // 空いている枠はいつもいちばん下に描く（作品を重ねても隠れないように）
    doc.items.filter(function (o) { return o.type === "slot"; }).concat(doc.items.filter(function (o) { return o.type !== "slot"; })).forEach(function (o) {
      x.save(); x.translate(o.x, o.y); x.rotate(o.rot * Math.PI / 180);
      if (o.type === "photo") {
        if (o.border === "white") { x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 22; x.shadowOffsetY = 8; var m = Math.min(o.w, o.h) * .045; x.fillRect(-o.w / 2 - m, -o.h / 2 - m, o.w + 2 * m, o.h + 2 * m); x.shadowColor = "transparent"; }
        if (o.border === "shadow") { x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 26; x.shadowOffsetY = 10; }
        x.drawImage(o.bmp, -o.w / 2, -o.h / 2, o.w, o.h); x.shadowColor = "transparent";
        if (o.border === "line") { x.strokeStyle = fc; x.lineWidth = 10; x.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); }
      } else if (o.type === "slot") {
        if (ui) { x.fillStyle = "rgba(255,255,255,.65)"; x.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); x.setLineDash([26, 18]); x.strokeStyle = "#B8A898"; x.lineWidth = 6; x.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); x.setLineDash([]);
          x.fillStyle = "#9C8B7A"; x.font = "700 " + Math.round(Math.min(o.w, o.h) * .09) + "px " + FONTS.maru; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("作品をここに", 0, 0); }
      } else if (o.type === "text") {
        measure(x, o); x.font = textFont(o); x.textAlign = "center"; x.textBaseline = "middle";
        var ls = String(o.text).split("\n"), lh = o.size * 1.35, y0 = -(ls.length - 1) * lh / 2;
        ls.forEach(function (l, i) {
          if (o.outline) { x.lineJoin = "round"; x.lineWidth = o.size * .22; x.strokeStyle = "#fff"; x.strokeText(l, 0, y0 + i * lh); }
          x.fillStyle = o.color; x.fillText(l, 0, y0 + i * lh);
        });
      } else if (o.type === "deco") { drawDeco(x, o.kind, o.color, 0, 0, o.w / 2, 0); }
      x.restore();
    });
    // 真ん中に合ったときのガイド線
    if (ui && guide) { x.save(); x.strokeStyle = "#E91E63"; x.lineWidth = 2 / k * 1.5; x.setLineDash([12 / k, 8 / k]); if (guide.v) { x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); } if (guide.h) { x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); } x.restore(); }
    // 選んでいるものの枠と、大きさ・回転のつまみ
    if (ui && sel) {
      var o = sel, hs = HANDLE / k;
      x.save(); x.translate(o.x, o.y); x.rotate(o.rot * Math.PI / 180);
      x.strokeStyle = "#1E88E5"; x.lineWidth = 3 / k * 1.5; x.strokeRect(-o.w / 2 - 6 / k, -o.h / 2 - 6 / k, o.w + 12 / k, o.h + 12 / k);
      x.beginPath(); x.moveTo(0, -o.h / 2 - 6 / k); x.lineTo(0, -o.h / 2 - ROTD / k); x.stroke();
      x.fillStyle = "#fff"; x.lineWidth = 3 / k;
      corners(o).forEach(function (c) { x.fillRect(c[0] - hs / 2, c[1] - hs / 2, hs, hs); x.strokeRect(c[0] - hs / 2, c[1] - hs / 2, hs, hs); });
      x.beginPath(); x.arc(0, -o.h / 2 - ROTD / k, hs * .62, 0, 7); x.fill(); x.stroke();
      x.fillStyle = "#1E88E5"; x.font = "700 " + hs * .8 + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("↻", 0, -o.h / 2 - ROTD / k + 1 / k);
      x.restore();
    }
    x.restore();
  }
  var HANDLE = 26, ROTD = 46, guide = null;
  function corners(o) { var a = o.w / 2 + 6 / K, b = o.h / 2 + 6 / K; return [[-a, -b], [a, -b], [a, b], [-a, b]]; }
  var rq = 0;
  function render() { if (rq) return; rq = requestAnimationFrame(function () { rq = 0; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); drawPage(cx, K * DPR, true); }); autosave(); }

  /* ---------- 作業中の台紙を、この端末の中に自動で残す（ページを閉じても続きから） ---------- */
  var DBP = null, blobs = typeof WeakMap !== "undefined" ? new WeakMap() : null, saveT = null, restoring = true;
  function idb() {
    if (!DBP) DBP = new Promise(function (res, rej) { var r = indexedDB.open("rekupuri-daishi", 1); r.onupgradeneeded = function () { r.result.createObjectStore("kv"); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; });
    return DBP;
  }
  function kv(mode, key, val) {
    return idb().then(function (db) { return new Promise(function (res, rej) { var os = db.transaction("kv", mode === "get" ? "readonly" : "readwrite").objectStore("kv"), q = mode === "get" ? os.get(key) : mode === "del" ? os.delete(key) : os.put(val, key); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); });
  }
  function jpg(c, q) {
    if (!c) return Promise.resolve(null); if (blobs && blobs.has(c)) return Promise.resolve(blobs.get(c));
    return new Promise(function (res) { c.toBlob(function (b) { if (blobs && b) blobs.set(c, b); res(b); }, "image/jpeg", q); });
  }
  var DKEY = HAGAKI ? "draft-hagaki" : "draft";
  function autosave() { if (restoring || typeof indexedDB === "undefined") return; clearTimeout(saveT); saveT = setTimeout(saveNow, 1200); }
  function saveNow() {
    var items = doc.items.slice();
    Promise.all(items.map(function (o) { return o.type === "photo" ? Promise.all([jpg(o.bmp, .9), jpg(o.src, .85)]) : null; })).then(function (bl) {
      var data = { v: 1, t: Date.now(), land: doc.land, bg: doc.bg, pat: doc.pat, fr: doc.fr, edited: edited, items: items.map(function (o, i) { var c = Object.assign({}, o); delete c.bmp; delete c.src; if (bl[i]) { c.bmpB = bl[i][0]; c.srcB = bl[i][1]; } return c; }) };
      return kv("put", DKEY, data);
    }).catch(function () {});
  }
  function toCanvas(b) {
    if (!b) return Promise.resolve(null);
    return new Promise(function (res) { var u = URL.createObjectURL(b), im = new Image(); im.onload = function () { var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); c.srcScale = 1; URL.revokeObjectURL(u); res(c); }; im.onerror = function () { URL.revokeObjectURL(u); res(null); }; im.src = u; });
  }
  function restore(d) {
    return Promise.all(d.items.map(function (o) { return o.type === "photo" ? Promise.all([toCanvas(o.bmpB), toCanvas(o.srcB)]) : null; })).then(function (cs) {
      doc.land = d.land; doc.bg = d.bg; doc.pat = d.pat; doc.fr = d.fr; edited = !!d.edited;
      doc.items = d.items.map(function (o, i) { var c = Object.assign({}, o); delete c.bmpB; delete c.srcB; if (cs[i]) { c.bmp = cs[i][0]; c.src = cs[i][1]; } return c; }).filter(function (o) { return o.type !== "photo" || o.bmp; });
      nid = doc.items.reduce(function (m, o) { return Math.max(m, o.id || 0); }, 0) + 1; sel = null; hist = [];
      press($("orient"), "o", doc.land ? "l" : "p"); swPress($("bgcol"), doc.bg); press($("bgpat"), "v", doc.pat); press($("bgfr"), "v", doc.fr); tplThumbs(); syncUI(); fit();
    });
  }
  function offerResume() {
    if (typeof indexedDB === "undefined") { restoring = false; return; }
    kv("get", DKEY).then(function (d) {
      if (!d || !d.items || !(d.edited || d.items.some(function (o) { return o.type === "photo"; }))) { restoring = false; return; }
      var bar = document.createElement("div"), n = d.items.filter(function (o) { return o.type === "photo"; }).length, dt = new Date(d.t);
      bar.className = "resume"; bar.innerHTML = "<span>前に作っていた" + (HAGAKI ? "年賀状" : "台紙") + "があります（" + (dt.getMonth() + 1) + "/" + dt.getDate() + " " + dt.getHours() + ":" + ("0" + dt.getMinutes()).slice(-2) + "・作品" + n + "枚）</span>";
      var go = document.createElement("button"), no = document.createElement("button"); go.type = no.type = "button"; go.textContent = "続きから"; no.textContent = "新しく始める"; go.className = "p";
      go.onclick = function () { bar.remove(); restore(d).then(function () { restoring = false; toast(HAGAKI ? "前の年賀状を開きました" : "前の台紙を開きました"); }); };
      no.onclick = function () { bar.remove(); restoring = false; kv("del", DKEY).catch(function () {}); render(); };
      bar.appendChild(go); bar.appendChild(no); $("board").parentNode.insertBefore(bar, $("board"));
    }).catch(function () { restoring = false; });
  }
  function fit() {
    var bd = $("board"), aw = bd.clientWidth - (innerWidth < 640 ? 20 : 44), ah = Math.max(320, innerHeight * (innerWidth < 960 ? .72 : .82));
    K = Math.min(aw / PW(), ah / PH()); DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = Math.round(PW() * K) + "px"; cv.style.height = "auto"; cv.width = Math.round(PW() * K * DPR); cv.height = Math.round(PH() * K * DPR); render();
  }
  addEventListener("resize", fit);

  /* ---------- 元に戻す ---------- */
  var hist = [];
  function snap() { return { land: doc.land, bg: doc.bg, pat: doc.pat, fr: doc.fr, items: doc.items.map(function (o) { return Object.assign({}, o); }) }; }
  var edited = false; // ひな形を入れてから、利用者が何か変えたか
  function push() { hist.push(snap()); if (hist.length > 50) hist.shift(); edited = true; }
  $("undo").onclick = function () {
    if (!hist.length) { toast("これ以上は戻せません"); return; }
    var s = hist.pop(), selId = sel && sel.id; doc.land = s.land; doc.bg = s.bg; doc.pat = s.pat; doc.fr = s.fr; doc.items = s.items;
    sel = doc.items.find(function (o) { return o.id === selId; }) || null; syncUI(); fit();
  };
  $("clear").onclick = function () { if (doc.items.length && !confirm("台紙の上のものを全部消しますか？")) return; push(); doc.items = []; sel = null; syncUI(); render(); };

  /* ---------- 触って動かす ---------- */
  function unit(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PW() / r.width, (e.clientY - r.top) * PH() / r.height]; }
  function local(o, p) { var a = -o.rot * Math.PI / 180, dx = p[0] - o.x, dy = p[1] - o.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }
  function hit(p) {
    var order = doc.items.filter(function (o) { return o.type === "slot"; }).concat(doc.items.filter(function (o) { return o.type !== "slot"; }));
    for (var i = order.length - 1; i >= 0; i--) { var o = order[i], l = local(o, p), pad = 14 / K; if (Math.abs(l[0]) <= o.w / 2 + pad && Math.abs(l[1]) <= o.h / 2 + pad) return o; } return null;
  }
  var ptrs = {}, act = null;
  var bd = $("board");
  bd.addEventListener("pointerdown", function (e) {
    bd.setPointerCapture(e.pointerId); var p = unit(e); ptrs[e.pointerId] = p;
    var ids = Object.keys(ptrs);
    if (ids.length === 2 && sel) { // 2本指: 大きさと回転
      var a = ptrs[ids[0]], b = ptrs[ids[1]]; act = { mode: "pinch", d0: Math.hypot(a[0] - b[0], a[1] - b[1]), a0: Math.atan2(b[1] - a[1], b[0] - a[0]), w: sel.w, h: sel.h, size: sel.size, rot: sel.rot, moved: true }; if (!act.pushed) { push(); act.pushed = true; } return;
    }
    if (sel) {
      var l = local(sel, p), hs = (HANDLE * .9) / K;
      if (Math.hypot(l[0], l[1] + sel.h / 2 + ROTD / K) < hs) { push(); act = { mode: "rot", moved: true }; return; }
      var cs = corners(sel); for (var i = 0; i < 4; i++) if (Math.abs(l[0] - cs[i][0]) < hs && Math.abs(l[1] - cs[i][1]) < hs) { push(); act = { mode: "scale", d0: Math.hypot(l[0], l[1]), w: sel.w, h: sel.h, size: sel.size, moved: true }; return; }
    }
    var o = hit(p), was0 = sel;
    if (o !== sel) { sel = o; syncUI(); }
    act = o ? { mode: "move", p0: p, x: o.x, y: o.y, moved: false, was: o === was0 } : null; render();
  });
  bd.addEventListener("pointermove", function (e) {
    if (!ptrs[e.pointerId]) return; var p = unit(e); ptrs[e.pointerId] = p; if (!act || !sel) return;
    if (act.mode === "move") {
      var dx = p[0] - act.p0[0], dy = p[1] - act.p0[1]; if (!act.moved && Math.hypot(dx, dy) * K < 4) return; if (!act.moved) { push(); act.moved = true; }
      var nx = act.x + dx, ny = act.y + dy, sn = 10 / K; guide = { v: false, h: false };
      if (Math.abs(nx - PW() / 2) < sn) { nx = PW() / 2; guide.v = true; } if (Math.abs(ny - PH() / 2) < sn) { ny = PH() / 2; guide.h = true; }
      sel.x = nx; sel.y = ny;
    }
    if (act.mode === "scale") { var l = local(sel, p), f = Math.max(.08, Math.hypot(l[0], l[1]) / act.d0); resize(sel, act, f); }
    if (act.mode === "rot") { var ang = Math.atan2(p[1] - sel.y, p[0] - sel.x) * 180 / Math.PI + 90; ang = ((ang % 360) + 540) % 360 - 180; [-180, -90, 0, 90, 180].forEach(function (s) { if (Math.abs(ang - s) < 4) ang = s; }); sel.rot = ang; }
    if (act.mode === "pinch") { var ids = Object.keys(ptrs); if (ids.length < 2) return; var a = ptrs[ids[0]], b = ptrs[ids[1]]; resize(sel, act, Math.max(.08, Math.hypot(a[0] - b[0], a[1] - b[1]) / act.d0)); sel.rot = act.rot + (Math.atan2(b[1] - a[1], b[0] - a[0]) - act.a0) * 180 / Math.PI; }
    render();
  });
  function resize(o, a, f) { if (o.type === "text") o.size = Math.max(24, Math.min(600, a.size * f)); else { f = Math.max(f, 40 / Math.min(a.w, a.h)); o.w = a.w * f; o.h = a.h * f; } }
  var up = function (e) {
    delete ptrs[e.pointerId];
    if (!Object.keys(ptrs).length) {
      // もう一度タップ（動かさずに）: 文字なら書き換え、空の枠なら写真をえらぶ
      if (act && act.mode === "move" && !act.moved && sel) {
        if (sel.type === "text" && act.was) { setTab("txt"); setTimeout(function () { $("tval").focus(); $("p-txt").scrollIntoView({ block: "nearest" }); }, 30); }
        if (sel.type === "slot") { pending = sel; $("file").click(); }
      }
      act = null; guide = null; render();
    }
  };
  bd.addEventListener("pointerup", up); bd.addEventListener("pointercancel", up);

  /* ---------- 選んだものの操作 ---------- */
  function btn(t, f, cls) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; if (cls) b.className = cls; b.onclick = f; return b; }
  function syncUI() {
    var bar = $("selbar"); bar.innerHTML = "";
    if (!sel) { bar.innerHTML = '<span class="tip">作品や文字をタップすると、動かしたり大きさを変えたりできます。</span>'; }
    else {
      if (sel.type === "slot") bar.appendChild(btn("この枠に写真を入れる", function () { pending = sel; $("file").click(); }));
      if (sel.type === "photo") {
        bar.appendChild(btn("↻ 90°", function () { push(); turnPhoto(sel); render(); }));
        bar.appendChild(btn("四隅を直す", function () { openCorners(sel); }));
        if (sel.src && sel.det) bar.appendChild(btn("形: " + ({ paper: sel.paperName || "紙の形", a4: "A4", photo: "写真のまま" })[sel.shape || "paper"], function () { push(); var o = ["paper", "a4", "photo"]; sel.shape = o[(o.indexOf(sel.shape || "paper") + 1) % 3]; remake(sel); syncUI(); render(); }));
        bar.appendChild(btn("ふち: " + ({ none: "なし", white: "白", shadow: "影", line: "線" })[sel.border || "none"], function () { push(); var o = ["none", "white", "shadow", "line"]; sel.border = o[(o.indexOf(sel.border || "none") + 1) % o.length]; syncUI(); render(); }));
      }
      bar.appendChild(btn("大きく", function () { push(); resize(sel, { w: sel.w, h: sel.h, size: sel.size }, 1.15); render(); }));
      bar.appendChild(btn("小さく", function () { push(); resize(sel, { w: sel.w, h: sel.h, size: sel.size }, 1 / 1.15); render(); }));
      if (sel.type === "text") bar.appendChild(btn("文字を直す", function () { setTab("txt"); setTimeout(function () { $("tval").focus(); }, 50); }));
      bar.appendChild(btn("前へ", function () { push(); var i = doc.items.indexOf(sel); doc.items.splice(i, 1); doc.items.push(sel); render(); }));
      bar.appendChild(btn("後ろへ", function () { push(); var i = doc.items.indexOf(sel); doc.items.splice(i, 1); doc.items.unshift(sel); render(); }));
      bar.appendChild(btn("複製", function () { push(); var c = Object.assign({}, sel); c.id = nid++; c.x += 60; c.y += 60; doc.items.push(c); sel = c; syncUI(); render(); }));
      bar.appendChild(btn("削除", function () { push(); doc.items.splice(doc.items.indexOf(sel), 1); sel = null; syncUI(); render(); }, "del"));
    }
    // 文字の編集欄
    var t = sel && sel.type === "text"; $("tedit").hidden = !t; $("tnone").hidden = t;
    if (t) {
      if (document.activeElement !== $("tval")) $("tval").value = sel.text;
      press($("tfont"), "f", sel.font); press($("tout"), "v", sel.outline ? "1" : "0"); swPress($("tcol"), sel.color);
    }
  }
  function press(box, key, v) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset[key] === v)); }); }
  function swPress(box, v) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.c === String(v))); }); }
  $("tval").addEventListener("focus", function () { if (sel && sel.type === "text") push(); });
  $("tval").addEventListener("input", function () { if (!sel || sel.type !== "text") return; sel.text = $("tval").value || " "; render(); });
  $("tfont").onclick = function (e) { var b = e.target.closest("button"); if (!b || !sel || sel.type !== "text") return; push(); sel.font = b.dataset.f; ensureFonts(); syncUI(); render(); };
  $("tout").onclick = function (e) { var b = e.target.closest("button"); if (!b || !sel || sel.type !== "text") return; push(); sel.outline = b.dataset.v === "1"; syncUI(); render(); };
  function swatches(box, list, onPick) {
    list.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.dataset.c = String(c); b.title = c ? c : "おまかせ"; b.style.background = c || "conic-gradient(#F3A6B8,#F0A830,#F2D33A,#6BAA5E,#7FB3E0,#8E6BB8,#F3A6B8)"; b.onclick = function () { onPick(c); swPress(box, c); }; box.appendChild(b); });
  }
  swatches($("tcol"), TCOL, function (c) { if (sel && sel.type === "text") { push(); sel.color = c; render(); } });

  document.addEventListener("keydown", function (e) {
    var tg = e.target && e.target.tagName; if (tg === "TEXTAREA" || tg === "INPUT" || $("cm").classList.contains("on")) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); $("undo").click(); return; }
    if (!sel) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); push(); doc.items.splice(doc.items.indexOf(sel), 1); sel = null; syncUI(); render(); return; }
    if (e.key === "Escape") { sel = null; syncUI(); render(); return; }
    var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); if (!e.repeat) push(); var st2 = e.shiftKey ? 50 : 10; sel.x += mv[0] * st2; sel.y += mv[1] * st2; render(); }
  });
  /* ---------- タブ ---------- */
  function setTab(t) { $("tabs").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.t === t)); }); ["tpl", "art", "txt", "dec", "bg"].forEach(function (k) { $("p-" + k).hidden = k !== t; }); }
  $("tabs").onclick = function (e) { var b = e.target.closest("button"); if (b) setTab(b.dataset.t); };

  /* ---------- ひな形 ---------- */
  function applyTpl(t) {
    var photos = doc.items.filter(function (o) { return o.type === "photo"; });
    if (edited && doc.items.some(function (o) { return o.type === "text" || o.type === "deco"; }) && !confirm("今の文字や飾りは、ひな形のものに入れかわります。よろしいですか？（作品はそのまま残ります）")) return;
    push(); doc.items = t.f(PW(), PH(), doc.land); sel = null; linkCaps();
    photos.forEach(function (ph) { var s = doc.items.find(function (o) { return o.type === "slot"; }); if (s) fillSlot(s, ph.bmp, ph); else doc.items.push(ph); });
    edited = false; syncUI(); render();
  }
  // 枠のすぐ下にある文字（お名前・月など）を、その枠の「名札」にする。作品が入ったら作品のすぐ下へ動く
  function linkCaps() {
    var slots = doc.items.filter(function (o) { return o.type === "slot"; });
    doc.items.forEach(function (t) {
      if (t.type !== "text") return; var best = null, bd = 1e9;
      slots.forEach(function (s) { var dy = t.y - (s.y + s.h / 2); if (Math.abs(t.x - s.x) < s.w * .2 && dy > 0 && dy < PH() * .1 && dy < bd) { bd = dy; best = s; } });
      if (best) t.under = best.id;
    });
  }
  function placeCaps(o, oldId) {
    var gap = 0; doc.items.forEach(function (t) {
      if (t.type !== "text" || (t.under !== oldId && t.under !== o.id)) return; t.under = o.id;
      var hh = Math.abs(Math.cos(o.rot * Math.PI / 180)) * o.h + Math.abs(Math.sin(o.rot * Math.PI / 180)) * o.w;
      gap = t.size * .85; t.x = o.x; t.y = o.y + hh / 2 + gap;
    });
  }
  function tplThumbs() {
    var box = $("tpls"); box.innerHTML = "";
    TPLS.forEach(function (t) {
      var b = document.createElement("button"), c = document.createElement("canvas"), W = PW(), H = PH(), k = 120 / Math.max(W, H);
      c.width = Math.round(W * k); c.height = Math.round(H * k); var x = c.getContext("2d"); x.scale(k, k); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      t.f(W, H, doc.land).forEach(function (o) {
        if (o.type === "slot") { x.fillStyle = "#E7DED4"; x.fillRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h); }
        if (o.type === "text") { x.fillStyle = "#B59C86"; var tw = Math.min(W * .8, o.size * String(o.text).split("\n")[0].length * .85), th = o.size * .55 * String(o.text).split("\n").length; x.fillRect(o.x - tw / 2, o.y - th / 2, tw, th); }
      });
      b.type = "button"; b.appendChild(c); b.appendChild(document.createTextNode(t.n)); b.onclick = function () { applyTpl(t); }; box.appendChild(b);
    });
  }
  $("orient").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return; var land = b.dataset.o === "l"; if (land === doc.land) return;
    var ed0 = edited; push(); edited = ed0; var sx = (land ? SL : SW) / PW(), sy = (land ? SW : SL) / PH(), s = Math.min(sx, sy);
    doc.items.forEach(function (o) { o.x *= sx; o.y *= sy; if (o.type === "text") o.size *= s; else { o.w *= s; o.h *= s; } });
    doc.land = land; press($("orient"), "o", land ? "l" : "p"); tplThumbs(); fit();
  };

  /* ---------- 作品（写真 → まっすぐ → 台紙へ） ---------- */
  var pending = null;
  $("addArt").onclick = function () { pending = sel && sel.type === "slot" ? sel : null; $("file").click(); };
  function busy(on, t) { $("busy").classList.toggle("on", on); if (t) $("busyt").textContent = t; }
  function fillSlot(s, bmp, from) {
    var k = Math.min(s.w / bmp.width, s.h / bmp.height), o = from || mk({ type: "photo", border: "white" });
    o.bmp = bmp; o.w = bmp.width * k; o.h = bmp.height * k; o.x = s.x; o.y = s.y; o.rot = s.rot || 0;
    o.box = { w: s.w, h: s.h }; var i = doc.items.indexOf(s); if (i >= 0) doc.items.splice(i, 1, o); else doc.items.push(o); placeCaps(o, s.id); return o;
  }
  $("file").onchange = function () {
    var files = Array.prototype.slice.call(this.files || []); this.value = ""; if (!files.length) return;
    push(); var n = 0, target = pending; pending = null;
    var next = function () {
      if (n >= files.length) { busy(false); syncUI(); render(); log(false, true); return; }
      busy(true, "作品をまっすぐにしています（" + (n + 1) + " / " + files.length + "）…");
      var f = files[n++];
      P.loadPhoto(f, 2000).then(function (c) {
        return P.detect(c).then(function (det) {
          var bmp = P.digitize(c, det, { max: 1400 }), s = target || doc.items.find(function (o) { return o.type === "slot"; }), o;
          target = null;
          if (s) o = fillSlot(s, bmp);
          else { var W = PW(), H = PH(), k = Math.min(W * .5 / bmp.width, H * .45 / bmp.height), cnt = doc.items.filter(function (q) { return q.type === "photo"; }).length;
            o = mk({ type: "photo", border: "white", bmp: bmp, w: bmp.width * k, h: bmp.height * k, x: W / 2 + (cnt % 4) * 60 - 90, y: H / 2 + (cnt % 4) * 60 - 90 }); doc.items.push(o); }
          o.src = c; o.det = det; o.shape = det.found ? "paper" : "photo"; o.paperName = bmp.paperName; sel = o;
          if (!det.found) toast("紙のふちが見つかりませんでした", "作品を選んで「四隅を直す」で合わせられます");
        });
      }).catch(function () { toast("この写真は読み込めませんでした"); }).then(function () { render(); setTimeout(next, 30); });
    };
    next();
  };

  function rot90(c) { var o = document.createElement("canvas"); o.width = c.height; o.height = c.width; var x = o.getContext("2d"); x.translate(o.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); return o; }
  function turnPhoto(o) {
    o.bmp = rot90(o.bmp); o.turn = ((o.turn || 0) + 1) % 4;
    var bw = o.box ? o.box.w : Math.max(o.w, o.h), bh = o.box ? o.box.h : Math.max(o.w, o.h), k = Math.min(bw / o.bmp.width, bh / o.bmp.height);
    if (!o.box) k = Math.max(o.w, o.h) / Math.max(o.bmp.width, o.bmp.height);
    o.w = o.bmp.width * k; o.h = o.bmp.height * k; placeCaps(o, o.id);
  }
  // 元の写真から作り直す（形を変えたとき・四隅を直したとき）。回した向きと、枠や今の大きさは保つ
  function remake(o) {
    var bmp = P.digitize(o.src, o.det, { max: 1400, shape: o.shape || (o.det.found ? "paper" : "photo") });
    o.paperName = bmp.paperName; for (var t = 0; t < (o.turn || 0); t++) bmp = rot90(bmp);
    var k = o.box ? Math.min(o.box.w / bmp.width, o.box.h / bmp.height) : Math.max(o.w, o.h) / Math.max(bmp.width, bmp.height);
    o.bmp = bmp; o.w = bmp.width * k; o.h = bmp.height * k; placeCaps(o, o.id);
  }
  /* ---------- 四隅を直す（見つけ方がずれたとき） ---------- */
  var cm = { o: null, pts: null, k: 1, drag: -1 }, cmc = $("cmc");
  function openCorners(o) {
    if (!o.src) { toast("この作品は四隅を直せません"); return; }
    cm.o = o; cm.pts = (o.det && o.det.pts ? o.det.pts : [[0, 0], [o.src.width, 0], [o.src.width, o.src.height], [0, o.src.height]]).map(function (q) { return q.slice(); });
    $("cm").classList.add("on"); var mw = Math.min(innerWidth - 24, 900), mh = innerHeight * .7; cm.k = Math.min(mw / o.src.width, mh / o.src.height);
    cmc.width = Math.round(o.src.width * cm.k); cmc.height = Math.round(o.src.height * cm.k); drawCm();
  }
  function drawCm() {
    var x = cmc.getContext("2d"), k = cm.k, p = cm.pts; x.drawImage(cm.o.src, 0, 0, cmc.width, cmc.height);
    x.strokeStyle = "#FFB347"; x.lineWidth = 3; x.beginPath(); p.forEach(function (q, i) { i ? x.lineTo(q[0] * k, q[1] * k) : x.moveTo(q[0] * k, q[1] * k); }); x.closePath(); x.stroke();
    p.forEach(function (q) { x.fillStyle = "#fff"; x.strokeStyle = "#E07A1F"; x.lineWidth = 4; x.beginPath(); x.arc(q[0] * k, q[1] * k, 13, 0, 7); x.fill(); x.stroke(); });
  }
  function cmPos(e) { var r = cmc.getBoundingClientRect(); return [(e.clientX - r.left) * cmc.width / r.width / cm.k, (e.clientY - r.top) * cmc.height / r.height / cm.k]; }
  cmc.addEventListener("pointerdown", function (e) { cmc.setPointerCapture(e.pointerId); var p = cmPos(e), b = -1, bd = 60 / cm.k; cm.pts.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; b = i; } }); cm.drag = b; });
  cmc.addEventListener("pointermove", function (e) { if (cm.drag < 0) return; var p = cmPos(e); cm.pts[cm.drag] = [Math.max(0, Math.min(cm.o.src.width, p[0])), Math.max(0, Math.min(cm.o.src.height, p[1]))]; drawCm(); });
  cmc.addEventListener("pointerup", function () { cm.drag = -1; });
  $("cmno").onclick = function () { $("cm").classList.remove("on"); };
  $("cmok").onclick = function () {
    var o = cm.o, c = o.src, det; try { det = { pts: cm.pts, edges: P.snapEdges(c, cm.pts, true).edges, found: true }; } catch (e) { det = { pts: cm.pts, edges: null, found: true }; }
    push(); o.det = det; if (!o.shape) o.shape = "paper"; remake(o); $("cm").classList.remove("on"); syncUI(); render();
  };

  /* ---------- 文字 ---------- */
  document.querySelectorAll("[data-add]").forEach(function (b) {
    b.onclick = function () {
      var W = PW(), H = PH(), k = b.dataset.add, o;
      if (HAGAKI) {
        if (k === "title") o = textItem("謹賀新年", W / 2, H * .12, 120, { font: "mincho", color: RED });
        if (k === "name") o = textItem("　　　", W / 2, H * .5, 50, { font: "gothic" });
        if (k === "date") o = textItem(gantan(), W / 2, H * .55, 42, { font: "gothic" });
        if (k === "msg") o = textItem("本年もよろしく\nお願いいたします", W / 2, H * .6, 46, { font: "gothic" });
      } else {
      if (k === "title") o = textItem(month() + "の作品", W / 2, H * .1, 150);
      if (k === "name") o = textItem("　　　さん", W / 2, H * .5, 100);
      if (k === "date") o = textItem(today(), W / 2, H * .55, 70, { font: "gothic" });
      if (k === "msg") o = textItem("ひとことを\nここに書きます", W / 2, H * .6, 80, { font: "gothic" });
      }
      push(); doc.items.push(o); sel = o; syncUI(); render(); setTimeout(function () { $("tval").focus(); $("tval").select(); }, 60);
    };
  });

  /* ---------- 飾り ---------- */
  var decoCol = null;
  swatches($("dcol"), DCOL, function (c) { decoCol = c; if (sel && sel.type === "deco") { push(); sel.color = c; render(); } });
  swPress($("dcol"), null);
  var dkeys = Object.keys(DECOS); if (HAGAKI) dkeys = ["ume", "matsu", "hinode", "fuji"].concat(dkeys.filter(function (k) { return ["ume", "matsu", "hinode", "fuji"].indexOf(k) < 0; }));
  dkeys.forEach(function (kd) {
    var b = document.createElement("button"), c = document.createElement("canvas"); c.width = 80; c.height = 80; drawDeco(c.getContext("2d"), kd, null, 40, 40, 32, 0);
    b.type = "button"; b.title = DECOS[kd].n; b.appendChild(c);
    b.onclick = function () { var W = PW(), H = PH(), o = mk({ type: "deco", kind: kd, color: decoCol, x: W * (.3 + Math.random() * .4), y: H * (.3 + Math.random() * .4), w: 220 * Math.max(U, .55), h: 220 * Math.max(U, .55), rot: Math.round(Math.random() * 40 - 20) }); push(); doc.items.push(o); sel = o; syncUI(); render(); };
    $("decos").appendChild(b);
  });

  /* ---------- 背景 ---------- */
  swatches($("bgcol"), BGCOL, function (c) { push(); doc.bg = c; render(); }); swPress($("bgcol"), doc.bg);
  $("bgpat").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; push(); doc.pat = b.dataset.v; press($("bgpat"), "v", doc.pat); render(); };
  $("bgfr").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; push(); doc.fr = b.dataset.v; press($("bgfr"), "v", doc.fr); render(); };

  /* ---------- 保存・印刷 ---------- */
  function full() { var k = 300 / 254, c = document.createElement("canvas"); c.width = Math.round(PW() * k); c.height = Math.round(PH() * k); drawPage(c.getContext("2d"), k, false); return c; }
  function emptySlots() { return doc.items.filter(function (o) { return o.type === "slot"; }).length; }
  function log(pr, added) {
    try { if (added) return; RK.logSave(HAGAKI ? "gen:nenga:-" : "gen:daishi:-", pr ? "print" : "gen", { q: doc.items.filter(function (o) { return o.type === "photo"; }).length + "作品" }); } catch (e) {}
  }
  function fname() { var d = new Date(); return (HAGAKI ? "年賀状_" : "作品の台紙_") + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + ".jpg"; }
  function ready() { if (emptySlots()) toast("作品が入っていない枠は、保存・印刷には写りません"); return document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(); }
  $("save").onclick = function () {
    var was = sel; sel = null; render();
    ready().then(function () {
      full().toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast(HAGAKI ? "年賀状を画像で保存しました" : "台紙を画像で保存しました"); log(false); }, "image/jpeg", .92);
      sel = was; render();
    });
  };
  $("prt").onclick = function () {
    log(true); try { RK.flushLogs(); } catch (e) {}
    var w = window.open("", "_blank"); if (w) w.document.write('<p style="font:16px sans-serif;padding:24px">印刷用のPDFを作成しています…</p>');
    Promise.all([ready(), RK.loadPdf()]).then(function (r) {
      var Pd = r[1], c = full(), mw = SW / 10, ml = SL / 10, d = new Pd({ orientation: doc.land ? "l" : "p", unit: "mm", format: [mw, ml] });
      d.addImage(c.toDataURL("image/jpeg", .92), "JPEG", 0, 0, doc.land ? ml : mw, doc.land ? mw : ml); d.autoPrint();
      var u = d.output("bloburl"); if (w) w.location.href = u; else location.href = u;
    }).catch(function () { if (w) w.close(); toast("印刷用のPDFを作れませんでした", "画像で保存してから印刷してください"); });
  };

  /* ---------- 文字の書体を読みこんでから描く ---------- */
  function ensureFonts() { if (!document.fonts || !document.fonts.load) return; Promise.all(["Zen Antique Soft", "M PLUS Rounded 1c"].map(function (f) { return document.fonts.load("700 40px '" + f + "'", "あ作品月さん").catch(function () {}); })).then(render); }

  // はじめは「1枚」のひな形
  doc.items = TPLS[0].f(PW(), PH(), false); linkCaps();
  tplThumbs(); syncUI(); fit(); ensureFonts(); offerResume();
  window.DAISHI = { mode: HAGAKI ? "hagaki" : "a4", doc: doc, get sel() { return sel; }, render: render, full: full, applyTpl: function (k) { applyTpl(TPLS.find(function (t) { return t.k === k; })); } };
})();

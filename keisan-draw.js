(function () {
  var W = 1414, H = 2000, FONT = '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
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
      document.fonts ? document.fonts.load('700 48px "Noto Sans JP"', "0123456789+−×÷=計算答えのたし算ひき算かけ算わり算九九桁範囲いろいろな右枠に書きましょう。▶、").catch(function () {}) : Promise.resolve()
    ]));
  }
  function answer(t) {
    var k = /^(□|\d+) (.) (□|\d+) = (\d+)$/.exec(t);
    if (k) {
      var A = +k[1], B = +k[3], C = +k[4], o = k[2];
      if (k[1] === "□") return String(o === "+" ? C - B : o === "−" ? C + B : o === "×" ? C / B : C * B);
      return String(o === "+" ? C - A : o === "−" ? A - C : o === "×" ? C / A : A / C);
    }
    var m = /^(\d+) (.) (\d+) =$/.exec(t); if (!m) return "";
    var a = +m[1], b = +m[3];
    return String(m[2] === "+" ? a + b : m[2] === "−" ? a - b : m[2] === "×" ? a * b : a / b);
  }
  function draw(cv, o) {
    var SC = o.scale || 2, qs = o.qs, two = o.ct === 20;
    cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
    var x = cv.getContext("2d"); x.setTransform(SC, 0, 0, SC, 0, 0);
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    if (logo.complete && logo.naturalWidth) x.drawImage(logo, 36, 66, 148, 128);
    x.fillStyle = "#111"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = "700 50px " + FONT;
    var tw = x.measureText(o.title).width; x.fillText(o.title, 200, 178);
    var ue = Math.max(1000, 200 + tw + 40); x.strokeStyle = "#111"; x.lineWidth = 4; x.beginPath(); x.moveTo(190, 200); x.lineTo(ue, 200); x.stroke();
    x.beginPath(); x.arc(ue, 200, 9, 0, Math.PI * 2); x.fill();
    if (o.ans) { x.fillStyle = "#D7262E"; x.font = "700 66px " + FONT; x.fillText("答え", ue + 50, 188); }
    var mk = qs.length && qs[0].indexOf("□") >= 0;
    x.fillStyle = "#111"; x.font = "700 34px " + FONT; x.fillText(mk ? "▶□に入る数字を考えましょう。" : "▶計算して、右の枠に答えを書きましょう。", 100, 300);
    if (mk) { drawMk(x, qs, o.ans); return foot(x); }
    var top = two ? 430 : 440, gap = two ? 158 : 150;
    for (var i = 0; i < qs.length; i++) {
      var col = two ? (i < 10 ? 0 : 1) : 0, row = two ? i % 10 : i;
      var y = top + row * gap, ox = two ? col * 680 : 0;
      var cx = two ? 98 + ox : 170, cr = two ? 28 : 36, ex = two ? 160 + ox : 250, fs = two ? 48 : 64, bx = two ? 510 + ox : 720, bw = two ? 190 : 280, bh = two ? 92 : 110;
      x.lineWidth = 2.5; x.strokeStyle = "#111"; x.beginPath(); x.arc(cx, y, cr, 0, Math.PI * 2); x.stroke();
      x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 " + (i + 1 > 9 ? (two ? 27 : 34) : (two ? 33 : 40)) + "px " + FONT; x.fillText(String(i + 1), cx, y + 1);
      x.textAlign = "left"; var f = fs; x.font = "700 " + f + "px " + FONT;
      while (x.measureText(qs[i]).width > bx - ex - 14 && f > 30) { f -= 2; x.font = "700 " + f + "px " + FONT; }
      x.fillText(qs[i], ex, y + 2);
      x.lineWidth = 2.5; x.strokeRect(bx, y - bh / 2, bw, bh);
      if (o.ans) {
        var av = answer(qs[i]); x.fillStyle = "#D7262E"; x.textAlign = "center"; var af = fs; x.font = "700 " + af + "px " + FONT;
        while (x.measureText(av).width > bw - 20 && af > 24) { af -= 2; x.font = "700 " + af + "px " + FONT; }
        x.fillText(av, bx + bw / 2, y + 2); x.textAlign = "left"; x.fillStyle = "#111";
      }
    }
    foot(x);
  }
  function foot(x) { x.textAlign = "right"; x.textBaseline = "alphabetic"; x.fillStyle = "#6b6b6b"; x.font = "400 26px " + FONT; x.fillText("rekupuri.com", W - 50, H - 40); x.textAlign = "left"; }
  function drawMk(x, qs, ans) {
    for (var i = 0; i < qs.length; i++) {
      var col = i % 2, row = Math.floor(i / 2), y = 490 + row * 300, ox = col * 680;
      x.lineWidth = 2.5; x.strokeStyle = "#111"; x.beginPath(); x.arc(110 + ox, y, 32, 0, Math.PI * 2); x.stroke();
      x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "400 " + (i + 1 > 9 ? 30 : 38) + "px " + FONT; x.fillText(String(i + 1), 110 + ox, y + 1);
      var tk = qs[i].split(" "), fs = 64, bw = 140, bh = 116, gap = 10, av = answer(qs[i]);
      var wid = function () { var w = 0; x.font = "700 " + fs + "px " + FONT; tk.forEach(function (t, j) { w += (t === "□" ? bw : x.measureText(t).width) + (j ? gap : 0); }); return w; };
      while (wid() > 520 && fs > 40) fs -= 2;
      var cx = 170 + ox; x.textAlign = "left"; x.font = "700 " + fs + "px " + FONT;
      tk.forEach(function (t, j) {
        if (j) cx += gap;
        if (t === "□") {
          x.lineWidth = 3; x.strokeRect(cx, y - bh / 2, bw, bh);
          if (ans) { x.fillStyle = "#D7262E"; x.textAlign = "center"; var af = fs; x.font = "700 " + af + "px " + FONT; while (x.measureText(av).width > bw - 16 && af > 24) { af -= 2; x.font = "700 " + af + "px " + FONT; } x.fillText(av, cx + bw / 2, y + 2); x.textAlign = "left"; x.fillStyle = "#111"; x.font = "700 " + fs + "px " + FONT; }
          cx += bw;
        } else { x.fillText(t, cx, y + 2); cx += x.measureText(t).width; }
      });
    }
  }
  var jp = null;
  function loadPdf() { return jp || (jp = new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = function () { res(window.jspdf.jsPDF); }; s.onerror = rej; document.head.appendChild(s); })); }
  function pdf(o) {
    return ready().then(loadPdf).then(function (P) {
      var d = new P({ orientation: "p", unit: "mm", format: "a4" });
      (o.mode === "q" ? [false] : o.mode === "a" ? [true] : [false, true]).forEach(function (a, i) { var c = document.createElement("canvas"); draw(c, { title: o.title, ct: o.ct, qs: o.qs, ans: a }); if (!a && window.rkNoteRow) c = window.rkNoteRow(c, true); if (i) d.addPage("a4", "p"); d.addImage(c.toDataURL("image/jpeg", .92), "JPEG", 0, 0, 210, 297); });
      return d;
    });
  }
  window.RKK = { draw: draw, ready: ready, answer: answer, pdf: pdf };
})();

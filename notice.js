window.RK_NOTICES = [
  {
    id: "req-2612-cross-061g",
    to: "fff612f7",
    until: "2027-02-28",
    title: "リクエストいただいたクロスワードができました",
    text: "絵がヒントのクロスワードです。マスと文字を大きくして、押すたびに新しい問題が作れます。",
    href: "/gallery.html?page=noutore&make=cross"
  },
  {
    id: "req-2612-fuyu-b",
    to: "405dcc53",
    until: "2027-02-28",
    title: "リクエストいただいた塗り絵ができました",
    text: "冬の果物と野菜を、線を太くして大きく描いた初級の塗り絵です。",
    files: [
      "futo_ringo.png", "futo_ichigo.png", "futo_yuzu.png", "futo_kinkan.png", "futo_rafuransu.png",
      "futo_kiwi.png", "futo_dekopon.png", "futo_hassaku.png", "futo_lemon.png", "futo_buntan.png",
      "futo_daikon.png", "futo_negi.png", "futo_broccoli.png", "futo_cauliflower.png", "futo_renkon.png",
      "futo_ninjin.png", "futo_satoimo.png", "futo_cabbage.png", "futo_yakiimo.png", "futo_horenso.png",
      "futo_mukimikan.png", "futo_karin.png", "futo_grapefruit.png", "futo_ichigo3.png", "futo_ponkan.png", "futo_hakusai.png", "futo_kabu.png", "futo_shiitake.png", "futo_shungiku.png", "futo_nagaimo.png"
    ]
  },
  {
    id: "req-2612-fuyu-zh8d",
    to: "f91371dc",
    until: "2027-02-28",
    title: "リクエストいただいた塗り絵ができました",
    text: "冬の果物と野菜を、線を太くして大きく描いた初級の塗り絵です。",
    files: [
      "futo_ringo.png", "futo_ichigo.png", "futo_yuzu.png", "futo_kinkan.png", "futo_rafuransu.png",
      "futo_kiwi.png", "futo_dekopon.png", "futo_hassaku.png", "futo_lemon.png", "futo_buntan.png",
      "futo_daikon.png", "futo_negi.png", "futo_broccoli.png", "futo_cauliflower.png", "futo_renkon.png",
      "futo_ninjin.png", "futo_satoimo.png", "futo_cabbage.png", "futo_yakiimo.png", "futo_horenso.png",
      "futo_mukimikan.png", "futo_karin.png", "futo_grapefruit.png", "futo_ichigo3.png", "futo_ponkan.png", "futo_hakusai.png", "futo_kabu.png", "futo_shiitake.png", "futo_shungiku.png", "futo_nagaimo.png"
    ]
  }

];

(function () {
  var ID = "all-2612-name", UNTIL = "2027-01-31", KEY = "rk_ntc_" + ID;
  function show() {
    if (document.querySelector(".md.on") || document.getElementById("rkall")) return;
    var back = document.activeElement, el = document.createElement("div"); el.id = "rkall";
    el.innerHTML = '<style>#rkall{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(40,30,20,.55)}' +
      '#rkall .rab{width:min(600px,100%);max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden;color:#2B2622;font-size:16px;line-height:1.7;outline:none;box-shadow:0 12px 40px rgba(0,0,0,.3)}' +
      '#rkall .ras{overflow:auto;padding:22px 24px 6px}#rkall .rak{display:inline-block;padding:1px 12px;border-radius:12px;background:#FBF3EC;color:#A9532A;font-size:14px;font-weight:700}' +
      '#rkall h2{margin:8px 0 12px;font-size:21px;line-height:1.5}#rkall .rav{margin:0 0 12px}#rkall .rat{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;outline:none}#rkall .rat::-webkit-scrollbar{display:none}#rkall figure{flex:0 0 100%;min-width:0;margin:0;scroll-snap-align:start;scroll-snap-stop:always}#rkall img{display:block;width:100%;height:31vh;object-fit:contain;margin:0}#rkall figcaption{margin:4px 0 0;text-align:center;font-size:14.5px;font-weight:700;line-height:1.5}' +
      '#rkall .ran{display:flex;align-items:center;justify-content:center;gap:9px}#rkall .ran i{width:9px;height:9px;border-radius:50%;background:#DCCFC1}#rkall .ran i.on{background:#A9532A}#rkall .ran .rar{width:44px;height:44px;padding:0 0 4px;background:none;color:#A9532A;font-size:32px;line-height:1}#rkall .rar:disabled{opacity:.25;cursor:default}' +
      '#rkall p{margin:0 0 10px}#rkall ol{margin:0 0 10px;padding-left:1.5em}#rkall li{margin:3px 0}#rkall .rap{margin:0 0 10px;font-size:14.5px;color:#6b5d50}' +
      '#rkall .raf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding:14px 24px;border-top:1px solid #E7DED2}' +
      '#rkall label{display:flex;align-items:center;gap:9px;min-height:44px;font-size:15.5px;cursor:pointer}#rkall input{width:22px;height:22px;margin:0;accent-color:#A9532A}' +
      '#rkall button{height:48px;padding:0 34px;border:0;border-radius:8px;background:#A9532A;color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
      '@media(max-width:520px){#rkall .rab{font-size:15px;line-height:1.6}#rkall img{height:26vh}#rkall .ras{padding:14px 18px 2px}#rkall h2{font-size:19px}#rkall .raf{padding:8px 18px 14px}#rkall .rac{width:100%}}</style>' +
      '<div class="rab" role="dialog" aria-modal="true" aria-labelledby="rkallT" tabindex="-1"><div class="ras"><span class="rak">お知らせ</span>' +
      '<h2 id="rkallT">塗り絵に、題名・名前・日付を書ける欄をつけられるようになりました</h2>' +
      '<div class="rav"><div class="rat" tabindex="-1"><figure><img src="/name-guide.png?v=2" width="1102" height="780" alt="絵の下に、題名・名前・日付の欄がついた塗り絵"><figcaption>絵の下に、こんな欄がつきます</figcaption></figure>' +
      '<figure><img src="/name-guide2.png?v=2" width="1102" height="640" alt="塗り絵を開いた画面。保存ボタンの上に、欄をつけるチェックと「題名入り」「題名は空欄」のボタンがある"><figcaption>保存ボタンの上で選びます</figcaption></figure></div>' +
      '<div class="ran"><button type="button" class="rar" data-go="-1" aria-label="前の画像">‹</button><i class="on"></i><i></i><button type="button" class="rar" data-go="1" aria-label="次の画像">›</button></div></div>' +
      '<ol><li>塗り絵を押して、大きく表示します。</li><li>保存ボタンの上の<b>四角にチェック</b>を入れて、<b>「題名入り」</b>か<b>「題名は空欄」</b>を選びます。</li><li>そのまま保存・印刷すると、絵の下に欄がつきます。</li></ol>' +
      '<p><b>一度選べば、次からは絵を開かなくても、一覧の「保存する」を押すだけで欄がつきます。</b>いらないときは、左の四角のチェックを外します。</p>' +
      '<p>脳トレにも、同じように<b>「名前・日付の欄」</b>をつけられます。</p>' +
      '<p class="rap">何も選ばなければ、今までどおりのプリントです。</p></div>' +
      '<div class="raf"><label><input type="checkbox">今後このお知らせを出さない</label><button type="button" class="rac">閉じる</button></div></div>';
    function close() {
      try { sessionStorage.setItem(KEY, "1"); if (el.querySelector("input").checked) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) {}
      document.removeEventListener("keydown", key, true); el.remove(); document.body.style.overflow = ov;
      if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
    }
    function key(e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      var a = [].slice.call(el.querySelectorAll("input,button:not(:disabled)")), i = a.indexOf(document.activeElement);
      e.preventDefault(); a[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + a.length) % a.length].focus();
    }
    var ov = document.body.style.overflow; document.body.style.overflow = "hidden";
    el.addEventListener("click", function (e) { if (e.target === el) close(); });
    el.querySelector(".rac").onclick = close;
    var tr = el.querySelector(".rat"), dt = el.querySelectorAll(".ran i"), ar = el.querySelectorAll(".rar");
    var at = function () { return tr.clientWidth ? Math.round(tr.scrollLeft / tr.clientWidth) : 0; };
    var mark = function () { var n = at(); dt.forEach(function (d, i) { d.className = i === n ? "on" : ""; }); ar[0].disabled = n === 0; ar[1].disabled = n === dt.length - 1; };
    ar.forEach(function (b) { b.onclick = function () { tr.scrollTo({ left: (at() + +b.dataset.go) * tr.clientWidth, behavior: "smooth" }); }; });
    tr.addEventListener("scroll", mark, { passive: true }); document.addEventListener("keydown", key, true);
    document.body.appendChild(el); mark(); try { el.querySelector("input").checked = localStorage.getItem(KEY) === "1"; } catch (e) {} el.querySelector(".rab").focus({ preventScroll: true });
  }
  if (!/^\/(index\.html)?$/.test(location.pathname)) return; // トップページだけ
  // トップの「NEW 名前を書く欄」を押したら、いつでも開く
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-ntc-name]")) { e.preventDefault(); show(); } });
  try {
    if (localStorage.getItem(KEY) === "1" || sessionStorage.getItem(KEY) === "1") return;
    if (new Date(Date.now() + 324e5).toISOString().slice(0, 10) > UNTIL) return;
  } catch (e) { return; }
  function go() { setTimeout(show, 900); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

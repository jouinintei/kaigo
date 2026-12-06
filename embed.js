(function () {
  var q = new URLSearchParams(location.search);
  if (q.get("embed") !== "1" || window.parent === window) return;
  window.RK_EMBED = true;
  var de = document.documentElement; de.classList.add("emb");
  var st = document.createElement("style");
  st.textContent = ".emb body{background:transparent}.emb #hd,.emb #ft{display:none}.emb .kw{padding:0 0 10px}.emb .ph1{padding:4px 0 0}.emb .ph1 .ey,.emb .ph1 h1{display:none}" +
    ".embsw{display:inline-flex;gap:6px;background:#fff;border:1px solid var(--line);border-radius:999px;padding:5px;margin:0 0 12px}.embsw a{padding:8px 20px;border-radius:999px;text-decoration:none;color:#4A423A;font-size:15.5px;font-weight:700}.embsw a[aria-current]{background:var(--btn);color:#fff}";
  document.head.appendChild(st);
  function post(m) { try { window.parent.postMessage(m, location.origin); } catch (e) {} }
  window.RK_TOAST = function (m) { post({ rkToast: m }); };
  document.addEventListener("DOMContentLoaded", function () {
    var ph = document.querySelector(".ph1"), calc = /keisan/.test(location.pathname);
    if (ph) {
      var sw = document.createElement("nav"); sw.className = "embsw"; sw.setAttribute("aria-label", "つくるものの種類");
      sw.innerHTML = '<a href="/noutore-gen.html?embed=1"' + (calc ? "" : ' aria-current="page"') + '>脳トレをつくる</a><a href="/keisan.html?embed=1"' + (calc ? ' aria-current="page"' : "") + '>計算プリントをつくる</a>';
      ph.insertBefore(sw, ph.firstChild);
      var p = ph.querySelector("p"); if (p) p.textContent = "種類と難しさを選ぶと、押すたびに新しい問題ができます。答えも自動でつくので、そのまま丸付けに使えます。";
    }
    var send = function () { var m = document.getElementById("minna"); post({ rkH: Math.ceil(de.scrollHeight), rkMinna: m ? m.offsetTop : 0 }); };
    if (window.ResizeObserver) new ResizeObserver(send).observe(document.body);
    window.addEventListener("load", send); setTimeout(send, 300); setTimeout(send, 1500);
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (!a) return; var u = new URL(a.href, location.href); if (u.origin === location.origin && /^\/(keisan|noutore-gen)\.html$/.test(u.pathname)) { if (!u.searchParams.get("embed")) { u.searchParams.set("embed", "1"); a.href = u.toString(); } } else if (u.origin === location.origin) { a.target = "_top"; } });
    window.scrollTo = function () {};
  });
})();

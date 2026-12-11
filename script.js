/* C · Programming for Problem Solving — theme, progress, session rail, copy. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "c-theme";
  var DKEY = "c-done";

  /* ---------- theme ---------- */
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") root.dataset.theme = saved;
  } catch (e) {}
  if (!root.dataset.theme) root.dataset.theme = "light";

  function paintTheme() {
    var btn = document.querySelector("[data-theme-btn]");
    if (!btn) return;
    var dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    var t = btn.querySelector(".tt");
    if (t) t.textContent = dark ? "Day" : "Night";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-btn]");
    if (!b) return;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, root.dataset.theme); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  /* ---------- scroll progress ---------- */
  var bar = document.getElementById("bar");
  function progress() {
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    var pc = document.querySelector(".status .pc");
    if (pc) pc.textContent = Math.round(max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  addEventListener("scroll", progress, { passive: true });
  addEventListener("resize", progress);
  progress();

  /* ---------- done tracking ---------- */
  function readDone() {
    try { return JSON.parse(localStorage.getItem(DKEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function writeDone(o) {
    try { localStorage.setItem(DKEY, JSON.stringify(o)); } catch (e) {}
  }
  var done = readDone();

  function paintProgressWidgets() {
    var n = 0;
    for (var k in done) if (done[k]) n++;
    var rp = document.querySelector(".rail .rp");
    if (rp) {
      var total = document.querySelectorAll(".sess").length;
      var unitDone = document.querySelectorAll(".sess.done").length;
      rp.textContent = total ? unitDone + " / " + total + " sessions marked done" : "";
    }
    document.querySelectorAll(".unit[data-f]").forEach(function (row) {
      var f = row.dataset.f, total = +row.dataset.count || 0, c = 0;
      row.querySelectorAll(".ticks i").forEach(function (t) { t.classList.remove("on"); });
      var keys = Object.keys(done).filter(function (k) { return k.indexOf(f) === 0 && done[k]; });
      c = keys.length;
      row.querySelectorAll(".ticks i").forEach(function (t, i) { if (i < c) t.classList.add("on"); });
      var tag = row.querySelector(".go .done");
      if (tag) tag.textContent = c ? c + " / " + total + " done" : "";
    });
  }

  document.querySelectorAll(".sess[data-sid]").forEach(function (s) {
    var sid = s.dataset.sid;
    var btn = s.querySelector(".donebtn");
    if (done[sid]) s.classList.add("done");
    function paint() {
      s.classList.toggle("done", !!done[sid]);
      if (btn) {
        btn.setAttribute("aria-pressed", done[sid] ? "true" : "false");
        btn.textContent = done[sid] ? "Done" : "Mark done";
      }
      var link = document.querySelector('.rail a[href="#' + s.id + '"]');
      if (link) link.classList.toggle("done", !!done[sid]);
      paintProgressWidgets();
    }
    if (btn) btn.addEventListener("click", function () {
      done[sid] = !done[sid];
      if (!done[sid]) delete done[sid];
      writeDone(done);
      paint();
    });
    paint();
  });

  /* ---------- session rail: current section ---------- */
  var sess = [].slice.call(document.querySelectorAll(".sess[id]"));
  var links = {};
  document.querySelectorAll(".rail a[href^='#']").forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  function setActive(id) {
    if (!links[id]) return;
    for (var k in links) links[k].classList.toggle("on", k === id);
    var lab = document.querySelector(".status .sn");
    if (lab) lab.textContent = id.toUpperCase();
  }
  if (sess.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setActive(en.target.id);
      });
    }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });
    sess.forEach(function (s) { io.observe(s); });
    setActive(sess[0].id);
  }

  /* ---------- copy code ---------- */
  document.querySelectorAll(".code").forEach(function (fig) {
    var btn = fig.querySelector(".cap button");
    var code = fig.querySelector("code");
    if (!btn || !code) return;
    btn.addEventListener("click", function () {
      var text = code.textContent;
      var ok = function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) {}
        ta.remove();
      }
    });
  });

  /* ---------- home: tick counts ---------- */
  paintProgressWidgets();
})();

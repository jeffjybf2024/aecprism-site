// The chapters: how the words in front of the picture come and go (assets/css/chapters.css).
// The picture keeps its scroll and never carries words up the screen; over it, one chapter at a time stands in one place
// and blurs in while the page is at its beat, and blurs out after it; the camera travels between beats with no words.
// - The services' opening block (index.html .chb: overline, a two-line headline, a paragraph) is up while the film is
//   within data-from .. data-to (film stations); its scrim (.chs) is behind it (body.ch-text).
// - The four service lines' columns (services.js .svl.chin): their heads blur in, their panels come in sideways.
//   body.ch-panel says a column is up (the rail's moving tag would sit on its edge).
// - The sections after the film (main.js postTick holds each section's content at one place and sets .st-in while it is
//   up): here each is cut into parts that blur in one after another (.st-p, --std: its delay), its headline line by line
//   (.chl), CONTACT's heading glyph by glyph (.chg), TEAM's figures one by one; RESULTS' screenshots come in sideways.
//   The overview's stage (overview.js) is held in place too, and blurs in and out (#overview.st-in).
// - After a message has gone (main.js calls PRISM_onSent): the card folds and flies into the logo on the globe, a small
//   mark stays there, and the card comes back with the thank-you.
// The rail (#chr) on the right names the chapters, marks the one on screen and rolls its number; its nodes go there.
// Phones get a 2px bar under the top bar (#chrBar) for how far down the page is.
// Reads window.PRISM_STORY (main.js): p, autoplay, filmY(p), stationAtY(y).
(function () {
  "use strict";
  var root = document.getElementById("svc");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function story() { return window.PRISM_STORY || {}; }
  function flag(c, on) { if (on !== document.body.classList.contains(c)) document.body.classList.toggle(c, on); }

  // ---------- the parts' delays (s): the overline, then the headline line by line (0.3 s apart), then the rest ----------
  var D_K = 0.15, D_L0 = 0.25, D_LN = 0.3, D_REST = 0.3, D_STEP = 0.12, D_FACT = 0.15, D_GLYPH = 0.09;
  function lines(h, d0) {
    var parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map(function (s) { return '<span class="chl">' + s + "</span>"; }).join("");
    [].forEach.call(h.querySelectorAll(".chl"), function (l, i) { l.style.setProperty("--std", (d0 + i * D_LN).toFixed(2) + "s"); });
    return d0 + (parts.length - 1) * D_LN;
  }
  // glyph by glyph (words kept whole, so a line breaks only between them)
  function glyphs(h, d0) {
    var txt = h.textContent, n = 0, html = "";
    txt.split(/(\s+)/).forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { html += " "; return; }
      html += '<span class="chw">' + Array.from(w).map(function (c) {
        return '<span class="chg" style="--std:' + (d0 + n++ * D_GLYPH).toFixed(2) + 's">' + c.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>";
      }).join("") + "</span>";
    });
    h.innerHTML = html;
    return d0 + Math.max(0, n - 1) * D_GLYPH + 0.25;
  }

  // ---------- the services' opening block ----------
  var blocks = root ? [].map.call(root.querySelectorAll(".chb[data-from]"), function (el) {
    return { el: el, from: +el.dataset.from, to: +el.dataset.to, on: false };
  }) : [];
  function splitBlock(B) {
    var h = B.el.querySelector(".chb-h"), d = D_L0;
    if (h) d = lines(h, D_L0) + D_REST;
    [].forEach.call(B.el.children, function (c) {
      if (c === h) return;
      if (c.classList.contains("chb-k")) { c.style.setProperty("--std", D_K + "s"); return; }
      c.style.setProperty("--std", d.toFixed(2) + "s"); d += D_STEP;
    });
  }
  function setOn(B, on) {
    if (on === B.on) return;
    B.on = on; B.el.classList.toggle("in", on); B.el.setAttribute("aria-hidden", on ? "false" : "true");
  }

  // ---------- the sections after the film: their parts ----------
  var secs = [].slice.call(document.querySelectorAll("main > section[data-s]"));
  function splitSec(sec) {
    var d = D_REST, dHead = D_REST, list = [];
    // the parts in reading order: the wrappers' children (CONTACT's words column taken part by part, its form whole)
    [].forEach.call(sec.children, function (k) {
      if (k.classList.contains("imm-bg")) return;
      if (k.classList.contains("carousel")) { k.classList.add("st-side"); return; }
      [].forEach.call(k.children, function (c) {
        if (c.tagName === "DIV" && !c.className) [].forEach.call(c.children, function (cc) { list.push(cc); });
        else list.push(c);
      });
    });
    list.forEach(function (c) {
      if (c.classList.contains("kicker") && !c.classList.contains("flow-k") && d === D_REST) { c.classList.add("st-p"); c.style.setProperty("--std", D_K + "s"); return; }
      if (/^H[12]$/.test(c.tagName)) {
        c.classList.add("st-h");
        d = dHead = (sec.id === "contact" ? glyphs(c, D_L0) : lines(c, D_L0)) + D_REST;
        return;
      }
      // (the card beside the words: it comes as the heading is whole, while the words go on under it)
      if (c.tagName === "FORM") { c.classList.add("st-card"); c.style.setProperty("--std", (dHead - 0.1).toFixed(2) + "s"); return; }
      if (c.classList.contains("facts")) {
        // the figures one by one, as a band
        [].forEach.call(c.children, function (li) { li.classList.add("st-p"); li.style.setProperty("--std", d.toFixed(2) + "s"); d += D_FACT; });
        d += D_STEP - D_FACT; return;
      }
      c.classList.add("st-p"); c.style.setProperty("--std", d.toFixed(2) + "s"); d += D_STEP;
    });
    var side = sec.querySelector(".st-side");
    if (side) side.style.setProperty("--std", Math.max(0.3, d - 2 * D_STEP).toFixed(2) + "s");
  }
  function splitAll() { blocks.forEach(splitBlock); if (document.body.classList.contains("st-on")) secs.forEach(splitSec); }
  splitAll();
  var prevLang = window.PRISM_onLang;
  window.PRISM_onLang = function () { if (prevLang) prevLang(); splitAll(); };

  // ---------- the overview's stage: held in place, in and out by blur ----------
  // (overview.js keeps its stage on the screen while the section passes; before and after that the stage would come up
  // from the bottom and go out at the top: here it is held at the top of the screen and is up only from a quarter of a
  // screen before its hold until just after it)
  var ovw = document.getElementById("overview"), ovwPin = ovw ? ovw.querySelector(".ovw-pin") : null, ovwT = "", ovwOn = null;
  function overviewTick() {
    if (!ovw || !ovwPin) return;
    var r = ovw.getBoundingClientRect(), vh = innerHeight || 1, x1 = Math.max(1, ovw.offsetHeight - ovwPin.offsetHeight) / vh, q = -r.top / vh;
    var dy = r.top > 0 ? -r.top : r.bottom < vh ? vh - r.bottom : 0;
    if (r.bottom < -vh || r.top > 2 * vh) dy = 0;
    var t = dy ? "0 " + Math.round(dy) + "px" : "";
    if (t !== ovwT) { ovwT = t; ovwPin.style.translate = t; }
    var on = q > -0.25 && q < x1 + 0.08;
    if (on !== ovwOn) { ovwOn = on; ovw.classList.toggle("st-in", on); }
  }

  // ---------- after a message has gone: the card flies into the logo on the globe ----------
  // The logo stands at the globe's centre: at CONTACT that is the middle of the screen on wide screens, the middle a
  // quarter down on phones (earth-site.js). A copy of the card folds (0.25 s) and flies there (ease-in, 0.7 s, smaller,
  // turning 8°); a small mark stays on the logo; then the card itself comes back with the thank-you (main.js has put it in).
  var mark = null, contact = document.getElementById("contact");
  function logoAt() { var ph = innerWidth <= 760; return { x: innerWidth * 0.5, y: innerHeight * (ph ? 0.27 : 0.5) }; }
  window.PRISM_onSent = function (form) {
    if (!form || reduce || !form.animate) return;
    var r = form.getBoundingClientRect(), L = logoAt();
    var cp = form.cloneNode(true);
    cp.removeAttribute("id"); [].forEach.call(cp.querySelectorAll("[id]"), function (e) { e.removeAttribute("id"); });
    cp.setAttribute("aria-hidden", "true"); cp.classList.add("st-fly");
    cp.style.cssText = "position:fixed;margin:0;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;z-index:60;pointer-events:none";
    // (out of CONTACT the copy would lose the card's night look: it takes the card's own colours with it)
    var cs = getComputedStyle(form);
    cp.style.backgroundColor = cs.backgroundColor; cp.style.borderColor = cs.borderColor; cp.style.color = cs.color; cp.style.boxShadow = cs.boxShadow;
    document.body.appendChild(cp);
    form.classList.add("st-gone");
    var dx = L.x - (r.left + r.width / 2), dy = L.y - (r.top + r.height / 2);
    var fold = cp.animate([{ transform: "none" }, { transform: "scale(.92,.06)" }], { duration: 250, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    fold.onfinish = function () {
      var fly = cp.animate([
        { transform: "translate(0,0) scale(.92,.06) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) scale(.05,.01) rotate(8deg)", opacity: 0.15 }
      ], { duration: 700, easing: "cubic-bezier(.55,0,.85,.35)", fill: "forwards" });
      fly.onfinish = function () {
        cp.remove();
        if (!mark) { mark = document.createElement("i"); mark.className = "st-mark"; mark.setAttribute("aria-hidden", "true"); document.body.appendChild(mark); }
        mark.style.left = L.x.toFixed(0) + "px"; mark.style.top = L.y.toFixed(0) + "px";
        mark.classList.remove("on"); void mark.offsetWidth; mark.classList.add("on");
        form.classList.remove("st-gone"); form.classList.add("st-back");
        setTimeout(function () { form.classList.remove("st-back"); }, 900);
      };
    };
  };

  // ---------- the rail ----------
  // the chapters and where each begins (film stations; from 9 on, the page's sections) and where its node goes
  var CH = [
    { id: "dev", from: 4.17, go: 5.2 }, { id: "design", from: 6, go: 6.2 }, { id: "build", from: 7, go: 7.2 },
    { id: "ops", from: 8, go: 8.2 }, { id: "overview", from: 9, go: 9.1 }, { id: "vision", from: 9.6, go: 10 },
    { id: "results", from: 10.6, go: 11 }, { id: "impact", from: 11.6, go: 12 }, { id: "why", from: 12.6, go: 13 },
    { id: "team", from: 13.5, go: 14 }, { id: "contact", from: 14.5, go: 15 }
  ];
  var RAIL_FROM = 4.17;
  var rail = document.getElementById("chr"), bar = document.getElementById("chrBar"), btns = [], odo = null, digits = [];
  if (rail) {
    rail.hidden = false;
    btns = CH.map(function (c) { return rail.querySelector('[data-go="' + c.id + '"]'); });
    btns.forEach(function (b, i) { if (b) b.addEventListener("click", function () { go(i); }); });
    odo = rail.querySelector(".odo");
    if (odo) for (var di = 0; di < 2; di++) {
      var col = document.createElement("span"); col.className = "odo-d";
      for (var n = 0; n <= 9; n++) { var i = document.createElement("i"); i.textContent = n; col.appendChild(i); }
      odo.appendChild(col); digits.push(col);
    }
  }
  // the scroll position of a station: the film's own (filmY), else found along the page (stationAtY is monotonic)
  function yOf(p) {
    var s = story();
    if (p < 9 && typeof s.filmY === "function") return s.filmY(p);
    if (typeof s.stationAtY !== "function") return -1;
    var lo = 0, hi = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (s.stationAtY(mid) < p) lo = mid; else hi = mid; }
    return hi;
  }
  function go(i) {
    var y = yOf(CH[i].go); if (y < 0) return;
    window.scrollTo({ top: Math.round(y), behavior: reduce ? "instant" : "smooth" });
  }
  var curI = -2, railOn = null, barOn = null, barK = "";
  function railTick(p, auto) {
    var ci = -1;
    CH.forEach(function (c, i) { if (p >= c.from) ci = i; });
    if (ci !== curI) {
      curI = ci;
      btns.forEach(function (b, i) {
        if (!b) return;
        b.classList.toggle("cur", i === ci);
        if (i === ci) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      var num = ci < 0 ? 0 : ci + 1;
      digits.forEach(function (d, k) { d.style.setProperty("--n", k === 0 ? Math.floor(num / 10) : num % 10); });
    }
    var on = !auto && p >= RAIL_FROM;
    if (rail && on !== railOn) { railOn = on; rail.classList.toggle("on", on); }
    if (bar) {
      var bo = !auto && p >= 3.4;
      if (bo !== barOn) { barOn = bo; bar.classList.toggle("on", bo); }
      var max = document.documentElement.scrollHeight - innerHeight, k = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0, ks = k.toFixed(4);
      if (ks !== barK) { barK = ks; bar.style.setProperty("--k", ks); }
    }
  }
  // the bar sits just under the top bar
  var topbar = document.querySelector(".topbar");
  function barTop() { if (bar && topbar) bar.style.setProperty("--chr-top", Math.round(topbar.getBoundingClientRect().bottom) + "px"); }
  barTop(); window.addEventListener("resize", barTop);

  // ---------- each frame ----------
  function frame() {
    requestAnimationFrame(frame);
    var s = story(), p = typeof s.p === "number" ? s.p : -1, auto = !!s.autoplay, text = false;
    blocks.forEach(function (B) { var on = !auto && p >= B.from && p < B.to; setOn(B, on); if (on) text = true; });
    flag("ch-text", text);
    overviewTick();
    // (over the overview's board too: its chips run to the right edge)
    flag("ch-panel", !auto && (p >= 4.95 && p < 9.08 || !!ovwOn));
    if (mark) mark.classList.toggle("off", !(contact && contact.classList.contains("st-in")));
    railTick(p, auto);
  }
  requestAnimationFrame(frame);

  window.PrismChapters = { blocks: blocks, go: go };
})();

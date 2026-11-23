// The About page's BACKGROUND (team.html #trend): thirty-odd years of BIM as one curve that grows as the page scrolls.
// A white line rises slowly from 1988 through 2D, 3D, BIM, CDE, 4D/5D and the digital twin (each a wireframe block,
// taller and finer than the one before), turns at 2025 into the AI inflection point and climbs as an orange line
// through what AI does. The company's six milestones come in as the line reaches them, in the chart's empty upper left
// (on a phone, below it): 1988-2025 under Concord Tech's logo, 2026 handed on to AEC PRISM. All drawn here as SVG.
// The section is pinned while it plays (about 3.2 screens of scrolling); scrolling back runs it backwards. Once the
// orange line has grown it breathes (its glow, light flowing up it, its nodes lighting in turn), only while in view.
// With less motion asked for (or without this script) it stands finished, the milestones listed below it.
(function () {
  "use strict";
  var sec = document.getElementById("trend"), svg = document.getElementById("trendSvg");
  var side = document.getElementById("trendSide"), list = document.getElementById("trendCards");
  if (!sec || !svg || !list || !svg.getBBox) return;
  var cards = [].slice.call(list.children);
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrowQ = window.matchMedia ? matchMedia("(max-width: 820px)") : { matches: false };
  var NS = "http://www.w3.org/2000/svg";
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }

  // ---------- the words (English in i18n-about.js, tr.*) ----------
  var ZH = {
    "tr.dt": "數位孿生", "tr.ip": "轉折點", "tr.ctc": "協勤資訊",
    "tr.a1": "自動化|工作流程", "tr.a2": "分析|與檢核", "tr.a3": "預測|與模擬", "tr.a4": "生成|設計方案",
    "tr.a5": "智慧化|EIR / BEP", "tr.a6": "更廣的服務|與生態系"
  };
  function en() { return document.documentElement.lang === "en"; }
  function T(k) { return (en() && window.PRISM_EN && window.PRISM_EN[k]) || ZH[k]; }

  // ---------- two layouts: a wide screen and a phone (taller, larger type) ----------
  // X(year), Y(year) place the white line; P3 is the top of the orange climb; sizes are in the viewBox's units;
  // card: where the milestone cards stand in the chart (x, y, width), null on a phone (they go below it)
  var WIDE = {
    W: 1480, H: 820, axX: 52, axY: 745, axTop: 26, yrY: 785, fs: 1.1,
    X: function (y) { return y < 2000 ? 118 + (y - 1988) / 12 * 78 : 196 + (y - 2000) * 34; },
    Y: function (y) { return 732 - 98 * Math.pow((y - 1988) / 37, 1.5); },
    P3: [1240, 72], br: 158, years: [2000, 2005, 2010, 2015, 2020, 2025, 2030],
    blocks: [[104, 44, 7], [100, 42, 40], [66, 26, 64], [64, 26, 92], [62, 26, 124], [46, 24, 210]],
    ai: [956, 258, 132], tag: [22, 0], card: [78, 56, 600], lift: 18
  };
  var NARROW = {
    W: 720, H: 730, axX: 44, axY: 660, axTop: 60, yrY: 696, fs: 1.15,
    X: function (y) { return y < 2000 ? 62 + (y - 1988) / 12 * 42 : 104 + (y - 2000) * 15.4; },
    Y: function (y) { return 650 - 64 * Math.pow((y - 1988) / 37, 1.5); },
    P3: [530, 132], br: 84, years: [2010, 2020, 2030],
    blocks: [[46, 18, 4], [36, 16, 22], [28, 12, 32], [27, 11, 54], [26, 11, 88], [20, 10, 128]],
    ai: [292, 310, 96], tag: [16, 0], card: null, lift: 12
  };
  // the steps of the white line (year, label key or text, which block); the six AI steps along the orange line
  var STEPS = [[1988, "2D", 0], [2003, "3D", 1], [2009, "BIM", 2], [2011.5, "CDE", 3], [2014, "4D / 5D", 4], [2019, "tr.dt", 5]];
  var AIS = ["tr.a1", "tr.a2", "tr.a3", "tr.a4", "tr.a5", "tr.a6"], AIF = [0.13, 0.28, 0.43, 0.58, 0.73, 0.88];
  // which milestone each card belongs to: the step index (white line), "ip" for 2025, "up" for the climb
  var CARD_AT = [0, 2, 4, 5, "ip", "up"];

  var L, white, orange, Lw = 1, Lo = 1, samples = [], nodes = [], anodes = [], parts = [], flow = [], els = {}, stations = [], cardD = [];
  var dCur = -1, dGoal = 0, built = false, yrLabs = [], root = svg;

  function el(tag, a, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (text != null) e.textContent = text;
    (parent || root).appendChild(e);
    return e;
  }
  function f(v) { return Math.round(v * 10) / 10; }

  // a wireframe block standing on (cx, by): front face w x h, depth d drawn up and to the right, floors and bays
  function block(g, cx, by, w, d, h, floors, bays) {
    var ox = d * 0.56, oy = -d * 0.34, x0 = cx - w / 2, x1 = cx + w / 2, y1 = by - h, p = [];
    p.push("M" + f(x0) + " " + f(by) + "H" + f(x1) + "V" + f(y1) + "H" + f(x0) + "Z");
    p.push("M" + f(x0) + " " + f(y1) + "l" + f(ox) + " " + f(oy) + "H" + f(x1 + ox) + "l" + f(-ox) + " " + f(-oy));
    p.push("M" + f(x1 + ox) + " " + f(y1 + oy) + "V" + f(by + oy) + "l" + f(-ox) + " " + f(-oy));
    var q = [];
    for (var i = 1; i < floors; i++) { var yy = by - h * i / floors; q.push("M" + f(x0) + " " + f(yy) + "H" + f(x1) + "l" + f(ox) + " " + f(oy)); }
    for (var j = 1; j < bays; j++) { var xx = x0 + w * j / bays; q.push("M" + f(xx) + " " + f(by) + "V" + f(y1) + "l" + f(ox) + " " + f(oy)); }
    if (bays > 1) for (j = 1; j < 3; j++) q.push("M" + f(x1 + ox * j / 3) + " " + f(by + oy * j / 3) + "V" + f(y1 + oy * j / 3));
    // its ground plate, a little larger, very faint
    el("path", { d: "M" + f(x0 - 8) + " " + f(by + 3) + "H" + f(x1 + 8) + "l" + f(ox + 6) + " " + f(oy - 4) + "H" + f(x0 + ox - 2) + "Z", class: "tr-plate" }, g);
    el("path", { d: "M" + f(x0) + " " + f(by) + "H" + f(x1) + "V" + f(y1) + "H" + f(x0) + "Z", class: "tr-face" }, g);
    if (q.length) el("path", { d: q.join(""), class: "tr-wire tr-wire-in" }, g);
    el("path", { d: p.join(""), class: "tr-wire" }, g);
    return y1 + oy;
  }

  // ---------- the logos in the cards ----------
  // Concord Tech's logo (assets/img/ctc-logo.png, or .svg) on the 1988-2025 cards; while that file is not there,
  // its name in words stands in its place. AEC PRISM's logo on 2026 is in team.html.
  var CTC = ["assets/img/ctc-logo.png", "assets/img/ctc-logo.svg"], ctcSrc = null, ctcTried = false;
  function ctcFill() {
    [].forEach.call(list.querySelectorAll(".tr-ctc"), function (s) {
      s.textContent = "";
      if (ctcSrc) { var im = new Image(); im.src = ctcSrc; im.alt = T("tr.ctc"); s.appendChild(im); s.classList.remove("tr-lg-t"); }
      else { s.textContent = T("tr.ctc"); s.classList.add("tr-lg-t"); }
    });
  }
  function ctcFind(i) {
    if (i >= CTC.length) { ctcTried = true; return; }
    var im = new Image();
    im.onload = function () { if (im.naturalWidth) { ctcSrc = CTC[i]; ctcTried = true; ctcFill(); } else ctcFind(i + 1); };
    im.onerror = function () { ctcFind(i + 1); };
    im.src = CTC[i];
  }

  // ---------- drawing it all (again when the layout or the language changes) ----------
  // the layout fitted to its box, balanced left and right: the box is the screen's width less 2% each side (16px
  // each side on a phone); on a wide screen the viewBox takes the box's shape. The chart is spread sideways (by k) so
  // that its left end (2D's plate at 1988; the cards stand at the same edge) and its right end (the widest AI tag)
  // both reach the box's edges; the things drawn keep their size, only the years spread out
  function wideFit(k, base) {
    base = base || (narrowQ.matches ? NARROW : WIDE);
    var fig = side.parentNode, w = fig.clientWidth, h = fig.clientHeight, W = base.W;
    if (base === WIDE) W = sec.classList.contains("tr-on") && w && h ? clamp(820 * w / h, 1200, 2600) : 1480;
    var o = {}, q; for (q in base) o[q] = base[q];
    var x0 = base.X(1988), c = leftOf(base);
    var xs = function (x) { return c + (x - x0) * k; };
    o.W = Math.round(W); o.axX = 0; o.narrow = base === NARROW;
    o.X = function (y) { return xs(base.X(y)); };
    o.P3 = [xs(base.P3[0]), base.P3[1]]; o.br = xs(base.br); o.ai = [xs(base.ai[0]), base.ai[1], base.ai[2]];
    o.card = base.card ? [0, base.card[1], base.card[2]] : null;
    return o;
  }
  function leftOf(base) { return base.blocks[0][0] / 2 + 8; }   // 2D's plate reaches this far left of 1988
  // drawn a few times, each time spreading the chart so its widest tag ends at the right edge
  function build() {
    var base = narrowQ.matches ? NARROW : WIDE, k = 1.1, c = leftOf(base);
    for (var i = 0; i < 4; i++) {
      buildOnce(wideFit(k, base));
      var r = 0, off = 0, target = L.W;
      els.tagBoxes.forEach(function (b, j) {
        var right = +b.getAttribute("x") + +b.getAttribute("width");
        if (right > r) { r = right; off = right - anodes[j].x; }
      });
      if (!r || Math.abs(r - target) < 1) break;
      k = clamp(k * (target - c - off) / Math.max(1, r - c - off), 0.6, 3);
    }
  }
  function buildOnce(lay) {
    L = lay;
    while (svg.lastChild && svg.lastChild.nodeName !== "title") svg.removeChild(svg.lastChild);
    svg.setAttribute("viewBox", "0 0 " + L.W + " " + L.H);
    svg.setAttribute("class", "tr-svg" + (L.narrow ? " tr-n" : ""));
    nodes = []; anodes = []; parts = []; flow = []; els = {}; root = svg;
    var s = L.fs, defs = el("defs", {});
    defs.innerHTML =
      '<radialGradient id="trHalo"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".95"/><stop offset=".25" stop-color="#f0a64a" stop-opacity=".55"/><stop offset="1" stop-color="#f0a64a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="trTipW"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="trFlow"><stop offset="0" stop-color="#fff6e6"/><stop offset=".35" stop-color="#ffc47a" stop-opacity=".9"/><stop offset="1" stop-color="#f0a64a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="trAiG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc47a"/><stop offset="1" stop-color="#e8862a"/></linearGradient>' +
      '<linearGradient id="trWhite" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb4dc" stop-opacity=".5"/><stop offset=".25" stop-color="#e8eefc"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<filter id="trBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="trBlurS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>';

    // the faint grid (no axis lines); the years along the bottom come in as the line reaches them (see draw)
    var d = "";
    for (var yy = L.axY - 80; yy > L.axTop; yy -= 80) d += "M" + L.axX + " " + yy + "H" + (L.W - L.axX);
    el("path", { d: d }, el("g", { class: "tr-grid" }));
    // everything from here on (the year lines of the grid, the years, the lines, the steps, AI and its tags) is one group
    els.plot = root = el("g", { class: "tr-plot" });
    d = "";
    L.years.forEach(function (y) { d += "M" + f(L.X(y)) + " " + L.axTop + "V" + L.axY; });
    el("path", { d: d }, el("g", { class: "tr-grid" }));
    var ax = el("g", { class: "tr-axis" });
    yrLabs = [];
    var ylab = function (x, t, yr) { yrLabs.push({ e: el("text", { x: f(x), y: L.yrY, class: "tr-yr", "font-size": 17 * s, "text-anchor": "middle" }, ax, t), yr: yr }); };
    ylab(L.X(1988), "1988", 1988);
    L.years.forEach(function (y) { if (y !== 2025) ylab(L.X(y), String(y), y); });

    // the white line, from 1988 to 2025, as points every quarter year (their lengths kept, to find each step on it)
    samples = []; var pts = [], len = 0, px, py;
    for (var yr = 1988; yr <= 2025.001; yr += 0.25) {
      var x = L.X(yr), y = L.Y(yr);
      if (pts.length) len += Math.hypot(x - px, y - py);
      samples.push([yr, len]); pts.push(f(x) + " " + f(y)); px = x; py = y;
    }
    Lw = len;
    var lineG = el("g", { class: "tr-lines" });
    els.whiteGlow = el("path", { d: "M" + pts.join("L"), class: "tr-white-glow", filter: "url(#trBlurS)" }, lineG);
    white = el("path", { d: "M" + pts.join("L"), class: "tr-white" }, lineG);
    // the orange climb: a curve from 2025 that steepens
    var P0 = [L.X(2025), L.Y(2025)], P3 = L.P3, w0 = (L.narrow ? L.W : 1480) / 1600;
    var od = "M" + f(P0[0]) + " " + f(P0[1]) + "C" + f(P0[0] + 70 * w0) + " " + f(P0[1] - 34 * w0) + " " + f(P3[0] - 62 * w0) + " " + f(P3[1] + 210 * w0 * (L.narrow ? 1.6 : 1)) + " " + f(P3[0]) + " " + f(P3[1]);
    // the faint streaks of light around it
    var rs = 7; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
    els.streaks = el("g", { class: "tr-streaks" }, lineG);
    for (var k = 0; k < 12; k++) {
      var ex = P0[0] + (0.15 + rnd() * 0.95) * (P3[0] - P0[0]) + (rnd() - 0.3) * 160 * w0, ey = P3[1] + rnd() * (P0[1] - P3[1]) * 0.8 - 30;
      el("path", { d: "M" + f(P0[0]) + " " + f(P0[1]) + "Q" + f((P0[0] + ex) / 2 + (rnd() - 0.5) * 120 * w0) + " " + f((P0[1] + ey) / 2 + 40) + " " + f(ex) + " " + f(ey) }, els.streaks);
    }
    els.orangeGlow = el("path", { d: od, class: "tr-orange-glow", filter: "url(#trBlur)" }, lineG);
    orange = el("path", { d: od, class: "tr-orange" }, lineG);
    Lo = orange.getTotalLength();
    white.style.strokeDasharray = els.whiteGlow.style.strokeDasharray = Lw + " " + (Lw + 10);
    orange.style.strokeDasharray = els.orangeGlow.style.strokeDasharray = Lo + " " + (Lo + 10);
    // light points around the climb
    els.dots = el("g", { class: "tr-dots" }, lineG);
    for (k = 0; k < (L.narrow ? 60 : 110); k++) {
      var t = Math.pow(rnd(), 0.75), p = orange.getPointAtLength(t * Lo), sp = (rnd() + rnd() + rnd() - 1.5) * 70 * w0;
      var dot = el("circle", { cx: f(p.x + sp), cy: f(p.y + (rnd() - 0.5) * 50 * w0), r: f((0.6 + rnd() * 2.2) * Math.max(w0, 0.7)), style: "animation-delay:" + (-rnd() * 4).toFixed(2) + "s" }, els.dots);
      parts.push([dot, Lw + t * Lo]);
    }
    // the light flowing up the orange line (moved by life() below)
    els.flow = el("g", { class: "tr-flow" }, lineG);
    for (k = 0; k < (L.narrow ? 9 : 14); k++) flow.push(el("circle", { r: f((5 + (k % 3) * 2) * s), fill: "url(#trFlow)", cx: -99, cy: -99 }, els.flow));

    // the steps of the white line: a node, and above it a wireframe block, each taller and finer than the last
    var stepsG = el("g", { class: "tr-steps" });
    STEPS.forEach(function (st, i) {
      var x = L.X(st[0]), y = L.Y(st[0]), b = L.blocks[st[2]], gg = el("g", { class: "tr-step" }, stepsG);
      var bg = el("g", { class: "tr-blk" }, gg);
      var floors = [1, 3, 5, 7, 9, 18][i], bays = [0, 2, 3, 3, 3, 3][i];
      var top = block(bg, x, y - L.lift, b[0], b[1], b[2], floors, bays);
      if (i === 0) {   // 2D: a plan drawn on the slab
        var ox = b[1] * 0.56, oy = -b[1] * 0.34, x0 = x - b[0] / 2, ty = y - L.lift - b[2];
        el("path", { class: "tr-wire tr-wire-in", d: "M" + f(x0 + b[0] * 0.35) + " " + f(ty) + "l" + f(ox) + " " + f(oy) + "M" + f(x0 + b[0] * 0.7) + " " + f(ty) + "l" + f(ox * 0.6) + " " + f(oy * 0.6) +
          "M" + f(x0 + ox * 0.5) + " " + f(ty + oy * 0.5) + "h" + f(b[0] * 0.7) }, bg);
      }
      el("circle", { cx: f(x), cy: f(y), r: 11 * s, class: "tr-node-h" }, gg);
      el("circle", { cx: f(x), cy: f(y), r: 4.6 * s, class: "tr-node" }, gg);
      var name = st[1].indexOf("tr.") === 0 ? T(st[1]) : st[1], ly;
      if (i === 5) {   // the digital twin: its name a little above, on a thin line
        ly = top - 34 * s;
        el("path", { d: "M" + f(x + b[1] * 0.28) + " " + f(top - 4) + "V" + f(ly + 8), class: "tr-lead" }, gg);
      } else ly = top - 12 * s;
      el("text", { x: f(x + b[1] * 0.28), y: f(ly), "text-anchor": "middle", class: "tr-lab", "font-size": (i === 5 ? 20 : 22) * s * (L.narrow ? 0.82 : 1) }, gg, name);
      nodes.push({ g: gg, blk: bg, d: i ? dAt(st[0]) : -90, x: x, y: y });   // 2D stands from the start
    });

    // 2025: the inflection point, AI, and the year marked on the axis
    var ipG = el("g", { class: "tr-ip" });
    el("path", { d: "M" + f(P0[0]) + " " + f(P0[1] + 12) + "V" + L.axY, class: "tr-ip-dash" }, ipG);
    el("text", { x: f(P0[0]), y: L.yrY, class: "tr-yr tr-yr-ip", "font-size": 17 * s, "text-anchor": "middle" }, ipG, "2025");
    els.halo = el("circle", { cx: f(P0[0]), cy: f(P0[1]), r: 46 * s, fill: "url(#trHalo)", class: "tr-ip-halo" }, ipG);
    el("circle", { cx: f(P0[0]), cy: f(P0[1]), r: 8 * s, class: "tr-ip-dot" }, ipG);
    var aiG = el("g", { class: "tr-ai" });
    el("text", { x: L.ai[0], y: L.ai[1], "text-anchor": "middle", "font-size": L.ai[2], class: "tr-ai-t" }, aiG, "AI");
    el("text", { x: L.ai[0], y: L.ai[1] + 42 * s, "text-anchor": "middle", "font-size": 19 * s, class: "tr-ai-s" }, aiG, T("tr.ip"));
    els.ip = ipG; els.ai = aiG;
    var dIp = Lw;

    // what AI does, along the climb: a node and a tag beside it
    var tagsG = el("g", { class: "tr-tags" }), tagBoxes = [];
    AIS.forEach(function (k2, i) {
      var p2 = orange.getPointAtLength(AIF[i] * Lo), gg = el("g", { class: "tr-tag" }, tagsG);
      var h = el("circle", { cx: f(p2.x), cy: f(p2.y), r: 12 * s, class: "tr-anode-h" }, gg);
      var c = el("circle", { cx: f(p2.x), cy: f(p2.y), r: 6.5 * s, class: "tr-anode" }, gg);
      var lines = T(k2).split("|"), tx = p2.x + L.tag[0] + 14, fs1 = 18 * s, fs2 = 15 * s;
      var box = el("rect", { x: f(p2.x + L.tag[0]), y: f(p2.y - (fs1 + fs2 + 20) / 2), height: f(fs1 + fs2 + 20), width: 180, rx: 4, class: "tr-tag-box" }, gg);
      el("text", { x: f(tx), y: f(p2.y - 3), "font-size": fs1, class: "tr-tag-t" }, gg, lines[0]);
      el("text", { x: f(tx), y: f(p2.y + fs2 + 2), "font-size": fs2, class: "tr-tag-s" }, gg, lines[1] || "");
      tagBoxes.push(box);
      anodes.push({ h: h, c: c, r: 12 * s, rc: 6.5 * s, x: p2.x });
      nodes.push({ g: gg, d: Lw + AIF[i] * Lo, x: p2.x, y: p2.y, ai: 1 });
    });
    els.tagBoxes = tagBoxes;

    // the tip of the line as it grows, and the ring on the step the card is about
    els.ring = el("circle", { r: 17 * s, class: "tr-ring", cx: -99, cy: -99 });
    els.tipH = el("circle", { r: 16 * s, class: "tr-tip-h", fill: "url(#trTipW)" });
    els.tip = el("circle", { r: 4.2 * s, class: "tr-tip" });

    // where along the line each year on the bottom is reached: on the white line by its year, past 2025 where the
    // orange climb passes the year's place, FUTURE at the top
    yrLabs.forEach(function (o) {
      if (o.yr <= 1988) o.d = -40;
      else if (o.yr <= 2025) o.d = dAt(o.yr);
      else if (o.yr > 2100) o.d = Lw + Lo - 4;
      else {
        var xt = L.X(o.yr), lo = 0, hi = Lo;
        if (orange.getPointAtLength(Lo).x < xt) o.d = Lw + Lo - 4;
        else { for (var it = 0; it < 24; it++) { var mid = (lo + hi) / 2; if (orange.getPointAtLength(mid).x < xt) lo = mid; else hi = mid; } o.d = Lw + hi; }
      }
    });

    // where the scroll holds: at each step, longer where a card is to be read
    var dS = nodes.slice(0, 6).map(function (n) { return Math.max(0, n.d); }), dTop = Lw + Lo;
    stations = [[0, 0], [0.05, 0], [0.12, dS[1]], [0.14, dS[1]], [0.22, dS[2]], [0.3, dS[2]], [0.35, dS[3]], [0.37, dS[3]], [0.44, dS[4]], [0.52, dS[4]],
      [0.58, dS[5]], [0.66, dS[5]], [0.72, dIp], [0.78, dIp], [0.94, dTop], [1, dTop]];
    cardD = CARD_AT.map(function (a) { return a === "ip" ? dIp : a === "up" ? Lw + 0.06 * Lo : dS[a]; });
    built = true;
    fitTags();
    place();
    ctcFill();
    dCur = -1; draw(dGoal = goal());
  }

  // the length along the white line at a year
  function dAt(yr) {
    var i = clamp(Math.floor((yr - 1988) / 0.25), 0, samples.length - 2), a = samples[i], b = samples[i + 1];
    return a[1] + (b[1] - a[1]) * clamp((yr - a[0]) / 0.25, 0, 1);
  }
  // the tags as wide as their words
  function fitTags() {
    els.tagBoxes.forEach(function (box) {
      var g = box.parentNode, ts = g.querySelectorAll("text"), w = 0;
      for (var i = 0; i < ts.length; i++) try { w = Math.max(w, ts[i].getComputedTextLength()); } catch (e) {}
      if (w) box.setAttribute("width", f(w + 28));
    });
  }
  // the cards stand in the empty upper left of the chart (wide), or below it (a phone: by the CSS)
  // the cards' big years are as large as the chart's "AI", a little smaller (YR of it), on every screen
  var YR = 0.88;
  function place() {
    var m = svg.getScreenCTM();
    if (m && m.a) side.style.setProperty("--tr-yr", f(L.ai[2] * m.a * YR) + "px");
    if (!L.card || !sec.classList.contains("tr-on")) { side.style.left = side.style.top = side.style.width = side.style.fontSize = ""; return; }
    var fr = side.parentNode.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    if (!m || !sr.width) return;
    var k = m.a, x = sr.left - fr.left + (sr.width - L.W * k) / 2, y = sr.top - fr.top + (sr.height - L.H * k) / 2;
    side.style.left = f(x + L.card[0] * k) + "px"; side.style.top = f(y + L.card[1] * k) + "px"; side.style.width = f(L.card[2] * k) + "px";
    side.style.fontSize = f(clamp(k * 17.5, 13.5, 18)) + "px";
  }

  // ---------- the scroll: how far the line has grown ----------
  function prog() {
    if (!sec.classList.contains("tr-on")) return 1;
    var r = sec.getBoundingClientRect(), run = r.height - innerHeight;
    return run > 0 ? clamp(-r.top / run, 0, 1) : 1;
  }
  function goal() {
    var p = prog(), S = stations;
    for (var i = 1; i < S.length; i++) if (p <= S[i][0]) return S[i - 1][1] + (S[i][1] - S[i - 1][1]) * ss(S[i - 1][0], S[i][0], p);
    return S[S.length - 1][1];
  }

  var lastCard = -2;
  function draw(d) {
    if (!built) return;
    var dw = Math.min(d, Lw), dor = clamp(d - Lw, 0, Lo);
    white.style.strokeDashoffset = els.whiteGlow.style.strokeDashoffset = f(Lw - dw);
    orange.style.strokeDashoffset = els.orangeGlow.style.strokeDashoffset = f(Lo - dor);
    // (a dash of no length still draws its round cap: hidden until it has grown)
    els.oOn = dor > 0.5; els.dor = dor;
    orange.style.opacity = els.oOn ? 1 : 0;
    if (!liveRaf) els.orangeGlow.style.opacity = els.oOn ? 0.8 : 0;
    var tp = d <= Lw ? white.getPointAtLength(dw) : orange.getPointAtLength(dor), up = d > Lw + 0.5;
    els.tip.setAttribute("cx", f(tp.x)); els.tip.setAttribute("cy", f(tp.y)); els.tipH.setAttribute("cx", f(tp.x)); els.tipH.setAttribute("cy", f(tp.y));
    els.tip.classList.toggle("up", up); els.tipH.style.opacity = d >= Lw + Lo - 1 ? 0.25 : 1;
    // the steps and the tags come in as the line reaches them (a short rise, the block drawn up from its base)
    nodes.forEach(function (n) {
      var k = ss(n.d - 6, n.d + (n.ai ? 50 : 70), d);
      n.g.style.opacity = f(k * 100) / 100;
      if (n.blk) n.blk.style.transform = "scaleY(" + (0.04 + 0.96 * ss(n.d - 6, n.d + 90, d)).toFixed(3) + ")";
      else n.g.style.transform = "translateX(" + f((1 - k) * -10) + "px)";
    });
    parts.forEach(function (q) { q[0].classList.toggle("on", d >= q[1]); });
    yrLabs.forEach(function (o) { o.e.style.opacity = ss(o.d - 24, o.d + 6, d).toFixed(3); });
    var kIp = ss(Lw - 30, Lw + 10, d), kAi = ss(Lw + 0.02 * Lo, Lw + 0.2 * Lo, d);
    els.ip.style.opacity = kIp.toFixed(3);
    els.ai.style.opacity = kAi.toFixed(3); els.ai.style.transform = "translateY(" + f((1 - kAi) * 16) + "px)";
    els.streaks.style.opacity = (ss(Lw, Lw + Lo, d) * 0.9).toFixed(3);
    // the cards: only the one reached is shown
    var c = -1;
    for (var i = 0; i < cardD.length; i++) if (d >= cardD[i] - 1) c = i;
    if (!sec.classList.contains("tr-on")) c = 99;
    if (c !== lastCard) {
      lastCard = c;
      cards.forEach(function (li, j) { li.classList.toggle("on", j === c || c === 99); });
    }
    // the ring on the step of the card in view
    var at = c >= 0 && c < 99 ? CARD_AT[c] : -1, rx = -99, ry = -99;
    if (typeof at === "number" && at >= 0) { rx = nodes[at].x; ry = nodes[at].y; }
    else if (at === "ip") { rx = L.X(2025); ry = L.Y(2025); }
    els.ring.setAttribute("cx", f(rx)); els.ring.setAttribute("cy", f(ry));
    els.ring.style.opacity = (at === "up" || c === 99 || c < 0) ? 0 : 1;
    if (els.oOn) wake();
  }

  // ---------- the orange line breathing (requestAnimationFrame, only while the chart is on screen) ----------
  // its glow brightens and dims about every 3 s, a string of light flows up it, its six nodes light in turn
  var liveRaf = 0, inView = false, t0 = 0;
  function life(now) {
    liveRaf = 0;
    if (!built || !inView || !els.oOn || reduce || document.hidden) { rest(); return; }
    var t = (now - t0) / 1000, br = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 3);
    els.orangeGlow.style.opacity = (0.5 + 0.5 * br).toFixed(3);
    els.halo.setAttribute("r", f(46 * L.fs * (0.9 + 0.22 * br)));
    var run = els.dor, n = flow.length;
    for (var i = 0; i < n; i++) {
      var u = ((t * 0.16 + i / n) % 1), p = orange.getPointAtLength(u * run);
      flow[i].setAttribute("cx", f(p.x)); flow[i].setAttribute("cy", f(p.y));
      flow[i].style.opacity = (Math.sin(Math.PI * u) * (0.55 + 0.45 * ((i * 7) % 5) / 4)).toFixed(3);
    }
    var at = (t / 0.55) % (anodes.length + 2);   // one node after another, then a short rest
    anodes.forEach(function (a, j) {
      var k = Math.exp(-Math.pow((at - j) / 0.45, 2));
      a.h.style.opacity = (0.3 + 0.7 * k).toFixed(3); a.h.setAttribute("r", f(a.r * (1 + 0.55 * k)));
      a.c.setAttribute("r", f(a.rc * (1 + 0.25 * k)));
    });
    liveRaf = requestAnimationFrame(life);
  }
  function rest() {
    if (!els.orangeGlow) return;
    els.orangeGlow.style.opacity = els.oOn ? 0.8 : 0;
    flow.forEach(function (c) { c.style.opacity = 0; });
    anodes.forEach(function (a) { a.h.style.opacity = ""; a.h.setAttribute("r", f(a.r)); a.c.setAttribute("r", f(a.rc)); });
    sec.classList.remove("tr-live");
  }
  function wake() {
    if (liveRaf || reduce || !inView || !els.oOn) return;
    if (!t0) t0 = performance.now();
    sec.classList.add("tr-live");
    liveRaf = requestAnimationFrame(life);
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    inView = es[0].isIntersecting;
    if (inView) { sec.classList.add("tr-vis"); wake(); } else sec.classList.remove("tr-vis");
  }, { rootMargin: "0px" }).observe(sec);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) wake(); });

  // ---------- running ----------
  var raf = 0;
  function loop() {
    raf = 0;
    dGoal = goal();
    if (dCur < 0 || reduce) dCur = dGoal; else dCur += (dGoal - dCur) * 0.16;
    if (Math.abs(dGoal - dCur) < 0.4) dCur = dGoal;
    draw(dCur);
    if (dCur !== dGoal) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  if (!reduce) sec.classList.add("tr-on");
  else sec.classList.add("tr-static");
  build();
  ctcFind(0);
  addEventListener("scroll", kick, { passive: true });
  var rsT = 0;
  addEventListener("resize", function () {
    place(); kick();
    // the wide chart takes the box's new shape (drawn again once the resizing has paused)
    clearTimeout(rsT);
    rsT = setTimeout(function () { if (!narrowQ.matches && Math.abs(wideFit(1).W - L.W) > 8) { build(); kick(); } }, 150);
  });
  var onMq = function () { build(); kick(); };
  if (narrowQ.addEventListener) narrowQ.addEventListener("change", onMq); else if (narrowQ.addListener) narrowQ.addListener(onMq);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { build(); kick(); });   // the tags' widths set how far the chart spreads
  // the language: the chart's words are drawn here, so draw it again when the page's language changes
  if (window.MutationObserver) new MutationObserver(function () { build(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

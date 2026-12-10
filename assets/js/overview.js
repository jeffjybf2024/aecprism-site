// The services overview: one circuit board between the services film and VISION (styles: assets/css/overview.css,
// content: assets/js/overview-data.js). AEC PRISM is the chip in the middle; the phases stand in the four quarters,
// each with its roles and, out from every role, its work as words on one trace (what has to be done -> what the AI
// does -> what comes out). Every part has its place once and for all: choosing a chip only flies the view to it.
// The first view has AEC PRISM and the four phases only; a phase chosen brings up its roles, their traces and rows.
// The words on the traces show when a role is chosen; before that the traces are lines of light.
// The board can be held with the left button and moved, at any zoom (not with a finger: that scrolls the page).
// Back up a level: the button by the trail, a click on the board's empty space, or Escape.
// The film behind is the page's own (main.js): this section is tall and its stage stays put; the film holds still for
// that time (the .ovw-hold mark in the page) and turns on towards VISION afterwards.
// The stage comes up as any content does: the title and the AEC PRISM logo, standing where AEC PRISM's chip will be.
// The moment the stage is held the board grows out of the logo by itself, in three seconds: the chip's body round the
// logo, then the traces out to the four phases, then the roles, their rows of work and the board's own dim traces.
// Then it is the reader's to use. Whole, it leaves with the page when the stage lets go. The paper under it is fixed to the screen (not
// to the stage, which moves while the section comes and goes), so it has no edge anywhere on the screen; the board's
// own top and bottom fade out (overview.css), so neither has it.
(function () {
  "use strict";
  var sec = document.getElementById("overview"), DATA = window.OVERVIEW_DATA, EN = window.OVERVIEW_EN || {};
  if (!sec || !DATA) return;
  var pin = sec.querySelector(".ovw-pin"), scene = document.getElementById("ovwScene"), tiltEl = document.getElementById("ovwTilt"), world = document.getElementById("ovwWorld");
  var fx = document.getElementById("ovwFx"), g = fx.getContext("2d"), mini = document.getElementById("ovwMini"), mg = mini.getContext("2d");
  var crumb = document.getElementById("ovwCrumb"), hint = document.getElementById("ovwHint"), sheet = document.getElementById("ovwSheet"), legend = document.getElementById("ovwLegend");
  var hd = sec.querySelector(".ovw-hd"), back = document.getElementById("ovwBack");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // SHEET: a role's work is shown as a sheet from the bottom (a phone, or a screen too narrow for its rows of work to
  // stand on the board at a readable size; aim())
  var W = 0, H = 0, PH = false, SHEET = false, DPR = 1, focus = null, en = false, vis = 0, shown = false, drag = null, dragged = false;
  var INK = "13,27,61", AMB = "240,166,74";
  // Each quarter has a colour of its own, from the site's palette and its near neighbours: amber for development (the
  // land), blue for design (the drawing), teal for building, violet for operations. Chips are tinted with it, traces
  // and rows are drawn in it; within a row the three stretches are the same colour at three strengths.
  var PCOL = ["214,150,54", "66,133,244", "38,160,148", "133,108,226"], STR = [0.6, 0.74, 0.88], STR_HOT = [0.8, 0.92, 1];
  // The colour is in the materials, as on a real board (render/chips.py): a phase's chip has a lid of anodised
  // aluminium in it (qfp-<ph>.webp), a role's chip its pin-one dot and an etched line inked in it (soic-<ph>.webp), and
  // the quarter's traces run under a thin solder mask tinted with it (the canvas, mask()).
  var PKEY = ["dev", "des", "bld", "ops"];
  function deep(c) { return "rgb(" + c.split(",").map(function (v) { return Math.round(+v * 0.5 + 8); }).join(",") + ")"; } // the colour, dark enough to read as words
  var FONT = '"PRISM Text", "Noto Sans TC", sans-serif', MONO = '"JetBrains Mono", ui-monospace, Consolas, monospace';
  function tr(s) { return en ? (EN[s] || s) : s; }

  // ---- the board: every part has its place once and for all (board units; the middle of AEC PRISM is 0,0) ----
  // The quarters go clockwise from the top left (develop, design, build, operate). Nothing is on a strict grid: each
  // phase stands a little differently, the roles step in and out down their column, and the rows of work are as long
  // as their words, so the board reads as something routed by hand, with room between its parts.
  var QUAD = [[-1, -1], [1, -1], [1, 1], [-1, 1]], PHASE = [[560, 370], [610, 330], [545, 395], [620, 345]];
  var STEP = [0, 170, 50, 215, 105], JIT = [0, -14, 16, -8, 10], PITCH = 300, ROW = 56, INDENT = [0, 30, 10, 40], FS = 16;
  var chips = [], links = [], rows = [], idx = 0, hover = null;
  function chip(key, parent, depth, cls, x, y, w, h, html, q) {
    var el = document.createElement("button"); el.type = "button"; el.className = "ov-n " + cls;
    // (AEC PRISM's own chip is the board's middle, not a place to go: it takes no pointer (overview.css) and no focus,
    // so a click on it is a click on the board, one level up; the way home is the trail's first step)
    if (!depth) { el.tabIndex = -1; el.setAttribute("aria-hidden", "true"); }
    el.style.cssText = "left:" + (x - w / 2) + "px;top:" + (y - h / 2) + "px;width:" + w + "px;height:" + h + "px;--sd:" + (6 + (idx * 7 % 6) * 0.8) + "s;--fo:" + (-(idx * 1.37) % 9).toFixed(2) + "s";
    // (the package, from straight above: assets/img/chips; its marking is the page's own type, over it; a metal lid
    // has a glint of its own, .ov-gl, the size of the lid, which a light sweeping across it lights: glint())
    el.innerHTML = '<img class="ov-pkg" src="assets/img/chips/' + (depth === 0 ? "root" : (depth === 1 ? "qfp-" : "soic-") + PKEY[q]) + '.webp" alt="">' +
      (depth < 2 ? '<span class="ov-gl" aria-hidden="true"></span>' : "") +
      '<span class="ov-f"><span>' + html + "</span></span>"; idx++;
    world.appendChild(el);
    var n = { el: el, key: key, parent: parent, depth: depth, x: x, y: y, w: w, h: h, kids: [], gl: el.querySelector(".ov-gl"), q: depth ? q : -1 };
    // (pointed at: its quarter's whole path comes forward, the others step back; flow())
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = n; });
    el.addEventListener("pointerleave", function () { if (hover === n) hover = null; });
    if (parent) parent.kids.push(n);
    el.addEventListener("click", function (e) { e.stopPropagation(); if (playing()) return finish(); if (dragged) { dragged = false; return; } go(n === focus && n.parent ? n.parent : n); });
    chips.push(n);
    return n;
  }
  function sgn(v) { return v < 0 ? -1 : 1; }
  // a trace the way a board is routed: out along x, a 45-degree turn into a lane, along the lane, a 45-degree turn out
  function elbow(S, E, lane) {
    var sx = sgn(E[0] - S[0]), sy = sgn(E[1] - S[1]), dy = Math.abs(E[1] - S[1]);
    if (dy < 0.5) return [S, E];
    var d = Math.min(26, dy / 2);
    return [S, [lane - sx * d, S[1]], [lane, S[1] + sy * d], [lane, E[1] - sy * d], [lane + sx * d, E[1]], E];
  }
  function link(a, b, pts, o) { var l = { a: a, b: b, pts: pts, ph: (links.length * 0.37) % 1, sp: 0.1 + (links.length * 13 % 7) * 0.012, on: 0 }; for (var k in o) l[k] = o[k]; links.push(l); return l; }
  function bundle(a, b, n, gap, mk, o) { for (var w = 0; w < n; w++) { var q = {}; for (var k in o) q[k] = o[k]; if (w !== Math.floor(n / 2)) q.quiet = true; link(a, b, mk((w - (n - 1) / 2) * gap), q); } }

  var root = chip("AEC PRISM", null, 0, "root", 0, 0, 620, 620, '<img class="ov-mark ov-ph" src="assets/img/logo-mark.png" alt=""><img class="ov-word" src="assets/img/logo-word.png" alt="AEC PRISM"><i class="ov-fine">AP-26 · PRISM CORE<br>LOT 2611 · TAIWAN</i>');
  // the logo apart from the face (in the face's own mark's place, which keeps the room for it): the brand's blue and white
  root.el.insertAdjacentHTML("beforeend", '<span class="ov-logo" aria-hidden="true"><img class="ov-lw" src="assets/img/logo-mark.png" alt=""><img class="ov-lb0" src="assets/img/logo-mark.png" alt=""></span>');
  var EXT = { x: 0, y: 0 }; // how far the board reaches from the middle
  DATA.forEach(function (P, q) {
    var sx = QUAD[q][0], sy = QUAD[q][1], px = PHASE[q][0], py = PHASE[q][1];
    var p = chip(P.n, root, 1, "phase", sx * px, sy * py, 300, 300, '<span class="ov-lb"></span><small></small>', q);
    p.sx = sx; p.sy = sy; p.qi = q; p.far = 0; p.wide = 0; p.count = P.roles.length; p.unit = "個角色"; p.col = PCOL[q]; p.el.style.setProperty("--c", p.col);
    // The traces go down in three tiers (tier, the canvas draws each its own way): AEC PRISM to the phases, a bus of
    // three broad gold-copper traces (1); a phase to its roles, two traces in the phase's colour (2); a role to its
    // rows of work, one fine trace, the colour light (3).
    bundle(root, p, 3, 15, function (o) { return elbow([sx * 310, sy * (76 + o)], [sx * (px - 150), sy * (py + o)], sx * ((310 + px - 150) / 2 - o)); }, { lw: 2.1, col: PCOL[q], tier: 1, q: q });
    var n = P.roles.length;
    P.roles.forEach(function (R, k) {
      var rx = 1040 + STEP[k], ry = 160 + PITCH * k + JIT[k];
      var r = chip(R[0], p, 2, "role", sx * rx, sy * ry, 280, 96, '<span class="ov-lb"></span><small></small>', q);
      r.sx = sx; r.sy = sy; r.k = k; r.rows = []; r.count = R[1].length; r.unit = "項工作"; r.col = PCOL[q]; r.el.style.setProperty("--c", r.col);
      // the bus from the phase: the wires keep side by side through both turns; the farthest role takes the nearest lane
      var s0 = py + (k - (n - 1) / 2) * 30, out = ry > s0 ? 1 : -1, lane = out > 0 ? px + 190 + (n - 1 - k) * 16 : px + 190 + n * 16 + k * 16;
      bundle(p, r, 2, 7, function (o) { return elbow([sx * (px + 150), sy * (s0 + out * o)], [sx * (rx - 140), sy * (ry + out * o)], sx * (lane - out * o)); }, { lw: 1.25, col: PCOL[q], tier: 2, q: q, k: k });
      R[1].forEach(function (row, i) {
        var m = R[1].length, y = sy * ry + (i - (m - 1) / 2) * ROW, x0 = rx + 140 + 74 + INDENT[i % 4];
        var rw = { role: r, i: i, t: row, y: y, x0: x0, sx: sx, cuts: null };
        rows.push(rw); r.rows.push(rw);
        rw.link = link(r, rw, elbow([sx * (rx + 140), sy * ry + (i - (m - 1) / 2) * 13], [sx * x0, y], sx * (rx + 140 + 26 + (1.5 - Math.abs(i - (m - 1) / 2)) * 9)), { lw: 0.8, row: rw, col: PCOL[q], tier: 3, q: q, k: k });
      });
      p.far = Math.max(p.far, ry + 150);
    });
  });
  // the names on the chips, in the page's language
  function label() {
    chips.forEach(function (n) {
      if (!n.depth) return;
      n.el.querySelector(".ov-lb").textContent = tr(n.key);
      n.el.querySelector("small").textContent = n.count + " " + tr(n.unit);
    });
  }
  // how long each row is: as long as its words (measured again when the type has loaded, and when the language changes)
  function measure() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = "400 " + FS + "px " + FONT;
    EXT.x = 0; EXT.y = 0;
    chips.forEach(function (n) { if (n.depth === 1) n.wide = 0; });
    rows.forEach(function (rw) {
      var x = rw.x0; rw.cuts = [x];
      rw.t.forEach(function (t) { x += 38 + g.measureText(tr(t)).width + 40; rw.cuts.push(x); });
      rw.end = x; rw.link.L = null;
      rw.link.pts = rw.link.pts.slice(0, rw.link.elb || (rw.link.elb = rw.link.pts.length)).concat([[rw.sx * x, rw.y]]);
      rw.role.parent.wide = Math.max(rw.role.parent.wide, x);
      EXT.x = Math.max(EXT.x, x); EXT.y = Math.max(EXT.y, Math.abs(rw.y) + 60);
    });
  }
  // the board's own dim traces, so it is not empty between the chips
  var deco = [];
  (function () {
    var s = 20261112, R = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (var i = 0; i < 34; i++) {
      var x0 = (R() - 0.5) * 5200, y0 = (R() - 0.5) * 3400, hz = R() > 0.5, a = 160 + R() * 520, b = 50 + R() * 140, s1 = R() > 0.5 ? 1 : -1, s2 = R() > 0.5 ? 1 : -1, e = 100 + R() * 380;
      deco.push({ pts: hz ? [[x0, y0], [x0 + s1 * a, y0], [x0 + s1 * (a + b), y0 + s2 * b], [x0 + s1 * (a + b + e), y0 + s2 * b]] : [[x0, y0], [x0, y0 + s1 * a], [x0 + s2 * b, y0 + s1 * (a + b)], [x0 + s2 * b, y0 + s1 * (a + b + e)]], ph: R(), sp: 0.04 + R() * 0.05, lit: i % 3 === 0 });
    }
  })();

  // ---- the view: where it looks and how close; it eases to wherever the chosen chip asks ----
  var cam = { x: 0, y: 0, z: 0.3 }, tgt = { x: 0, y: 0, z: 0.3 }, tilt = 8, tiltT = 8, ta = 0;
  // The view that holds the board box (x0, y0)-(x1, y1) whole on the screen, clear of the title block above (top: its
  // bottom, in screen px), the bottom line (bot) and the sides (side); the zoom it needs, without setting it (fit), or set
  function fit(x0, y0, x1, y1, top, bot, side) { return Math.min((W - side * 2) / Math.abs(x1 - x0), (H - top - bot) / Math.abs(y1 - y0)); }
  function frameBox(x0, y0, x1, y1, top, bot, side, zmax) {
    var z = Math.min(zmax || 9, fit(x0, y0, x1, y1, top, bot, side));
    tgt.z = z; tgt.x = (x0 + x1) / 2; tgt.y = (y0 + y1) / 2 - (top - bot) / 2 / z;
  }
  // where the title block ends (stage px): the view keeps below it (never more than a third of the screen, for a low one)
  function hdTop() { return Math.min(hd.offsetTop + hd.offsetHeight + 14, H * 0.34); }
  function clampView() { var mx = EXT.x + 200, my = EXT.y + 200; tgt.x = Math.max(-mx, Math.min(mx, tgt.x)); tgt.y = Math.max(-my, Math.min(my, tgt.y)); }
  // the roles of a phase: the box round their chips (board units)
  function rolesBox(p) {
    var b = [1e9, 1e9, -1e9, -1e9];
    p.kids.forEach(function (r) { b[0] = Math.min(b[0], Math.abs(r.x) - r.w / 2); b[2] = Math.max(b[2], Math.abs(r.x) + r.w / 2); b[1] = Math.min(b[1], Math.abs(r.y) - r.h / 2); b[3] = Math.max(b[3], Math.abs(r.y) + r.h / 2); });
    return b;
  }
  function aim() {
    var f = focus, d = f.depth, top = hdTop(), bot = PH ? 74 : 70, side = PH ? 14 : 48;
    SHEET = false;
    // The first view: AEC PRISM and the four phases, whole (their roles come up when a phase is chosen)
    if (d === 0) { frameBox(-790, -555, 790, 555, top, bot, side); tiltT = PH ? 3 : 8; }
    // A phase: its chip and its roles, whole (on a phone the roles only, to keep their names large enough); the rows
    // of work run on past the screen as lines (their words come with the role)
    else if (d === 1) {
      // (a role's package reaches 42 past its chip, above and below: its leads)
      var b = rolesBox(f), x0 = PH ? b[0] - 14 : Math.abs(f.x) - f.w / 2 - 20, y0 = (PH ? b[1] : Math.min(b[1], Math.abs(f.y) - f.h / 2)) - 46;
      frameBox(f.sx * x0, f.sy * y0, f.sx * (b[2] + (PH ? 14 : 60)), f.sy * (b[3] + 46), top, bot, side);
      tiltT = PH ? 2 : 5;
    }
    // A role: the chip and the whole of its rows of work (the words to the far end), 64 px clear all round. When that
    // would make the words too small to read (under about 13 px) its work comes up as a sheet instead, as on a phone.
    else {
      var e = 0, ya = f.y - f.h / 2, yb = f.y + f.h / 2;
      f.rows.forEach(function (r) { e = Math.max(e, r.end); ya = Math.min(ya, r.y - 34); yb = Math.max(yb, r.y + 14); });
      // (below: the legend's line; on the left half the small map's corner too, which the rows would run under)
      var X0 = f.sx * (Math.abs(f.x) - f.w / 2), X1 = f.sx * e, T = Math.max(top, 64), B = f.sx < 0 ? 170 : 94;
      SHEET = PH || fit(X0, ya, X1, yb, T, B, 64) < 0.8;
      // (the chip between the title block and the sheet, which takes the lower two thirds: overview.css)
      if (SHEET) { tgt.z = 0.92; tgt.x = f.x; tgt.y = f.y + (H * 0.5 - (top + H * 0.34) / 2) / tgt.z; }
      else frameBox(X0, ya, X1, yb, T, B, 64, 1.15);
      tiltT = 0;
    }
    // (the chips' names keep a readable size on the screen however far out the view is: overview.css, --ovz)
    world.style.setProperty("--ovz", tgt.z.toFixed(4));
  }

  function render() {
    // the title block: whole on the first view; once in, only the way back (the button, the trail), so it keeps out of
    // the board's way (aim() keeps the view below it)
    hd.classList.toggle("deep", focus.depth > 0);
    back.textContent = tr("← 上一層");
    aim();
    var path = [];
    for (var p = focus; p; p = p.parent) path.push(p);
    chips.forEach(function (n) { n.el.classList.toggle("cur", n === focus && n.depth > 0); });
    links.forEach(function (l) { l.path = (path.indexOf(l.b) >= 0 && path.indexOf(l.a) >= 0) || (!!l.row && l.row.role === focus); });
    scene.classList.toggle("top", focus.depth === 0);
    mini.classList.toggle("on", focus.depth > 0); legend.classList.toggle("on", focus.depth === 2 && !SHEET);
    crumb.innerHTML = "";
    path.slice().reverse().forEach(function (n) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = tr(n.key); b.addEventListener("click", function () { go(n); });
      li.appendChild(b); crumb.appendChild(li);
    });
    // (dragging is the mouse's only: a finger scrolls the page)
    hint.textContent = tr(focus.depth === 0 ? "點一個階段，看它的角色。"
      : focus.depth === 1 ? (PH ? "點一個角色看他的工作；點空白處退回上一層。" : "點角色看他的工作；按住左鍵拖動，點空白處退回上一層。")
      : SHEET ? "點空白處退回上一層。" : "按住左鍵拖動；點空白處退回上一層。");
    // a phone (or a narrow screen): the role's work as a sheet from the bottom
    if (SHEET && focus.depth === 2) {
      sheet.querySelector("h3").textContent = tr(focus.key); sheet.querySelector("p").textContent = tr(focus.parent.key) + " · " + focus.count + " " + tr(focus.unit);
      sheet.querySelector("ol").innerHTML = "";
      focus.rows.forEach(function (r, i) {
        var li = document.createElement("li");
        r.t.forEach(function (t, c) { var s = document.createElement("span"), tag = document.createElement("i"); tag.textContent = c === 0 ? "0" + (i + 1) : c === 1 ? "AI" : "→"; s.appendChild(tag); s.appendChild(document.createTextNode(tr(t))); li.appendChild(s); });
        sheet.querySelector("ol").appendChild(li);
      });
      sheet.classList.add("on");
    } else sheet.classList.remove("on");
  }

  // ---- drawing (screen pixels) ----
  var V = { x: 0, y: 0, z: 0.3 }; // the view as drawn this frame (the camera)
  function sx_(x) { return (x - V.x) * V.z + W / 2; }
  function sy_(y) { return (y - V.y) * V.z + H / 2; }
  function poly(pts, r, n, c) {
    c = c || g; n = n || pts.length; r = r > 0 ? r : 0; c.beginPath(); c.moveTo(sx_(pts[0][0]), sy_(pts[0][1]));
    for (var i = 1; i < n - 1; i++) c.arcTo(sx_(pts[i][0]), sy_(pts[i][1]), sx_(pts[i + 1][0]), sy_(pts[i + 1][1]), r);
    c.lineTo(sx_(pts[n - 1][0]), sy_(pts[n - 1][1]));
  }
  function seen(pts, m) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var i = 0; i < pts.length; i++) { var x = sx_(pts[i][0]), y = sy_(pts[i][1]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 > -m && x0 < W + m && y1 > -m && y0 < H + m;
  }
  function at(pts, L, d) {
    for (var i = 1; i < pts.length; i++) if (d <= L[i] || i === pts.length - 1) { var q = L[i] - L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0; q = q < 0 ? 0 : q > 1 ? 1 : q; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q]; }
    return pts[0];
  }
  // a band of light along a trace (lengths in board units): a tail that fades, a bright head
  // a trace's length along the way (board units), kept until its points change
  function lens(l) {
    if (!l.L) { l.L = [0]; for (var j = 1; j < l.pts.length; j++) l.L.push(l.L[j - 1] + Math.hypot(l.pts[j][0] - l.pts[j - 1][0], l.pts[j][1] - l.pts[j - 1][1])); }
    return l.L[l.L.length - 1];
  }
  function band(l, u, tail, rgb, a, wid, glow) {
    var tot = lens(l), L = l.L, d1 = u * (tot + tail), d0 = d1 - tail, N = 6, prev = null;
    g.lineWidth = wid; g.lineCap = "round";
    for (var i = 0; i <= N; i++) {
      var d = d0 + tail * i / N;
      if (d < 0 || d > tot) { prev = null; continue; }
      var p = at(l.pts, L, d), x = sx_(p[0]), y = sy_(p[1]);
      if (prev) { g.strokeStyle = "rgba(" + rgb + "," + (a * Math.pow(i / N, 2)).toFixed(3) + ")"; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(x, y); g.stroke(); }
      prev = [x, y];
    }
    if (d1 >= 0 && d1 <= tot) {
      var h = at(l.pts, L, d1);
      if (glow) { g.save(); g.shadowColor = "rgba(" + rgb + ",.95)"; g.shadowBlur = 12; }
      g.fillStyle = "rgba(" + rgb + "," + a.toFixed(3) + ")"; g.beginPath(); g.arc(sx_(h[0]), sy_(h[1]), wid * 1.1, 0, 6.2832); g.fill();
      if (glow) g.restore();
    }
  }
  function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function sm(x) { x = c01(x); return x * x * (3 - 2 * x); }
  function rv(x, a, d) { return sm((x - a) / d); } // 0 -> 1 as x goes from a to a + d

  // ---- copper (screen px) ----
  // A trace is copper with a little thickness: a soft shadow to the west (the film's sun is in the east), a dark edge, the
  // copper, a bright ridge; its turns are 45 degrees (elbow), its ends pads with a via. Light still runs along some
  // traces, but quietly, warm white, no glow.
  var CU = "190,118,62", CU_D = "88,50,24", CU_H = "255,214,170", LIGHT = "255,228,190";
  // The three tiers of traces, from AEC PRISM down (link tier):
  //   1  AEC PRISM to the phases: the main bus, the broadest traces, bare gold-copper with a strong metal highlight
  //      (a broad soft sheen and a fine bright ridge), like a power rail;
  //   2  a phase to its roles: copper under a solder mask in the phase's colour, so the trace reads as that colour, well
  //      saturated, with a dark edge and a light ridge along it; its pads at the ends are bare copper;
  //   3  a role to its rows of work: finer, the same colour light and a little see-through.
  // Each kind: dark edge, body, ridge (ha its strength), a second broad sheen (h2) on the bus only.
  function tint(c, k) { return c.split(",").map(function (v) { return Math.round(+v + (255 - +v) * k); }).join(","); }
  function shade(c, k) { return c.split(",").map(function (v) { return Math.round(+v * k); }).join(","); }
  var CUC = { d: CU_D, b: CU, h: CU_H, ha: 0.7 }, GOLD = { d: "96,58,18", b: "206,150,74", h: "255,232,178", ha: 0.95, h2: "255,214,150" };
  var T2 = PCOL.map(function (c) { return { d: shade(c, 0.42), b: c, h: tint(c, 0.6), ha: 0.8 }; });
  var T3 = PCOL.map(function (c) { return { d: shade(c, 0.55), b: tint(c, 0.32), h: tint(c, 0.75), ha: 0.6 }; });
  function trace(pts, w, a, n, dash, C) {
    var r = 2.5 * V.z;
    g.globalAlpha = a; if (dash) g.setLineDash(dash);
    g.save(); g.translate(-Math.max(0.5, w * 0.45), Math.max(0.3, w * 0.2)); g.lineWidth = w * 1.25; g.strokeStyle = "rgba(20,14,8,.24)"; poly(pts, r, n); g.stroke(); g.restore();
    poly(pts, r, n);
    g.lineWidth = w + 1; g.strokeStyle = "rgba(" + C.d + ",.85)"; g.stroke();
    g.lineWidth = w; g.strokeStyle = "rgb(" + C.b + ")"; g.stroke();
    if (C.h2) { g.lineWidth = w * 0.62; g.strokeStyle = "rgba(" + C.h2 + ",.42)"; g.stroke(); }
    g.lineWidth = Math.max(0.45, w * (C.h2 ? 0.22 : 0.3)); g.strokeStyle = "rgba(" + C.h + "," + C.ha + ")"; g.stroke();
    if (dash) g.setLineDash([]);
    g.globalAlpha = 1;
  }
  function copper(pts, w, a, n, dash) { trace(pts, w, a, n, dash, CUC); }
  // a trace of the board by its tier: its look and its width on the screen (never thinner than its tier allows, so the
  // order of the tiers holds when the view is far out)
  function look(l) { return l.tier === 1 ? GOLD : l.tier === 2 ? T2[l.q] : T3[l.q]; }
  function wid(l, z, k) { return Math.max(l.tier === 1 ? 2.2 : l.tier === 2 ? 1.5 : 0.9, l.lw * 4.6 * z * (k || 1)); }
  // How far forward each quarter is (EM: 1, or 0.5 when another quarter is pointed at or chosen) and how much more
  // (BO: 0..1, the one pointed at or chosen); eased each frame (flow())
  // RV: how far a quarter's roles are up (0..1): the first view has the phases only, and a phase chosen brings up its
  // roles, their traces and their rows of work (the other quarters' stay down)
  var EM = [1, 1, 1, 1], BO = [0, 0, 0, 0], RV = [0, 0, 0, 0], hotQ = -2;
  function flow() {
    var h = hover && hover.depth && play.done ? hover.q : focus.depth ? focus.q : -1;
    for (var q = 0; q < 4; q++) {
      RV[q] += ((focus.depth && focus.q === q ? 1 : 0) - RV[q]) * (reduce ? 1 : 0.14);
      if (Math.abs(RV[q] - Math.round(RV[q])) < 0.003) RV[q] = Math.round(RV[q]);
      EM[q] += ((h < 0 || h === q ? 1 : 0.5) - EM[q]) * (reduce ? 1 : 0.12);
      BO[q] += ((h === q ? 1 : 0) - BO[q]) * (reduce ? 1 : 0.12);
    }
    // the chips of the quarters that step back fade with their traces (--fd, overview.css)
    if (h !== hotQ || EM.some(function (v) { return v > 0.502 && v < 0.998; })) {
      hotQ = h;
      chips.forEach(function (n) {
        if (!n.depth) return;
        var s = EM[n.q] > 0.995 ? "" : (0.6 + 0.4 * (EM[n.q] - 0.5) / 0.5).toFixed(3);
        if (s !== n.fd) { n.fd = s; if (s) n.el.style.setProperty("--fd", s); else n.el.style.removeProperty("--fd"); }
      });
    }
  }
  // The light that runs along the traces goes out from AEC PRISM tier by tier, in one breath every CYC seconds: down
  // the bus (from 0 s), on from each phase to its roles as it arrives (from 1 s), on from each role along its rows
  // (from 2 s); a little later round the quarters and down each phase's roles, so it reads as one current spreading.
  // In each tier's own light: warm white on the gold, the phase's colour made light on the rest. No glow.
  var CYC = 4.6;
  function pulse(l, t) {
    var k = 0.08 * l.q + (l.tier > 1 ? 0.07 * l.k : 0) + (l.tier === 3 ? 0.05 * l.row.i : 0);
    return ((t * 0.001) % CYC - (l.tier - 1) - k) / (l.tier === 3 ? 1.5 : 1.25);
  }
  function runLight(l, t, w, a) {
    if (reduce) return;
    var u = pulse(l, t);
    if (u <= 0 || u >= 1) return;
    if (l.tier === 1) band(l, u, 220, "255,238,200", 0.62 * a, Math.max(1, w * 0.5), false);
    else band(l, u, l.tier === 2 ? 170 : 140, tint(l.col, l.tier === 2 ? 0.72 : 0.6), (l.tier === 2 ? 0.7 : 0.6) * a, Math.max(0.9, w * 0.62), false);
  }
  // The solder mask: each quarter's traces below the bus (tiers 2 and 3; the bus is bare metal) lie in a thin coat
  // tinted with its colour, a band a little wider than the traces. The bands are drawn solid on a canvas of their own
  // (where a bundle's bands overlap they are one coat, not darker), then laid on the board at the mask's strength,
  // under the traces; a quarter that steps back, its coat with it.
  var mk = document.createElement("canvas"), mc = mk.getContext("2d"), MASK = 0.26;
  function maskOf(l, e) {
    if (l.tier === 1) return;
    var lg = linkG(l, e);
    if (lg <= 0 || RV[l.q] < 0.004 || !seen(l.pts, 40)) return;
    var w = Math.max(3, (l.row ? 17 : 21) * V.z);
    if (lg < 1) mc.setLineDash([lg * lens(l) * V.z, 1e6]);
    mc.globalAlpha = EM[l.q] * RV[l.q]; mc.lineWidth = w; mc.strokeStyle = "rgb(" + l.col + ")"; poly(l.pts, 2.5 * V.z, 0, mc); mc.stroke();
    if (lg < 1) mc.setLineDash([]);
  }
  function mask(e) {
    mc.setTransform(DPR, 0, 0, DPR, 0, 0); mc.clearRect(0, 0, W, H); mc.lineJoin = "round"; mc.lineCap = "round";
    links.forEach(function (l) { maskOf(l, e); });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = MASK; g.drawImage(mk, 0, 0); g.restore();
  }
  function pad(x, y, r, a) {
    g.globalAlpha = a;
    g.fillStyle = "rgba(" + CU_D + ",.9)"; g.beginPath(); g.arc(x, y, r + 0.8, 0, 6.2832); g.fill();
    g.fillStyle = "rgb(" + CU + ")"; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(" + CU_H + ",.55)"; g.beginPath(); g.arc(x + r * 0.28, y - r * 0.22, r * 0.42, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(28,18,10,.85)"; g.beginPath(); g.arc(x, y, r * 0.36, 0, 6.2832); g.fill(); // the via
    g.globalAlpha = 1;
  }

  // ---- the top view behind, and the logo laid on the building ----
  // The film's last picture before the overview is the opening's top view, north up, the finished building in it: from
  // straight above its floors together are the logo. main.js holds the film on that frame (the way up's top view,
  // manifest up) while the overview is up, cover-cropped as the opening's top view is (on a narrow screen the logo in
  // the middle). The logo is laid exactly on the building: over the building's outline seen from above (manifest
  // up.top.silhouette_box, the floors together; the logo keeps its own proportions, sized to that box), on the frame
  // where main.js draws it (PRISM_STORY.frameRect()). Without the way up (?up=0, or its frames failing) the opening's own
  // top view stands in (TOP.standIn: the empty lot with the logo painted on it, TOP.src), fixed to the window, the logo's
  // outline (manifest intro.logo.world) at TOP.y through that frame's camera (TOP.frame).
  var TOP = { src: "assets/story/i0105.jpg", frame: 105, y: 0.27, iw: 1600, ih: 900, standIn: false,
    logo: [0.40193, 0.27716, 0.59807, 0.7341], over: null, measured: false }; // the logo's box in the frame (fractions), until the manifest is in
  function topLogo() {
    var ds = window.PRISM_STORY, m = ds && ds.manifest, I = m && m.intro, F = I && I.camera && I.camera.frames, c = F && F[TOP.frame];
    if (TOP.measured) return TOP.logo;
    // the way up's top view: the logo's box on the ground (for the crop, as main.js's) and over the building
    var T = m && m.up && m.up.top, lb = T && T.logo_box, sb = T && T.silhouette_box;
    if (ds && ds.up && Array.isArray(lb) && Array.isArray(sb)) {
      var s = Math.sqrt((sb[2] - sb[0]) / (lb[2] - lb[0]) * (sb[3] - sb[1]) / (lb[3] - lb[1])), hw = (lb[2] - lb[0]) * s / 2, hh = (lb[3] - lb[1]) * s / 2;
      var cx = (sb[0] + sb[2]) / 2, cy = (sb[1] + sb[3]) / 2;
      TOP.logo = lb.slice(); TOP.over = [cx - hw, cy - hh, cx + hw, cy + hh]; TOP.measured = true; TOP.standIn = false;
      return TOP.logo;
    }
    // (no way up: the stand-in, once the manifest is in)
    if (m) TOP.standIn = true;
    if (!c || !I.logo || !Array.isArray(I.logo.world)) return TOP.logo;
    var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    var nrm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    var crs = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var up = I.camera.up || [0, 1, 0], f = nrm(sub(c.t, c.p)), rr = nrm(crs(f, up)), u = crs(rr, f), k = 1 / Math.tan(c.fov * Math.PI / 360), sh = c.shift || [0, 0], asp = TOP.iw / TOP.ih;
    var b = [1e9, 1e9, -1e9, -1e9];
    I.logo.world.forEach(function (pl) {
      pl.forEach(function (X) {
        var d = sub([X[0], TOP.y, X[2]], c.p), zz = dot(d, f); if (!(zz > 0.01)) return;
        var x = (k / asp * dot(d, rr) / zz - 2 * sh[0] + 1) / 2, y = (1 - (k * dot(d, u) / zz - 2 * sh[1] * asp)) / 2;
        b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
      });
    });
    if (b[2] > b[0]) TOP.logo = b;
    TOP.measured = true;
    return TOP.logo;
  }
  // the frame's place on the screen (viewport px) and the logo's box in it: where main.js draws the top view while it is
  // on screen; otherwise the same cover crop worked out here (the logo's middle in the middle of a narrow screen)
  function topRect() {
    var VW = innerWidth, VH = innerHeight, s = Math.max(VW / TOP.iw, VH / TOP.ih), w = TOP.iw * s, h = TOP.ih * s, L = topLogo(), O = TOP.over || L;
    var cx = (L[0] + L[2]) / 2, cy = (L[1] + L[3]) / 2;
    var fx = w - VW > 0.5 ? c01((VW / 2 - cx * w) / (VW - w)) : 0.5, fy = h - VH > 0.5 ? c01((VH / 2 - cy * h) / (VH - h)) : 0.5;
    var x = (VW - w) * fx, y = (VH - h) * fy, ds = window.PRISM_STORY;
    var F = !TOP.standIn && ds && ds.up && ds.seq === "u" && ds.seqFrame === ds.up.top && ds.frameRect ? ds.frameRect() : null;
    if (F && F.w > 1) { x = F.x; y = F.y; w = F.w; h = F.h; }
    return { x: x, y: y, w: w, h: h, logo: { x: x + O[0] * w, y: y + O[1] * h, w: (O[2] - O[0]) * w, h: (O[3] - O[1]) * h } };
  }
  var topEl = document.createElement("img"), topWash = document.createElement("i"), logo0 = document.createElement("img"), topK = "";
  topEl.className = "ovw-top"; topEl.alt = ""; topEl.decoding = "async";
  topWash.className = "ovw-topwash";
  logo0.className = "ovw-logo0 off"; logo0.alt = ""; logo0.src = "assets/img/logo-mark.png";
  pin.insertBefore(topWash, pin.firstChild); pin.insertBefore(topEl, topWash); pin.insertBefore(logo0, scene);
  function layoutTop() {
    var R = topRect(), L = R.logo, key = innerWidth + "x" + innerHeight + ":" + TOP.measured + TOP.standIn + ":" + L.x.toFixed(1) + "," + L.y.toFixed(1) + "," + L.w.toFixed(1);
    if (key === topK) return;
    topK = key;
    if (TOP.standIn && !topEl.src) topEl.src = TOP.src; // (the stand-in's picture only when it is used)
    topEl.style.cssText = "left:" + R.x.toFixed(1) + "px;top:" + R.y.toFixed(1) + "px;width:" + R.w.toFixed(1) + "px;height:" + R.h.toFixed(1) + "px" + (TOP.standIn ? "" : ";display:none");
    logo0.style.cssText = "left:" + L.x.toFixed(2) + "px;top:" + L.y.toFixed(2) + "px;width:" + L.w.toFixed(2) + "px;height:" + L.h.toFixed(2) + "px";
  }

  // ---- the board grows by itself (seconds since it began, e: 0..DUR) ----
  // As the section comes in, the top view comes up behind (the building), the logo is laid on the building and the
  // building recedes under paper, the flat logo left (scroll). The moment the stage is held the board grows out of that
  // logo, once, in time, not with the scroll: 0-0.6 s AEC PRISM's package round the logo, the view drawing back from
  // the logo's size on the building to the board's own (to 1.5 s); 0.6-1.8 s the traces out to the four phases, one after
  // the other (clockwise), each phase as its traces reach it; 1.8-3 s the buses to the roles, the roles as their buses
  // reach them, their rows of work, the board's dim traces. Then the board is whole and the chips answer the pointer
  // (a click while it grows finishes it at once). Leaving before it has finished, it is finished first: it never goes
  // away half grown. Once the section has gone off the screen, coming back grows it again. When the stage lets go it
  // leaves with the page, whole. Less motion: whole from the start.
  var DUR = 3;
  var play = { t0: -1, done: false, freeze: null }; // t0: when it began (-1: not yet); freeze: a fixed time (testing)
  function playing() { return !play.done && play.t0 >= 0; }
  function finish() { play.done = true; render(); }
  // how far a chip has come (AEC PRISM: its logo is there from the start; its body grows in rootGrow)
  function chipA(n, e) {
    if (!n.depth) return 1;
    if (n.depth === 1) return rv(e, 0.82 + 0.3 * n.qi, 0.14);
    return rv(e, 2.08 + 0.03 * n.parent.qi + 0.03 * n.k, 0.14);
  }
  // how much of a trace has lit (0..1, from its start; eased), tier by tier, each tier whole before the next begins:
  // the bus to each phase in turn (0.6-1.8 s), then the phases' traces to their roles (1.8-2.3 s), then the rows (2.33-3 s)
  function linkG(l, e) {
    if (l.row) { var R = l.row.role; return rv(e, 2.33 + 0.03 * R.parent.qi + 0.03 * R.k, 0.45); }
    if (l.a === root) return rv(e, 0.6 + 0.3 * l.b.qi, 0.3);
    return rv(e, 1.8 + 0.03 * l.a.qi + 0.03 * l.b.k, 0.3);
  }
  // AEC PRISM's chip round its logo: the logo stands apart from the package (.ov-logo, where the lid's own mark would be,
  // so it never moves), the package grows round it from the logo's size and comes up, the logo turns from the brand's
  // blue to etched in the lid. (--body, --grow, --etch on the chip; overview.css)
  var logo = null;
  function placeLogo() {
    var ph = root.el.querySelector(".ov-ph"), x = 0, y = 0, el = ph;
    if (!ph || !ph.offsetWidth) return false;
    while (el && el !== root.el) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    var w = ph.offsetWidth, h = ph.offsetHeight;
    logo = { x: x, y: y, w: w, h: h, s0: Math.min(1, Math.max(w, h) / Math.min(root.w, root.h) + 0.08) };
    var lg = root.el.querySelector(".ov-logo");
    lg.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
    root.el.querySelector(".ov-pkg").style.transformOrigin = (x + w / 2 + 50) + "px " + (y + h / 2 + 50) + "px"; // (the package's picture reaches 50 past the chip)
    return true;
  }
  var rootK = "";
  function rootGrow(e) {
    if (!logo && !placeLogo()) return;
    var b = rv(e, 0, 0.6), s = b >= 0.999 ? 1 : logo.s0 + (1 - logo.s0) * b, key = b.toFixed(3) + "|" + rv(e, 0.15, 0.4).toFixed(3);
    if (key === rootK) return;
    rootK = key;
    var st = root.el.style;
    st.setProperty("--body", b.toFixed(3)); st.setProperty("--grow", s.toFixed(4));
    st.setProperty("--etch", rv(e, 0.15, 0.4).toFixed(3));
  }
  // A glint on the metal lids (AEC PRISM's and the phases'): a faint band of light across the lid, the lid's own size
  // (.ov-gl, overview.css), where it falls moving as a reflection does when the eye moves: with the pointer across the
  // screen (each lid at its own place, so it passes from one to the next) and with the scroll while the stage is held.
  // Without a pointer (a phone) only the scroll moves it. Less motion: none.
  var ptr = { x: -1, y: -1 }, TOPW = [0.34, 0.16];
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { ptr.x = e.clientX; ptr.y = e.clientY; } }, { passive: true });
  function glint(q) {
    if (reduce) return;
    var r = scene.getBoundingClientRect(), mx = ptr.x < 0 ? W / 2 : ptr.x - r.left, my = ptr.y < 0 ? H / 2 : ptr.y - r.top;
    chips.forEach(function (n) {
      if (!n.gl) return;
      var cx = sx_(n.x), cy = sy_(n.y);
      var p = 0.5 + (cx - mx) / W * 1.15 + (cy - my) / H * 0.35 + (q - 0.35) * 0.8;
      n.glp = n.glp === undefined ? p : n.glp + (p - n.glp) * 0.14;
      var s = (n.glp * 100).toFixed(1);
      if (s !== n.gls) { n.gls = s; n.gl.style.backgroundPosition = s + "% 0"; }
    });
  }
  var cssV = {}, homed = false;
  function setVar(name, v) { var s = v >= 0.999 ? "1" : v.toFixed(3); if (cssV[name] !== s) { cssV[name] = s; pin.style.setProperty(name, s); } }

  function frame(t) {
    requestAnimationFrame(frame);
    var r = sec.getBoundingClientRect(), vh = innerHeight || 1, X1 = Math.max(1, sec.offsetHeight - pin.offsetHeight) / vh;
    var q = -r.top / vh;
    // The paper over the film (full screen, no edge) comes in as the section does and thins away once the stage has
    // let go, while the board goes up with the page. Less motion: no growing; the stage fades in as it comes up.
    var out = 1 - rv(q, X1 - 0.05, 0.55), wash = rv(q, -0.5, 0.5) * out, pr = pin.getBoundingClientRect();
    vis = reduce ? rv(q, -0.7, 0.5) : 1;
    if (reduce) wash = out;
    if (!(pr.bottom > 0 && pr.top < vh) && wash < 0.004 || vis < 0.004) {
      vis = 0;
      // (gone from the screen: next time it grows again)
      if (shown) { shown = false; pin.style.visibility = "hidden"; scene.classList.add("busy"); play.t0 = -1; play.done = false; if (focus !== root) go(root); cam.x = tgt.x; cam.y = tgt.y; cam.z = tgt.z; ta = 0; }
      return;
    }
    if (!shown) { shown = true; pin.style.visibility = ""; }
    pin.style.opacity = vis < 0.996 ? vis.toFixed(3) : "";
    setVar("--ovw-wash", wash);
    layoutTop();
    // Growing: it begins the moment the stage is held; near the stage letting go (or past it already) it is whole at once
    var late = q > X1 - 0.35;
    if (reduce) play.done = true;
    if (!play.done && (late || play.t0 < 0 && q >= -0.002)) { if (late) finish(); else { play.t0 = t; go(root); } }
    var e = play.done ? DUR : play.t0 < 0 ? 0 : play.freeze !== null ? play.freeze : (t - play.t0) / 1000;
    if (e >= DUR && !play.done) finish();
    e = Math.min(DUR, e);
    // the pointer: nothing before it begins (only the logo is there); while it grows a click finishes it (the chips'
    // and the board's own handlers); the hint once it is whole
    var busy = !play.done && play.t0 < 0;
    if (busy !== scene.classList.contains("busy")) scene.classList.toggle("busy", busy);
    if (play.done !== hint.classList.contains("on")) hint.classList.toggle("on", play.done);
    // the entry (scroll): the top view comes up behind as the section does, the logo is laid on the building and the
    // building recedes under paper; once the board has begun, its own logo has taken over from the laid one
    var started = play.done || play.t0 >= 0;
    setVar("--ovw-top", TOP.standIn ? rv(q, -1, 0.4) * out : 0);
    var l0 = started ? 0 : rv(q, -0.6, 0.4);
    setVar("--ovw-logo0", l0);
    // (out of the page altogether while it is not in sight: it is fixed to the window)
    if ((l0 < 0.004) !== logo0.classList.contains("off")) logo0.classList.toggle("off", l0 < 0.004);
    // close to the stage letting go the view goes home to the whole board (once; a chip chosen or the board dragged),
    // so it leaves with the page whole
    if (q > X1 - 0.3) { if (!homed) { homed = true; go(root); } } else if (q < X1 - 0.4) homed = false;

    var k = reduce ? 1 : 0.085;
    cam.x += (tgt.x - cam.x) * k; cam.y += (tgt.y - cam.y) * k; cam.z += (tgt.z - cam.z) * k; tilt += (tiltT - tilt) * 0.07;
    ta += ((focus.depth === 2 ? 1 : 0) - ta) * (reduce ? 1 : 0.09);
    // What is drawn: the camera's view; while the board grows, from the view that puts AEC PRISM's logo exactly on the
    // logo laid on the building (its size there, its place) to the camera's, evenly in the scale's logarithm (ez), and
    // the board's tilt only as it draws back (it lies flat on the picture at first)
    V.z = cam.z; V.x = cam.x; V.y = cam.y;
    var tf = 1;
    if (!play.done && (logo || placeLogo())) {
      var ez = play.t0 < 0 ? 0 : rv(e, 0.1, 1.4); tf = ez;
      if (ez < 0.9995) {
        var T0 = topRect().logo, lx = -root.w / 2 + logo.x + logo.w / 2, ly = -root.h / 2 + logo.y + logo.h / 2;
        var zs = T0.w / logo.w, ox = T0.x + T0.w / 2 - pr.left, oy = T0.y + T0.h / 2 - pr.top; // (the laid logo's middle, on the stage)
        var ex = (lx - cam.x) * cam.z + W / 2, ey = (ly - cam.y) * cam.z + H / 2;
        V.z = zs * Math.pow(cam.z / zs, ez);
        V.x = lx - (ox + (ex - ox) * ez - W / 2) / V.z; V.y = ly - (oy + (ey - oy) * ez - H / 2) / V.z;
      }
    }
    // (the building recedes under a little paper while the logo is laid on it, less once the board has drawn back
    // from it: the city stays in sight behind the board)
    setVar("--ovw-topw", (TOPW[0] + (TOPW[1] - TOPW[0]) * tf) * rv(q, -0.5, 0.5) * out);
    var z = V.z;
    world.style.transform = "translate(" + (W / 2).toFixed(2) + "px," + (H / 2).toFixed(2) + "px) scale(" + z.toFixed(5) + ") translate(" + (-V.x).toFixed(2) + "px," + (-V.y).toFixed(2) + "px)";
    tiltEl.style.transform = "rotateX(" + ((tilt + (reduce ? 0 : Math.sin(t * 0.0003) * 0.5)) * tf).toFixed(3) + "deg)";
    rootGrow(e);
    glint(q);
    // While the stage's top or bottom is on the screen (coming up, going away) the board fades out over EF px inside
    // it, so it is never cut across: the bands, in the stage's pixels, eased in as the edge comes onto the screen
    var EF = 90, ft = EF * c01(pr.top / EF), fb = pr.height + EF * (1 - c01((vh - pr.bottom) / EF));
    chips.forEach(function (n) {
      var ca = n.depth ? chipA(n, e) * (n.depth === 2 ? RV[n.q] : 1) : started ? 1 : 0, c0 = sy_(n.y - n.h / 2), c1 = sy_(n.y + n.h / 2);
      // (AEC PRISM while it grows: its package is still round the logo, so the logo's box is what may meet the edge;
      // at first the view has the logo at its size on the building, and the whole chip's box would run off the screen)
      if (!n.depth && !play.done && logo) { c0 = sy_(-root.h / 2 + logo.y); c1 = sy_(-root.h / 2 + logo.y + logo.h); }
      if (ca > 0) ca *= c01((c0 - ft + EF) / EF) * c01((fb - c1) / EF);
      var s = ca >= 0.999 ? "" : ca.toFixed(3), sc = n.depth ? chipA(n, e) : 1;
      if (s + sc === n.ca) return;
      n.ca = s + sc;
      if (n.depth) n.el.style.setProperty("--ca", s || "1"); else n.el.style.opacity = s;
      n.el.style.transform = sc < 0.999 ? "scale(" + (0.55 + 0.45 * sc).toFixed(3) + ")" : ""; n.el.style.visibility = ca < 0.002 ? "hidden" : "";
    });

    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    g.lineJoin = "round"; g.lineCap = "round";
    // the board's own traces, thin and dim, so it is not empty between the chips (bare copper, below every tier)
    var da = rv(e, 1.8, 1.2);
    if (da > 0.004) deco.forEach(function (d) {
      if (!seen(d.pts, 20)) return;
      copper(d.pts, Math.max(0.7, 2.2 * z), 0.26 * da);
      if (d.lit && !reduce) { g.globalAlpha = da; band(d, ((t * 0.001 * d.sp + d.ph) % 1) * 1.5 - 0.1, 240, LIGHT, 0.14, Math.max(0.8, 1.8 * z)); g.globalAlpha = 1; }
    });

    // the quarters' solder mask, under their traces
    flow();
    mask(e);
    // the traces between the chips, tiers 1 and 2 (the rows, tier 3, below), the bus last so it lies over the rest;
    // on the way in a trace lights from its start: a dash as long as the part that has come. A quarter pointed at or
    // chosen: its traces a little broader and brighter; the others step back (EM, BO: flow())
    [2, 1].forEach(function (tier) {
      links.forEach(function (l) {
        if (l.tier !== tier || !seen(l.pts, 30)) return;
        var lg = linkG(l, e), up = tier === 1 ? 1 : RV[l.q];
        if (lg <= 0 || up < 0.004) return;
        var em = EM[l.q] * up, bo = BO[l.q], w = wid(l, z, 1 + 0.18 * bo), a = em * (l.quiet ? 0.9 : 1);
        trace(l.pts, w, a, 0, lg < 1 ? [lg * lens(l) * z, 1e6] : null, look(l));
        if (lg < 1) return;
        // the ends: bare copper pads (the bus's gold)
        var e2 = l.pts[l.pts.length - 1], r = Math.max(tier === 1 ? 1.8 : 1.4, (tier === 1 ? 5.6 : 4.4) * z);
        pad(sx_(e2[0]), sy_(e2[1]), r, em);
        if (tier === 2) { var e1 = l.pts[0]; pad(sx_(e1[0]), sy_(e1[1]), r * 0.85, em); }
        if (!l.quiet) runLight(l, t, w, em * (1 + 0.3 * bo));
      });
    });

    // the work of each role: one trace out of the chip, in its quarter's colour, its three stretches at three strengths (what has to be
    // done, what the AI does, what comes out), the words standing on it once a role is chosen. No plates: words and light.
    var mono = "500 " + (10.5 * z).toFixed(2) + "px " + MONO, text = "400 " + (FS * z).toFixed(2) + "px " + FONT;
    g.textBaseline = "alphabetic";
    rows.forEach(function (rw) {
      var l = rw.link, c = rw.cuts; if (!c) return;
      var xa = sx_(rw.sx * c[0]), xb = sx_(rw.sx * c[3]), y = sy_(rw.y);
      if (RV[l.q] < 0.004 || Math.max(xa, xb) < -60 || Math.min(xa, xb) > W + 60 || y < -40 || y > H + 40) return;
      var hot = rw.role === focus, em = EM[l.q] * RV[l.q], bo = BO[l.q], lw = Math.max(0.9, (hot ? 3.4 : 2.8) * z * (1 + 0.15 * bo)), col = l.col, st = hot ? STR_HOT : STR, dk = deep(col), ga = em;
      // (tier 3: the phase's colour made light; the chosen role's rows in the full colour of tier 2)
      var C = hot ? T2[l.q] : T3[l.q];
      var lg = linkG(l, e);
      if (lg <= 0) return;
      // (still coming: the whole way out to the row's end, as far as it has come)
      if (lg < 1) { trace(l.pts, lw, st[0] * em, 0, [lg * lens(l) * z, 1e6], C); return; }
      // from the chip to where the words begin; then the three stretches, thicker and stronger outwards, a bare copper
      // pad at each joint
      trace(l.pts, lw, st[0] * em, l.elb, null, C);
      for (var s = 0; s < 3; s++) {
        var x0 = sx_(rw.sx * c[s]);
        trace([[rw.sx * c[s], rw.y], [rw.sx * c[s + 1], rw.y]], lw * (1 + s * 0.25), st[s] * em, 0, null, C);
        pad(x0, y, Math.max(1.3, (hot ? 5 : 4.2) * z), st[s] * em);
        if (ta > 0.01) {
          var right = rw.sx > 0, tag = s === 0 ? "0" + (rw.i + 1) : s === 1 ? "AI" : "→";
          // (a soft patch of paper behind the words, only there: the city shows through the rest of the board. Only
          // its blurred shadow is drawn, the shape itself far off the canvas, so it has no edge)
          g.font = text;
          var bw = (34 + 10) * z + g.measureText(tr(rw.t[s])).width, bx = right ? x0 + 4 * z : x0 - 4 * z - bw;
          g.save(); g.globalAlpha = ta * (hot ? 0.92 : 0.78) * ga; g.fillStyle = "#000"; g.shadowColor = "rgba(246,244,238,.9)";
          g.shadowBlur = 14 * DPR; g.shadowOffsetX = 1e4 * DPR; g.fillRect(bx - 1e4, y - 25 * z, bw, 21 * z); g.restore();
          // (and a halo round them)
          g.save(); g.shadowColor = "rgba(246,244,238,.95)"; g.shadowBlur = 7;
          g.globalAlpha = ta * (hot ? 1 : 0.8) * ga; g.textAlign = right ? "left" : "right";
          g.font = mono; g.fillStyle = dk; g.fillText(tag, x0 + (right ? 12 : -12) * z, y - 9 * z);
          g.font = text; g.fillStyle = s === 0 ? "rgb(" + INK + ")" : dk; g.fillText(tr(rw.t[s]), x0 + (right ? 38 : -38) * z, y - 8.5 * z);
          g.restore();
        }
      }
      // where the row ends: what you get
      pad(xb, y, Math.max(1.5, (hot ? 5.8 : 4.8) * z), em);
      runLight(l, t, lw, em * (hot ? 1.25 : 1));
      g.globalAlpha = 1;
    });
    g.textAlign = "left";
    // (the canvas's own share of the fade at the stage's top and bottom)
    if (ft > 0.5 || fb < H + EF - 0.5) {
      g.save(); g.globalCompositeOperation = "destination-out";
      var gt = g.createLinearGradient(0, ft - EF, 0, ft); gt.addColorStop(0, "#000"); gt.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gt; g.fillRect(0, -2, W, ft + 2);
      var gb = g.createLinearGradient(0, fb - EF, 0, fb); gb.addColorStop(0, "rgba(0,0,0,0)"); gb.addColorStop(1, "#000");
      g.fillStyle = gb; g.fillRect(0, fb - EF, W, H - fb + EF + 2);
      g.restore();
    }
    drawMini();
  }

  // ---- the small map ----
  function drawMini() {
    if (PH || !focus.depth) return;
    var mw = 372, mh = 236, bw = (EXT.x + 120) * 2, bh = (EXT.y + 80) * 2, s = Math.min(mw / bw, mh / bh), ox = mw / 2, oy = mh / 2;
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, mw, mh);
    mg.strokeStyle = "rgba(" + INK + ",.3)"; mg.lineWidth = 1; mg.beginPath();
    rows.forEach(function (r) { mg.moveTo(ox + r.sx * r.x0 * s, oy + r.y * s); mg.lineTo(ox + r.sx * r.end * s, oy + r.y * s); }); mg.stroke();
    chips.forEach(function (n) { mg.fillStyle = n.depth === 0 ? "#12265e" : "rgba(" + n.col + (n === focus || n === focus.parent ? ",1)" : ",.6)"); mg.fillRect(ox + (n.x - n.w / 2) * s, oy + (n.y - n.h / 2) * s, n.w * s, n.h * s); });
    var vw = W / cam.z, vh = H / cam.z;
    mg.strokeStyle = "#12265e"; mg.lineWidth = 3; mg.strokeRect(ox + (cam.x - vw / 2) * s, oy + (cam.y - vh / 2) * s, vw * s, vh * s);
    mini._s = s;
  }
  mini.addEventListener("click", function (e) {
    var r = mini.getBoundingClientRect(), s = (mini._s || 0.04) * r.width / 372, x = (e.clientX - r.left - r.width / 2) / s, y = (e.clientY - r.top - r.height / 2) / s;
    if (Math.abs(x) < 400 && Math.abs(y) < 330) return go(root);
    go(root.kids.filter(function (p) { return p.sx === sgn(x) && p.sy === sgn(y); })[0] || root);
  });

  function size() {
    W = scene.clientWidth || innerWidth; H = scene.clientHeight || innerHeight;
    logo = null; rootK = ""; topK = ""; PH = W < 760; DPR = Math.min(2, window.devicePixelRatio || 1);
    fx.width = mk.width = Math.round(W * DPR); fx.height = mk.height = Math.round(H * DPR);
  }
  function go(n) { focus = n; render(); }
  function relang() { en = document.documentElement.lang === "en"; label(); measure(); render(); }
  scene.addEventListener("click", function () { if (playing()) return finish(); if (dragged) { dragged = false; return; } if (focus.parent) go(focus.parent); });
  // holding the left button moves the board, at any zoom; a press that does not move is a click. A finger does not
  // move it: on a touch screen the board is in a scrolling page, and a finger there scrolls the page
  scene.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || e.pointerType === "touch" || playing()) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: tgt.x, cy: tgt.y, on: false }; dragged = false;
  });
  addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.hypot(dx, dy) < 5) return; drag.on = true; dragged = true; scene.classList.add("drag"); }
    tgt.x = drag.cx - dx / cam.z; tgt.y = drag.cy - dy / cam.z; clampView();
    cam.x = tgt.x; cam.y = tgt.y; // the board stays under the pointer
  });
  function drop(e) { if (drag && e.pointerId === drag.id) { drag = null; scene.classList.remove("drag"); } }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  document.getElementById("ovwSheetX").addEventListener("click", function () { if (focus.parent) go(focus.parent); });
  back.addEventListener("click", function () { if (playing()) return finish(); if (focus.parent) go(focus.parent); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && shown && focus.parent) go(focus.parent); });
  addEventListener("resize", function () { size(); render(); });
  // the page's language (main.js sets it on <html>)
  if (window.MutationObserver) new MutationObserver(relang).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // for testing: PRISM_OVERVIEW.go("開發") or .go("開發", "建築師") or .go(); .freeze(1.4) / .freeze(null)
  window.PRISM_OVERVIEW = { go: function (p, r) { var a = root.kids.filter(function (k) { return k.key === p; })[0]; var b = a && r ? a.kids.filter(function (k) { return k.key === r; })[0] : null; go(b || a || root); }, state: function () { return { depth: focus.depth, vis: +vis.toFixed(3), z: +cam.z.toFixed(3), words: +ta.toFixed(2), grown: play.done ? DUR : play.t0 < 0 ? 0 : +Math.min(DUR, play.freeze !== null ? play.freeze : (performance.now() - play.t0) / 1000).toFixed(2), done: play.done, sheet: SHEET }; },
    // (for testing: the view straight to where it is going, without the easing)
    snap: function () { cam.x = tgt.x; cam.y = tgt.y; cam.z = tgt.z; tilt = tiltT; ta = focus.depth === 2 ? 1 : 0; for (var q = 0; q < 4; q++) RV[q] = focus.depth && focus.q === q ? 1 : 0; },
    // (for testing: hold the growing at a time in seconds, or null to let it run)
    freeze: function (sec) { play.freeze = typeof sec === "number" ? sec : null; } };

  focus = root; pin.style.visibility = "hidden"; scene.classList.add("busy"); size(); relang();
  cam.x = tgt.x; cam.y = tgt.y; cam.z = tgt.z;
  requestAnimationFrame(frame);
  // the rows are as long as their words: measure again once the type is in
  if (document.fonts && document.fonts.load) document.fonts.load(FS + 'px "PRISM Text"').then(function () { measure(); render(); });
})();

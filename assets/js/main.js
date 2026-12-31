(function () {
  "use strict";

  // ---------- language ----------
  var zh = {};
  document.querySelectorAll("[data-i18n]").forEach(function (el) { zh[el.dataset.i18n] = el.innerHTML; });
  var lang = "zh";
  try { lang = localStorage.getItem("prism-lang") || lang; } catch (e) {}

  function t(key) { return lang === "en" ? (window.PRISM_EN[key] || zh[key] || "") : (zh[key] || ""); }
  function applyLang() {
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.dataset.i18n); if (v) el.innerHTML = v;
    });
    var b = document.getElementById("lang"); if (b) b.textContent = lang === "en" ? "中文" : "EN";
    fsSync();
    if (window.PRISM_onLang) window.PRISM_onLang();
    if (typeof updateFilm === "function") updateFilm();
  }
  var langBtn = document.getElementById("lang");
  if (langBtn) langBtn.addEventListener("click", function () {
    lang = lang === "en" ? "zh" : "en";
    try { localStorage.setItem("prism-lang", lang); } catch (e) {}
    applyLang();
  });

  // ---------- full screen (top bar, next to the language switch) ----------
  // hidden where the page cannot go full screen (e.g. iPhone Safari); Esc or the browser's own exit updates it too
  zh["fs.enter"] = "全螢幕"; zh["fs.exit"] = "離開全螢幕";
  var fsBtn = document.getElementById("fs"), root = document.documentElement;
  var fsCan = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsSync() {
    if (!fsBtn) return;
    var on = !!fsEl(), label = t(on ? "fs.exit" : "fs.enter");
    fsBtn.classList.toggle("on", on);
    fsBtn.setAttribute("aria-label", label); fsBtn.title = label;
  }
  if (fsBtn && fsCan) {
    fsBtn.hidden = false;
    fsBtn.addEventListener("click", function () {
      var r;
      if (fsEl()) r = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      if (r && r.catch) r.catch(function () {}); // refused (e.g. not allowed in this frame): the icon simply stays
    });
    ["fullscreenchange", "webkitfullscreenchange"].forEach(function (ev) { document.addEventListener(ev, fsSync); });
  }

  // ---------- cinematic scroll ----------
  var film = document.getElementById("film");
  var updateFilm;
  var goToChapter = function () {};
  if (film) {
    // Stations of the camera. Stations 0-3 are the opening (manifest "intro", played by makeStory: skyline -> down
    // into the blocks -> the empty site -> the logo drawn on it). They play by themselves once the page has loaded
    // (autoplay below) and take no scroll length: the top of the page is station 3, AEC PRISM over the drawn logo.
    // Without the one-take they are photographs (2.5D, photo + depth map, below).
    // Station 4 is the positioning line (the services' first frame), 5 the overview and 6-9 the four service lines
    // (dev, design, build, ops: manifest "services", or the story's own frames split in five when it is missing);
    // 10-15 are the sections after the film, over the day sequence (manifest "day").
    // Without the realistic frames the three.js model takes over.
    // k04's setting-out is painted in the logo's blue (stem band, triangle, triangle hole).
    // On the dive from k03 (station 2) to k04 the logo is drawn in one line along `path` (the bands' centre lines:
    // up the stem, over the roof, down the right side, then round the triangle). `site` is the fenced lot's corners
    // in each photo (NW, NE, SE, SW), so the same lines also land on k03's ground.
    // The four photos are Blender stills of the same city as the intro (render/opening_stills.py); every point below is
    // the scene's world geometry projected into the 1920x1080 frame, not traced: the lot is 84 m square
    // (corners NW, NE, SE, SW) and the logo is the same setting-out A's intro draws.
    var PHOTO = [{ f: "k00" }, { f: "k01" }, { f: "k03", site: [[759, 236], [1273, 340], [1175, 865], [633, 748]] }, { f: "k04", holes: 1, logo: [
      [[758, 789], [758, 422], [947, 303], [1137, 422], [1137, 579], [1074, 579], [1074, 457], [947, 377], [820, 456], [820, 789]],
      [[867, 429], [1162, 613], [867, 780]],
      [[929, 541], [1041, 611], [929, 674]]
    ], path: [[789, 789], [789, 439], [947, 340], [1106, 439], [1106, 579], [1101, 612], [898, 727], [898, 485], [1101, 612]],
      site: [[658, 275], [1238, 275], [1238, 856], [658, 856]] }]; // k04: straight above the lot, the intro's frame 90
    // station 2 has no word of its own: AEC PRISM holds from there to station 3 while the logo is drawn
    var S_LOGO = 3, S_DIVE = 2, S_POS = 4, logoIn = 0, drawV = 0;
    // flat pictures for browsers without WebGL, one per film station
    var FALLBACK = ["k00", "k01", "k03", "k04", "kn1", "k06", "kn2", "kn3", "k08", "k09"];
    var NS = 10; // stations that belong to the film itself (0-9)
    var FIRST = S_LOGO; // the first station with scroll length: 0-2 only play in the autoplayed opening
    var STEP = 1.35; // viewport heights per scene
    // SEG: the scroll length of each stretch between stations (in scenes); TAIL: film left after station 9, so the way
    // from the last service frame into VISION (station 10, the first section's middle) can be lengthened. With the
    // realistic frames both follow how far the camera travels (pace(), once the manifest is in)
    var SEG = [], CUM = [0], TAIL = 0;
    var fws = [].slice.call(document.querySelectorAll(".fw")), fly = document.getElementById("fly"), fwYAt = "";
    function setPace(seg, tail) {
      SEG = seg; TAIL = tail || 0; CUM = [0];
      SEG.forEach(function (v, g) { CUM.push(CUM[g] + v); });
      film.style.height = ((CUM[NS - 1] + TAIL) * 100 * STEP * 1.09 + 100) + "vh";
    }
    var SEG0 = []; for (var g = 0; g < NS - 1; g++) SEG0.push(g < FIRST ? 0 : 1);
    setPace(SEG0, 0);
    var stationAt = function (s) { return CUM[Math.max(0, Math.min(NS - 1, s))] / (CUM[NS - 1] + TAIL); };
    var layersBox = document.getElementById("layers");
    // the old story's step ids (manifest.steps), only used when manifest.services is missing
    var STEP_IDS = ["pos", "land", "env", "site", "auto", "cost", "property", "facility"]; // stations 4..11
    var hint = document.getElementById("hint");
    // the hint's arrow is a drawn line now (.hint-line): its text drops the "↓" the shared key keeps for team.html
    var hintT = hint && hint.querySelector("[data-i18n]");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mx = 0, my = 0, smx = 0, smy = 0;
    // the sun slider and the wind switch are gone: the player's sun frames (manifest.sun) and the model keep noon and wind on
    var S_SUN = 6, sunT = 12, windOn = true;

    // flat fallback layers (used when WebGL is unavailable)
    var layers = FALLBACK.map(function (f) {
      var l = document.createElement("div"); l.className = "layer"; layersBox.appendChild(l);
      var img = new Image(), url = "assets/frames/" + f + ".jpg";
      img.onload = function () { l.style.backgroundImage = "url(" + url + ")"; };
      img.src = url;
      return l;
    });

    // 2.5D renderer (photo + depth map). With the daytime one-take (manifest "intro", see makeStory) the opening
    // plays those frames instead and the photos are only started when the one-take cannot play: no "intro" in the
    // manifest, its frames fail, no WebGL, or ?intro=0.
    var glc = document.getElementById("gl"), glOn = false, photoTried = false;
    function startPhoto() {
      if (photoTried) return; photoTried = true;
      if (glc && window.PrismGL && !reduce) PrismGL.init(glc, PHOTO, function () { glOn = true; document.body.classList.add("gl-on"); });
    }
    function webglOK() {
      try {
        var c = document.createElement("canvas"), g = c.getContext("webgl"); if (!g) return false;
        var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
        return true;
      } catch (e) { return false; }
    }
    function introLive() { return storyOn && story.intro && !story.introFailed; }
    // 3D model world: only started when the realistic sequence is missing
    // It also takes over after the film when the realistic sequence has no day for the sections (manifest "day").
    var mc = document.getElementById("gl3"), modelOn = false, modelTried = false, storyM = null;
    function startModel() {
      if (modelTried) return; modelTried = true;
      if (mc && window.PrismModel && !reduce) {
        // the sections' views follow the realistic day sequence's cameras when the manifest has them
        if (storyM && storyM.day && PrismModel.useDayCamera) PrismModel.useDayCamera(storyM.day);
        modelOn = PrismModel.init(mc, document.getElementById("mlabels")) === true;
        if (modelOn) document.body.classList.add("model-on");
      }
    }

    // ---------- realistic image sequences (the opening, the services, the day behind the sections) ----------
    // assets/story/manifest.json: { w, h, count, pattern: "…f%04d.jpg", camera: { frames }, focus: [x, y] (optional
    //   crop centre, 0..1), intro: the opening one-take, services: the overview and the four service lines, day: the
    //   sections' day }. Only ever one whole frame is on screen: the one nearest to where the page is, never two
    // blended, so a moving page shows no double image and a resting page is always sharp. Frames load nearest-first;
    // until a frame arrives the nearest loaded frame of the same sequence shows.
    var story = null, storyOn = false, storyA = 0;
    // The frames' lighter versions, beside each NAME.jpg: NAME.webp (1600x900), m/NAME.webp (1280x720) and
    // t/NAME.webp (400x225, the preview layer). Which exist is set here for now (later from the manifest); ?webp=0: the
    // JPEGs only, as before. m/ where the screen needs no more than 1400 px of picture across (the cover crop: a phone
    // held upright shows the frame by its height). A folder whose first lighter frame fails goes back to its JPEGs.
    var FRAME_VARIANTS = { webp: true, m: true, t: true };
    var frameVar = (function () {
      var v = FRAME_VARIANTS, on = !/[?&]webp=0\b/.test(location.search);
      var need = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(window.devicePixelRatio || 1, 1.5);
      return { webp: on && !!v.webp, m: on && !!v.webp && !!v.m && need <= 1400, t: on && !!v.t };
    })();
    var PRE = 0.6; // the opening's frames before "hello" play over stations -0.6..0 (the first word coming in)
    function ssr(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    // how dark the sky is at an hour (0 full day … 1 night); hours past 24 are the next day
    function darkAt(h) {
      if (typeof h !== "number") return 0;
      h = ((h % 24) + 24) % 24;
      return h < 4.5 || h > 20 ? 1 : h < 7.5 ? 1 - ssr(4.5, 7.5, h) : h > 16.5 ? ssr(16.5, 20, h) : 0;
    }
    // a sequence's cameras ({ up, shift, frames: [{ p, t, fov, shift }] }) -> one projector per frame: a world point to
    // image fractions (0..1 across, 0..1 down), null behind the camera (or clamped in front of it with `near`).
    // As the three.js reconstruction of the story cameras: lookAt t, vertical fov, shift added to the projection.
    function camProj(cam, count, iw, ih) {
      var fr = cam && cam.frames;
      if (!Array.isArray(fr) || fr.length !== (count | 0)) return null;
      var up = cam.up || [0, 1, 0], asp = iw / ih, dsh = cam.shift || [0, 0];
      var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
      var crs = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
      var nrm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      var out = fr.map(function (c) {
        if (!c || !c.p || !c.t || typeof c.fov !== "number") return null;
        var f = nrm(sub(c.t, c.p)), r = nrm(crs(f, up)), u = crs(r, f), k = 1 / Math.tan(c.fov * Math.PI / 360), sh = c.shift || dsh;
        return function (X, near) {
          var d = sub(X, c.p), z = dot(d, f);
          if (!(z > 0.01)) { if (!near) return null; z = 0.01; }
          return [(k / asp * dot(d, r) / z - 2 * sh[0] + 1) / 2, (1 - (k * dot(d, u) / z - 2 * sh[1] * asp)) / 2];
        };
      });
      return out.some(function (f) { return !f; }) ? null : out;
    }
    // the opening one-take (stations 0-3): manifest.intro =
    //   { count, pattern: "…i%04d.jpg", beats: { hello, we, top, name }, camera: { frames }, logo: { world, draw } }
    // where the logo's middle lands on each frame, for the cover crop (a phone held upright keeps the logo on screen)
    function introCams(I, iw, ih) {
      var P = camProj(I.camera, I.count, iw, ih), world = I.logo && I.logo.world;
      if (!P || !world || !world.length) return null;
      return P.map(function (pr) {
        var b = [1e9, 1e9, -1e9, -1e9];
        world.forEach(function (pl) { pl.forEach(function (X) { var q = pr(X, true); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); });
        return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
      });
    }
    var LINE_IDS = ["overview", "dev", "design", "build", "ops"];
    function makeStory(m, withIntro) {
      var n = Math.max(1, m.count | 0), focus = m.focus || [0.5, 0.5], IW = m.w || 1600, IH = m.h || 900;
      var path = function (pat, i) { return pat.replace(/%0(\d)d/, function (_, w) { var s = String(i); while (s.length < +w) s = "0" + s; return s; }); };
      var list = function (pat, c) { var a = []; for (var i = 0; i < c; i++) a.push({ src: path(pat, i), st: 0, img: null }); return a; };
      var clampTo = function (c) { return function (v) { return Math.round(Math.max(0, Math.min(c - 1, v))); }; };
      var main = list(m.pattern, n);
      // the services (stations 4-9): manifest.services = { count, pattern: "…s%04d.jpg", lines: [{ id, start, end,
      // steps }], camera: { frames } }; its first frame is the story's first (s0000 = f0000) and its last the day's
      // first (= d0000), so those are shared and load once. Without it the story's own frames, split evenly in five.
      var SV = m.services;
      var svOk = !!(SV && typeof SV.pattern === "string" && SV.count > 1 && Array.isArray(SV.lines) &&
        LINE_IDS.every(function (id) { return SV.lines.some(function (L) { return L && L.id === id && typeof L.start === "number" && typeof L.end === "number"; }); }));
      var seq = svOk ? list(SV.pattern, SV.count | 0) : main, sn = seq.length, cl = clampTo(sn);
      if (svOk) seq[0] = main[0];
      seq.forEach(function (f) { f.isSeq = true; });
      var lines = LINE_IDS.map(function (id, k) {
        var L = svOk ? SV.lines.filter(function (x) { return x && x.id === id; })[0] : null;
        var a = L ? cl(L.start) : cl(k * (sn - 1) / 5), b = L ? cl(L.end) : cl((k + 1) * (sn - 1) / 5);
        var st = L ? (Array.isArray(L.steps) ? L.steps.map(cl) : []) : id === "overview" ? [] : [1, 2, 3, 4, 5].map(function (j) { return cl(a + (b - a) * j / 5); });
        return { id: id, a: a, b: b, steps: st };
      });
      var seqCam = camProj(svOk ? SV.camera : m.camera, sn, svOk && SV.w ? SV.w : IW, svOk && SV.h ? SV.h : IH);
      // the station frames of the services, loaded right after the opening's
      var sKeys = [0]; lines.forEach(function (L) { [L.a, L.b].forEach(function (v) { if (sKeys.indexOf(v) < 0) sKeys.push(v); }); });

      // the opening one-take: its last frame is the story's first (the same picture), so that one is shared
      var iL = null, iMap = null, iKeys = null, iCen = null, iCam = null, iArc = null, introAt = 0, nearIntro = true;
      if (withIntro) {
        var I = m.intro, ic = I.count | 0, bt = I.beats || {}, lgo = I.logo || {};
        iL = list(I.pattern, ic); iL[ic - 1] = main[0];
        iL.forEach(function (f, i) { f.isIntro = true; if (f !== main[0]) f.ii = i; });
        var at = function (v, d) { return clampTo(ic)(typeof v === "number" ? v : d); };
        var drawn = Array.isArray(lgo.draw) ? lgo.draw : null;
        var hello = at(bt.hello, 0), we = at(bt.we, ic * 0.43), name = at(bt.name, drawn ? drawn[1] : ic * 0.86);
        // stations 0, 1, 2, 3, 4: hello, we, the empty site just before the pen starts (beats.top: the first frame
        // looking straight down on the lot, so AEC PRISM never sits over a tilted view), the logo just drawn, the
        // story's first frame
        var site = at(typeof bt.top === "number" ? bt.top : drawn ? drawn[0] - 2 : null, (we + name) / 2);
        iMap = [hello, we, Math.max(we, Math.min(name, site)), name, ic - 1];
        // loaded first: the opening frame, then every station's frame
        iKeys = [0, hello, we, iMap[2], name].filter(function (v, k, a) { return a.indexOf(v) === k; });
        iCen = introCams(I, IW, IH); iCam = camProj(I.camera, ic, IW, IH); iArc = arcCum(I.camera, ic);
      }
      // the day of the building behind the sections (stations 10-15): { count, pattern, stops: { vision … contact }, hours }
      var dayL = null, dayKeys = null, dayH = null, dayCam = null, dayArc = null, climbTop = 0, DAY_IDS = ["vision", "results", "impact", "whynow", "team", "contact"];
      if (m.day && typeof m.day.pattern === "string" && m.day.count > 1) {
        var dn = m.day.count | 0;
        dayL = list(m.day.pattern, dn);
        dayKeys = DAY_IDS.map(function (id, k) {
          var v = m.day.stops && m.day.stops[id];
          return clampTo(dn)(typeof v === "number" ? v : k * (dn - 1) / (DAY_IDS.length - 1));
        });
        dayH = Array.isArray(m.day.hours) && m.day.hours.length === dn ? m.day.hours : null;
        dayCam = camProj(m.day.camera, dn, IW, IH); dayArc = arcCum(m.day.camera, dn);
        // the climb (manifest.day.climb = { top }): from WHY NOW the camera goes straight up to its top frame, where the
        // page itself goes on leaving (earth.js: the land round the city, the island, the earth). The day's later frames
        // are behind the earth and are not played or loaded.
        climbTop = m.day.climb && +m.day.climb.top || 0;
        if (climbTop > dayKeys[3] && climbTop < dn) dayKeys[4] = dayKeys[5] = climbTop; else climbTop = 0;
        if (svOk) seq[sn - 1] = dayL[0];
      }
      // Route B: a stretch of the services made hyper-real (manifest.hyper = { from, to, pattern }), shown in place of
      // the renders (the first service frame is the opening's last and the last the day's first and the way up's: they
      // change for those too); ?plus=0 keeps the renders
      var HY = m.hyper;
      if (svOk && HY && typeof HY.pattern === "string" && !(typeof location !== "undefined" && /[?&]plus=0\b/.test(location.search)))
        for (var hy = Math.max(0, HY.from | 0); hy <= Math.min(sn - 1, HY.to | 0); hy++) seq[hy].src = path(HY.pattern, hy);
      // the way from the last service frame into VISION (stations 9-10), filled in: manifest.day.lead = { count,
      // pattern: "…l%04d.jpg", at: [each frame's place among the day's frames], hours, camera: { frames } }. The
      // services overview stands in front of this stretch, so the page spends a long scroll on it and the day's own
      // 13 frames would each stay up for a long while and then jump. The lead's first frame is the day's first and its
      // last the day's VISION frame (the same pictures), so those are shared and load once. Without it (or when one of
      // its frames fails, or with ?lead=0) the stretch plays the day's own frames as before.
      var leadL = null, leadCam = null, leadArc = null, leadPos = null, leadH = null, ln = 0, leadX = 0, leadT = 0, daySkip = [];
      // The way up (manifest.up, render/up-frames.py), in place of the lead and the day's frames up to its top: from the
      // last service frame the camera rises and turns to straight above the finished building, north up (the approach:
      // the opening's top view, where the building's floors together are the logo); the services overview stands over
      // that frame, held; then the camera goes straight up from it (the rise), under VISION, RESULTS, IMPACT and WHY NOW,
      // and on from WHY NOW to 6 km (the climb, earth-site.js), its last frame the day's top frame (d0112) where the
      // earth takes over. One list, upL: the approach's frames 0..TOPI, then the rise's (its first is the approach's
      // last). Its first picture is the services' last (= the day's first), its last the day's top frame: those are
      // shared and load once. Without it (or when one of its frames fails, or with ?up=0) the lead and the day as before.
      var upL = null, upCam = null, upH = null, upArc = null, upLog = null, upKeys = [], upX = 0, upT = 0, TOPI = 0, UWHY = 0, UEND = 0, upSkip = [];
      var UP = m.up, UA = UP && UP.approach, UR = UP && UP.rise;
      if (dayL && svOk && climbTop && UA && UR && typeof UA.pattern === "string" && typeof UR.pattern === "string" && UA.count > 2 && UR.count > 2 &&
          UR.last === climbTop && UA.camera && UR.camera && Array.isArray(UA.camera.frames) && Array.isArray(UR.camera.frames) &&
          UA.camera.frames.length === UA.count && UR.camera.frames.length === UR.count && !/[?&]up=0\b/.test(location.search)) {
        TOPI = UA.count - 1; UEND = TOPI + UR.count - 1;
        // Route B: the way up made hyper-real too (manifest.up.hyper = { approach, rise }: patterns like the renders'),
        // shown in place of the renders unless ?plus=0
        var UH = UP.hyper, uhOk = !!(UH && typeof UH.approach === "string" && typeof UH.rise === "string" && !/[?&]plus=0\b/.test(location.search));
        var UPA = uhOk ? UH.approach : UA.pattern, UPR = uhOk ? UH.rise : UR.pattern;
        upL = []; for (var ui = 0; ui <= UEND; ui++) upL.push(ui === 0 ? seq[sn - 1] : ui === UEND ? dayL[climbTop] : { src: path(ui <= TOPI ? UPA : UPR, ui <= TOPI ? ui : ui - TOPI), st: 0, img: null, isUp: true });
        upL.dense = true;
        var uCamAll = { up: UA.camera.up, shift: UA.camera.shift, frames: UA.camera.frames.concat(UR.camera.frames.slice(1)) };
        upCam = camProj(uCamAll, UEND + 1, IW, IH);
        upH = Array.isArray(UA.hours) && Array.isArray(UR.hours) ? UA.hours.concat(UR.hours.slice(1)) : null;
        // where each frame stands on the way, as the eye sees it: the approach by the camera's path (its turn goes with
        // it), the rise by height, as a share (straight down, the ground grows smaller by the same share every frame)
        upArc = arcCum(UA.camera, UA.count);
        upLog = [0]; for (var uk = 1; uk < UR.count; uk++) upLog.push(upLog[uk - 1] + Math.abs(Math.log(UR.camera.frames[uk].p[1] / UR.camera.frames[uk - 1].p[1])));
        // WHY NOW keeps the light it had in the day: the rise's frame at the day's WHY NOW hour (its golden hour);
        // the climb is the rest of the rise
        var whyH = dayH ? dayH[dayKeys[3]] : 17.5, rw = 1;
        while (rw < UR.count - 2 && !(UR.hours && UR.hours[rw] >= whyH)) rw++;
        UWHY = TOPI + rw;
        if (!upCam || !upArc || !(upArc[TOPI] > 1e-6) || !(upLog[UR.count - 1] > 1e-6)) upL = null;
        else {
          upKeys = [TOPI, UWHY]; upKeys.forEach(function (i) { upL[i].pinned = true; });
          // the day's own frames are not shown while the way up plays: not loaded either (its first and top frames are)
          for (var dj = 1; dj < dn; dj++) if (dj !== climbTop) { dayL[dj].st = 3; upSkip.push(dayL[dj]); }
        }
      }
      var LD = dayL && svOk && !upL ? m.day.lead : null;
      if (LD && typeof LD.pattern === "string" && LD.count > 2 && Array.isArray(LD.at) && LD.at.length === (LD.count | 0) &&
          LD.at[0] === 0 && LD.at[LD.count - 1] === dayKeys[0] && !/[?&]lead=0\b/.test(location.search)) {
        ln = LD.count | 0; leadArc = arcCum(LD.camera, ln);
        if (leadArc && leadArc[ln - 1] > 1e-6) {
          leadL = list(LD.pattern, ln); leadL[0] = dayL[0]; leadL[ln - 1] = dayL[dayKeys[0]];
          leadL.forEach(function (f, i) { if (i > 0 && i < ln - 1) f.isLead = true; });
          leadL.dense = true; // closely spaced, as the services' frames: loaded a little further ahead (nearest())
          leadCam = camProj(LD.camera, ln, IW, IH); leadPos = LD.at;
          leadH = Array.isArray(LD.hours) && LD.hours.length === ln ? LD.hours : null;
          // the day's own frames between its first and VISION are not shown while the lead plays: not loaded either
          for (var dj = 1; dj < dayKeys[0]; dj++) { dayL[dj].st = 3; daySkip.push(dayL[dj]); }
        }
      }
      // frames still to load (a shared frame counts once)
      var left = 0;
      [iL, seq, dayL, leadL, upL].forEach(function (l) { if (l) l.forEach(function (f) { if (!f.c && f.st === 0) { f.c = 1; left++; } }); });
      // Shared endpoints belong to more than one sequence; pin the image object once for every owner.
      sKeys.forEach(function(i) { seq[i].pinned = true; });
      if (iL) iKeys.forEach(function(i) { iL[i].pinned = true; });
      if (dayL) dayKeys.forEach(function(i) { dayL[i].pinned = true; });
      var cv = document.createElement("canvas"), cx = cv.getContext("2d");
      cv.className = "gl story"; cv.id = "story"; cv.dataset.frameCount = sn;
      var box = document.querySelector(".bgfx"), after = document.getElementById("gl3");
      box.insertBefore(cv, after ? after.nextSibling : box.firstChild);
      var busy = 0, want = 0, dayAt = 0, nearDay = false, nearServices = false, dirty = true, lastKey = "", trimAt = 0, self;
      var shown = null; // the frame on screen: { L, k, cams, ox, oy, w, h, th } (canvas pixels; th: a preview)
      // the last whole frame drawn ({ L, k, cams, tag, img }: kept by its picture, which trimCache may let go from its
      // list meanwhile), and whether the canvas was resized (cleared) since the last draw. On a long way (a jump: further
      // than PREV_NEAR frames from that frame, or into another sequence) it stays on screen until the frame wanted, or
      // one within a frame and a half of it, has come: no preview, no frame of another sequence, no far frame.
      // aSpd: how fast the place moves through the sequence on screen (frames a second: the last step's pace at once,
      // a faster one before it let go over about 150 ms); above
      // PREV_FAST (about 3 screens a second: a jump from the chapter rail or a link, not a scroll) no previews either.
      // jumpT: when a jump was asked for (a chapter rail node or a link to a place on the page; let go when the scroll
      // ends, the visitor scrolls on, or after 4 s): no previews meanwhile, however slowly it starts.
      var sharp = null, sized = false, PREV_NEAR = 8, PREV_FAST = 120, aSpd = 0, jumpT = -1e9;
      document.addEventListener("click", function (e) {
        if (e.target && e.target.closest && e.target.closest('#chr [data-go], a[href^="#"]')) jumpT = performance.now();
      }, true);
      ["scrollend", "wheel", "touchstart", "keydown"].forEach(function (n) { window.addEventListener(n, function () { jumpT = -1e9; }, { passive: true }); });
      var view = { kx: 1, ky: 1, x: 0, y: 0 }; // canvas pixels -> viewport CSS pixels
      // the lighter versions per folder (frameVar): big "m" (m/*.webp), "w" (*.webp) or "j" (the JPEGs); t: previews.
      // Each folder's first request marks the try (bp, tp: 1 trying, 2 there). The big frames load as the lighter version
      // from the first one on, also while that try is out: the live site ships no JPEGs for the big frame sets (hyper,
      // hyper/up, native; scripts/build-deploy.cjs), so a JPEG asked for meanwhile would be a 404. A folder whose lighter
      // version fails goes back to its JPEGs. Its other previews wait for the first answer.
      var tbusy = 0, wbusy = 0, tScanAt = 0, dirs = {};
      function dirOf(f) {
        var d = f.src.slice(0, f.src.lastIndexOf("/") + 1);
        return dirs[d] || (dirs[d] = { d: d, big: frameVar.webp ? (frameVar.m ? "m" : "w") : "j", t: frameVar.t });
      }
      function varSrc(f, sub) {
        var D = dirOf(f), nm = f.src.slice(D.d.length);
        return /\.jpe?g$/i.test(nm) ? D.d + sub + nm.replace(/\.jpe?g$/i, ".webp") : null;
      }
      function bigSrc(f) { var D = dirOf(f); return D.big === "j" ? f.src : varSrc(f, D.big === "m" ? "m/" : "") || f.src; }
      // Packs (the live site): a folder's WebPs bundled a few frames to a file, DIR/pk/KIND-NNN.bin (w the full size,
      // m, t the previews), listed in manifest.packs (scripts/build-deploy.cjs): { DIR: { names, w|m|t: { per, len } } }.
      // GitHub Pages' edge keeps few of the frames, and one it has not kept takes 0.4-3 s to start coming whatever its
      // size: a pack costs that wait once for its frames. Each frame is cut from its pack (a Blob) and loaded as before.
      // No packs (the working tree, ?packs=0): a file a frame. A pack that fails twice: its frames as files.
      var PK = m.packs && typeof Blob === "function" && window.URL && URL.createObjectURL && !/[?&]packs=0\b/.test(location.search) ? m.packs : null;
      var pkGot = {}, pkUse = 0, byKey = null;
      function packOf(f, kind) {
        var D = dirOf(f), P = PK && PK[D.d], K = P && P[kind], nm = f.src.slice(D.d.length).replace(/\.jpe?g$/i, "");
        if (!K) return null;
        if (!P.at) { P.at = {}; P.names.forEach(function (n, i) { P.at[n] = i; }); }
        var i = P.at[nm]; if (i === undefined) return null;
        var p = Math.floor(i / K.per), off = 0; for (var j = p * K.per; j < i; j++) off += K.len[j];
        var url = D.d + "pk/" + kind + "-" + ("00" + p).slice(-3) + ".bin";
        if (pkGot[url] && pkGot[url].fails >= 2) return null;
        return { url: url, off: off, len: K.len[i], kind: kind, first: p * K.per, n: Math.min(K.per, P.names.length - p * K.per), P: P, D: D };
      }
      // the pack's Blob (once: kept while it is among the latest used; the previews' packs are kept)
      function packGet(pk, prio) {
        var e = pkGot[pk.url];
        if (e && e.p) { e.t = ++pkUse; return e.p; }
        e = pkGot[pk.url] = { p: null, blob: null, wait: true, t: ++pkUse, fails: e ? e.fails : 0, big: pk.kind !== "t" };
        e.p = fetch(pk.url, { priority: prio || "auto" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
          e.blob = b; e.wait = false; packTrim(); return b;
        }, function () { e.wait = false; e.p = null; e.fails++; throw 0; });
        return e.p;
      }
      function packTrim() {
        var keep = 40, got = Object.keys(pkGot).filter(function (u) { var e = pkGot[u]; return e.big && e.blob; });
        if (got.length <= keep) return;
        got.sort(function (a, b) { return pkGot[a].t - pkGot[b].t; });
        got.slice(0, got.length - keep).forEach(function (u) { pkGot[u].p = null; pkGot[u].blob = null; });
      }
      function packHeld(pk) { var e = pkGot[pk.url]; return !!(e && e.p); }
      function pkPending() { var n = 0; for (var u in pkGot) { var e = pkGot[u]; if (e.big && e.p && e.wait) n++; } return n; }
      function bigPack(f) { var D = dirOf(f); return D.big !== "j" ? packOf(f, D.big === "m" ? "m" : "w") : null; }
      function packURL(pk, blob) { return URL.createObjectURL(blob.slice(pk.off, pk.off + pk.len, "image/webp")); }
      // the frames of a pack (every list's, a shared frame once): by the name of their JPEG
      function packFrames(pk) {
        if (!byKey) { byKey = {}; [iL, seq, dayL, leadL, upL].forEach(function (l) { if (l) l.forEach(function (f) { (byKey[f.src] || (byKey[f.src] = [])).indexOf(f) < 0 && byKey[f.src].push(f); }); }); }
        var out = [];
        for (var i = pk.first; i < pk.first + pk.n; i++) (byKey[pk.D.d + pk.P.names[i] + ".jpg"] || []).forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); });
        return out;
      }
      // frames in flight waiting on a pack another frame asked for do not take a lane (pump): at most this many big
      // packs on their way at once
      function packLanes() { return flow.moving && Math.abs(flow.v) > 8 ? 3 : 4; }

      // Frames load nearest-first around the page; moving, a little further ahead of it than behind it, the closest
      // ahead first from where the page will be when they arrive (flow: set by update from the sequence on screen).
      function nearest(l, at, st) {
        var best = -1, bd = 1e9, win = l === seq || l.dense ? 22 : 16;
        var go = st === 0 && l === flow.L && flow.moving ? flow.dir : 0, lead = go ? Math.min(win / 2, Math.abs(flow.v) * flow.lat) : 0;
        var hi = go ? win + 4 : win, lo = go ? 6 : win, mid = at + go * lead;
        for (var i = 0; i < l.length; i++) if (l[i].st === st) {
          var d = Math.abs(i - at);
          if (st === 0 && d > (go ? ((i - at) * go >= 0 ? hi : lo) : (l === seq || l.dense ? 22 : 16))) continue;
          if (go) { var e = (i - mid) * go; d = e >= 0 ? e : -e * 2.5; }
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      }
      // how the page moves through the sequence on screen: its list and place, direction (+1 on down the page), speed
      // (frames a second), moving or at rest; lat: how long a frame takes to arrive (s). Each list keeps its own frames
      // per screen (fps) for the warming ahead. NET: frames in flight at most (HTTP/2): 8 decoded, previews and warming.
      var flow = { L: null, at: 0, t: 0, y: 0, dir: 1, v: 0, still: -1e9, moving: false, lat: 0.3 }, NET = 12;
      // while the opening plays by itself: the next frames ahead of it first
      function ahead(l, at) {
        for (var i = Math.max(0, Math.floor(at)); i < Math.min(l.length, Math.floor(at) + 17); i++) if (l[i].st === 0) return i;
        return nearest(l, at, 0);
      }
      function load(l, i) {
        var f = l[i], img = new Image(), D = dirOf(f), viaVar = D.big !== "j", t0 = performance.now(), pk = viaVar ? bigPack(f) : null;
        // (a frame waiting on its pack takes no lane: pump keeps the packs on their way to packLanes())
        f.st = 1; f.bz = pk ? 0 : 1; busy += f.bz; left--; f.ld = img;
        if (viaVar && !D.bp) { D.bp = 1; f.probe = D; }
        img.decoding = "async";
        if (l === flow.L && Math.abs(i - flow.at) < 3) img.fetchPriority = "high"; // the frame on screen
        img.onload = function () {
          var done = function () {
            if (img.pku) { URL.revokeObjectURL(img.pku); img.pku = null; }
            if (f.ld !== img) return; // let go meanwhile (trimCache)
            if (f.probe) { f.probe.bp = 2; f.probe = null; }
            f.ld = null; flow.lat += (Math.min(2, (performance.now() - t0) / 1000) - flow.lat) * 0.2;
            f.st = 2; f.img = img; if (f.bz) { busy--; f.bz = 0; } dirty = true; if (f.isSeq) self.ready = true; if (f.isIntro) self.introReady = true;
            if (f.isLead && self.leadFailed) { f.st = 3; f.img = null; } // arrived after the lead was given up: not kept
            if (f.isUp && self.upFailed) { f.st = 3; f.img = null; }
            pump();
          };
          if (img.decode) img.decode().then(done, done); else done();
        };
        img.onerror = function () {
          if (img.pku) { URL.revokeObjectURL(img.pku); img.pku = null; if (f.ld === img) { img.src = bigSrc(f); return; } } // (cut from its pack but no picture: the file)
          if (f.ld !== img) return;
          // no lighter version here: the whole folder goes back to its JPEGs (tried once), this frame first
          if (viaVar) { viaVar = false; D.big = "j"; f.probe = null; img.src = f.src; return; }
          f.ld = null; f.st = 3; if (f.bz) { busy--; f.bz = 0; }
          if (f === main[0]) self.failed = true;
          if (dayL && f === dayL[dayKeys[0]]) self.dayFailed = true;
          // a missing station frame of the one-take: the opening goes back to the photographs
          if (iL && iKeys.indexOf(f.ii) >= 0 && !self.introFailed) {
            self.introFailed = true;
            iL.forEach(function (g) { if (g.st === 0 && !g.isSeq) { g.st = 3; left--; } });
          }
          // a missing frame of the lead into VISION: the stretch goes back to the day's own frames (now loaded after
          // all), and the lead's frames are let go
          if (f.isLead && !self.leadFailed) {
            self.leadFailed = true;
            leadL.forEach(function (g) { if (!g.isLead || g.st === 1) return; if (g.st === 0) left--; g.st = 3; g.img = null; });
            daySkip.forEach(function (g) { if (g.st === 3) { g.st = 0; left++; } });
            dirty = true;
          }
          // a missing frame of the way up: the day's own frames take over (now loaded after all), the way's are let go
          if (f.isUp && !self.upFailed) {
            self.upFailed = true;
            upL.forEach(function (g) { if (!g.isUp || g.st === 1) return; if (g.st === 0) left--; g.st = 3; g.img = null; });
            upSkip.forEach(function (g) { if (g.st === 3) { g.st = 0; left++; } });
            dirty = true;
          }
          pump();
        };
        if (!pk) { img.src = viaVar ? bigSrc(f) : f.src; return; }
        packGet(pk, img.fetchPriority === "high" ? "high" : "auto").then(function (b) {
          if (f.ld !== img) return;
          f.bz = 1; busy++; img.pku = packURL(pk, b); img.src = img.pku;
        }, function () {
          // the pack did not come: the frame back in line (its pack asked for again; after two failures, files)
          if (f.ld !== img) return;
          f.ld = null; f.st = 0; left++; if (f.probe) { f.probe.bp = 0; f.probe = null; }
          setTimeout(pump, 500);
        });
      }
      // the day's section frames first, then the one nearest to where the page is
      function dayNext() {
        if (self.dayFailed) return -1;
        for (var j = 0; j < dayKeys.length; j++) if (dayL[dayKeys[j]].st === 0) return dayKeys[j];
        return nearest(dayL, dayAt, 0);
      }
      // While the page is in the opening, the one-take's station frames come first, then its frames nearest to the
      // page (ahead of it while it plays by itself); then the services' station frames, then whatever is nearest to
      // where the page is; from the last service line on, the day behind the sections comes before the rest, and
      // before the day the lead into VISION (self.lead: its frames nearest to the page) while the page is near it.
      // Beside the frames (self.net: in the page), the previews and the warming (thumbs, warm), each in its own lanes.
      // While the page moves fast (more than 8 frames a second) a whole frame mostly arrives after the page has passed
      // it: the bandwidth goes to the previews then (3 frames in flight, 8 previews, no warming); slower or at rest, to
      // the frames (8 in flight, 4 previews, the warming beside them).
      function lanes() { var f = flow.moving && Math.abs(flow.v) > 8; return { big: f ? 3 : 8, t: f ? 8 : 4, w: f ? 0 : 4 }; }
      function pump() {
        // while the opening's video waits or plays, the network is mostly the video's: the station frames load as ever
        // (its hand-over and its fallback), but the opening's other frames (the video shows them), the previews and the
        // warming come after it
        var vHold = !!auto && typeof vid !== "undefined" && !!vid && !vid.failed;
        if (self.net && !vHold) { thumbs(); warm(); }
        while (busy < (self.net ? lanes().big : 6) && left > 0) {
          var l = seq, k = -1, j, iOk = iL && !self.introFailed, ld = self.lead;
          if (iOk) {
            for (j = 0; j < iKeys.length && k < 0; j++) if (iL[iKeys[j]].st === 0) k = iKeys[j];
            if (k < 0 && nearIntro && !vHold) k = auto ? ahead(iL, introAt) : nearest(iL, introAt, 0);
            if (k >= 0) l = iL;
          }
          if (k < 0) { l = seq; for (j = 0; j < sKeys.length && k < 0; j++) if (seq[sKeys[j]].st === 0) k = sKeys[j]; }
          if (k < 0 && ld && ld.near && !self.leadFailed) { l = ld.L; k = nearest(l, ld.at, 0); }
          // the way up: its held frames (the top view, WHY NOW's) first, then the ones nearest to the page
          if (k < 0 && self.up && self.up.near && !self.upFailed) {
            l = self.up.L; for (j = 0; j < upKeys.length && k < 0; j++) if (l[upKeys[j]].st === 0) k = upKeys[j];
            if (k < 0) k = nearest(l, self.up.at, 0);
          }
          if (k < 0 && dayL && nearDay) { l = dayL; k = dayNext(); }
          if (k < 0 && nearServices) { l = seq; k = nearest(seq, want, 0); }
          if (k < 0 && dayL && nearDay) { l = dayL; k = dayNext(); }
          if (k < 0 && iOk && nearIntro && !vHold) { l = iL; k = nearest(iL, introAt, 0); }
          if (k < 0) return;
          // a frame whose pack is not yet asked for: only while fewer than packLanes() packs are on their way
          var npk = PK ? bigPack(l[k]) : null;
          if (npk && !packHeld(npk) && pkPending() >= packLanes()) return;
          load(l, k);
        }
      }
      // The preview layer: every frame's small picture (t/), a few at a time once the station frames are in; the
      // stretch around the page first (ahead as far as the warming goes), then every sequence the page can still show,
      // nearest to its place. Kept as loaded, not decoded (about 10 KB each): drawn only while a frame is missing.
      function keysIn() {
        var ok = function (L, K) { return !L || K.every(function (i) { return L[i].st >= 2; }); };
        // (the opening's and the way up's only while the page is near them: they load only then)
        return ok(seq, sKeys) && (!iL || self.introFailed || !nearIntro || ok(iL, iKeys)) && (!self.up || self.upFailed || !self.up.near || ok(upL, upKeys));
      }
      function tNear(l, at, ahead, behind) {
        var best = -1, bd = 1e9, go = flow.dir;
        for (var i = 0; i < l.length; i++) {
          var f = l[i]; if (f.ts || f.st === 3) continue;
          var e = (i - at) * go; if (e > ahead || -e > behind) continue;
          var d = e >= 0 ? e : -e * 2; if (d < bd) { bd = d; best = i; }
        }
        return best;
      }
      // the sequence the page goes on into past A's end (or back into past its start) and where it starts there, when
      // the reach goes past it: the services -> the way up (or the lead, the day), the lead -> the day, the opening ->
      // the services; back from the way up (or the lead, the day) into the services
      function spill(A, reach) {
        var nx = upL && !self.upFailed ? upL : leadL && !self.leadFailed ? leadL : dayL && !self.dayFailed ? dayL : null;
        if (flow.dir > 0) {
          var rest = reach - (A.length - 1 - flow.at), B = A === seq ? nx : A === leadL ? dayL : A === iL ? seq : null;
          return B && rest > 0 ? { L: B, at: 0, reach: rest } : null;
        }
        var back = reach - flow.at;
        return back > 0 && A !== seq && A === nx ? { L: seq, at: seq.length - 1, reach: back } : null;
      }
      function thumbs() {
        var tl = lanes().t;
        if (!frameVar.t || tbusy >= tl || !keysIn()) return;
        var A = flow.L, reach = A ? Math.round((A.fps || 30) * 3) : 0, now = performance.now();
        while (tbusy < tl) {
          var l = null, k = -1, near = false;
          if (A) { k = tNear(A, flow.at, reach, 30); if (k >= 0) { l = A; near = true; } }
          // (on past the end of the sequence into the next one, as far as the reach goes)
          var sp = k < 0 && A ? spill(A, reach) : null;
          if (sp) { k = tNear(sp.L, sp.at, sp.reach, 0); if (k >= 0) { l = sp.L; near = true; } }
          if (k < 0 && now - tScanAt > 400) {
            var cand = [[seq, want], [upL && !self.upFailed ? upL : null, self.up ? self.up.at : 0], [leadL && !self.leadFailed ? leadL : null, self.lead ? self.lead.at : 0],
              [dayL && !self.dayFailed ? dayL : null, dayAt], [iL && !self.introFailed && nearIntro ? iL : null, introAt]];
            for (var c = 0; c < cand.length && k < 0; c++) if (cand[c][0]) { k = tNear(cand[c][0], cand[c][1], 1e9, 1e9); if (k >= 0) l = cand[c][0]; }
            if (k < 0) tScanAt = now; // all in (or none to have): looked at again in a while
          }
          if (k < 0) return;
          if (!loadThumb(l[k], near)) return;
        }
      }
      function loadThumb(f, near) {
        var D = dirOf(f), tp = D.t ? packOf(f, "t") : null, src = D.t ? varSrc(f, "t/") : null;
        if (tp) return thumbPack(tp, near);
        if (!src) { f.ts = 3; return true; }
        if (D.tp === 1) return false; // the folder's first preview still on its way
        var im = new Image(), probe = !D.tp; f.ts = 1; tbusy++; if (probe) D.tp = 1;
        im.decoding = "async"; im.fetchPriority = near ? "high" : "low";
        im.onload = function () { tbusy--; f.ts = 2; f.tim = im; if (probe) D.tp = 2; dirty = true; pump(); };
        // the first missing preview: none for that folder
        im.onerror = function () { tbusy--; f.ts = 3; D.t = false; if (probe) D.tp = 2; pump(); };
        im.src = src;
        return true;
      }
      // the previews of a pack: all its frames (in every list) at once, one lane for the pack
      function thumbPack(pk, near) {
        var D = pk.D;
        if (D.tp === 1) return false; // the folder's first pack still on its way
        var probe = !D.tp, fs = packFrames(pk).filter(function (g) { return !g.ts; });
        if (probe) D.tp = 1;
        fs.forEach(function (g) { g.ts = 1; }); tbusy++;
        packGet(pk, near ? "high" : "low").then(function (b) {
          tbusy--; if (probe) D.tp = 2;
          fs.forEach(function (g) {
            var q = packOf(g, "t"); if (!q || q.url !== pk.url) { g.ts = 0; return; }
            var im = new Image(), u = packURL(q, b); im.decoding = "async";
            im.onload = function () { URL.revokeObjectURL(u); g.ts = 2; g.tim = im; dirty = true; };
            im.onerror = function () { URL.revokeObjectURL(u); g.ts = 3; };
            im.src = u;
          });
          pump();
        }, function () { tbusy--; if (probe) D.tp = 0; fs.forEach(function (g) { g.ts = 0; }); setTimeout(pump, 500); });
        return true;
      }
      // The warming: the frames past the decoded ones, ahead of the page as it last moved (about three screens, by the
      // sequence's frames per screen), fetched into the browser's own cache only, not decoded; decoded later from there
      // when the page comes near (load()), without waiting for the network.
      function warm() {
        var A = flow.L; if (!A || typeof fetch !== "function") return;
        var win = A === seq || A.dense ? 22 : 16, reach = Math.round((A.fps || 30) * 3), c = Math.round(flow.at), dir = flow.dir;
        while (wbusy < Math.min(lanes().w, NET - busy - tbusy)) {
          var f = null;
          for (var d = win + 5; d <= reach && !f; d++) { var i = c + dir * d; if (i < 0 || i >= A.length) break; if (A[i].st === 0 && !A[i].w && known(A[i])) f = A[i]; }
          var sp = f ? null : spill(A, reach);
          for (d = 0; sp && d <= sp.reach && !f; d++) { var j = sp.at + dir * d; if (j < 0 || j >= sp.L.length) break; if (sp.L[j].st === 0 && !sp.L[j].w && known(sp.L[j])) f = sp.L[j]; }
          if (!f) return;
          warmOne(f);
        }
      }
      function known(f) { var D = dirOf(f); return D.big === "j" || D.bp === 2; } // (warmed in the version that will be drawn)
      function warmOne(f) {
        var pk = bigPack(f);
        if (pk) {
          // (a pack: its frames all warmed by it)
          if (packHeld(pk)) { f.w = 2; return; }
          f.w = 1; wbusy++;
          packGet(pk, "low").then(function () { packFrames(pk).forEach(function (g) { if (!g.w) g.w = 2; }); f.w = 2; }, function () { f.w = 0; })
            .then(function () { wbusy--; pump(); });
          return;
        }
        var D = dirOf(f), url = bigSrc(f), again = false; f.w = 1; wbusy++;
        fetch(url, { priority: "low" }).then(function (r) {
          // no lighter version: the folder's JPEGs from now on (this frame warmed again as one)
          if (!r.ok) { if (url !== f.src) { D.big = "j"; again = true; } throw 0; }
          return r.arrayBuffer();
        }).then(function () { f.w = 2; }, function () { f.w = again ? 0 : 3; }).then(function () { wbusy--; pump(); });
      }
      // Keep only the active neighbourhood decoded, plus the shared chapter endpoints. Moving, the frames the page has
      // passed go sooner (10 behind it); one still on its way and well out of reach is let go (its download stopped).
      function trimCache(l, at, radius, keys) {
        if (!l) return;
        var go = l === flow.L && flow.moving ? flow.dir : 0;
        l.forEach(function (f, i) {
          if (f.pinned || keys.indexOf(i) >= 0) return;
          var r = go && (i - at) * go < 0 ? Math.min(radius, 10) : radius;
          if (f.st === 2 && Math.abs(i - at) > r) {
            f.img = null; f.st = 0; left++;
          } else if (f.st === 1 && f.ld && (radius < 0 || Math.abs(i - at) > r + 8)) {
            var im = f.ld; f.ld = null; im.onload = im.onerror = null; im.src = ""; f.st = 0; if (f.bz) { busy--; f.bz = 0; } left++;
            if (im.pku) { URL.revokeObjectURL(im.pku); im.pku = null; }
            if (f.probe) { f.probe.bp = 0; f.probe = null; } // (the folder's try let go: the next frame tries)
          }
        });
      }
      // Between two of the day's frames taken from high above, nearly straight down (the climb after WHY NOW, which the
      // page gives a long stretch of scroll): the ground of the one frame lies on the ground of the next by a turn, a
      // scale and a shift. So the picture can stand anywhere between the two (both drawn, each moved to that place)
      // instead of stepping from frame to frame. null where that does not hold (a low or level camera, a cut).
      // (the same for the way up's frames: up true)
      var glides = {}, upGlides = {};
      function glide(k, up) {
        var cache = up ? upGlides : glides;
        if (k in cache) return cache[k];
        var g = null, fr = up ? uCamAll.frames : m.day.camera && m.day.camera.frames, P = up ? upCam : dayCam, A = fr && fr[k], B = fr && fr[k + 1], pa = P && P[k], pb = P && P[k + 1];
        if (A && B && pa && pb) {
          var steep = function (c) { var x = c.t[0] - c.p[0], y = c.t[1] - c.p[1], z = c.t[2] - c.p[2]; return -y / (Math.hypot(x, y, z) || 1); };
          var a0 = pa([0, 0, 0]), a1 = pa([160, 0, 0]), b0 = pb([0, 0, 0]), b1 = pb([160, 0, 0]);
          if (steep(A) > 0.9 && steep(B) > 0.9 && a0 && a1 && b0 && b1) {
            var ax = (a1[0] - a0[0]) * IW, ay = (a1[1] - a0[1]) * IH, bx = (b1[0] - b0[0]) * IW, by = (b1[1] - b0[1]) * IH;
            var sc = Math.hypot(bx, by) / (Math.hypot(ax, ay) || 1), ro = Math.atan2(by, bx) - Math.atan2(ay, ax);
            ro = ((ro + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
            if (sc > 0.8 && sc < 1.25 && Math.abs(ro) < 0.09) g = { a: [a0[0] * IW, a0[1] * IH], b: [b0[0] * IW, b0[1] * IH], ls: Math.log(sc), ro: ro };
          }
        }
        return (cache[k] = g);
      }
      // the frame nearest to position fi; failing that, the nearest frame of the list that has loaded (-1: none yet)
      function pick(l, fi) {
        var a = Math.max(0, Math.min(l.length - 1, Math.round(fi)));
        var ready = l[a].st === 2 ? a : nearest(l, fi, 2);
        return l === seq && ready >= 0 && Math.abs(ready - fi) > 28 ? -1 : ready;
      }
      // ---- Route B: hyper-real stills made from the renders by an image model (assets/story/plus/plus.json lists them).
      //      Where the film comes to rest on one of the services' step frames, its still comes up over it, and goes again
      //      as the film moves on. On the way up from the top view the stills are the picture: each one moved to the
      //      camera's place (a turn, a scale and a shift, as glide()) and the two either side of the place crossfaded;
      //      they hand back to the renders before the earth (plus.json "fade": the way up's frames over which they go).
      //      ?plus=0: the renders only.
      var PL = null, plusA = 0, plusT = 0, restT = 0, lastAtP = -1e9, upAnc = {};
      if (!/[?&]plus=0\b/.test(location.search) && window.fetch) {
        fetch("assets/story/plus/plus.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (!j || !j.services || !j.up) return;
          var mk = function (f) { return { src: "assets/story/plus/" + f, img: null, st: 0 }; };
          var sv = {}, up = [];
          Object.keys(j.services).forEach(function (k) { sv[+k] = mk(j.services[k]); });
          Object.keys(j.up).forEach(function (k) { up.push({ i: +k, e: mk(j.up[k]) }); });
          up.sort(function (a, b) { return a.i - b.i; });
          PL = { sv: sv, up: up, fade: Array.isArray(j.fade) ? j.fade : [1e9, 1e9] }; dirty = true;
        }).catch(function () {});
      }
      function plusImg(e) {
        if (!e) return null;
        if (e.st === 0) {
          e.st = 1; var im = new Image(); im.decoding = "async";
          im.onload = function () { e.st = 2; e.img = im; dirty = true; }; im.onerror = function () { e.st = 3; };
          im.src = e.src;
        }
        return e.st === 2 ? e.img : null;
      }
      // two points of the site 20 m up (between the ground and the roofs) on the way up's frame i, in frame pixels
      function upAnchor(i) {
        if (i in upAnc) return upAnc[i];
        var P = upCam && upCam[i], a = P && P([0, 20, 0]), b = P && P([160, 20, 0]);
        return (upAnc[i] = a && b ? [a[0] * IW, a[1] * IH, b[0] * IW, b[1] * IH] : null);
      }
      // the stills on the way up at its place at (frame ox, oy at scale s on the canvas); true if any was drawn
      function drawUpPlus(at, ox, oy, s) {
        var U = PL.up, n = U.length, j = 0;
        if (!n || at < U[0].i) return false;
        while (j < n - 1 && U[j + 1].i <= at) j++;
        var A = U[j], B = j < n - 1 ? U[j + 1] : null;
        var env = 1 - ssr(PL.fade[0], PL.fade[1], at);
        if (env <= 0.002) return false; // (past the last still it goes on, moved along, while "fade" lets it go)
        if (j + 2 < n) plusImg(U[j + 2].e); // the next one ahead
        var g0 = Math.floor(at), gt = at - g0, c0 = upAnchor(g0), c1 = upAnchor(Math.min(UEND, g0 + 1));
        if (!c0 || !c1) return false;
        var cur = [0, 1, 2, 3].map(function (q) { return c0[q] + (c1[q] - c0[q]) * gt; });
        var f = B ? clamp01((at - A.i) / (B.i - A.i)) : 0, ia = plusImg(A.e), ib = B ? plusImg(B.e) : null, drew = false;
        var put = function (im, k, alpha) {
          var a = upAnchor(k); if (!a || !im || alpha <= 0.002) return false;
          var ax = a[2] - a[0], ay = a[3] - a[1], bx = cur[2] - cur[0], by = cur[3] - cur[1];
          var mm = Math.hypot(bx, by) / (Math.hypot(ax, ay) || 1), ro = Math.atan2(by, bx) - Math.atan2(ay, ax);
          if (!(mm > 0.3 && mm < 3)) return false;
          var co = mm * Math.cos(ro), si = mm * Math.sin(ro);
          cx.setTransform(s * co, s * si, -s * si, s * co, ox + s * (cur[0] - (co * a[0] - si * a[1])), oy + s * (cur[1] - (si * a[0] + co * a[1])));
          cx.globalAlpha = alpha; cx.drawImage(im, 0, 0, IW, IH); return true;
        };
        // the higher one (the larger once moved here, so it covers the screen) whole underneath, the lower over it
        if (ib && f > 0.002 && put(ib, B.i, env)) drew = true;
        if (ia && put(ia, A.i, env * (drew ? 1 - f : 1))) drew = true;
        cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
        return drew;
      }
      // the one-take's cover crop (as `focus`: 0..1 of the overflow) follows the logo's middle on the frame, so a phone
      // held upright keeps the site and the logo on screen; from the finished logo to the last frame it eases to the
      // story's own crop, so station 4 does not jump
      function iFit(fi) {
        var fx = focus[0], fy = focus[1], c = iCen && iCen[fi];
        if (c) {
          var W = cv.width, H = cv.height, s = Math.max(W / IW, H / IH), w = IW * s, h = IH * s;
          if (w - W > 0.5) fx = clamp01((W / 2 - c[0] * w) / (W - w));
          if (h - H > 0.5) fy = clamp01((H / 2 - c[1] * h) / (H - h));
          var e = ssr(iMap[3], iMap[4], fi);
          fx += (focus[0] - fx) * e; fy += (focus[1] - fy) * e;
        }
        return [fx, fy];
      }
      // the services' cover crop: on a screen narrower than the frames (a phone held upright) it follows the site's
      // middle across, so the building stays on screen; it eases in over the overview from the story's own crop, so
      // station 4 does not jump
      var SITE_MID = [0, 22, 0];
      function sFit(fi, bh) {
        var fx = focus[0], fy = focus[1], pr = svOk && seqCam ? seqCam[fi] : null;
        var c = pr ? pr(SITE_MID, true) : null;
        if (c) {
          var W = cv.width, s = Math.max(W / IW, (bh || cv.height) / IH), w = IW * s;
          if (w - W > 0.5) fx += (clamp01((W / 2 - c[0] * w) / (W - w)) - fx) * ssr(0, Math.max(1, lines[0].b), fi);
        }
        return [fx, fy];
      }
      // the lead's cover crop: on a screen narrower than the frames the services end on their own crop (the site's
      // middle, sFit) and the day uses the story's; the lead starts on the one (its first frame is the services' last)
      // and moves evenly to the other, so neither end jumps
      function lFit(fi) {
        var a = sFit(sn - 1), e = clamp01(fi / (ln - 1));
        return [a[0] + (focus[0] - a[0]) * e, a[1] + (focus[1] - a[1]) * e];
      }
      // the way up's cover crop: on a screen narrower (or wider) than the frames the services end on the site's middle
      // (sFit); over the approach the crop moves to the middle of the logo, as the opening's top view has it (iFit), so
      // the top view held under the services overview stands on the screen exactly as the opening's does; the rise
      // keeps the logo in the middle
      var LOGO_MID = null;
      if (m.intro && m.intro.logo && Array.isArray(m.intro.logo.world)) {
        var lb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
        m.intro.logo.world.forEach(function (pl) { pl.forEach(function (X) { for (var c = 0; c < 3; c++) { lb[c] = Math.min(lb[c], X[c]); lb[c + 3] = Math.max(lb[c + 3], X[c]); } }); });
        LOGO_MID = [(lb[0] + lb[3]) / 2, (lb[1] + lb[4]) / 2, (lb[2] + lb[5]) / 2];
      }
      function uFit(fi) {
        var fx = focus[0], fy = focus[1], pr = upCam && upCam[fi];
        if (!pr) return [fx, fy];
        var W = cv.width, H = cv.height, s = Math.max(W / IW, H / IH), w = IW * s, h = IH * s, e = clamp01(fi / TOPI);
        var cS = pr(SITE_MID, true), cL = LOGO_MID ? pr(LOGO_MID, true) : cS;
        if (w - W > 0.5) fx = clamp01((W / 2 - (cS[0] + (cL[0] - cS[0]) * e) * w) / (W - w));
        if (h - H > 0.5) fy += (clamp01((H / 2 - cL[1] * h) / (H - h)) - fy) * e;
        return [fx, fy];
      }
      // Services move throughout the entire scroll interval, including the final deliverable.
      var SV_IN = 0, SV_END = 1;
      function svFrac(lt) { return clamp01((lt - SV_IN) / (SV_END - SV_IN)); }
      // Within a stretch the frames follow the camera's path, not their numbers: an equal bit of scroll moves the camera
      // an equal distance (frames where it barely moves go by quickly, a long flight is spread out), with a light ease
      // in and out (never a stop). C: the camera's distance travelled up to each frame (manifest camera.frames[].p).
      // the ease: the speed starts at EASE_V0 of full, comes up smoothly (smoothstep) over the first EASE_R of the way,
      // runs even, and goes down the same way at the end, so the middle is barely faster than an even run
      var EASE_R = 0.15, EASE_V0 = 0.5, EASE_A = 1 - EASE_R * (1 - EASE_V0);
      function easeHead(x) { var u = x / EASE_R; return EASE_V0 * x + (1 - EASE_V0) * EASE_R * (u * u * u - u * u * u * u / 2); }
      function ease(x) {
        x = clamp01(x);
        var e = x < EASE_R ? easeHead(x) : x > 1 - EASE_R ? EASE_A - easeHead(1 - x) : easeHead(EASE_R) + (x - EASE_R);
        return e / EASE_A;
      }
      // from rest to rest: the speed comes up from nothing over the first r of the way (smoothstep), runs even through the
      // middle, and comes down to nothing over the last r
      function easeStop(x, r) {
        x = clamp01(x);
        var hd = function (y) { var u = y / r; return r * (u * u * u - u * u * u * u / 2); }, A = 1 - r;
        return (x < r ? hd(x) : x > 1 - r ? A - hd(1 - x) : hd(r) + (x - r)) / A;
      }
      // the speed starts at v0 of full and ends at v1, each changing smoothly (smoothstep) over r of the way, even between
      // (v 0: from or to rest)
      function easeV(x, v0, v1, r) {
        x = clamp01(x);
        var hd = function (y, v) { var u = y / r; return v * y + (1 - v) * r * (u * u * u - u * u * u * u / 2); }, A = 1 - r * (1 - v0) / 2 - r * (1 - v1) / 2;
        return (x < r ? hd(x, v0) : x > 1 - r ? A - hd(1 - x, v1) : hd(r, v0) + (x - r)) / A;
      }
      function arcCum(cam, count) {
        var fr = cam && cam.frames;
        if (!Array.isArray(fr) || fr.length !== count) return null;
        var C = [0];
        for (var i = 1; i < fr.length; i++) {
          var a = fr[i - 1] && fr[i - 1].p, b = fr[i] && fr[i].p;
          if (!a || !b) return null;
          C.push(C[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
        }
        return C;
      }
      // the frame (fractional) at x (0..1) of the way from frame a to frame b along the camera's path
      function arcAt(C, a, b, x) {
        if (!C || !(C[b] - C[a] > 1e-6)) return a + (b - a) * x;
        var t = C[a] + (C[b] - C[a]) * clamp01(x), lo = a, hi = b;
        while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (C[mid] <= t) lo = mid; else hi = mid; }
        var sg = C[hi] - C[lo];
        return lo + (sg > 1e-9 ? (t - C[lo]) / sg : 0);
      }
      var svC = svOk ? arcCum(SV.camera, sn) : null;
      // Allocate a readable scroll interval to every application, including those whose camera moves only slightly.
      // The remaining 10% follows camera distance. Monotone Hermite interpolation keeps velocity continuous and positive.
      var serviceTiming = lines.map(function (L) {
        if (!L.steps || L.steps.length !== 5) return null;
        var frames = [L.a].concat(L.steps), total = svC && svC[L.b] - svC[L.a];
        var y = frames.map(function (f) { return total > 1e-6 ? (svC[f] - svC[L.a]) / total : (f - L.a) / Math.max(1, L.b - L.a); });
        var x = [0], h = [], d = [], slopes = [];
        for (var j = 0; j < 5; j++) { h[j] = 0.18 + 0.1 * (y[j + 1] - y[j]); x.push(x[j] + h[j]); d[j] = (y[j + 1] - y[j]) / h[j]; }
        x[5] = 1; slopes[0] = d[0]; slopes[5] = d[4];
        for (var j = 1; j < 5; j++) {
          var w1 = 2 * h[j] + h[j - 1], w2 = h[j] + 2 * h[j - 1];
          slopes[j] = d[j - 1] > 0 && d[j] > 0 ? (w1 + w2) / (w1 / d[j - 1] + w2 / d[j]) : 0;
        }
        return { x: x, y: y, h: h, slopes: slopes };
      });
      function lineFrame(k, lt) {
        var L = lines[k], T = serviceTiming[k], x = svFrac(lt);
        if (!T) return arcAt(svC, L.a, L.b, x);
        var j = 0; while (j < 4 && x > T.x[j + 1]) j++;
        var t = clamp01((x - T.x[j]) / T.h[j]), t2 = t * t, t3 = t2 * t;
        var y = (2*t3-3*t2+1)*T.y[j] + (t3-2*t2+t)*T.h[j]*T.slopes[j]
          + (-2*t3+3*t2)*T.y[j+1] + (t3-t2)*T.h[j]*T.slopes[j+1];
        return arcAt(svC, L.a, L.b, y);
      }
      function stepLt(k, j) {
        var T = serviceTiming[k], x = T ? T.x[Math.max(0, Math.min(5, j - 1))] : clamp01((j - 1) / 5);
        return SV_IN + (SV_END - SV_IN) * x;
      }
      function lineStep(k, lt) {
        var j = 1;
        while (j < 5 && lt >= stepLt(k, j + 1)) j++;
        var a = stepLt(k, j), b = stepLt(k, j + 1);
        return { j: j, q: clamp01((lt - a) / Math.max(1e-6, b - a)), f: lineFrame(k, lt) };
      }
      // the inverse: where in its stretch (lt) line k shows frame fr
      function lineLt(k, fr) {
        var L = lines[k], lo = SV_IN, hi = SV_END;
        if (fr <= L.a) return lo;
        if (fr >= L.b) return hi;
        for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (lineFrame(k, mid) < fr) lo = mid; else hi = mid; }
        return (lo + hi) / 2;
      }
      // the station that shows the opening's frame fi (the inverse of update's map for p <= 3)
      function introP(fi) {
        if (fi <= iMap[0]) return -PRE * (1 - fi / Math.max(1e-6, iMap[0]));
        for (var s = 0; s < 3; s++) {
          var d = iMap[s + 1] - iMap[s];
          if (fi <= iMap[s + 1] || s === 2) return s + (d > 0 ? clamp01((fi - iMap[s]) / d) : 1);
        }
        return S_LOGO;
      }
      // The way up at w (0..1 of the scroll from station 9 to WHY NOW; wa: where the overview's top-view mark is on that
      // scale, wr: its rise mark): the approach from the services' last frame to the top view, by the camera's path,
      // going on from the services' pace and coming to rest on the top view; held there under the overview; then the rise
      // by height, from rest, at one pace (the ground smaller by the same share for every bit of scroll), coming to rest
      // on WHY NOW's frame, where the climb (earth-site.js) sets off from rest
      function upFrame(w, wa, wr) {
        if (w <= wa) return arcAt(upArc, 0, TOPI, easeV(wa > 1e-6 ? w / wa : 1, 0.5, 0, 0.18));
        if (w < wr) return TOPI;
        return TOPI + arcAt(upLog, 0, UWHY - TOPI, easeV((w - wr) / Math.max(1e-6, 1 - wr), 0, 0, 0.12));
      }
      function seqAt(p) {
        var q = Math.max(S_POS, Math.min(NS - 1, p)), k = Math.min(4, Math.floor(q - S_POS));
        return lineFrame(k, q - S_POS - k);
      }
      self = {
        net: true, ready: false, failed: false, day: !!dayL, dayFailed: false, m: m, fi: 0, sw: 0, di: -1, dark: 0,
        // (with the way up: in its frames, from WHY NOW's to its last, which is the day's top frame; see update)
        climb: climbTop ? (upL ? { from: UWHY, top: UEND, src: upL[UEND].src, map: null } : { from: dayKeys[3], top: climbTop, src: dayL[climbTop].src, map: null }) : null,
        dayClimb: climbTop ? { from: dayKeys[3], top: climbTop, src: dayL[climbTop].src, map: null } : null,
        // the way up: its list, where the page is in it, whether the page is near it (pump), its top view, WHY NOW's
        // frame and its last
        up: upL ? { L: upL, at: 0, near: false, top: TOPI, why: UWHY, end: UEND } : null, upFailed: false,
        intro: !!iL, introFailed: false, introReady: false, ifi: -1, services: svOk, lines: lines,
        // the lead into VISION: its list, where the page is in it and whether the page is near it (for pump)
        lead: leadL ? { L: leadL, at: 0, near: false } : null, leadFailed: false,
        // the old sun frames are no longer played; the flag only keeps the old sun arc hidden
        sun: !!(m.sun && m.sun.pattern && m.sun.count > 1),
        seq: "", frame: -1, // the sequence on screen ("i" intro, "s" services, "f" the story's own frames, "u" the way up, "l" the lead into VISION, "d" day) and its frame
        svc: { line: null, step: 0, t: 0 },
        // every station frame of the opening has arrived (or failed)
        cacheInfo: function () {
          var loaded = function(l) { return l ? l.filter(function(f) { return f.st === 2; }).length : 0; };
          // (previews: small pictures in; warmed: frames fetched ahead into the browser's cache; formats: per folder)
          var cnt = function (key, v) { var n = 0; [iL, seq, dayL, leadL, upL].forEach(function (l) { if (l) l.forEach(function (f) { if (f[key] === v && !f._c) { f._c = 1; n++; } }); }); [iL, seq, dayL, leadL, upL].forEach(function (l) { if (l) l.forEach(function (f) { f._c = 0; }); }); return n; };
          var fm = {}; Object.keys(dirs).forEach(function (d) { fm[d] = dirs[d].big + (dirs[d].t ? "+t" : ""); });
          return { services: loaded(seq), intro: loaded(iL), day: loaded(dayL), lead: loaded(leadL), up: loaded(upL), busy: busy,
            previews: cnt("ts", 2), warmed: cnt("w", 2), decoded: cnt("st", 2), inflight: [busy, tbusy, wbusy], formats: fm,
            packs: PK ? [Object.keys(pkGot).filter(function (u) { return pkGot[u].p; }).length, pkPending()] : null };
        },
        introKeysReady: function () { return !iL || self.introFailed || iKeys.every(function (k) { return iL[k].st >= 2; }); },
        // a world point -> where it is on screen now ([x, y] viewport CSS pixels, with the cover crop and the lens
        // shift), from the camera of the frame on screen; null when there is none or the point is behind it
        project: function (X) {
          var s = shown;
          if (!s || !s.cams || !Array.isArray(X) || X.length < 3) return null;
          var q = s.cams[s.k](X);
          return q ? [view.x + (s.ox + q[0] * s.w) * view.kx, view.y + (s.oy + q[1] * s.h) * view.ky] : null;
        },
        // The ground under the day's frame on screen, seen from above (the climb): where the middle of the site is
        // (x, y: viewport CSS px), how many CSS px a kilometre of ground is there (ppk), which way the ground's x axis
        // points on screen (rot, radians) and where the whole frame lies (frame). at: a day frame (it may stand
        // between two) as it would be drawn in this window, instead of what is on screen. null when not known.
        // With the way up the frames are its own (at: a frame of upL), cropped as update draws them (uFit).
        ground: function (at) {
          var onUp = upL && !self.upFailed, GL = onUp ? upL : dayL, GC = onUp ? upCam : dayCam;
          if (!GC || !cv.width || !cv.height) return null;
          var W = cv.width, H = cv.height, s = Math.max(W / IW, H / IH), w = IW * s, h = IH * s, k, t = 0;
          if (typeof at === "number") { k = Math.floor(at); t = at - k; }
          else { if (!shown || shown.L !== GL) return null; if (shown.gl) { k = shown.gl[0]; t = shown.gl[1]; } else k = shown.k; }
          k = Math.max(0, Math.min(GL.length - 1, k));
          var fc = onUp ? uFit(Math.max(0, Math.min(GL.length - 1, Math.round(k + t)))) : focus, ox = (W - w) * fc[0], oy = (H - h) * fc[1];
          var pr = GC[k], a = pr && pr([0, 0, 0]), b = pr && pr([160, 0, 0]); if (!a || !b) return null;
          var gx = a[0] * IW, gy = a[1] * IH, len = Math.hypot((b[0] - a[0]) * IW, (b[1] - a[1]) * IH), ang = Math.atan2((b[1] - a[1]) * IH, (b[0] - a[0]) * IW), g = t > 0 ? glide(k, onUp) : null;
          if (g) { gx = g.a[0] + (g.b[0] - g.a[0]) * t; gy = g.a[1] + (g.b[1] - g.a[1]) * t; len *= Math.exp(g.ls * t); ang += g.ro * t; }
          return { x: view.x + (ox + gx * s) * view.kx, y: view.y + (oy + gy * s) * view.ky, ppk: len * s * view.kx / 0.16, rot: ang,
            frame: { x: view.x + ox * view.kx, y: view.y + oy * view.ky, w: w * view.kx, h: h * view.ky } };
        },
        // where the frame on screen is drawn, in viewport CSS pixels (for overlays that follow the picture), or null
        frameRect: function () {
          var s = shown;
          return s ? { x: view.x + s.ox * view.kx, y: view.y + s.oy * view.ky, w: s.w * view.kx, h: s.h * view.ky } : null;
        },
        // p: film station (the opening plays over -0.6..3)
        update: function (p) {
          // stations 0..4 -> the one-take, piecewise linear between the stations' frames; before station 0 its first
          // frames play up to the hello frame
          var ifi = -1;
          if (iL && !self.introFailed) {
            if (p < 0) ifi = iMap[0] * clamp01(1 + p / PRE);
            else {
              var iq = Math.min(4, p), is = Math.min(3, Math.floor(iq));
              // from the brand to the positioning line (scrolled, 3 -> 4) along the camera's path; the autoplayed part as it was
              ifi = is === 3 ? arcAt(iArc, iMap[3], iMap[4], ease(iq - 3)) : iMap[is] + (iMap[is + 1] - iMap[is]) * (iq - is);
            }
            // (while the video plays the opening its frames are not needed: the ones from the logo on are loaded and kept)
            introAt = self.vid ? iMap[3] : ifi; nearIntro = p < 3.6;
          }
          self.ifi = ifi;
          var fi = seqAt(p);
          // stations 10..15 -> the day's section frames, linear in between. The services' last frame is the day's
          // first, so the day takes over at station 9; without the services the story's last frame cuts to the day's
          // first half-way to the first section
          var di = 0, dayOn = false;
          if (dayL && !self.dayFailed) {
            var dq = Math.max(10, Math.min(15, p)), dk = Math.min(4, Math.floor(dq - 10));
            di = dayKeys[dk] + (dayKeys[dk + 1] - dayKeys[dk]) * (dq - 10 - dk);
            // the climb: how far up its frames the camera is, as the page's way out to the earth says (climb.map, set by
            // earth-site.js: one even pull from the site to the whole earth); by itself, up over the first part of the way
            if (climbTop && dk === 3) {
              var cm = self.climb.map ? +self.climb.map(dq - 13) : (dq - 13.04) / 0.26;
              di = dayKeys[3] + (climbTop - dayKeys[3]) * Math.max(0, Math.min(1, cm === cm ? cm : 0));
            }
            // 9 -> 10: from the last service frame (= the day's first) on into VISION, along the camera's path
            if (svOk && p < 10) di = arcAt(dayArc, 0, dayKeys[0], ease(p - (NS - 1)));
            dayOn = p >= (svOk ? NS - 1 : NS - 0.5);
          }
          // 9 -> 10 with the lead: its frames along the camera's path, evenly over the scroll from station 9 to station
          // 10 (scrollShare; no easing: the stretch is long and the camera moves little, so an even drift reads best).
          // The film's place p is not even in scroll here: the services overview's mark gives its long stay only a fifth
          // of the station, and p, which follows the scroll with a delay counted in stations, closes that delay all at
          // once where the pace changes at the mark (the camera would surge there while the page is moving). So the
          // camera also follows the scroll itself (leadX, the same 65 ms follow, counted in scroll) and takes the one
          // further back of the two: from p it keeps starting exactly on the services' last frame and ending on
          // VISION's, from the scroll an even pace across the mark.
          var li = -1, leadOn = false, lead = self.lead;
          if (lead && !self.leadFailed) {
            var lq = scrollShare(progress()), lnow = performance.now(), ldt = Math.min(0.1, (lnow - leadT) / 1000);
            leadX = leadT && !reduce ? leadX + (lq - leadX) * (1 - Math.exp(-ldt / 0.065)) : lq; leadT = lnow;
            if (Math.abs(lq - leadX) < 1e-5) leadX = lq;
            li = p <= NS - 1 ? 0 : p >= NS ? ln - 1 : arcAt(leadArc, 0, ln - 1, Math.min(leadX, scrollShare(p)));
            leadOn = dayOn && p < NS;
            // (the day's place meanwhile: where the lead's frame stands among the day's frames)
            if (p < NS) { var lj = Math.min(ln - 2, Math.floor(li)); di = leadPos[lj] + (leadPos[lj + 1] - leadPos[lj]) * (li - lj); }
            lead.at = li; lead.near = p > 8.6 && p < NS + 0.5;
          }
          // the way up, from station 9 on (it takes the day's place). Its place follows the scroll itself from station 9
          // to WHY NOW (upWay: the overview's marks give the film's place p an uneven pace there), with the same 65 ms
          // follow as p, and takes the one further back of that and p's (as the lead: it starts exactly on the services'
          // last frame). From WHY NOW the climb: as far up as the page's way out to the earth says (climb.map)
          var ui = -1, upOn = false, up = self.up;
          if (up && !self.upFailed) {
            var UM = upMarks(), uwa = UM ? UM.wa : 0.3, uwr = UM ? UM.wr : 0.45, uq = upWay(progress()), unow = performance.now(), udt = Math.min(0.1, (unow - upT) / 1000);
            upX = upT && !reduce ? upX + (uq - upX) * (1 - Math.exp(-udt / 0.065)) : uq; upT = unow;
            if (Math.abs(uq - upX) < 1e-5) upX = uq;
            if (p >= 13) {
              var ucm = self.climb.map ? +self.climb.map(Math.min(15, p) - 13) : (Math.min(15, p) - 13.04) / 0.26;
              ui = UWHY + (UEND - UWHY) * Math.max(0, Math.min(1, ucm === ucm ? ucm : 0));
            } else ui = p <= NS - 1 ? 0 : upFrame(Math.min(upX, upWay(p)), uwa, uwr);
            upOn = p >= NS - 1;
            up.at = ui; up.near = p > 8.6;
          }
          want = fi; dayAt = di; nearDay = p > 8.4 && !(up && !self.upFailed); nearServices = p > 3.4 && p < 9.2;
          // the sequence for where the page is; while none of its frames has loaded, the services' (the story's first frame)
          var L = seq, at = fi, cams = seqCam, tag = svOk ? "s" : "f";
          if (ifi >= 0 && p < S_POS) { L = iL; at = ifi; cams = iCam; tag = "i"; }
          else if (upOn) { L = upL; at = ui; cams = upCam; tag = "u"; }
          else if (leadOn) { L = leadL; at = li; cams = leadCam; tag = "l"; }
          else if (dayOn) { L = dayL; at = di; cams = dayCam; tag = "d"; }
          // how the page moves through it (flow, for the loading): direction and speed in its frames, and its frames per
          // screen of scroll (measured as the page moves)
          var fnow = performance.now(), fdt = (fnow - flow.t) / 1000, fda = at - flow.at;
          if (flow.L === L && fdt > 0 && fdt < 0.5) {
            flow.v += (fda / fdt - flow.v) * (1 - Math.exp(-fdt / 0.25));
            aSpd = Math.max(Math.abs(fda / fdt), aSpd * Math.exp(-fdt / 0.15));
            if (Math.abs(fda) > 0.02) { flow.dir = fda > 0 ? 1 : -1; flow.still = fnow; }
            var fdy = Math.abs(window.scrollY - flow.y);
            if (fdy > 2 && Math.abs(fda) > 0.01) L.fps = (L.fps || 30) + (Math.min(200, Math.abs(fda) / fdy * innerHeight) - (L.fps || 30)) * 0.1;
          } else { flow.v = 0; aSpd = 0; }
          flow.L = L; flow.at = at; flow.t = fnow; flow.y = window.scrollY; flow.moving = fnow - flow.still < 400;
          var clock = performance.now();
          if (clock - trimAt > 150) {
            trimAt = clock;
            trimCache(seq, fi, nearServices ? 28 : -1, sKeys);
            trimCache(iL, introAt, nearIntro ? 22 : -1, iKeys || []);
            trimCache(dayL, di, nearDay ? 22 : -1, dayKeys || []);
            if (lead && !self.leadFailed) trimCache(leadL, li, lead.near ? 28 : -1, []);
            if (up && !self.upFailed) trimCache(upL, ui, up.near ? 28 : -1, upKeys);
            cv.dataset.cachedFrames = JSON.stringify(self.cacheInfo());
          }
          // (the climb's frames: the way up's while it plays, the day's when it has been given up)
          if (self.upFailed && self.dayClimb && self.climb !== self.dayClimb) self.climb = self.dayClimb;
          self.fi = fi; self.di = upOn ? -1 : dayOn ? di : -1; self.ui = upOn ? ui : -1;
          // how dark the day behind the sections is (0 day … 1 night), for the veil
          self.dark = upOn ? (upH ? darkAt(upH[Math.round(ui)]) : 0) : dayOn && dayH ? darkAt(leadOn && leadH ? leadH[Math.round(li)] : dayH[Math.round(di)]) : 0;
          pump();
          var dpr = Math.min(window.devicePixelRatio || 1, 1.5, IW / Math.max(1, cv.clientWidth)), W = Math.round(cv.clientWidth * dpr) || 1, H = Math.round(cv.clientHeight * dpr) || 1;
          if (cv.width !== W || cv.height !== H) {
            cv.width = W; cv.height = H; dirty = true; sized = true;
            var r = cv.getBoundingClientRect();
            view = { kx: r.width / W, ky: r.height / H, x: r.left, y: r.top };
          }
          var k = pick(L, at), th = null, vd = self.vid, hold = null, skip = false;
          // the preview layer: the frame wanted has not arrived (the nearest that has is more than a frame and a half
          // away, or none has) but its small picture has: that, enlarged and very lightly softened, until the frame comes.
          // Still one picture on screen, never two. Only while the page moves as a scroll does (slower than PREV_FAST)
          // and by small steps: within PREV_NEAR frames of the last whole frame on screen, or on from the picture on
          // screen (within 3 frames of it, the same sequence: a scroll going on past the frames that have come). On a
          // long way (a jump from the chapter rail, a link) the last whole frame stays on screen instead until the frame
          // wanted comes. Before any whole frame has been drawn, as ever: the preview, the nearest frame, and while none
          // of the sequence has loaded the services' (the story's first frame).
          var tPrev = function () {
            var r0 = Math.round(at), tk = [r0, r0 + (at >= r0 ? 1 : -1)].filter(function (j) { return L[j] && L[j].ts === 2; })[0];
            if (tk !== undefined) { k = tk; th = L[tk].tim; }
          };
          if (k < 0 || Math.abs(k - at) > 1.5) {
            if (!sharp) {
              if (frameVar.t) tPrev();
              if (k < 0 && L !== seq) { L = seq; cams = seqCam; tag = svOk ? "s" : "f"; k = pick(seq, fi); }
            } else if (sharp.L === L && (Math.abs(sharp.k - at) <= PREV_NEAR || (shown && shown.L === L && Math.abs(shown.k - at) <= 3))) {
              // a small step: the preview (not at a jump's pace, nor while a jump asked for goes on), or the nearest frame
              // that has come if it is no further;
              // else the picture on screen stays (a preview a scroll has gone on from: while it is that close)
              if (frameVar.t && aSpd <= PREV_FAST && performance.now() - jumpT > 4000) tPrev();
              if (!th && (k < 0 || Math.abs(k - at) > PREV_NEAR)) {
                if (shown && shown.th && shown.L === L && Math.abs(shown.k - at) <= 3 && !sized) skip = true;
                else hold = sharp;
              }
            } else {
              // a long way: (the frame wanted failed to load: the nearest that came, if close)
              var rq = L[Math.max(0, Math.min(L.length - 1, Math.round(at)))];
              if (!(rq && rq.st === 3 && k >= 0 && Math.abs(k - at) <= PREV_NEAR)) hold = sharp;
            }
          }
          if (hold) {
            // the canvas still shows it (not resized, no preview drawn since): nothing to draw; else it again
            if (!sized && shown && !shown.th) skip = true;
            else { L = hold.L; k = hold.k; cams = hold.cams; tag = hold.tag; }
          }
          if (!!hold !== (cv.dataset.hold === "1")) cv.dataset.hold = hold ? 1 : 0;
          if (vd && ifi >= 0 && p < S_POS && vd.readyState >= 2) {
            // the opening's video (autoplay): drawn as its frame would be, with the same crop (frames' aspect)
            var vk = Math.max(0, Math.min(iL.length - 1, Math.round(ifi))), vc = iFit(vk), vs = Math.max(W / IW, H / IH);
            var vw = IW * vs, vh = IH * vs, vx = (W - vw) * vc[0], vy = (H - vh) * vc[1];
            cx.globalAlpha = 1; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
            cx.drawImage(vd, vx, vy, vw, vh);
            shown = { L: iL, k: vk, cams: iCam, ox: vx, oy: vy, w: vw, h: vh, gl: null };
            self.seq = "i"; self.frame = vk; self.introReady = true; lastKey = ""; sized = false;
            sharp = { L: iL, k: vk, cams: iCam, tag: "i", img: iL[vk].st === 2 ? iL[vk].img : vd };
            cv.dataset.sequence = "i"; cv.dataset.frame = vk;
          } else if (k >= 0 && !skip) {
            // a phone held upright: through the service lines the frame fills the top of the screen only (the building in
            // the upper part, the AI workspace on paper below it); it eases in over the overview and out at the day
            var band = L === seq && svOk && W / H < 0.8 ? ssr(S_POS + 0.3, S_POS + 0.9, p) * (1 - ssr(NS - 1.15, NS - 1, p)) : 0;
            var BH = H * (1 - 0.46 * band); // services.js keeps its workspace below this (0.54 of the screen)
            var fc = L === iL ? iFit(k) : L === upL ? uFit(k) : L === leadL ? lFit(k) : L === seq && svOk ? sFit(k, BH) : focus, key = tag + k + "|" + fc[0].toFixed(4) + "," + fc[1].toFixed(4) + "|" + band.toFixed(3);
            var gl = null, g0 = Math.floor(at), gt = at - g0;
            if (!th && !hold && (L === dayL || L === upL) && !reduce && !band && gt > 0.01 && gt < 0.99 && g0 + 1 < L.length && L[g0].st === 2 && L[g0 + 1].st === 2) gl = glide(g0, L === upL);
            if (gl) key += "~" + g0 + "+" + gt.toFixed(3);
            if (th) key += "|t";
            if (hold) key += "|h";
            // Route B: the film at rest (its place has not moved for a quarter of a second) on a frame with a still
            // (not over a frame held through a jump: that one as it is)
            var restE = null, upPlus = false;
            if (PL && !hold) {
              var tnow = performance.now(), pdt = Math.min(0.1, (tnow - (plusT || tnow)) / 1000); plusT = tnow;
              if (Math.abs(at - lastAtP) > 0.01) { restT = tnow; lastAtP = at; }
              var restK = L === seq ? k : L === upL && k === 0 ? sn - 1 : -1, re = restK >= 0 ? PL.sv[restK] : null;
              if (re && Math.abs(at - restK) < 0.5) restE = plusImg(re);
              if (L === seq && nearServices) for (var pk = Math.round(at) - 30; pk <= Math.round(at) + 30; pk += 1) if (PL.sv[pk] && Math.abs(pk - at) < 30) plusImg(PL.sv[pk]);
              var ptg = restE && tnow - restT > 250 ? 1 : 0;
              plusA = reduce ? ptg : plusA + (ptg - plusA) * (1 - Math.exp(-pdt / 0.18));
              if (Math.abs(ptg - plusA) < 0.004) plusA = ptg;
              upPlus = L === upL && at >= TOPI - 0.5;
              if (upPlus && PL.up.length) plusImg(PL.up[0].e);
              if (plusA > 0.003) key += "|b" + plusA.toFixed(3);
              if (upPlus) key += "|u" + at.toFixed(3) + (PL.up.map(function (u) { return u.e.st; }).join(""));
            }
            var drawPlus = function (ox, oy, w, h, s) {
              if (!PL) return;
              if (upPlus) drawUpPlus(at, ox, oy, s);
              else if (restE && plusA > 0.003) { cx.globalAlpha = plusA; cx.drawImage(restE, ox, oy, w, h); cx.globalAlpha = 1; }
            };
            if (dirty || key !== lastKey) {
              // (sized as the frame itself, IW across, whichever version is drawn: the full frame, m/ or the preview)
              var img = th || (hold ? hold.img : L[k].img), iw = IW, ih = IW * (img.naturalHeight || img.videoHeight || IH) / (img.naturalWidth || img.videoWidth || IW), s = Math.max(W / iw, BH / ih), w = iw * s, h = ih * s;
              var ox = (W - w) * fc[0], oy = band > 0 ? (BH - h) * fc[1] : (H - h) * fc[1];
              cx.globalAlpha = 1; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
              // the preview enlarged: softened by about a quarter of its own pixel, drawn a little larger so the edge stays full
              var tb = th ? Math.min(3, 0.25 * w / img.naturalWidth) : 0, draw = function () {
                if (!tb) { cx.drawImage(img, ox, oy, w, h); return; }
                cx.filter = "blur(" + tb.toFixed(2) + "px)"; cx.drawImage(img, ox - 2 * tb, oy - 2 * tb, w + 4 * tb, h + 4 * tb); cx.filter = "none";
              };
              if (band > 0) {
                cx.fillStyle = "#f6f4ee"; cx.fillRect(0, 0, W, H);
                draw(); drawPlus(ox, oy, w, h, s);
                var gy = BH - Math.min(BH * 0.22, 140 * dpr), gr = cx.createLinearGradient(0, gy, 0, BH);
                gr.addColorStop(0, "rgba(246,244,238,0)"); gr.addColorStop(1, "rgba(246,244,238,1)");
                cx.fillStyle = gr; cx.fillRect(0, gy, W, BH - gy + 1);
              } else if (gl) {
                // each frame moved to the place between the two: the wider one underneath, whole; the other over it, as
                // much as it still counts
                var gmx = gl.a[0] + (gl.b[0] - gl.a[0]) * gt, gmy = gl.a[1] + (gl.b[1] - gl.a[1]) * gt;
                var put = function (im, e, from, alpha) {
                  var mm = Math.exp(gl.ls * e), co = mm * Math.cos(gl.ro * e), si = mm * Math.sin(gl.ro * e);
                  cx.setTransform(s * co, s * si, -s * si, s * co, ox + s * (gmx - (co * from[0] - si * from[1])), oy + s * (gmy - (si * from[0] + co * from[1])));
                  cx.globalAlpha = alpha; cx.drawImage(im, 0, 0, iw, ih);
                };
                if (gl.ls <= 0) { put(L[g0 + 1].img, gt - 1, gl.b, 1); put(L[g0].img, gt, gl.a, 1 - gt); }
                else { put(L[g0].img, gt, gl.a, 1); put(L[g0 + 1].img, gt - 1, gl.b, gt); }
                cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
                drawPlus(ox, oy, w, h, s);
              } else { draw(); drawPlus(ox, oy, w, h, s); }
              shown = { L: L, k: k, cams: cams, ox: ox, oy: oy, w: w, h: h, gl: gl ? [g0, gt] : null, th: !!th };
              self.seq = tag; self.frame = k; dirty = false; lastKey = key; sized = false;
              if (!th) sharp = hold || { L: L, k: gl && gt >= 0.5 ? g0 + 1 : k, cams: cams, tag: tag, img: gl ? L[gt >= 0.5 ? g0 + 1 : g0].img : img };
              cv.dataset.sequence = tag; cv.dataset.frame = k; cv.dataset.preview = th ? 1 : 0;
            }
          }
          // the services' line, step and progress (window.PRISM_STORY.svc): line k from SV_IN past station 4+k to
          // SV_IN past 5+k (so a finished line stays up into the next stretch, and a whole station is a finished line);
          // t = 0..1 over that, step = how many of its steps the frame on screen has fully shown
          var sv = self.svc;
          if (p > S_POS + SV_IN + 1e-4 && p < NS - 1 + SV_IN + 1e-4) {
            var lk = Math.max(0, Math.min(4, Math.ceil(p - S_POS - SV_IN - 1e-4) - 1)), LL = lines[lk], lt = Math.min(1, p - S_POS - lk);
            var sf = lineFrame(lk, lt);
            if (lt < 1 && shown && shown.L === seq && shown.k >= Math.min(LL.a, LL.b) && shown.k <= Math.max(LL.a, LL.b)) sf = shown.k;
            sv.line = LL.id; sv.t = clamp01((lt - SV_IN) / (1 - SV_IN)); sv.step = LL.steps.filter(function (v) { return v <= sf + 0.001; }).length;
          } else { sv.line = null; sv.step = 0; sv.t = 0; }
          // with the one-take the frames are on screen from the start (its last frame is the story's first);
          // after the photographs the story's frames take over from them at station 3.5
          storyA = iL && !self.introFailed ? 1 : self.ready && p >= S_LOGO + 0.5 ? 1 : 0;
          var vis = storyA > 0.5;
          if (vis !== cv._vis) { cv._vis = vis; cv.style.visibility = vis ? "visible" : "hidden"; }
        },
        // after the film, when the three.js model plays the day instead: the frames make way for it
        fade: function (a) { var o = a > 0.999 ? "" : a.toFixed(3); if (o !== cv._op) { cv._op = o; cv.style.opacity = o; } },
        remove: function () { cv.remove(); },
        // the services' timing for the workspace (services.js): the frame of line k at lt, the lt of a frame, the holds
        lineFrame: lineFrame, lineLt: lineLt, lineStep: lineStep, stepLt: stepLt, svIn: SV_IN, svEnd: SV_END,
        // the lowest point of the drawn logo on screen at the end of the opening (beats.name), viewport CSS px, or null
        logoBottom: function () {
          var lg = m.intro && m.intro.logo && m.intro.logo.world;
          if (!iL || self.introFailed || !iCam || !Array.isArray(lg)) return null;
          var k = iMap[3], pr = iCam[k], Wc = cv.width, Hc = cv.height;
          if (!pr || Wc < 2 || Hc < 2) return null;
          var fc = iFit(k), s = Math.max(Wc / IW, Hc / IH), h = IH * s, oy = (Hc - h) * fc[1], y = -1e9;
          lg.forEach(function (pl) { pl.forEach(function (X) { var q = pr(X, true); if (q) y = Math.max(y, oy + q[1] * h); }); });
          return y > -1e8 ? view.y + y * view.ky : null;
        },
        // the opening played by itself, x 0..1 of its time -> { p, f }: the camera from the first frame down to the empty
        // site (beats.top) at an even speed along its path, easing in as it sets off and out as it comes to rest
        // (smoothstep); then, the camera still, the logo drawn on the ground up to beats.name, slowing at the end.
        // p is the station that shows frame f (the inverse of update's opening map), so the words follow it too.
        introAuto: function (x) {
          if (!iL || self.introFailed) return null;
          var SPLIT = 0.82, f;
          x = clamp01(x);
          if (x < SPLIT) f = arcAt(iArc, 0, iMap[2], easeStop(x / SPLIT, 0.22));
          else { var v = (x - SPLIT) / (1 - SPLIT); f = iMap[2] + (iMap[3] - iMap[2]) * (v * (2 - v)); }
          return { p: introP(f), f: f };
        },
        // the station that shows the opening's frame f (for the opening's video, which brings its own f); the video
        // element while it plays the opening (set by the autoplay; update draws it in place of the frames)
        introP: iL ? introP : null, vid: null,
        // the sequence and fractional frame for the scrolled stations 3-10 (as update() picks them; for checking the pacing)
        at: function (p) {
          if (iL && !self.introFailed && p < S_POS) return { s: "i", f: arcAt(iArc, iMap[3], iMap[4], ease(Math.max(0, p - 3))) };
          if (upL && !self.upFailed && p >= NS - 1) { var M = upMarks(); return { s: "u", f: p >= 13 ? UWHY : upFrame(upWay(p), M ? M.wa : 0.3, M ? M.wr : 0.45) }; }
          if (leadL && !self.leadFailed && p >= NS - 1 && p < NS) return { s: "l", f: arcAt(leadArc, 0, ln - 1, scrollShare(p)) };
          if (dayL && !self.dayFailed && svOk && p >= NS - 1) return { s: "d", f: p < 10 ? arcAt(dayArc, 0, dayKeys[0], ease(p - (NS - 1))) : dayKeys[0] };
          return { s: "s", f: seqAt(p) };
        },
        // how far the camera travels in each stretch from station 3 to 10 and the share of the stretch that moves
        // (the rest holds): [3-4 the dive to the positioning line, 4-5 overview, 5-9 the four lines, 9-10 into VISION]
        pace: function () {
          var len = function (C, a, b) { return C ? C[b] - C[a] : NaN; }, out = [];
          out.push({ L: iL && !self.introFailed ? len(iArc, iMap[3], iMap[4]) : NaN, play: 1 });
          lines.forEach(function (L) { out.push({ L: len(svC, L.a, L.b), play: SV_END - SV_IN }); });
          out.push({ L: dayL && svOk ? len(dayArc, 0, dayKeys[0]) : NaN, play: 1 });
          return out;
        }
      };
      pump();
      return self;
    }
    if (window.fetch && !/[?&]story=0\b/.test(location.search)) {
      fetch("assets/story/manifest.json", { cache: "no-cache" })
        .then(function (r) { if (!r.ok) throw new Error("no manifest"); return r.json(); })
        .then(function (m) {
          return fetch("assets/story/motion.json", { cache: "no-cache" }).then(function(r) {
            if (!r.ok) throw new Error("no dense service frames");
            return r.json();
          }).then(function(sv) {
            if (sv.count > 0 && sv.sourceFrameMap && sv.camera.frames.length === sv.count) m.services = sv;
            return m;
          }).catch(function() { return m; });
        })
        .then(function (m) {
          if (!m || !(m.count > 0) || typeof m.pattern !== "string") throw new Error("bad manifest");
          var I = m.intro, withIntro = !!(I && typeof I.pattern === "string" && I.count > 1) && !/[?&]intro=0\b/.test(location.search) && webglOK();
          storyM = m; story = makeStory(m, withIntro); storyOn = true;
          pace(true);
          document.body.classList.add("story-on"); document.body.classList.toggle("story-sun", story.sun);
          if (!story.intro) startPhoto();
          // no day for the sections: the model plays it after the film (started once the frames have had their head start)
          if (!story.day) setTimeout(startModel, 2500);
        })
        .catch(function () { story = null; storyOn = false; startPhoto(); startModel(); });
      // a manifest that takes too long: the photographs start meanwhile (the one-take still covers them once it plays)
      setTimeout(function () { if (!storyOn) startPhoto(); }, 4000);
    } else { startPhoto(); startModel(); }
    var floorTip = document.getElementById("floorTip");
    var veil = document.getElementById("veil"), veilF, veilL, veilS, veilN, toneV = 0, darkV = 0, veilSecs = [];
    if (veil) {
      veilF = veil.querySelector(".vf"); veilL = veil.querySelector(".vl"); veilS = veil.querySelector(".vs");
      veilN = document.createElement("i"); veilN.className = "vn"; veil.appendChild(veilN);
      veilSecs = [].slice.call(document.querySelectorAll("main > section")).filter(function (s) { return s !== film; });
    }

    function sceneTop(s) {
      var total = film.offsetHeight - innerHeight;
      return film.getBoundingClientRect().top + window.scrollY + stationAt(s) * total;
    }
    goToChapter = function (s) {
      window.scrollTo({ top: sceneTop(s), behavior: reduce ? "auto" : "smooth" });
    };
    // ---------- pacing: scroll length by how far the camera travels ----------
    // Stations 3-10 (the dive to the positioning line, the overview, the four lines, on into VISION): each stretch gets
    // scroll in proportion to camera travel, so a bit of scroll moves the camera about as far everywhere; each stays within LO..HI times its old
    // length. When the longest flight (development: the dive from the overview down to the street) cannot keep within
    // twice the average that way, it alone may go to HI_LONG.
    var PACE_LO = 0.7, PACE_HI = 2.2, PACE_HI_LONG = 3.6, LINE_SLOW = 1, SERVICE_MIN_VH = 5.75, paceInfo = null;
    // The services' opening line (index.html #chHero, 從一塊地…) is held about twice as long as the camera's pace would
    // give it: the stretch 4 -> 5 gets HERO_HOLD times its scroll, and the line's window takes the added part (data-from
    // 4.175 .. data-to 4.91), while the positioning line's exit (fw-pos, out 4.075 .. 4.15) and the clear stretch before
    // the development line keep about their old lengths in pixels
    var HERO_HOLD = 1.6;
    function paceFit(L, play, base, lo, hi) {
      var sumL = 0, best = null;
      L.forEach(function (v) { sumL += v; });
      for (var j = 0; j <= 800; j++) {
        var k = Math.pow(10, -6 + j * 7 / 800), u = [], su = 0, mx = 0;
        L.forEach(function (v, i) { var x = Math.max(lo[i] * base[i], Math.min(hi[i] * base[i], k * v / play[i])); u.push(x); su += x; mx = Math.max(mx, v / (play[i] * x)); });
        var r = mx / (sumL / su);
        // the fittest k; between equals, the one closest to the old total length
        if (!best || r < best.r - 1e-6 || (Math.abs(r - best.r) <= 1e-6 && Math.abs(su - best.base) < Math.abs(best.su - best.base))) best = { r: r, u: u, su: su, base: base.reduce(function (a, b) { return a + b; }, 0) };
      }
      return best;
    }
    function pace(first) {
      if (!storyOn || !story || !story.pace) return;
      var P = story.pace();
      if (P.some(function (e) { return !(e.L >= 0); })) {
        var fallbackSeg = SEG0.map(function(v,g) { return g >= S_POS + 1 ? SERVICE_MIN_VH / (STEP * 1.09) : g === S_POS ? v * HERO_HOLD : v; });
        setPace(fallbackSeg, upTail(0)); buildAnchors(); return;
      }
      var unit = STEP * 1.09 * innerHeight, sec = document.querySelector('main > section[data-s="' + NS + '"]');
      // 9 -> 10 runs from the film's end to the middle of the first section: (screen + section) / 2 without a tail
      var base = P.map(function () { return 1; });
      base[base.length - 1] = ((innerHeight + (sec ? sec.offsetHeight : innerHeight)) / 2) / unit;
      var L = P.map(function (e) { return e.L; }), play = P.map(function (e) { return e.play; });
      // (the way into VISION can only be lengthened: its old length is the layout's)
      var lo = L.map(function (v, i) { return i === L.length - 1 ? 1 : PACE_LO; });
      var hi = L.map(function () { return PACE_HI; }), fit = paceFit(L, play, base, lo, hi), r22 = fit.r;
      if (fit.r > 2) {
        var top = 0; L.forEach(function (v, i) { if (v / play[i] > L[top] / play[top]) top = i; });
        hi[top] = PACE_HI_LONG;
        var f2 = paceFit(L, play, base, lo, hi);
        if (f2.r < fit.r) fit = f2;
      }
      var seg = SEG0.slice();
      // the four service lines (stations 5-9) slowed down as one: LINE_SLOW times their share, so the camera and workspace move
      // continuously, with 5.75 screens per service line (over one screen minimum per application).
      for (var g = FIRST; g < NS - 1; g++) {
        seg[g] = fit.u[g - FIRST];
        if (g >= S_POS + 1) seg[g] = Math.max(seg[g] * LINE_SLOW, SERVICE_MIN_VH / (STEP * 1.09));
      }
      seg[S_POS] *= HERO_HOLD;
      var y0 = window.scrollY, p0 = first ? null : progress();
      setPace(seg, upTail(Math.max(0, fit.u[fit.u.length - 1] - base[base.length - 1])));
      paceInfo = { L: L, play: play, base: base, u: fit.u, seg: seg.slice(FIRST, NS - 1), lineSlow: LINE_SLOW, minimumServiceVH: SERVICE_MIN_VH, ratio: fit.r, ratioWithin22: r22, tail: TAIL, upApproachVH: story.up ? UP_APPROACH_VH : 0 };
      buildAnchors();
      // the page keeps its place: a link to a section, or where it was before a resize
      if (first && location.hash.length > 1) { var t = document.getElementById(location.hash.slice(1)); if (t && window.scrollY > 2) t.scrollIntoView({ behavior: "instant" }); }
      else if (p0 !== null && y0 > 2 && p0 <= NS - 1) window.scrollTo({ top: filmY(p0), behavior: "instant" });
    }
    // With the way up the film's tail after station 9 is the approach: UP_APPROACH_VH screens of scroll from the last
    // service frame to the overview's top-view mark, which stands 0.4 of a screen into the overview section (the mark
    // and its place: index.html .ovw-at, overview.css). Its 89 frames: about 22 px of scroll each on a 900 px screen.
    var UP_APPROACH_VH = 2.2;
    function upTail(tail) { return storyOn && story && story.up ? Math.max(0, UP_APPROACH_VH - 0.4) / (STEP * 1.09) : tail; }
    // a film position (station, fractions allowed) -> the page's scroll position
    function filmY(p) {
      var s = Math.max(FIRST, Math.min(NS - 1, p)), a = Math.min(NS - 2, Math.floor(s));
      return sceneTop(a) + (sceneTop(a + 1) - sceneTop(a)) * (s - a);
    }
    // the film position where a service line shows step `step` (1..5; 0 its first frame), on the player's timing
    // (line k from station 4+k: holds SV_IN, plays its frames up to SV_END); "overview" is k 0
    function lineAt(id, step) {
      var k = LINE_IDS.indexOf(id); if (k < 0) return -1;
      var L = storyOn && story.lines ? story.lines[k] : null, a, b, st;
      if (L) { a = L.a; b = L.b; st = L.steps; } else { a = 0; b = 1; st = []; }
      var lt = storyOn && story.lineLt ? function (fr) { return story.lineLt(k, fr); } : function (fr) { return 0.04 + 0.71 * (b > a ? (fr - a) / (b - a) : 1); };
      var s0 = lt(a), s1 = lt(b);
      // a whole line (or the overview) in view: near the end, still inside this line
      if (step >= 5 || (!st.length && step >= 1)) return S_POS + k + s1 - 0.02;
      if (!(step >= 1)) return S_POS + k + s0;
      // a step: near its end, with its workspace readable while the camera continues
      if (storyOn && story.stepLt) { var e0 = story.stepLt(k, step), e1 = story.stepLt(k, step + 1); return S_POS + k + e1 - 0.2 * (e1 - e0); }
      var x0 = step === 1 ? s0 : lt(st[step - 2]), x1 = lt(st[step - 1]);
      return S_POS + k + (x0 + x1) / 2;
    }

    // station navigation: links can still jump to a film station
    [].forEach.call(document.querySelectorAll("[data-goto]"), function (b) {
      b.addEventListener("click", function () { goToChapter(+b.dataset.goto); });
    });
    // the services section is gone; #services now lands on the first step of the film
    var servicesMark = null;
    if (!document.getElementById("services")) {
      servicesMark = document.createElement("div"); servicesMark.id = "services"; servicesMark.className = "st-mark";
      servicesMark.setAttribute("aria-hidden", "true"); film.appendChild(servicesMark);
    }

    // AI view around the pointer (mouse only); it fades out when the pointer rests
    var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
    var lx = 0.5, ly = 0.5, tlx = 0.5, tly = 0.5, la = 0, lastMove = -1e9;
    if (!reduce) window.addEventListener("pointermove", function (e) {
      mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
      tlx = e.clientX / innerWidth; tly = e.clientY / innerHeight; lastMove = performance.now();
    }, { passive: true });
    document.addEventListener("pointerleave", function () { lastMove = -1e9; });

    var smooth = -1, target = 0, raf = 0, lastFollow = 0;
    // ---------- the opening plays by itself ----------
    // Once the page has loaded, the one-take plays on its own in one unbroken camera move (about 9 s): from its first
    // frame down onto the site at an even camera speed (the camera's path, manifest intro.camera.frames), easing only as
    // it sets off and as it comes to rest over the lot; then, the camera still, the logo is drawn on the ground
    // (beats.top -> beats.name). "你好", "我們是" and AEC PRISM come and go on their beats meanwhile. It ends on station
    // 3, the top of the page. While it plays the page does not move; the first wheel, touch or key (or the 「略過」
    // button) ends it at once on the logo shot (station 3) and the page is the visitor's from there. Played once a
    // visit (sessionStorage): coming back to the page in the same tab starts on station 3. Not replayed when the page
    // comes back to the top; with reduced motion, a link to a section or a page opened further down, the page starts on
    // station 3 (or wherever it is).
    var AUTO_T = 9; // seconds (the intro's own split is in makeStory: introAuto)
    var introSeen = false;
    try { introSeen = sessionStorage.getItem("prism-intro-seen") === "1"; } catch (er) {}
    var auto = !reduce && !introSeen && window.scrollY < 2 && location.hash.length < 2 ? 1 : 0; // 1 waiting for the frames, 2 playing, 0 done
    var autoT0 = 0, autoP = -PRE, autoLoad = performance.now();
    function autoEnd() {
      if (!auto) return;
      auto = 0; autoP = S_LOGO;
      document.body.classList.remove("auto-play");
    }
    // skipped: the video goes, the film stands on the logo shot
    function autoSkip(e) {
      if (!auto) return;
      if (e && e.type === "wheel" && e.cancelable) e.preventDefault();
      if (vid) { vid.on = false; vidDrop(); vid = null; }
      var ds0 = window.PRISM_STORY; if (ds0) ds0.introVideo = "skipped";
      autoEnd();
    }
    if (auto) {
      document.body.classList.add("auto-play");
      try { sessionStorage.setItem("prism-intro-seen", "1"); } catch (er) {}
      // the first wheel, touch or key ends it (the event itself does not scroll the page on past the logo shot)
      window.addEventListener("wheel", autoSkip, { passive: false });
      window.addEventListener("touchstart", autoSkip, { passive: true });
      window.addEventListener("touchmove", function (e) { if (auto && e.cancelable) e.preventDefault(); }, { passive: false });
      window.addEventListener("keydown", function (e) {
        if (!auto || /^(Shift|Control|Alt|Meta|CapsLock|OS)$/.test(e.key)) return;
        if (/^( |Spacebar|PageDown|PageUp|ArrowDown|ArrowUp|End|Home)$/.test(e.key) && !e.target.closest("input,textarea,select")) e.preventDefault();
        autoSkip(e);
      });
      var skipB = document.getElementById("skip");
      if (skipB) skipB.addEventListener("click", function () { autoSkip(); });
      // anything else that moves the page meanwhile (the scroll bar, the browser putting the page back) goes back up
      window.addEventListener("scroll", function () { if (auto && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" }); }, { passive: true });
    }
    // The opening as a video (render/intro-video.py): the one-take's frames with a rendered in-between between each two,
    // laid out on the autoplay's own timing (introAuto) at 30 fps, so it plays smoothly while it downloads instead of
    // waiting for a hundred separate pictures. Its map (intro.json: f, each video frame's place in the one-take) keeps
    // the words on their moments; it is drawn into the film's canvas as a frame would be (the same crop, story.vid), and
    // its last frame is the logo frame (beats.name) the page goes on from. Phones get the smaller one. It starts once it
    // can play through (at most `wait` ms; else the frames play, as before); if it stalls or fails on the way, the frames
    // take over where it was. Not with reduced motion, a link to a section or a page opened further down (no autoplay),
    // nor with ?video=0. (To move into the manifest.)
    var INTRO_VIDEO = { src: "assets/story/intro.mp4", srcM: "assets/story/intro-m.mp4", map: "assets/story/intro.json", wait: 4000, narrow: 820 };
    var vid = null; // { el, map, ok: can play through, on: playing, failed, t: its time last seen, tAt: when it last moved, endAt }
    function vidX() { return vid && vid.map ? clamp01(vid.el.currentTime * vid.map.fps / (vid.map.f.length - 1)) : 0; }
    function vidDrop() {
      if (!vid) return;
      if (storyOn && story) story.vid = null;
      var e = vid.el; e.pause(); e.removeAttribute("src"); try { e.load(); } catch (er) {} if (e.parentNode) e.parentNode.removeChild(e);
    }
    function vidFail() {
      if (!vid || vid.failed) return;
      // the frames take over from where the video was (the same x of the autoplay's time)
      if (vid.on && auto === 2) autoT0 = performance.now() - vidX() * AUTO_T * 1000;
      vid.failed = true; vid.on = false; vidDrop();
      var ds0 = window.PRISM_STORY; if (ds0) ds0.introVideo = "failed";
    }
    if (auto && !/[?&]video=0\b/.test(location.search) && window.fetch) {
      var vEl = document.createElement("video");
      if (vEl.canPlayType && vEl.canPlayType("video/mp4")) {
        vid = { el: vEl, map: null, ok: false, on: false, failed: false, t: -1, tAt: 0, endAt: 0 };
        vEl.muted = true; vEl.defaultMuted = true; vEl.playsInline = true; vEl.preload = "auto";
        ["muted", "playsinline", "aria-hidden"].forEach(function (a) { vEl.setAttribute(a, a === "aria-hidden" ? "true" : ""); });
        // on the page (a browser may hold back a video that is not), but not seen: the canvas shows it
        vEl.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
        vEl.addEventListener("canplaythrough", function () { if (vid) vid.ok = true; });
        vEl.addEventListener("error", vidFail);
        vEl.src = innerWidth <= INTRO_VIDEO.narrow ? INTRO_VIDEO.srcM : INTRO_VIDEO.src;
        document.body.appendChild(vEl);
        fetch(INTRO_VIDEO.map).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (j && j.fps > 0 && Array.isArray(j.f) && j.f.length > 1) vid.map = j; else vidFail();
        }).catch(vidFail);
        try { vEl.load(); } catch (er) {}
      } else vEl = null;
    }
    // starts once the opening's station frames are in (or the photographs are up); never waits more than 3 s.
    // With the video: once it can play through and the one-take is live (never more than INTRO_VIDEO.wait)
    function autoTick(now) {
      if (auto === 1 && vid && !vid.failed) {
        if (vid.ok && vid.map && introLive() && story.introP) {
          auto = 2; autoT0 = now; vid.on = true; vid.t = -1; vid.tAt = now; story.vid = vid.el;
          var pr = vid.el.play(); if (pr && pr.catch) pr.catch(vidFail);
        } else if (now - autoLoad > INTRO_VIDEO.wait) vidFail();
        else { autoP = -PRE; return; }
      }
      if (auto === 1) {
        var ok = (storyOn && story.intro && !story.introFailed && story.introKeysReady()) || (glOn && !introLive()) || now - autoLoad > 3000;
        if (!ok) { autoP = -PRE; return; }
        auto = 2; autoT0 = now;
      }
      if (auto === 2 && vid && vid.on) {
        // the video's place -> the one-take's frame (its map) -> the station, so the words follow it
        var ve = vid.el, M = vid.map, vq = Math.max(0, Math.min(M.f.length - 1, ve.currentTime * M.fps)), vj = Math.floor(vq);
        var vf = vj + 1 < M.f.length ? M.f[vj] + (M.f[vj + 1] - M.f[vj]) * (vq - vj) : M.f[vj];
        autoP = story.introP(vf);
        if (ve.currentTime !== vid.t) { vid.t = ve.currentTime; vid.tAt = now; }
        var vEnd = ve.ended || vq >= M.f.length - 1.5;
        if (vEnd) {
          // its last frame is the logo frame: hand over to it once that has arrived (or after 3 s, as the start)
          autoP = story.introP(M.f[M.f.length - 1]);
          if (!vid.endAt) vid.endAt = now;
          if (story.introKeysReady() || now - vid.endAt > 3000) { vid.on = false; vidDrop(); vid = null; autoEnd(); }
        } else if (now - vid.tAt > 2500) vidFail(); // stalled: the frames go on from here
        else if (ve.paused && now - vid.tAt > 400) { var rp = ve.play(); if (rp && rp.catch) rp.catch(vidFail); }
        var ds0 = window.PRISM_STORY; if (ds0) ds0.introVideo = !vid ? "done" : vid.failed ? "failed" : "playing";
        return;
      }
      if (auto === 2) {
        var t = (now - autoT0) / 1000, x = clamp01(t / AUTO_T);
        // the one-take along its camera path; the photographs (no one-take) through their stations, eased at both ends
        var ia = introLive() && story.introAuto ? story.introAuto(x) : null;
        autoP = ia ? ia.p : -PRE + (S_LOGO + PRE) * x * x * (3 - 2 * x);
        if (x >= 1) autoEnd();
      }
    }
    document.body.classList.add("is-loading");
    setTimeout(function () { document.body.classList.remove("is-loading"); }, 60);
    // scroll position -> camera station: film scenes are spread over the film,
    // each later section holds its own station while its middle crosses the middle of the screen
    var anchors = [];
    function buildAnchors() {
      anchors = [];
      var ft = film.getBoundingClientRect().top + window.scrollY, total = film.offsetHeight - innerHeight;
      for (var s = FIRST; s < NS; s++) anchors.push([ft + stationAt(s) * total, s]);
      if (servicesMark) servicesMark.style.top = (stationAt(5) * total).toFixed(0) + "px";
      [].forEach.call(document.querySelectorAll("section[data-s]"), function (sec) {
        var r = sec.getBoundingClientRect(), y = r.top + window.scrollY + r.height / 2 - innerHeight / 2;
        var last = anchors[anchors.length - 1][0];
        anchors.push([Math.max(y, last + 1), +sec.dataset.s, sec.dataset.up || ""]);
      });
    }
    // The way up's marks on the scroll (main.js upFrame): the film's last station (9), the overview's top-view mark
    // (data-up="top": the approach has arrived), its rise mark (data-up="rise": the stage lets go, the camera goes up) and
    // WHY NOW (13). wa, wr: the two marks' places on the way from 9 to WHY NOW (0..1). null without them.
    function upMarks() {
      if (!anchors.length) buildAnchors();
      var y9 = null, ya = null, yr = null, y13 = null;
      anchors.forEach(function (a) {
        if (a[1] === NS - 1 && y9 === null) y9 = a[0];
        if (a[2] === "top") ya = a[0]; else if (a[2] === "rise") yr = a[0];
        if (a[1] === 13 && y13 === null) y13 = a[0];
      });
      if (y9 === null || ya === null || yr === null || y13 === null || !(y9 < ya && ya < yr && yr < y13)) return null;
      return { y9: y9, ya: ya, yr: yr, y13: y13, wa: (ya - y9) / (y13 - y9), wr: (yr - y9) / (y13 - y9) };
    }
    // the scroll position of a film place p (the inverse of progress; a repeated station: where it is first reached)
    function yAt(p) {
      if (!anchors.length) buildAnchors();
      if (p <= anchors[0][1]) return anchors[0][0];
      for (var k = 1; k < anchors.length; k++) if (p <= anchors[k][1]) {
        var a = anchors[k - 1], b = anchors[k];
        return b[1] > a[1] ? a[0] + (b[0] - a[0]) * (p - a[1]) / (b[1] - a[1]) : a[0];
      }
      return anchors[anchors.length - 1][0];
    }
    // how far a film place p stands along the scroll from station 9 to WHY NOW (0..1)
    function upWay(p) {
      var M = upMarks();
      return M ? clamp01((yAt(p) - M.y9) / (M.y13 - M.y9)) : clamp01((p - (NS - 1)) / 4);
    }
    function progress(at) {
      var y = typeof at === "number" ? at : window.scrollY;
      if (!anchors.length) buildAnchors();
      if (y <= anchors[0][0]) return anchors[0][1];
      for (var k = 1; k < anchors.length; k++) {
        if (y <= anchors[k][0]) {
          var a = anchors[k - 1], b = anchors[k];
          return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
        }
      }
      return anchors[anchors.length - 1][1];
    }
    // Between the film's last station and the first section the page can pass marks with stations of their own (the
    // services overview's, in index.html), so the film's place there is not even in scroll. For the lead into VISION:
    // how far a film place p between the two stands along the scroll from the one to the other (0..1), so the camera
    // can move evenly over the whole way. A mark that repeats the last station (a hold) is where the way starts.
    function scrollShare(p) {
      if (!anchors.length) buildAnchors();
      var i0 = NS - 1 - FIRST, k;
      while (i0 < anchors.length - 1 && anchors[i0 + 1][1] <= NS - 1) i0++;
      for (k = i0 + 1; k < anchors.length - 1 && anchors[k][1] < NS; k++) {}
      if (k >= anchors.length || !(anchors[k][0] > anchors[i0][0])) return clamp01(p - (NS - 1));
      for (var j = i0 + 1; j <= k; j++) {
        var a = anchors[j - 1], b = anchors[j];
        if (p <= b[1]) return clamp01((a[0] + (b[0] - a[0]) * clamp01((p - a[1]) / (b[1] - a[1])) - anchors[i0][0]) / (anchors[k][0] - anchors[i0][0]));
      }
      return 1;
    }
    // when scrolling stops halfway between the brand and the positioning line (3-4), settle on the nearer one; the
    // service lines (4.6-9) can rest on any of their steps (the AI workspace reads at every step)
    var settleT = 0;
    if (!reduce) window.addEventListener("scroll", function () {
      clearTimeout(settleT);
      settleT = setTimeout(function () {
        var p = progress(), f = p - Math.floor(p);
        if (window.PRISM_NO_SETTLE || auto || p <= FIRST || p >= S_POS || f < 0.2 || f > 0.8) return;
        window.scrollTo({ top: sceneTop(Math.round(p)), behavior: "smooth" });
      }, 240);
    }, { passive: true });
    // (re-paced only when the width changes: a phone's bars coming and going must not move the page)
    var paceW = innerWidth;
    window.addEventListener("resize", function () { if (innerWidth !== paceW) { paceW = innerWidth; pace(false); } buildAnchors(); });
    window.addEventListener("load", buildAnchors);
    setTimeout(buildAnchors, 1500);
    function clamp01(x) { return Math.max(0, Math.min(1, x)); }
    function ss01(x) { x = clamp01((x - 0.05) / 0.9); return x * x * (3 - 2 * x); }
    updateFilm = function () {
      var p = auto ? autoP : smooth;
      var tt = performance.now() / 1000;
      smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;
      // the realistic sequence: a missing first frame sends the page back to the model
      if (storyOn && story.failed) {
        story.remove(); story = null; storyOn = false; storyA = 0;
        document.body.classList.remove("story-on", "story-sun"); startPhoto(); startModel();
      }
      // the daytime one-take plays the opening; when it cannot, the photographs take over as before
      if (storyOn && story.intro && story.introFailed) startPhoto();
      var iLive = introLive();
      // the one-take's first frame is on screen: the page behind the opening is ready
      if (iLive && story.introReady && !reduce && !document.body.classList.contains("gl-on")) document.body.classList.add("gl-on");
      if (storyOn) story.update(p);
      // after the film without a realistic day (or when its frames fail): the model takes over from the film's last
      // frame, which it matches (same camera), and plays the day behind the sections (a cut, never the two at once)
      var modelAfter = storyOn && (!story.day || story.dayFailed);
      if (modelAfter && !modelTried && (story.dayFailed || p > 7)) startModel();
      var afterA = modelAfter && modelOn && p > NS - 0.5 ? 1 : 0;
      if (storyOn) story.fade(1 - afterA);
      // the photo holds until the first realistic frame has fully opened out over it
      var photoVis = glOn && !iLive && (storyOn ? storyA < 0.999 : (!modelOn || p < 4));
      if (glc) glc.style.visibility = photoVis ? "visible" : "hidden";
      if (photoVis) {
        lx += (tlx - lx) * 0.12; ly += (tly - ly) * 0.12;
        var want = finePointer && performance.now() - lastMove < 1800 ? 1 : 0;
        la += (want - la) * (want ? 0.08 : 0.04);
        // the logo is drawn on the ground in one line as the camera dives from the empty site (2) to the setting-out (3),
        // finishing a little before the camera arrives; it fades with the photo after 3. The pointer brightens it.
        logoIn += ((p > S_DIVE - 0.3 && p < S_LOGO + 0.25 ? 1 : 0) - logoIn) * 0.05;
        var drawTo = clamp01((p - S_DIVE - 0.1) / 0.78);
        drawV += (drawTo - drawV) * (reduce ? 1 : 0.07);
        if (Math.abs(drawTo - drawV) < 0.0005) drawV = drawTo;
        PrismGL.render(Math.max(0, Math.min(p, 3)), smx, smy, tt, { intro: 1, lens: [lx, ly, la * clamp01((3.4 - p) * 2)], logo: ss01(logoIn), logoHot: 0,
          draw: drawV < 0.999 ? drawV * 0.45 + ssr(0, 1, drawV) * 0.55 : 1.02 }); // the pen eases in and out but never stops
      }
      var modelVis = modelOn && p > 2.95 && (!storyOn || afterA > 0.001);
      mc && (mc.style.visibility = modelVis ? "visible" : "hidden");
      var lightTone = false, bgDark = storyOn ? story.dark : 0;
      if (modelVis) {
        PrismModel.pointer(finePointer ? tlx : -9, tly);
        var res = PrismModel.render(p, smx, smy, tt, { sunT: sunT, windOn: windOn, windAngle: 0 });
        lightTone = res.light > 0.5 && p > 3.6 && p < NS - 0.5;
        bgDark = storyOn ? bgDark * (1 - afterA) + res.night * afterA : res.night;
        var hv = PrismModel.hovered;
        if (floorTip) {
          floorTip.style.opacity = hv >= 0 ? 1 : 0;
          if (hv >= 0) { floorTip.textContent = "L" + ("0" + (hv + 1)).slice(-2); floorTip.style.transform = "translate(" + (tlx * innerWidth + 16) + "px," + (tly * innerHeight - 30) + "px)"; }
        }
      }
      if (lightTone !== document.body.classList.contains("tone-light")) document.body.classList.toggle("tone-light", lightTone);
      // what the services' UI and the data layer line up with (window.PRISM_STORY, refreshed every animation frame):
      //   p: the station on screen (the smoothed scroll, or the opening while it plays by itself: -0.6..3)
      //   svc: { line: "overview" | "dev" | "design" | "build" | "ops" | null, step: 0..5, t: 0..1 } (story.update)
      //   project([x, y, z]): where a world point is on screen now, [x, y] in viewport CSS pixels, or null
      //   seq / frame: the sequence on screen ("i", "s", "f", "d") and its frame; frame (old meaning) the story frame
      var ds = window.PRISM_STORY || (window.PRISM_STORY = {});
      ds.p = p; ds.story = storyOn && story.ready; ds.sunW = 0;
      ds.svc = storyOn ? story.svc : { line: null, step: 0, t: 0 };
      if (!ds.project) ds.project = function (X) { return storyOn && story ? story.project(X) : null; };
      //   climb: the way up from WHY NOW ({ from, top: its day frames, src: the top frame's picture, map: set by the
      //   earth's page code }) or null; di: the day frame on screen (-1: none); dark: 0 day .. 1 night there;
      //   ground(at): the ground under the day's frame, seen from above (story.ground)
      ds.climb = storyOn && story.climb || null; ds.di = storyOn ? story.di : -1; ds.dark = storyOn ? story.dark : 0;
      //   up: the way up ({ top: its top-view frame, why: WHY NOW's, end: its last; at: where the page is in it }) while it
      //   plays, or null; ui: its frame on screen (-1: none)
      ds.up = storyOn && story.up && !story.upFailed ? story.up : null; ds.ui = storyOn && story.ui >= 0 ? story.ui : -1;
      if (!ds.ground) ds.ground = function (at) { return storyOn && story && story.ground ? story.ground(at) : null; };
      //   frameRect(): where the frame on screen is drawn ({ x, y, w, h } viewport CSS px) or null
      //   lineAt(id, step) / filmY(p): the film position of a service line's step, and the scroll position of a film position
      //   scrollToLine(id, step, smooth): scrolls there (the left-hand guide)
      //   lineFrame(k, lt) / lineLt(k, frame) / svIn / svEnd: the services' timing within a stretch (services.js)
      //   pace: how the scroll is shared out from station 3 to 10 (L camera travel, u scenes per stretch, ratio)
      if (storyOn && story.lineFrame && !ds.lineFrame) { ds.lineFrame = story.lineFrame; ds.lineLt = story.lineLt; ds.lineStep = story.lineStep; ds.stepLt = story.stepLt; ds.svIn = story.svIn; ds.svEnd = story.svEnd; }
      ds.pace = paceInfo;
      ds.cacheInfo = storyOn && story.cacheInfo ? story.cacheInfo : null;
      //   stationAtY(y) / at(p): the film station at a scroll position, and the sequence and (fractional) frame shown there
      if (!ds.stationAtY) ds.stationAtY = progress;
      ds.at = storyOn && story.at ? story.at : null;
      if (!ds.frameRect) {
        ds.frameRect = function () { return storyOn && story ? story.frameRect() : null; };
        ds.lineAt = lineAt; ds.filmY = filmY;
        ds.scrollToLine = function (id, step, smooth) {
          var q = lineAt(id, step); if (q < 0) return;
          window.scrollTo({ top: filmY(q), behavior: smooth === false || reduce ? "instant" : "smooth" });
        };
      }
      ds.seq = storyOn ? story.seq : ""; ds.seqFrame = storyOn ? story.frame : -1;
      ds.frame = storyOn && !story.services && story.seq === "f" ? story.frame : -1;
      ds.manifest = storyOn ? story.m : null; ds.model = modelVis; ds.windOn = windOn; ds.lang = lang;
      ds.autoplay = !!auto; // the opening is playing by itself
      ds.introFrame = iLive && p < 4 ? story.ifi : -1; // the one-take's frame position in the opening (-1: not playing)
      // the brand in the top bar shows from the positioning line on (one AEC PRISM on screen at a time)
      var brandOff = !!auto || p < S_LOGO + 0.5;
      if (brandOff !== document.body.classList.contains("brand-off")) document.body.classList.toggle("brand-off", brandOff);
      // veil: the film's shade while the film fills the screen, then each section's darkness, weighted by how much of the screen it covers
      if (veil && (glOn || modelOn || storyOn)) {
        if (!document.body.classList.contains("veil-on")) document.body.classList.add("veil-on");
        var vh = innerHeight, wF = clamp01(film.getBoundingClientRect().bottom / vh), dim = 0, secCover = 0;
        veilSecs.forEach(function (sec) {
          var r = sec.getBoundingClientRect(), cover = Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top)) / vh;
          if (cover > 0) { dim += cover * (+sec.dataset.dim || 0.9); secCover += cover; }
        });
        toneV += ((lightTone ? 1 : 0) - toneV) * 0.08;
        // "你好" stands in the sky with no wash behind it: the film's veil comes in with "我們是"
        var hiK = ssr(0.45, 0.95, p);
        veilF.style.opacity = (wF * (1 - toneV) * hiK).toFixed(3);
        veilL.style.opacity = (wF * toneV * hiK).toFixed(3);
        // behind the day sections the full-screen wash thins out (more so towards night) so the day shows through;
        // a full-viewport reading wash stays behind all text, outside the text containers and their masks
        darkV += (bgDark - darkV) * 0.1;
        var dayK = ssr(NS - 0.7, NS - 0.1, p);
        veilS.style.opacity = (Math.min(1, dim) * (1 - dayK * (0.5 + 0.3 * darkV))).toFixed(3);
        // the reading wash keeps to the text side (story.css .vn) and thins as the evening comes, so the night shows
        // (on a phone the words run the full width, over the night itself: the wash stays nearly whole there)
        // (none where no section is on screen: the climb's own stretch of scroll after WHY NOW has no words to read)
        var halo = (dayK * (0.9 - (innerWidth <= 760 ? 0.06 : 0.34) * darkV) * ssr(0.12, 0.55, secCover)).toFixed(2);
        if (halo !== veilN._o) { veilN._o = halo; veilN.style.opacity = halo; }
      }
      if (!glOn && !modelOn) {
        layers.forEach(function (l, i) {
          var d = p - i, ad = Math.abs(d);
          // with the realistic sequence behind, the flat pictures stop at the site and open onto it
          if (ad > 1.05 || (storyOn && i > 3) || iLive) { l.style.opacity = 0; return; }
          var a = d >= 0 ? 1 : Math.min(1, Math.max(0, (0.62 - ad) / 0.5));
          if (storyOn && i === 3) a *= 1 - storyA;
          l.style.opacity = a;
          var s = d >= 0 ? 1 + 0.65 * d : 1 + 0.10 * (-d);
          l.style.transform = "translate(" + (Math.sin(tt * 0.35 + i) * 0.5).toFixed(2) + "%," + (-d * 4).toFixed(2) + "%) scale(" + s.toFixed(4) + ")";
        });
      }
      postTick(p);
      // the opening words: one at a time, in one place (story.css), each fading in where it stands while rising about
      // 12 px (ease-out), then fading out before the next one comes. Greetings zoom at centre. While the one-take plays they keep
      // to its frames (beats: hello 8, we 52, the logo drawn by 107), from the brand on to the scroll (p)
      var wf = iLive && p < S_LOGO && story.ifi >= 0 ? story.ifi : -1;
      // the words' line: 78% down, lower if need be so that the AEC PRISM group stands clear under the drawn logo
      if (fly && (fwYAt !== innerWidth + "x" + innerHeight + lang) && iLive && story.logoBottom) {
        var lb = story.logoBottom(), nm = fly.querySelector(".fw-name");
        if (lb !== null && nm && nm.firstElementChild) {
          fwYAt = innerWidth + "x" + innerHeight + lang;
          var g0 = nm.firstElementChild.getBoundingClientRect().top, g1 = nm.lastElementChild.getBoundingClientRect().bottom, gh = g1 - g0;
          var yLine = Math.min(innerHeight - gh / 2 - 24, Math.max(innerHeight * 0.78, lb + 18 + gh / 2));
          fly.style.setProperty("--fw-y", yLine.toFixed(0) + "px");
        }
      }
      fws.forEach(function (w) {
        // AEC PRISM and the positioning line fade in where they stand, rising: [frames of the one-take: in from, in by,
        // out from, out by], [the same in stations without it]. At the opening's pace (9 s): 你好 about 0.3-2.7 s, 我們是
        // 3.1-5.0 s, AEC PRISM from 6.6 s, each gone before the next comes
        var W0 = w.classList.contains("fw-hello") ? [[1, 6, 19, 24], [-0.5, -0.25, 0.3, 0.5]]
          : w.classList.contains("fw-name") ? [[86, 93, 1e9, 1e9], [2.2, 2.6, 1e9, 1e9]]
          : w.classList.contains("fw-pos") ? [null, [3.56, 3.78, 4.075, 4.15]]
          : [[29, 35, 64, 69], [0.7, 0.9, 1.3, 1.5]];
        var a, rise = 0;
        // 你好 / 我們是: in the middle of the screen, coming in from far away (small, faint), growing slowly towards the
        // camera, resting a moment just in front of it, then passing it (fading out, never blurred). Depth d: -0.5 far,
        // 0 at the camera, +0.5 past it; ZW: [far, at the camera, still there, past it] in the one-take's frames
        var zoomW = w.classList.contains("fw-hello") ? [1, 10, 16, 24] : w.classList.contains("fw-name") || w.classList.contains("fw-pos") ? null : [29, 44, 56, 68];
        if (zoomW) {
          var dd, held = 0;
          if (wf >= 0) {
            dd = wf < zoomW[1] ? -0.5 * (1 - clamp01((wf - zoomW[0]) / (zoomW[1] - zoomW[0]))) - (wf < zoomW[0] ? 0.1 : 0)
              : wf <= zoomW[2] ? 0 : 0.5 * clamp01((wf - zoomW[2]) / (zoomW[3] - zoomW[2])) + (wf > zoomW[3] ? 0.1 : 0);
            held = clamp01((wf - zoomW[1]) / (zoomW[2] - zoomW[1]));
          } else dd = p - (w.classList.contains("fw-hello") ? 0 : 1); // the photographs: by station, as before
          var za = dd > 0 ? 1 - ss01(clamp01((dd - 0.15) / 0.35) * 0.9 + 0.05) : ss01(clamp01((dd + 0.5) / 0.38) * 0.9 + 0.05);
          if (dd > 0.6 || dd < -0.55 || za < 0.005) { if (w.style.visibility !== "hidden") w.style.visibility = "hidden"; w.classList.remove("in"); return; }
          var zs = 1 / (1 - dd * (dd > 0 ? 1 : 1.6)) * (1 + 0.05 * held);
          w.style.visibility = "visible";
          w.style.opacity = za.toFixed(3);
          w.style.transform = Math.abs(zs - 1) < 0.0005 ? "none" : "scale(" + zs.toFixed(4) + ")";
          w.classList.toggle("in", za > 0.6 && Math.abs(dd) < 0.3);
          return;
        }
        if (wf >= 0 && W0[0]) { var F = W0[0], ri = clamp01((wf - F[0]) / (F[1] - F[0])), ro = 1 - clamp01((wf - F[2]) / (F[3] - F[2])); a = Math.min(ri, ro); rise = ri < 1 ? ri : 1; }
        else { var Q = W0[1], ri2 = clamp01((p - Q[0]) / (Q[1] - Q[0])), ro2 = 1 - clamp01((p - Q[2]) / (Q[3] - Q[2])); a = Math.min(ri2, ro2); rise = ri2; }
        // AEC PRISM leaves as the page starts down to the positioning line
        if (w.classList.contains("fw-name") && p >= S_LOGO) a = Math.min(a, 1 - clamp01((p - 3.06) / 0.18));
        a = a * a * (3 - 2 * a);
        var ty = (1 - (1 - Math.pow(1 - rise, 3))) * 12;
        if (a < 0.005) { if (w.style.visibility !== "hidden") w.style.visibility = "hidden"; w.classList.remove("in"); return; }
        w.style.visibility = "visible";
        w.style.opacity = a.toFixed(3);
        w.style.transform = ty > 0.05 ? "translate3d(0," + ty.toFixed(2) + "px,0)" : "none";
        w.classList.toggle("in", a > 0.6);
      });
      // "向下捲動" only once the opening has played and the page rests on the brand (station 3); its line runs while it shows
      var hintOn = !auto && p > S_LOGO - 0.1 && p < S_LOGO + 0.4;
      hint.style.opacity = hintOn ? 1 : 0;
      if (hintOn !== hint.classList.contains("on")) hint.classList.toggle("on", hintOn);
      if (hintT && hintT.textContent.indexOf("↓") >= 0) hintT.textContent = hintT.textContent.replace(/\s*↓\s*/g, "");
    };
    // ---------- the sections after the film: chapters on a fixed stage ----------
    // The picture behind (the film, then the earth) holds; the sections' words never travel up the screen. Each section
    // (vision … contact, stations 10-15) keeps its place in the scroll, but its content is held at one place on the screen
    // (its top a little under the top bar, the same for every chapter) and is up only while the film is near its station:
    // in from 0.26 before it (or the section's data-in less 0.06: TEAM waits for the earth, which has a long way to come),
    // out from 0.26 after it, so between two chapters there is a stretch with only the picture. Coming in, its parts blur in
    // where they stand, one after another (chapters.css .st-p: the overline, the headline line by line, the rest; TEAM's
    // figures one by one; CONTACT's heading glyph by glyph; RESULTS' screenshots come in sideways); going, they blur out.
    // Content taller than the screen is held at its top until it is read down to its end, and then at its end; near the
    // top bar it fades out under it (a mask on the content, not over the picture). chapters.js does the parts and the
    // overview's stage; it reads PRISM_STORY.stage.
    var posts = [].slice.call(document.querySelectorAll("main > section[data-s]")).map(function (sec) {
      return { sec: sec, s: +sec.dataset.s, lead: +sec.dataset.in || 0.32, kids: [].filter.call(sec.children, function (c) { return !c.classList.contains("imm-bg"); }), on: null, ty: 0 };
    });
    if (posts.length) document.body.classList.add("st-on");
    var tbEl = document.querySelector(".topbar"), tbB = 64, tbT = -1e9;
    function postTick(p) {
      var vh = innerHeight, now = performance.now();
      if (now - tbT > 1000) { tbT = now; var tr = tbEl ? tbEl.getBoundingClientRect() : null; tbB = tr && tr.height ? tr.bottom : 64; }
      var fadeTop = Math.max(0, tbB - 30), fadeBot = fadeTop + 110;
      // the stage: where every chapter's content begins, and the room under it
      var T = Math.round(Math.max(fadeBot + 4, 0.17 * vh)), avail = vh - T - 24;
      posts.forEach(function (P, i) {
        var r = P.sec.getBoundingClientRect();
        if (r.bottom < -vh * 2 || r.top > vh * 3) {
          if (P.on !== false) { P.on = false; P.sec.classList.remove("st-in"); }
          return;
        }
        // how many pixels of scroll one station is here, and how much taller than the middle of the screen the content is
        var span = vh, ch = 0;
        for (var j = 1; j < anchors.length; j++) if (anchors[j][1] === P.s) {
          var nb = anchors[j + 1] ? anchors[j + 1][0] - anchors[j][0] : anchors[j][0] - anchors[j - 1][0];
          span = Math.max(1, (nb + (anchors[j][0] - anchors[j - 1][0])) / 2); break;
        }
        // the content as one group, where it would stand without being held (its transform taken off)
        var g0 = 1e9, g1 = -1e9;
        P.kids.forEach(function (k) { var kr = k.getBoundingClientRect(); g0 = Math.min(g0, kr.top - P.ty); g1 = Math.max(g1, kr.bottom - P.ty); });
        ch = Math.max(0, g1 - g0);
        var ext = Math.max(0, (ch - 0.62 * vh) / (2 * span)), last = i === posts.length - 1;
        var on = p >= P.s - P.lead - ext + 0.06 && (last || p < P.s + 0.26 + ext);
        if (on !== P.on) { P.on = on; P.sec.classList.toggle("st-in", on); }
        // held: at the stage's top; taller than the room, it is read down (it moves only while its own place passes the
        // stage) and then held at its end
        var over = Math.max(0, ch - avail), d = Math.min(T, Math.max(g0, T - over)), ty = Math.round(d - g0);
        if (ty !== P.ty) {
          P.ty = ty;
          P.kids.forEach(function (k) { k.style.transform = ty ? "translate3d(0," + ty + "px,0)" : ""; });
        }
        // under the top bar: the content fades out over about 110 px instead of running beneath the menu
        P.kids.forEach(function (k) {
          var kr = k.getBoundingClientRect(), m = "";
          if (on && kr.top < fadeBot && kr.bottom > fadeTop) {
            var s0 = Math.round(fadeTop - kr.top), s1 = Math.round(fadeBot - kr.top);
            m = "linear-gradient(transparent " + s0 + "px,#000 " + s1 + "px)";
          }
          if (k._mk !== m) { k._mk = m; k.style.webkitMaskImage = m; k.style.maskImage = m; }
        });
      });
    }
    function loop() {
      autoTick(performance.now());
      target = progress();
      // the first frame starts where the page is (no run up from the top)
      if (smooth < 0) smooth = target;
      var nowFollow = performance.now(), dtFollow = lastFollow ? Math.min(0.1, (nowFollow - lastFollow) / 1000) : 1 / 60;
      lastFollow = nowFollow;
      smooth += (target - smooth) * (reduce ? 1 : 1 - Math.exp(-dtFollow / 0.065));
      if (Math.abs(target - smooth) < 0.0005) smooth = target;
      updateFilm();
      raf = requestAnimationFrame(loop);
    }
    loop();
  }

  // ---------- immersive sections: the backdrop drifts slower than the page ----------
  var imms = [].slice.call(document.querySelectorAll(".imm"));
  if (imms.length && !document.body.classList.contains("gl-on") && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var pending = false;
    var drift = function () {
      pending = false;
      imms.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        var bg = s.querySelector(".imm-bg");
        bg.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -0.14).toFixed(1) + "px,0) scale(1.18)";
      });
    };
    window.addEventListener("scroll", function () { if (!pending) { pending = true; requestAnimationFrame(drift); } }, { passive: true });
    window.addEventListener("resize", drift);
    drift();
  }

  // ---------- platform carousel ----------
  var track = document.getElementById("track");
  if (track) {
    var slides = [].slice.call(track.querySelectorAll(".slide")), chips = [].slice.call(document.querySelectorAll(".chip"));
    var cur = 0;
    function showSlide(i, scroll) {
      cur = Math.max(0, Math.min(slides.length - 1, i));
      slides.forEach(function (sl, k) { sl.classList.toggle("on", k === cur); });
      chips.forEach(function (c, k) { c.classList.toggle("on", k === cur); });
      if (scroll) track.scrollTo({ left: slides[cur].offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: "smooth" });
      var ch = chips[cur]; if (ch && ch.parentNode) ch.parentNode.scrollTo({ left: ch.offsetLeft - 40, behavior: "smooth" });
    }
    chips.forEach(function (c, k) { c.addEventListener("click", function () { showSlide(k, true); restart(); }); });

    // autoplay: one screenshot every few seconds while the carousel is on screen;
    // hovering holds it, a click or swipe starts the count again
    var SLIDE_MS = 5000, chipRow = chips.length ? chips[0].parentNode : null, carousel = document.getElementById("carousel");
    var onScreen = false, hold = false, left = SLIDE_MS, last = 0, autoReduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (chipRow) chipRow.style.setProperty("--slide-ms", SLIDE_MS + "ms");
    var restart = function () {
      left = SLIDE_MS;
      if (!chipRow) return;
      chipRow.classList.remove("playing"); void chipRow.offsetWidth; // restart the chip's fill animation
      if (onScreen && !autoReduce) chipRow.classList.add("playing");
    };
    var tick = function (now) {
      requestAnimationFrame(tick);
      var dt = last ? Math.min(100, now - last) : 0; last = now;
      var run = onScreen && !hold && !document.hidden && !autoReduce;
      if (chipRow) chipRow.classList.toggle("paused", !run);
      if (!run) return;
      left -= dt;
      if (left <= 0) { showSlide((cur + 1) % slides.length, true); restart(); }
    };
    if (!autoReduce) {
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
        var was = onScreen; onScreen = es[0].isIntersecting;
        if (onScreen && !was) restart();
      }, { threshold: 0.35 }).observe(carousel);
      carousel.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hold = true; });
      carousel.addEventListener("pointerleave", function () { hold = false; });
      ["pointerdown", "wheel", "touchstart"].forEach(function (ev) { track.addEventListener(ev, restart, { passive: true }); });
      requestAnimationFrame(tick);
    }
    var st;
    track.addEventListener("scroll", function () {
      clearTimeout(st);
      st = setTimeout(function () {
        var x = track.scrollLeft + parseFloat(getComputedStyle(track).paddingLeft), best = 0, bd = 1e9;
        slides.forEach(function (sl, k) { var d = Math.abs(sl.offsetLeft - x); if (d < bd) { bd = d; best = k; } });
        if (best !== cur) showSlide(best, false);
      }, 80);
    }, { passive: true });
  }

  // ---------- scroll reveal ----------
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    // (not in the sections held on the stage: their words blur in where they stand, chapters.css)
    [].forEach.call(document.querySelectorAll(".mega,.imm-p,.steps3 article,.prin li,.names li,.people .person,.prow,.statement"), function (el) {
      if (document.body.classList.contains("st-on") && el.closest("main > section[data-s]")) return;
      el.classList.add("rv"); io.observe(el);
    });
  }

  // ---------- booking form ----------
  // Sends to the team's inbox through FormSubmit's no-signup AJAX endpoint. The first message after publishing makes
  // FormSubmit mail an activation link to that inbox, and nothing is delivered until someone clicks it.
  // Only FormSubmit's "success" counts as sent. On any failure the visitor keeps what they typed and gets the address
  // as a mail link (filled in with their message) and a copy button; the mail link is a way out, never reported as sent.
  // A filled hidden _honey field is a bot: the message is dropped without a word.
  // Topic hook: a link or button with data-topic="dev|design|build|ops|custom|other" that leads to #contact (or has no
  // href) picks that topic in the form when clicked, e.g. <a class="btn" href="#contact" data-topic="dev">…</a>.
  var BOOKING_TO = "hello@aecprism.com", BOOKING_ENDPOINT = "https://formsubmit.co/ajax/" + BOOKING_TO;
  zh["f.sending"] = "傳送中…"; zh["f.ok2"] = "謝謝，我們收到你的訊息，兩個工作天內回覆。";
  zh["f.fail"] = "訊息沒有送出，你填的內容都還在。請稍後再試，或直接寫信到 ";
  zh["f.copy"] = "複製信箱"; zh["f.copied"] = "已複製";
  zh["f.e.name"] = "請填寫姓名。"; zh["f.e.email0"] = "請填寫 Email。"; zh["f.e.email"] = "Email 格式不正確，例如 name@company.com。";
  var form = document.getElementById("bookingForm");
  if (form) (function () {
    var st = document.getElementById("formStatus"), btn = form.querySelector("button[type=submit]"), sel = form.querySelector("select[name=type]");
    var errs = {}, state = "", sending = false, copied = false, NEED = ["name", "email"];
    function val(n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; }
    function check(n) {
      var v = val(n);
      if (n === "name") return v ? "" : "f.e.name";
      return !v ? "f.e.email0" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "f.e.email";
    }
    function showErr(n) {
      var el = form.elements[n], box = document.getElementById("bf-" + n + "-err"), k = errs[n];
      if (!el || !box) return;
      if (k) { el.setAttribute("aria-invalid", "true"); box.textContent = t(k); box.hidden = false; }
      else { el.removeAttribute("aria-invalid"); box.textContent = ""; box.hidden = true; }
    }
    function topicOf(v, inZh) { var k = "f.tp." + v; return ((inZh ? zh[k] : t(k)) || v || "").trim(); }
    function mailHref() {
      var en = lang === "en", tp = topicOf(val("type"));
      var body = (en
        ? ["Name: " + val("name"), "Company: " + val("company"), "Email: " + val("email"), "Topic: " + tp, "Land parcel / address: " + val("lot"), "", val("message")]
        : ["姓名：" + val("name"), "公司：" + val("company"), "Email：" + val("email"), "主題：" + tp, "地號／地址：" + val("lot"), "", val("message")]).join("\r\n");
      return "mailto:" + BOOKING_TO + "?subject=" + encodeURIComponent((en ? "AEC PRISM enquiry: " : "AEC PRISM 網站詢問：") + tp) + "&body=" + encodeURIComponent(body);
    }
    function copyText(s) {
      function old() {
        var ta = document.createElement("textarea"), r = false; ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta); ta.select(); try { r = document.execCommand("copy"); } catch (e) {} ta.remove();
        return r ? Promise.resolve() : Promise.reject();
      }
      return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(s).catch(old) : old();
    }
    function showState() {
      btn.disabled = sending; btn.textContent = t(sending ? "f.sending" : "f.send2");
      form.setAttribute("aria-busy", sending ? "true" : "false");
      st.className = "status" + (state === "ok" ? " ok" : state === "fail" ? " bad" : "");
      st.textContent = state === "ok" ? t("f.ok2") : "";
      if (state !== "fail") return;
      var a = document.createElement("a"), cp = document.createElement("button");
      a.href = mailHref(); a.textContent = BOOKING_TO;
      cp.type = "button"; cp.className = "copymail"; cp.textContent = t(copied ? "f.copied" : "f.copy");
      cp.addEventListener("click", function () { copyText(BOOKING_TO).then(function () { copied = true; cp.textContent = t("f.copied"); }, function () {}); });
      st.append(t("f.fail"), a, lang === "en" ? ". " : "。", cp);
    }
    NEED.forEach(function (n) {
      var el = form.elements[n];
      if (el) el.addEventListener("input", function () { if (errs[n]) { errs[n] = check(n); showErr(n); } });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      if (val("_honey")) { form.reset(); return; }
      NEED.forEach(function (n) { errs[n] = check(n); showErr(n); });
      var bad = NEED.filter(function (n) { return errs[n]; });
      if (bad.length) { state = ""; showState(); form.elements[bad[0]].focus(); return; }
      // Capture the submitted choice before the asynchronous request (and form.reset()).
      var submittedTopic = val("type");
      var inquiryType = /^(dev|design|build|ops|custom|other)$/.test(submittedTopic) ? submittedTopic : "unspecified";
      var tp = topicOf(submittedTopic, true), p = { "姓名": val("name"), "Email": val("email") };
      if (val("company")) p["公司"] = val("company");
      p["主題"] = tp;
      if (val("lot")) p["地號"] = val("lot");
      p["訊息"] = val("message") || "（未填）";
      p["語言"] = lang === "en" ? "English" : "中文";
      p._subject = "AEC PRISM 網站詢問：" + tp; p._template = "table"; p._replyto = val("email");
      sending = true; state = ""; copied = false; showState();
      fetch(BOOKING_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(p) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || !(j.success === true || j.success === "true")) throw new Error(j.message || "HTTP " + r.status);
          });
        })
        .then(function () {
          sending = false; state = "ok"; form.reset(); errs = {}; NEED.forEach(showErr); showState();
          // Track provider-confirmed submissions only; never include visitor form fields.
          // The receiving mailbox must be confirmed separately before release.
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: "generate_lead", form_id: "bookingForm", inquiry_type: inquiryType });
        },
              function () { sending = false; state = "fail"; showState(); });
    });
    // after the language switch has rewritten the page, put the form's own messages in the new language
    if (langBtn) langBtn.addEventListener("click", function () { NEED.forEach(showErr); showState(); });
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("[data-topic]") : null, h = a && a.getAttribute("href");
      if (!a || !sel || (h && !/#(contact|bookingForm)$/.test(h))) return;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === a.getAttribute("data-topic")) { sel.selectedIndex = i; break; }
    }, true);
  })();

  applyLang();
})();

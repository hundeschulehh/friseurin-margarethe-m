/* Margarethe M. Friseursalon (v2) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menü mobil
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  function closeNav() { toggle.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { closeNav(); toggle.focus(); } });
  }

  // Anruf-Leiste (Mobil): sichtbar, solange kein Bereich mit eigenem Anruf-Button im Bild ist
  // (Hero, Calligraphy-Check, Schluss-Block, Footer). Am Desktop steht die Nummer immer im Kopf.
  var floaters = document.querySelectorAll(".actionbar");
  var zones = document.querySelectorAll("[data-no-float]");
  if (floaters.length) {
    var inView = new Set();
    var apply = function () {
      var show = inView.size === 0 && window.scrollY > 120;
      floaters.forEach(function (f) { f.classList.toggle("is-visible", show); });
    };
    if ("IntersectionObserver" in window && zones.length) {
      var zio = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); });
        apply();
      }, { rootMargin: "0px 0px -80px 0px" });
      zones.forEach(function (z) { zio.observe(z); });
    }
    window.addEventListener("scroll", apply, { passive: true }); apply();
  }

  // Öffnungszeiten (0 = Sonntag, Minuten)
  var HOURS = { 3: [600, 1080], 4: [600, 1080], 5: [600, 1080], 6: [600, 720] };  // Mi bis Fr 10 bis 18, Sa 10 bis 12
  var DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var now = new Date(), d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
  function fmt(min) { var h = Math.floor(min / 60), mm = min % 60; return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + " Uhr"; }
  document.querySelectorAll(".hours tr[data-day]").forEach(function (tr) { if (Number(tr.getAttribute("data-day")) === d) tr.classList.add("today"); });
  document.querySelectorAll("[data-open-status]").forEach(function (el) {
    var t = HOURS[d], txt, open = false;
    if (t && m >= t[0] && m < t[1]) { txt = "Jetzt geöffnet bis " + fmt(t[1]) + ", ruf gern an"; open = true; }
    else if (t && m < t[0]) { txt = "Öffnet heute um " + fmt(t[0]) + ", dann bin ich telefonisch erreichbar"; }
    else {
      var i, nd;
      for (i = 1; i <= 7; i++) { nd = (d + i) % 7; if (HOURS[nd]) break; }
      txt = "Gerade geschlossen. Ab " + (i === 1 ? "morgen" : DAYS[nd]) + " " + fmt(HOURS[nd][0]) + " bin ich wieder telefonisch erreichbar";
    }
    el.textContent = txt;
    el.classList.toggle("closed", !open);
  });

  // Bewertungen-Slider
  document.querySelectorAll("[data-slider]").forEach(function (root) {
    var track = root.querySelector(".slides");
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    if (!track || !prev || !next) return;
    function step() { var c = track.querySelector(".review"); return c ? c.getBoundingClientRect().width + 18 : 300; }
    function update() {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update); update();
  });

  // Vorher/Nachher-Vergleich Schere / Calligraph
  document.querySelectorAll("[data-compare]").forEach(function (box) {
    var input = box.querySelector("input");
    function set(v) { box.style.setProperty("--pos", v + "%"); }
    input.addEventListener("input", function () { set(input.value); });
    set(input.value);
    // kleiner Hinweis-Schwenk beim ersten Sichtkontakt
    if (!reduceMotion && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        var start = null, from = 50;
        function frame(ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / 1400);
          var v = from + Math.sin(p * Math.PI * 2) * 14 * (1 - p);
          if (!box.dataset.touched) { input.value = v; set(v); }
          if (p < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }, { threshold: 0.6 });
      io.observe(box);
      input.addEventListener("pointerdown", function () { box.dataset.touched = "1"; });
      input.addEventListener("keydown", function () { box.dataset.touched = "1"; });
    }
  });

  // Calligraphy-Check
  var check = document.querySelector("[data-check]");
  if (check) {
    var out = check.querySelector("[data-check-result]");
    var cta = check.querySelector("[data-check-cta]");
    function val(n) { var c = check.querySelector("input[name=" + n + "]:checked"); return c ? c.value : ""; }
    function upd() {
      var dicke = val("dicke"), form = val("form"), wunsch = val("wunsch"), txt;
      if (!dicke || !form || !wunsch) { out.innerHTML = "<p class=\"muted\">Wähl je eine Antwort, dann siehst du, ob der Calligraphy Cut zu dir passt.</p>"; cta.hidden = true; return; }
      if (dicke === "fein" || wunsch === "mehr Volumen") txt = "Klingt sehr nach Calligraphy Cut. Gerade bei feinem Haar und dem Wunsch nach mehr Fülle macht er einen spürbaren Unterschied.";
      else if (form === "lockig" || form === "wellig") txt = "Passt gut. Locken und Wellen schneide ich gern mit dem Calligraph, sie fallen danach leichter und definierter.";
      else if (dicke === "kräftig") txt = "Kann gut passen: Kräftiges Haar wird mit dem Calligraph leichter und bekommt mehr Bewegung.";
      else txt = "Lass uns das am besten kurz besprechen. Ich sag dir ehrlich, ob der Calligraphy Cut oder ein klassischer Schnitt besser zu dir passt.";
      out.innerHTML = "<p><strong>" + txt + "</strong></p><p class=\"muted\">Ruf mich an und sag einfach: „" + dicke + ", " + form + ", " + wunsch + "“. Dann weiß ich gleich Bescheid.</p>";
      cta.hidden = false;
    }
    check.addEventListener("change", upd); upd();
  }
})();

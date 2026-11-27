/* VOLMEE ROOFING — site behaviour (no dependencies) */
(function () {
  "use strict";
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* Sticky header shrink */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  var burger = $(".burger");
  var nav = $("#site-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      doc.body.style.overflow = open ? "" : "hidden";
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { burger.click(); burger.focus(); }
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () { if (nav.classList.contains("is-open")) burger.click(); });
    });
  }

  /* Current page in nav */
  var page = doc.body.getAttribute("data-page");
  $$('[data-nav]').forEach(function (a) {
    if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page");
  });

  /* Gentle lift-in on scroll (content is always visible; only position animates) */
  var lifts = $$(".lift");
  if ("IntersectionObserver" in window && lifts.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    lifts.forEach(function (el) { io.observe(el); });
  } else { lifts.forEach(function (el) { el.classList.add("is-in"); }); }

  /* Carousels */
  $$("[data-carousel]").forEach(function (root) {
    var track = $(".carousel-track", root);
    var prev = $("[data-prev]", root);
    var next = $("[data-next]", root);
    function step(dir) {
      var item = track.firstElementChild;
      var w = item ? item.getBoundingClientRect().width + 24 : track.clientWidth;
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
      else track.scrollBy({ left: dir * w, behavior: "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  });

  /* Before / after sliders */
  $$(".ba").forEach(function (ba) {
    var r = $("input[type=range]", ba);
    if (!r) return;
    var set = function () { ba.style.setProperty("--pos", r.value + "%"); };
    r.addEventListener("input", set); set();
  });

  /* Project tabs on home page */
  var projTabs = $$("[data-project-tab]");
  if (projTabs.length) {
    projTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-project-tab");
        projTabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
        $$("[data-project]").forEach(function (p) { p.hidden = p.getAttribute("data-project") !== id; });
      });
    });
  }

  /* Category filters (blog + reviews) */
  $$("[data-filter-group]").forEach(function (group) {
    var target = $(group.getAttribute("data-filter-group"));
    var chips = $$("[data-filter]", group);
    var empty = target ? $(".empty-note", target) : null;
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        var shown = 0;
        $$("[data-cat]", target).forEach(function (item) {
          var match = f === "all" || item.getAttribute("data-cat").split(" ").indexOf(f) > -1;
          item.hidden = !match; if (match) shown++;
        });
        if (empty) empty.hidden = shown > 0;
      });
    });
  });

  /* Finance estimator */
  var fin = $("#finance-calc");
  if (fin) {
    var amt = $("#fin-amount", fin), term = $("#fin-term", fin);
    var outAmt = $("#fin-amount-out", fin), outTerm = $("#fin-term-out", fin), weekly = $("#fin-weekly", fin);
    var calc = function () {
      var P = +amt.value, n = +term.value * 52, r = 0.0995 / 52;
      var pay = P * r / (1 - Math.pow(1 + r, -n));
      outAmt.textContent = "$" + P.toLocaleString("en-AU");
      outTerm.textContent = term.value + " yrs";
      weekly.textContent = "$" + Math.round(pay);
    };
    amt.addEventListener("input", calc); term.addEventListener("input", calc); calc();
  }

  /* Validation helpers */
  function validateField(field) {
    var input = $("input, select, textarea", field);
    if (!input) return true;
    var ok = input.checkValidity();
    field.classList.toggle("has-error", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  function validateChoices(group) {
    var name = group.getAttribute("data-required-choice");
    var ok = !!$('input[name="' + name + '"]:checked', group);
    group.classList.toggle("has-error", !ok);
    return ok;
  }
  function validateScope(scope) {
    var ok = true, firstBad = null;
    $$(".field[data-validate]", scope).forEach(function (f) { if (!validateField(f)) { ok = false; firstBad = firstBad || $("input, select, textarea", f); } });
    $$("[data-required-choice]", scope).forEach(function (g) { if (!validateChoices(g)) { ok = false; firstBad = firstBad || $("input", g); } });
    if (firstBad) firstBad.focus();
    return ok;
  }
  $$(".field[data-validate] input, .field[data-validate] select, .field[data-validate] textarea").forEach(function (el) {
    el.addEventListener("blur", function () { validateField(el.closest(".field")); });
    el.addEventListener("input", function () { var f = el.closest(".field"); if (f.classList.contains("has-error")) validateField(f); });
  });
  $$("[data-required-choice] input").forEach(function (el) {
    el.addEventListener("change", function () { validateChoices(el.closest("[data-required-choice]")); });
  });

  function ref() { return "VOL-" + Date.now().toString(36).toUpperCase().slice(-6); }

  /* Simple forms (contact) */
  $$("form[data-simple-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateScope(form)) return;
      /* TODO: send to your form backend (Formspree, Netlify Forms, CRM webhook) here. */
      var done = $(form.getAttribute("data-success"));
      form.hidden = true;
      if (done) { done.hidden = false; var r = $(".ref", done); if (r) r.textContent = "Reference " + ref(); done.focus(); }
    });
  });

  /* Multi-step quote form */
  var qf = $("#quote-form");
  if (qf) {
    var steps = $$(".form-step", qf);
    var bars = $$(".progress-steps li");
    var label = $(".progress-label");
    var current = 0;
    var show = function (i) {
      current = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      bars.forEach(function (b, k) {
        b.classList.toggle("is-done", k < i);
        b.classList.toggle("is-current", k === i);
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      if (label) label.textContent = "Step " + (i + 1) + " of " + steps.length;
      var h = $("h2", steps[i]); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      var top = qf.getBoundingClientRect().top + window.scrollY - 110;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
    };
    $$("[data-next-step]", qf).forEach(function (b) {
      b.addEventListener("click", function () { if (validateScope(steps[current])) show(current + 1); });
    });
    $$("[data-prev-step]", qf).forEach(function (b) { b.addEventListener("click", function () { show(current - 1); }); });

    /* Pre-select service from ?service= link */
    try {
      var m = /[?&]service=([a-z-]+)/.exec(window.location.search);
      if (m) { var pre = $('input[name="service"][value="' + m[1] + '"]', qf); if (pre) pre.checked = true; }
    } catch (err) { /* ignore */ }

    /* File upload list */
    var files = $("#q-photos"), list = $("#file-list"), dz = $(".dropzone");
    if (files && list) {
      files.addEventListener("change", function () {
        list.innerHTML = "";
        Array.prototype.slice.call(files.files, 0, 6).forEach(function (f) {
          var li = doc.createElement("li");
          var a = doc.createElement("span"); a.textContent = f.name;
          var b = doc.createElement("span"); b.textContent = (f.size / 1048576).toFixed(1) + " MB";
          li.appendChild(a); li.appendChild(b); list.appendChild(li);
        });
      });
      ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.add("is-over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.remove("is-over"); }); });
    }

    qf.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateScope(steps[current])) return;
      /* TODO: POST new FormData(qf) to your CRM / form backend here. */
      var name = ($("#q-name").value || "").split(" ")[0];
      var done = $("#quote-thanks");
      qf.hidden = true;
      $(".progress").hidden = true;
      $("#thanks-name").textContent = name ? ", " + name : "";
      $(".ref", done).textContent = "Quote reference " + ref();
      done.hidden = false;
      done.focus();
    });
    show(0);
  }

  /* Video testimonial placeholders */
  $$(".play").forEach(function (b) {
    b.addEventListener("click", function () {
      var cap = b.parentElement.querySelector("small");
      if (cap) cap.textContent = "Video coming soon. Add your YouTube or Vimeo link here.";
    });
  });

  /* Footer year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

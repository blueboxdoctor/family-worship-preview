/* ==========================================================================
   A Faith They See — preview site behaviour (vanilla JS, no dependencies)
   PREVIEW RULES: this file makes no network requests of any kind and has no
   form actions. Nothing is stored; all state lives in the current page.
   ========================================================================== */
(function () {
  "use strict";

  /* One flag to remove the preview banner from every page. */
  var SHOW_PREVIEW_BANNER = true;

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");
  if (!SHOW_PREVIEW_BANNER) root.classList.add("no-preview-banner");

  var params = new URLSearchParams(window.location.search);
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* Keep only safe, short display text from URL values */
  function cleanName(v) {
    if (!v) return "";
    v = String(v).replace(/[<>{}\[\]"`\\\/=;]/g, "").replace(/\s+/g, " ").trim();
    return v.slice(0, 40);
  }
  function cleanCode(v) {
    if (!v) return "";
    return String(v).toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
  }

  /* ---------- Toast ---------- */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = doc.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    // force reflow so the transition replays
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2200);
  }

  /* ---------- Clipboard (local only) ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      doc.body.removeChild(ta);
    });
  }

  /* ---------- Referral ribbon (?ref=CODE) ---------- */
  (function refRibbon() {
    var code = cleanCode(params.get("ref"));
    if (!code) return;
    var ribbon = doc.createElement("div");
    ribbon.className = "ref-ribbon";
    ribbon.setAttribute("role", "note");
    ribbon.appendChild(doc.createTextNode("Your friend invited you to do this together. "));
    var s = doc.createElement("span");
    s.textContent = "(invite code " + code + ")";
    ribbon.appendChild(s);
    var banner = $(".preview-banner");
    if (banner && banner.parentNode) banner.parentNode.insertBefore(ribbon, banner.nextSibling);
    else doc.body.insertBefore(ribbon, doc.body.firstChild);
  })();

  /* ---------- Hidden demo fields (door, utm_source, utm_campaign, ref) ----------
     These inputs have NO name attribute, so even a no-JS submission sends nothing.
     They're displayed only in the "developer details" disclosure on /style. */
  $$("input[type=hidden][data-field]").forEach(function (inp) {
    var key = inp.getAttribute("data-field");
    if (key === "door") return;
    var v = params.get(key);
    if (v) inp.value = key === "ref" ? cleanCode(v) : cleanName(v);
  });
  $$("[data-dev-details]").forEach(function (box) {
    var form = doc.getElementById(box.getAttribute("data-dev-details"));
    if (!form) return;
    var dl = $("dl", box);
    $$("input[type=hidden][data-field]", form).forEach(function (inp) {
      var dt = doc.createElement("dt");
      dt.textContent = inp.getAttribute("data-field");
      var dd = doc.createElement("dd");
      dd.textContent = inp.value || "(empty — add ?" + inp.getAttribute("data-field") + "=… to this page's URL)";
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
  });

  /* ---------- Demo forms ---------- */
  var MESSAGES = {
    firstName: "Please add your first name so we know what to call you.",
    email: "Please add your email so we can send Night 1.",
    emailInvalid: "That email doesn't look quite right. Could you check it?",
    required: "Please fill this in."
  };
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function fieldError(input) {
    var v = (input.value || "").trim();
    var kind = input.getAttribute("data-validate") || "";
    if (input.required && !v) {
      if (kind === "firstName") return MESSAGES.firstName;
      if (kind === "email") return input.getAttribute("data-msg-empty") || MESSAGES.email;
      return input.getAttribute("data-msg-empty") || MESSAGES.required;
    }
    if (kind === "email" && v && !EMAIL_RE.test(v)) return MESSAGES.emailInvalid;
    return "";
  }
  function showError(input, msg) {
    var err = doc.getElementById(input.getAttribute("aria-describedby").split(" ")[0]);
    if (msg) {
      input.setAttribute("aria-invalid", "true");
      if (err) err.textContent = msg;
    } else {
      input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
    return !msg;
  }

  $$("form[data-demo-form]").forEach(function (form) {
    var inputs = $$("input[required], select[required], textarea[required]", form);
    inputs.forEach(function (inp) {
      inp.addEventListener("blur", function () {
        // only nag after the person has typed something or tried submitting
        if (inp.value.trim() || form.hasAttribute("data-tried")) showError(inp, fieldError(inp));
      });
      inp.addEventListener("input", function () {
        if (inp.getAttribute("aria-invalid") === "true") showError(inp, fieldError(inp));
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.setAttribute("data-tried", "");
      var firstBad = null;
      inputs.forEach(function (inp) {
        var ok = showError(inp, fieldError(inp));
        if (!ok && !firstBad) firstBad = inp;
      });
      if (firstBad) { firstBad.focus(); return; }

      var btn = $("button[type=submit]", form);
      if (btn.getAttribute("aria-busy") === "true") return;
      var original = btn.innerHTML;
      btn.setAttribute("aria-busy", "true");
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>One moment…</span>';

      var mode = form.getAttribute("data-demo-form");
      setTimeout(function () {
        if (mode === "inline") {
          // bookmark pack request: stay on the page, show a demo confirmation
          btn.removeAttribute("aria-busy");
          btn.innerHTML = original;
          var status = $(".form-status", form);
          if (status) status.textContent = "Thank you! In the live site we'd mail your pack. (Preview: nothing was sent.)";
          form.reset();
          return;
        }
        var first = cleanName(($("[data-validate=firstName]", form) || {}).value);
        var target = form.getAttribute("data-thanks");
        // Only the first name travels — never the email.
        window.location.href = target + "?n=" + encodeURIComponent(first);
      }, 400);
    });
  });

  /* Scroll-to-form links (CTA buttons, sticky bar): focus the first field */
  $$("[data-focus-form]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var form = doc.getElementById(a.getAttribute("data-focus-form"));
      if (!form) return;
      e.preventDefault();
      var panel = form.closest(".form-panel") || form;
      panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      var first = $("input:not([type=hidden])", form);
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, reduceMotion ? 0 : 450);
    });
  });

  /* ---------- Sticky mobile CTA: appears after the hero scrolls away ---------- */
  (function stickyCta() {
    var bar = $(".sticky-cta");
    var hero = $("[data-hero]");
    if (!bar || !hero || !("IntersectionObserver" in window)) return;
    bar.hidden = false;
    doc.body.classList.add("has-sticky-cta");
    var heroGone = false;
    var formsVisible = 0;
    function update() {
      var show = heroGone && formsVisible === 0;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      $$("a, button", bar).forEach(function (el) { el.tabIndex = show ? 0 : -1; });
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { heroGone = !en.isIntersecting && en.boundingClientRect.top < 0; });
      update();
    }, { threshold: 0 }).observe(hero);
    // hide the bar while another sign-up form/closing CTA is on screen
    var seen = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen.set(en.target, en.isIntersecting); });
      formsVisible = 0;
      seen.forEach(function (v) { if (v) formsVisible++; });
      update();
    }, { threshold: 0.2 });
    $$("[data-hide-sticky]").forEach(function (el) { io.observe(el); });
    update();
  })();

  /* ---------- Hymn "play" placeholders ---------- */
  $$("[data-play]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var status = doc.getElementById(btn.getAttribute("data-play"));
      var on = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", on ? "false" : "true");
      if (status) status.textContent = on ? "" : "Preview: the hymn recording will play here on the live site.";
    });
  });

  /* ---------- Thank-you pages: name, demo code, share panel ---------- */
  (function thanks() {
    var page = $("[data-thanks-page]");
    if (!page) return;

    var name = cleanName(params.get("n")) || "friend";
    $$("[data-first-name]").forEach(function (el) { el.textContent = name; });

    // random 4-character demo code (no ambiguous characters); nothing is stored
    var alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    var code = "DEMO-";
    var buf = new Uint32Array(4);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(buf);
    else for (var i = 0; i < 4; i++) buf[i] = Math.floor(Math.random() * 1e9);
    for (var j = 0; j < 4; j++) code += alphabet.charAt(buf[j] % alphabet.length);

    var doorPath = page.getAttribute("data-door-path") || "../";
    var link = new URL(doorPath + "?ref=" + code, window.location.href).href;
    var imageUrl = new URL(page.getAttribute("data-pin-image") || "", window.location.href).href;
    var pinText = page.getAttribute("data-pin-text") || "";

    $$("[data-share-url]").forEach(function (el) { el.textContent = link; });
    $$("[data-ref-code]").forEach(function (el) { el.textContent = code; });

    var ta = $("[data-share-message]");
    if (ta) ta.value = ta.value.replace("{{link}}", link);

    function msg() { return ta ? ta.value : link; }
    function setHrefs() {
      var m = msg();
      var sms = $("[data-share=sms]"), wa = $("[data-share=whatsapp]"),
          fb = $("[data-share=facebook]"), pin = $("[data-share=pinterest]");
      if (sms) sms.href = "sms:?&body=" + encodeURIComponent(m);
      if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(m);
      if (fb) fb.href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(link);
      if (pin) pin.href = "https://www.pinterest.com/pin/create/button/?url=" + encodeURIComponent(link) +
        "&media=" + encodeURIComponent(imageUrl) + "&description=" + encodeURIComponent(pinText);
    }
    setHrefs();
    if (ta) ta.addEventListener("input", setHrefs);

    $$("[data-copy-link]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyText(link).then(function () { toast("Copied!"); }, function () { toast("Couldn't copy. Select the link and copy it."); });
      });
    });
  })();

  /* ---------- Generic copy buttons (copyable boxes on /churches) ---------- */
  $$("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = doc.getElementById(btn.getAttribute("data-copy-target"));
      if (!src) return;
      copyText(src.innerText.trim()).then(function () { toast("Copied!"); }, function () { toast("Couldn't copy. Select the text and copy it."); });
    });
  });

  /* ---------- "Text them the pack" style share links built from the current host ---------- */
  $$("[data-sms-share]").forEach(function (a) {
    var url = new URL(a.getAttribute("data-sms-share"), window.location.href).href;
    var text = (a.getAttribute("data-sms-text") || "") + " " + url;
    a.href = "sms:?&body=" + encodeURIComponent(text.trim());
  });

  /* ---------- Age chips (local only: nothing stored or sent) ---------- */
  $$("[data-chips]").forEach(function (group) {
    var status = $(".chips-status", group.parentNode);
    $$(".chip", group).forEach(function (chip) {
      chip.addEventListener("click", function () {
        var on = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", on ? "false" : "true");
        var picked = $$(".chip[aria-pressed=true]", group).map(function (c) { return c.textContent.replace("✓", "").trim(); });
        if (status) status.textContent = picked.length
          ? "Thanks! Noted on this page only: " + picked.join(", ") + ". (Preview: not saved or sent.)"
          : "";
      });
    });
  });

  /* ---------- Dialogs (bookmark pack requests) ---------- */
  $$("[data-open-dialog]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dlg = doc.getElementById(btn.getAttribute("data-open-dialog"));
      if (!dlg) return;
      var packName = btn.getAttribute("data-pack");
      var title = $("[data-pack-title]", dlg);
      if (title && packName) title.textContent = packName;
      var packField = $("[data-pack-field]", dlg);
      if (packField && packName) packField.value = packName;
      var status = $(".form-status", dlg);
      if (status) status.textContent = "";
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
      var first = $("input:not([type=hidden]), select", dlg);
      if (first) first.focus();
      dlg._opener = btn;
    });
  });
  $$("dialog.modal").forEach(function (dlg) {
    $$("[data-close-dialog]", dlg).forEach(function (b) {
      b.addEventListener("click", function () {
        if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
      });
    });
    dlg.addEventListener("close", function () { if (dlg._opener) dlg._opener.focus(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg && dlg.close) dlg.close(); });
  });

  /* ---------- Gentle reveal on scroll (skipped for reduced motion) ---------- */
  var reveals = $$(".reveal");
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); rio.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      reveals.forEach(function (el) { rio.observe(el); });
    }
  }
})();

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

  /* ---------- Sticky mobile CTA ----------
     Shows only once the hero FORM has scrolled above the viewport; hides again
     while the closing CTA/bottom section ([data-hide-sticky]) or the footer is
     on screen. The bar is purely additive (the page keeps working without it),
     and body gets bottom padding so it never permanently covers content. */
  (function stickyCta() {
    var bar = $(".sticky-cta");
    var hero = $("[data-hero]");
    if (!bar || !hero) return;
    var heroForm = $(".form-panel", hero) || hero;
    var blockers = $$("[data-hide-sticky], .site-footer");
    var mq = window.matchMedia("(max-width: 899px)");
    bar.hidden = false;
    doc.body.classList.add("has-sticky-cta");
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight || doc.documentElement.clientHeight;
      var formGone = heroForm.getBoundingClientRect().bottom < 0;
      var blocked = blockers.some(function (el) {
        var r = el.getBoundingClientRect();
        return r.top < vh - 8 && r.bottom > 0;
      });
      var show = mq.matches && formGone && !blocked;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      $$("a, button", bar).forEach(function (el) { el.tabIndex = show ? 0 : -1; });
    }
    function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  })();

  /* ---------- Printables: "Print" buttons ---------- */
  $$("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });

  /* ---------- Click-to-load video ----------
     Nothing is requested from Vimeo until the person clicks: the page ships a
     local poster image and a plain link. On click we swap in the player iframe
     (dnt=1 asks Vimeo not to track the session). */
  $$("[data-video-id]").forEach(function (wrap) {
    var btn = $("button", wrap);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var id = String(wrap.getAttribute("data-video-id")).replace(/[^0-9]/g, "");
      if (!id) return;
      var iframe = doc.createElement("iframe");
      iframe.src = "https://player.vimeo.com/video/" + id + "?autoplay=1&dnt=1&title=0&byline=0&portrait=0";
      iframe.title = wrap.getAttribute("data-video-title") || "Video";
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.setAttribute("allowfullscreen", "");
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      wrap.innerHTML = "";
      wrap.appendChild(iframe);
      wrap.classList.add("is-playing");
      iframe.focus();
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

  /* No scroll-reveal: all content is visible from first paint (see site.css). */

  /* ---------- Accordion ("But what if…") ----------
     Static HTML ships every answer open with aria-expanded="true", so the
     content is readable with JS off. With JS, answers collapse and each
     button toggles aria-expanded + hidden. */
  $$("[data-accordion]").forEach(function (acc) {
    $$(".acc-btn", acc).forEach(function (btn) {
      var panel = doc.getElementById(btn.getAttribute("aria-controls"));
      if (!panel) return;
      function set(open) {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        panel.hidden = !open;
        btn.closest(".acc-item").classList.toggle("is-open", open);
      }
      set(false);
      btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    });
  });
})();

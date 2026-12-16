/* ==========================================================================
   A Faith They See — /social/ team review page behaviour
   Vanilla JS, no dependencies, no network requests, nothing stored.
   Without JS: full post text shows, carousel strips still scroll, copy
   buttons simply do nothing.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ---------- Facebook "See more" / "See less" ---------- */
  $$("[data-fb-text]").forEach(function (box) {
    var rest = box.querySelector('[data-part="rest"]');
    var ell = box.querySelector(".fb__ell");
    var btn = box.querySelector(".fb__more");
    if (!rest || !ell || !btn) return;

    function set(expanded) {
      rest.hidden = !expanded;
      ell.hidden = expanded;
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      btn.textContent = expanded ? "See less" : "See more";
      if (expanded) box.appendChild(btn);              /* "See less" sits under the full text */
      else box.insertBefore(btn, rest);                /* "… See more" sits inline after the lead */
    }

    btn.hidden = false;
    set(false);
    btn.addEventListener("click", function () {
      var expand = btn.getAttribute("aria-expanded") !== "true";
      set(expand);
      btn.focus({ preventScroll: true });              /* moving the node drops focus; restore it */
      if (!expand) {
        var r = box.getBoundingClientRect();
        if (r.top < 0) box.scrollIntoView({ block: "start" });
      }
    });
  });

  /* ---------- Copy post text (exactly the posts.json "text" field) ---------- */
  function postText(id) {
    var box = doc.getElementById(id);
    if (!box) return "";
    var lead = box.querySelector('[data-part="lead"]');
    var rest = box.querySelector('[data-part="rest"]');
    return (lead ? lead.textContent : "") + (rest ? rest.textContent : "");
  }

  function fallbackCopy(text) {
    var ta = doc.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    doc.body.appendChild(ta);
    var active = doc.activeElement;
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    if (active && active.focus) active.focus({ preventScroll: true });
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!fallbackCopy(text)) throw new Error("copy failed");
      });
    }
    return new Promise(function (resolve, reject) {
      if (fallbackCopy(text)) resolve(); else reject(new Error("copy failed"));
    });
  }

  $$("[data-copy]").forEach(function (btn) {
    var label = btn.querySelector(".copy-btn__label");
    var status = btn.parentNode.querySelector(".copy-status");
    var timer;
    btn.addEventListener("click", function () {
      var text = postText(btn.getAttribute("data-copy"));
      clearTimeout(timer);
      copyText(text).then(function () {
        btn.classList.add("is-copied");
        if (label) label.textContent = "Copied!";
        if (status) { status.classList.remove("is-error"); status.textContent = "Post text copied to the clipboard."; }
      }, function () {
        if (status) { status.classList.add("is-error"); status.textContent = "Couldn’t copy. Expand the post and select the text instead."; }
      }).then(function () {
        timer = setTimeout(function () {
          btn.classList.remove("is-copied");
          if (label) label.textContent = "Copy post text";
          if (status) status.textContent = "";
        }, 2400);
      });
    });
  });

  /* ---------- Carousel arrows ---------- */
  $$("[data-carousel]").forEach(function (wrap) {
    var strip = wrap.querySelector(".fb-carousel__strip");
    var prev = wrap.querySelector(".fb-carousel__btn--prev");
    var next = wrap.querySelector(".fb-carousel__btn--next");
    if (!strip || !prev || !next) return;

    function step() {
      var card = strip.querySelector(".fb-card");
      return card ? card.getBoundingClientRect().width + 8 : strip.clientWidth * 0.8;
    }
    function update() {
      var max = strip.scrollWidth - strip.clientWidth - 2;
      prev.hidden = strip.scrollLeft <= 2;
      next.hidden = strip.scrollLeft >= max;
      if (doc.activeElement === next && next.hidden) prev.focus({ preventScroll: true });
      if (doc.activeElement === prev && prev.hidden) next.focus({ preventScroll: true });
    }
    prev.addEventListener("click", function () { strip.scrollBy({ left: -step() }); });
    next.addEventListener("click", function () { strip.scrollBy({ left: step() }); });
    var ticking = false;
    strip.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
})();

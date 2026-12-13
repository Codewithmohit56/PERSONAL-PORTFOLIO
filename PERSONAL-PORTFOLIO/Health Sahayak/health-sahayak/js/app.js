/* ==========================================================================
   HEALTH SAHAYAK — SHARED APP UTILITIES
   Runs on every page: nav highlighting, mobile menu, toasts, search box.
   ========================================================================== */
(function (global) {
  "use strict";

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  /* ------------------------------------------------------------------ */
  /* Toasts                                                              */
  /* ------------------------------------------------------------------ */
  function ensureToastStack() {
    var stack = qs(".hs-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "hs-toast-stack";
      document.body.appendChild(stack);
    }
    return stack;
  }

  function toast(message, opts) {
    opts = opts || {};
    var stack = ensureToastStack();
    var el = document.createElement("div");
    el.className = "hs-toast";
    var icon = opts.icon || "bi-check-circle";
    el.innerHTML = '<i class="bi ' + icon + '"></i><span>' + message + "</span>";
    stack.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(-6px)";
      el.style.transition = "all .2s ease";
      setTimeout(function () { el.remove(); }, 200);
    }, opts.duration || 2600);
  }

  /* ------------------------------------------------------------------ */
  /* Nav active-link highlighting                                        */
  /* ------------------------------------------------------------------ */
  function highlightActiveNav() {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    qsa("[data-nav-link]").forEach(function (a) {
      var target = (a.getAttribute("href") || "").split("#")[0].toLowerCase();
      if (target === page || (page === "" && target === "index.html")) {
        a.classList.add("active");
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Nav / hero search — redirects to hospitals or doctors directory      */
  /* ------------------------------------------------------------------ */
  function wireSearchBoxes() {
    qsa("[data-hs-search]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = form.querySelector("input");
        var q = input ? input.value.trim() : "";
        var target = form.getAttribute("data-hs-search") || "hospitals.html";
        window.location.href = target + (q ? "?q=" + encodeURIComponent(q) : "");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer year                                                         */
  /* ------------------------------------------------------------------ */
  function stampYear() {
    qsa("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ------------------------------------------------------------------ */
  /* Read a query-string parameter                                       */
  /* ------------------------------------------------------------------ */
  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  document.addEventListener("DOMContentLoaded", function () {
    highlightActiveNav();
    wireSearchBoxes();
    stampYear();
    if (global.HS && global.HS.chatbot && typeof global.HS.chatbot.mount === "function") {
      global.HS.chatbot.mount();
    }
  });

  global.HS = global.HS || {};
  global.HS.ui = { qs: qs, qsa: qsa, debounce: debounce, toast: toast, param: param };
})(window);

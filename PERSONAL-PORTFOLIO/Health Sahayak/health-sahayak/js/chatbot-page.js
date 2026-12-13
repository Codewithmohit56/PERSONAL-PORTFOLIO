/* ==========================================================================
   HEALTH SAHAYAK — FULL-PAGE ASSISTANT (chatbot.html)
   ========================================================================== */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    if (window.HS && window.HS.chatbot && window.HS.chatbot.mountFullPage) {
      window.HS.chatbot.mountFullPage("fullChat");
    }
  });
})();

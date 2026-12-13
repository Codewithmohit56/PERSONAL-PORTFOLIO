/* ==========================================================================
   HEALTH SAHAYAK — HOME PAGE (index.html)
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data) return;

    var overview = data.getOverview();
    var hospitals = data.getHospitals();

    var strip = document.getElementById("homeStatStrip");
    if (strip) {
      var nums = strip.querySelectorAll(".num");
      if (nums[0]) nums[0].textContent = overview.totalPatients.toLocaleString("en-IN");
      if (nums[1]) nums[1].textContent = overview.availableBeds.toLocaleString("en-IN");
      if (nums[2]) nums[2].textContent = overview.totalDoctors.toLocaleString("en-IN");
      if (nums[3]) nums[3].textContent = hospitals.length;
      strip.querySelectorAll(".skeleton-num").forEach(function (el) {
        el.classList.remove("skeleton-num");
      });
    }

    var openChatBtn = document.getElementById("homeOpenChat");
    if (openChatBtn) {
      openChatBtn.addEventListener("click", function () {
        if (window.HS.chatbot && window.HS.chatbot.open) {
          window.HS.chatbot.open();
        }
      });
    }
  });
})();

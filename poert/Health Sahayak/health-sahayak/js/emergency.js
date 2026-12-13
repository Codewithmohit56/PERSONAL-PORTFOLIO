/* ==========================================================================
   HEALTH SAHAYAK — EMERGENCY BED FINDER (emergency.html)
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data) return;

    var list = data.getEmergencyBeds(); // already sorted by availability, then distance

    var totalEr = list.reduce(function (s, e) { return s + e.emergencyTotal; }, 0);
    var availEr = list.reduce(function (s, e) { return s + e.emergencyAvailable; }, 0);
    var withBeds = list.filter(function (e) { return e.emergencyAvailable > 0; }).length;
    var closest = list.slice().sort(function (a, b) { return a.distanceKm - b.distanceKm; })[0];

    document.getElementById("kpiErTotal").textContent = totalEr;
    document.getElementById("kpiErAvail").textContent = availEr;
    document.getElementById("kpiErHospitals").textContent = withBeds;
    document.getElementById("kpiErClosest").textContent = closest ? closest.distanceKm : "—";

    var container = document.getElementById("erList");
    container.innerHTML = list.map(function (e) {
      var hasBeds = e.emergencyAvailable > 0;
      var statusChip = hasBeds
        ? '<span class="hs-chip status-available">' + e.emergencyAvailable + ' free</span>'
        : '<span class="hs-chip status-occupied">Full</span>';
      var openChip = e.status === "open" ? '<span class="hs-chip status-open">Open</span>' : '<span class="hs-chip status-closed">Closed</span>';
      return '<div class="hs-hospital-card">' +
        '<div class="hh-top"><h3>' + e.hospitalName + '</h3><div class="d-flex gap-2">' + statusChip + openChip + '</div></div>' +
        '<div class="hh-meta"><i class="bi bi-geo-alt"></i> ' + e.address + ' &middot; ' + e.distanceKm + ' km &middot; ' + e.hours + '</div>' +
        '<div class="hh-stats mb-3"><span><b>' + e.emergencyAvailable + '</b> / ' + e.emergencyTotal + ' emergency beds free</span></div>' +
        '<div class="d-flex gap-2">' +
        '<a href="tel:' + e.phone.replace(/\s+/g, "") + '" class="btn-hs-outline btn-hs-sm"><i class="bi bi-telephone-fill"></i> Call</a>' +
        '<a href="hospital-details.html?id=' + e.hospitalId + '" class="btn-hs-primary btn-hs-sm">View Hospital <i class="bi bi-arrow-right"></i></a>' +
        '</div>' +
        '</div>';
    }).join("");
  });
})();

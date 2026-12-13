/* ==========================================================================
   HEALTH SAHAYAK — HOSPITAL DETAILS (hospital-details.html)
   All content on this page is rendered client-side into #hdRoot based on
   the ?id= query parameter. There is no server-rendered content for this
   page by design — see README.md for the rationale.
   ========================================================================== */
(function () {
  "use strict";

  function initials(name) {
    var parts = name.replace("Dr. ", "").split(" ");
    return ((parts[0] || "")[0] || "") + ((parts[1] || "")[0] || "");
  }

  function notFoundHtml() {
    return '<div class="hs-empty py-5"><i class="bi bi-hospital"></i>' +
      '<p class="mb-3">We could not find a hospital with that ID in the demo dataset.</p>' +
      '<a href="hospitals.html" class="btn-hs-primary">Back to Find Hospitals</a></div>';
  }

  function render(h, data) {
    var statusCls = h.status === "open" ? "status-open" : "status-closed";
    var deptChips = h.departments.map(function (id) {
      var d = data.getDepartments().filter(function (x) { return x.id === id; })[0];
      if (!d) return "";
      return '<span class="hs-chip status-cleaning"><i class="bi ' + d.icon + '"></i> ' + d.name + '</span>';
    }).join(" ");

    var doctors = data.getDoctors({ hospitalId: h.id });
    var doctorCards = doctors.map(function (doc) {
      return '<div class="col-sm-6 col-lg-4">' +
        '<div class="hs-doctor-card">' +
        '<div class="dc-top"><span class="hs-avatar">' + initials(doc.name) + '</span><div><h3>' + doc.name + '</h3><div class="dc-spec">' + doc.specialization + '</div></div></div>' +
        '<div class="small text-body-secondary mb-2"><i class="bi bi-clock-history"></i> ' + doc.experienceYears + ' yrs experience</div>' +
        '<span class="hs-chip ' + (doc.availability === "Available Today" ? "status-available" : "status-reserved") + '">' + doc.availability + '</span>' +
        '</div></div>';
    }).join("");

    var appointments = data.getAppointments();
    var apptRows = appointments.map(function (a) {
      return '<tr><td>' + a.patient + '</td><td>' + a.doctor + '</td><td>' + a.type + '</td><td>' + a.date + '</td><td>' + a.time + '</td></tr>';
    }).join("");

    return '' +
      '<a href="hospitals.html" class="small fw-semibold text-primary-hs d-inline-block mb-3"><i class="bi bi-arrow-left"></i> Back to Find Hospitals</a>' +

      '<div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">' +
      '<div><h1 class="mb-1">' + h.name + '</h1><p class="mb-2">' + h.tagline + '</p>' +
      '<span class="hs-chip ' + statusCls + ' me-2">' + (h.status === "open" ? "Open" : "Closed") + '</span>' +
      '<span class="small text-body-secondary"><i class="bi bi-star-fill text-warning"></i> ' + h.rating + ' rating &middot; ' + h.hours + '</span></div>' +
      (h.emergency.available > 0 ? '<a href="emergency.html" class="btn-hs-coral"><i class="bi bi-lightning-charge-fill"></i> ' + h.emergency.available + ' ER beds free</a>' : '') +
      '</div>' +

      '<div class="row g-3 mb-3">' +
      '<div class="col-6 col-md-4 col-lg"><div class="hs-kpi"><div class="kpi-top"><span class="kpi-icon tone-primary"><i class="bi bi-hospital"></i></span></div><div class="kpi-val">' + h.beds.total + '</div><div class="kpi-lbl">Total Beds</div></div></div>' +
      '<div class="col-6 col-md-4 col-lg"><div class="hs-kpi"><div class="kpi-top"><span class="kpi-icon tone-mint"><i class="bi bi-door-open"></i></span></div><div class="kpi-val">' + h.beds.available + '</div><div class="kpi-lbl">Available</div></div></div>' +
      '<div class="col-6 col-md-4 col-lg"><div class="hs-kpi"><div class="kpi-top"><span class="kpi-icon tone-cyan"><i class="bi bi-person-fill"></i></span></div><div class="kpi-val">' + h.beds.occupied + '</div><div class="kpi-lbl">Occupied</div></div></div>' +
      '<div class="col-6 col-md-4 col-lg"><div class="hs-kpi"><div class="kpi-top"><span class="kpi-icon tone-coral"><i class="bi bi-lightning-charge-fill"></i></span></div><div class="kpi-val">' + h.emergency.available + ' / ' + h.emergency.total + '</div><div class="kpi-lbl">Emergency Beds</div></div></div>' +
      '<div class="col-6 col-md-4 col-lg"><div class="hs-kpi"><div class="kpi-top"><span class="kpi-icon tone-amber"><i class="bi bi-pie-chart-fill"></i></span></div><div class="kpi-val">' + h.occupancyRate + '%</div><div class="kpi-lbl">Occupancy</div></div></div>' +
      '</div>' +

      '<div class="row g-3 mb-3">' +
      '<div class="col-lg-5">' +
      '<div class="hs-panel h-100">' +
      '<div class="hs-panel-head"><h2>Contact &amp; Location</h2></div>' +
      '<p class="mb-2"><i class="bi bi-geo-alt"></i> ' + h.address + ', ' + h.city + '</p>' +
      '<p class="mb-2"><i class="bi bi-telephone"></i> ' + h.phone + '</p>' +
      '<p class="mb-3"><i class="bi bi-clock"></i> ' + h.hours + ' &middot; ' + h.distanceKm + ' km away</p>' +
      '<div class="mb-2 fw-semibold small">Departments</div>' +
      '<div class="d-flex flex-wrap gap-2">' + deptChips + '</div>' +
      '</div></div>' +
      '<div class="col-lg-7">' +
      '<div class="hs-map" style="height:220px;" id="hdMiniMap"><div class="hs-map-note"><i class="bi bi-info-circle"></i> Placeholder location marker</div>' +
      '<div class="hs-map-pin has-emergency" style="left:' + h.x + '%;top:' + h.y + '%;"><div class="pin-dot"><i class="bi bi-hospital"></i></div><div class="pin-label">' + h.name + '</div></div>' +
      '</div></div>' +
      '</div>' +

      '<div class="hs-panel mb-4">' +
      '<div class="hs-panel-head"><h2>Doctors at this hospital</h2><a href="doctors.html?hospitalId=' + h.id + '" class="small fw-semibold text-primary-hs">Browse full directory <i class="bi bi-arrow-right"></i></a></div>' +
      (doctorCards ? '<div class="row g-3">' + doctorCards + '</div>' : '<p class="text-body-secondary">No doctors on record for this hospital in the demo dataset.</p>') +
      '</div>' +

      '<div class="hs-panel">' +
      '<div class="hs-panel-head"><h2>Sample Care Schedule</h2><span class="hint">Network-wide demo data, not specific to this hospital</span></div>' +
      '<div class="hs-table-wrap"><table class="hs-table">' +
      '<thead><tr><th>Patient</th><th>Doctor</th><th>Type</th><th>Date</th><th>Time</th></tr></thead>' +
      '<tbody>' + apptRows + '</tbody></table></div>' +
      '</div>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    var ui = window.HS && window.HS.ui;
    var root = document.getElementById("hdRoot");
    if (!data || !ui || !root) return;

    var id = ui.param("id");
    var hospital = id ? data.getHospitalById(id) : null;
    if (!hospital) hospital = data.findNearbyHospitals(1)[0];

    if (!hospital) {
      root.innerHTML = notFoundHtml();
      return;
    }

    root.innerHTML = render(hospital, data);
    document.title = hospital.name + " · Health Sahayak";
  });
})();

/* ==========================================================================
   HEALTH SAHAYAK — FIND DOCTORS (doctors.html)
   ========================================================================== */
(function () {
  "use strict";

  function initials(name) {
    var parts = name.replace("Dr. ", "").split(" ");
    return ((parts[0] || "")[0] || "") + ((parts[1] || "")[0] || "");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    var ui = window.HS && window.HS.ui;
    if (!data || !ui) return;

    var deptSel = document.getElementById("dfDept");
    data.getDepartments().forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.id; opt.textContent = d.name;
      deptSel.appendChild(opt);
    });

    var hospSel = document.getElementById("dfHospital");
    data.getHospitals().forEach(function (h) {
      var opt = document.createElement("option");
      opt.value = h.id; opt.textContent = h.name;
      hospSel.appendChild(opt);
    });

    /* Pre-select hospital when arriving via hospital-details.html link, or
       pre-fill search when arriving via the site-wide search box. */
    var hospitalIdParam = ui.param("hospitalId");
    if (hospitalIdParam) hospSel.value = hospitalIdParam;
    var qParam = ui.param("q");
    var searchInput = document.getElementById("dfSearch");
    if (qParam) searchInput.value = qParam;

    var availSel = document.getElementById("dfAvail");
    var grid = document.getElementById("doctorGrid");
    var emptyEl = document.getElementById("doctorEmpty");
    var countEl = document.getElementById("docResultCount");

    function currentFilters() {
      return {
        query: searchInput.value.trim() || undefined,
        departmentId: deptSel.value || undefined,
        hospitalId: hospSel.value || undefined,
        availability: availSel.value || undefined
      };
    }

    function cardHtml(d) {
      return '<div class="col-sm-6 col-lg-4">' +
        '<div class="hs-doctor-card">' +
        '<div class="dc-top"><span class="hs-avatar">' + initials(d.name) + '</span><div><h3>' + d.name + '</h3><div class="dc-spec">' + d.specialization + '</div></div></div>' +
        '<div class="small text-body-secondary mb-1"><i class="bi bi-hospital"></i> ' + d.hospitalName + '</div>' +
        '<div class="small text-body-secondary mb-2"><i class="bi bi-clock-history"></i> ' + d.experienceYears + ' yrs experience</div>' +
        '<div class="small mb-2">' + d.consultationStatus + '</div>' +
        '<span class="hs-chip ' + (d.availability === "Available Today" ? "status-available" : d.availability === "On Leave" || d.availability === "Off Duty" ? "status-maintenance" : "status-reserved") + '">' + d.availability + '</span>' +
        '</div></div>';
    }

    function render() {
      var doctors = data.getDoctors(currentFilters());
      countEl.textContent = doctors.length.toLocaleString("en-IN") + (doctors.length === 1 ? " doctor found" : " doctors found");

      if (!doctors.length) {
        grid.innerHTML = "";
        emptyEl.classList.remove("d-none");
        return;
      }
      emptyEl.classList.add("d-none");
      grid.innerHTML = doctors.map(cardHtml).join("");
    }

    [deptSel, hospSel, availSel].forEach(function (el) { el.addEventListener("change", render); });
    searchInput.addEventListener("input", ui.debounce(render, 250));

    render();
  });
})();

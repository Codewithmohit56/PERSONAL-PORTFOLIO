/* ==========================================================================
   HEALTH SAHAYAK — STAFF PERFORMANCE (staff.html)
   ========================================================================== */
(function () {
  "use strict";

  var COLORS = { primary: "#4338CA", mint: "#12A585", amber: "#C97A0E", cyan: "#0E88A8", grid: "#E4E7F2", ink: "#565B7A" };

  function baseOptions(extra) {
    var o = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } },
      scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, font: { size: 11 } }, beginAtZero: true } }
    };
    return Object.assign(o, extra || {});
  }

  function initials(name) {
    var parts = name.replace("Dr. ", "").split(" ");
    return ((parts[0] || "")[0] || "") + ((parts[1] || "")[0] || "");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data) return;

    var staffCounts = data.getStaffCounts();
    var staffPerformance = data.getStaffPerformance();
    var overview = data.getOverview();
    var departments = data.getDepartments();

    document.getElementById("kpiStDoctors").textContent = staffCounts.totalDoctors;
    document.getElementById("kpiStNurses").textContent = staffCounts.totalNurses;
    document.getElementById("kpiStDepts").textContent = departments.length;
    var totalStaff = staffCounts.totalDoctors + staffCounts.totalNurses;
    document.getElementById("kpiStRatio").textContent = (overview.totalPatients / totalStaff).toFixed(1);

    /* Doctors by experience */
    var elExp = document.getElementById("chartStExperience");
    if (elExp && typeof Chart !== "undefined") {
      new Chart(elExp, {
        type: "bar",
        data: { labels: staffCounts.byExperience.map(function (e) { return e.band; }), datasets: [{ data: staffCounts.byExperience.map(function (e) { return e.count; }), backgroundColor: COLORS.amber, borderRadius: 6, maxBarThickness: 32 }] },
        options: baseOptions()
      });
    }

    /* Doctors vs nurses per department */
    var elDept = document.getElementById("chartStDept");
    if (elDept && typeof Chart !== "undefined") {
      new Chart(elDept, {
        type: "bar",
        data: {
          labels: departments.map(function (d) { return d.name; }),
          datasets: [
            { label: "Doctors", data: staffPerformance.map(function (s) { return s.doctors; }), backgroundColor: COLORS.primary, borderRadius: 5, maxBarThickness: 18 },
            { label: "Nurses", data: staffPerformance.map(function (s) { return s.nurses; }), backgroundColor: COLORS.cyan, borderRadius: 5, maxBarThickness: 18 }
          ]
        },
        options: baseOptions({
          plugins: { legend: { display: true, position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } },
          scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 10 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink }, beginAtZero: true } }
        })
      });
    }

    /* Staffing table */
    var tbody = document.getElementById("stTableBody");
    tbody.innerHTML = staffPerformance.map(function (s) {
      return "<tr><td>" + s.department + "</td><td>" + s.doctors + "</td><td>" + s.nurses + "</td><td>" + s.patients.toLocaleString("en-IN") + "</td><td>" + s.patientToDoctorRatio + "</td></tr>";
    }).join("");

    /* Sample doctor cards */
    var sample = data.getDoctors().filter(function (d) { return d.availability === "Available Today"; }).slice(0, 6);
    if (sample.length < 6) sample = data.getDoctors().slice(0, 6);
    var grid = document.getElementById("stDoctorSample");
    grid.innerHTML = sample.map(function (d) {
      return '<div class="col-sm-6 col-lg-4">' +
        '<div class="hs-doctor-card">' +
        '<div class="dc-top"><span class="hs-avatar">' + initials(d.name) + '</span><div><h3>' + d.name + '</h3><div class="dc-spec">' + d.specialization + '</div></div></div>' +
        '<div class="small text-body-secondary mb-2"><i class="bi bi-hospital"></i> ' + d.hospitalName + '</div>' +
        '<div class="small text-body-secondary mb-2"><i class="bi bi-clock-history"></i> ' + d.experienceYears + ' yrs experience</div>' +
        '<span class="hs-chip ' + (d.availability === "Available Today" ? "status-available" : "status-reserved") + '">' + d.availability + '</span>' +
        '</div></div>';
    }).join("");
  });
})();

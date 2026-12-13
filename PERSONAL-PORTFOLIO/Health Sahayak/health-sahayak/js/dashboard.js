/* ==========================================================================
   HEALTH SAHAYAK — HOSPITAL OVERVIEW DASHBOARD (dashboard.html)
   ========================================================================== */
(function () {
  "use strict";

  var COLORS = {
    primary: "#4338CA", primaryLight: "#8B7EF0",
    mint: "#12A585", coral: "#F4512B",
    amber: "#C97A0E", cyan: "#0E88A8", gray: "#6B7280",
    grid: "#E4E7F2", ink: "#565B7A"
  };

  function baseOptions(extra) {
    var o = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } },
        y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, font: { size: 11 } }, beginAtZero: true }
      }
    };
    return Object.assign(o, extra || {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data || typeof Chart === "undefined") return;

    var overview = data.getOverview();
    var hospitals = data.getHospitals();
    var doctors = data.getDoctors();

    var setVal = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal("kpiTotalPatients", overview.totalPatients.toLocaleString("en-IN"));
    setVal("kpiTotalDoctors", overview.totalDoctors);
    setVal("kpiTotalNurses", overview.totalNurses);
    setVal("kpiAvgStay", overview.avgPatientStayDays);
    setVal("kpiTotalBeds", overview.totalBeds);
    setVal("kpiAvailableBeds", overview.availableBeds);
    setVal("kpiOccupancy", overview.bedOccupancyRate + "%");
    setVal("kpiRatio", overview.bedToPatientRatio);

    /* Patients by Month */
    var elPM = document.getElementById("chartPatientsByMonth");
    if (elPM) {
      new Chart(elPM, {
        type: "bar",
        data: {
          labels: overview.months,
          datasets: [{ data: overview.admissionsByMonth, backgroundColor: COLORS.primary, borderRadius: 6, maxBarThickness: 26 }]
        },
        options: baseOptions()
      });
    }

    /* Admissions vs Discharges */
    var elAD = document.getElementById("chartAdmDis");
    if (elAD) {
      new Chart(elAD, {
        type: "line",
        data: {
          labels: overview.months,
          datasets: [
            { label: "Admissions", data: overview.admissionsByMonth, borderColor: COLORS.primary, backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 2 },
            { label: "Discharges", data: overview.dischargesByMonth, borderColor: COLORS.mint, backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 2 }
          ]
        },
        options: baseOptions({ plugins: { legend: { display: true, position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } }, tooltip: baseOptions().plugins.tooltip } })
      });
    }

    /* Patients by Age Group */
    var elAge = document.getElementById("chartAgeGroup");
    if (elAge) {
      new Chart(elAge, {
        type: "bar",
        data: {
          labels: overview.ageGroups.map(function (a) { return a.label; }),
          datasets: [{ data: overview.ageGroups.map(function (a) { return a.count; }), backgroundColor: COLORS.cyan, borderRadius: 6, maxBarThickness: 30 }]
        },
        options: baseOptions()
      });
    }

    /* Gender split (doughnut) */
    var elGender = document.getElementById("chartGender");
    if (elGender) {
      new Chart(elGender, {
        type: "doughnut",
        data: {
          labels: ["Female", "Male"],
          datasets: [{ data: [overview.genderSplit.female, overview.genderSplit.male], backgroundColor: [COLORS.coral, COLORS.primary], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } } } }
      });
    }

    /* Occupied Beds by Ward (doughnut) */
    var elWard = document.getElementById("chartWard");
    if (elWard) {
      new Chart(elWard, {
        type: "doughnut",
        data: {
          labels: overview.occupiedBedsByWard.map(function (w) { return w.label; }),
          datasets: [{ data: overview.occupiedBedsByWard.map(function (w) { return w.count; }), backgroundColor: [COLORS.primary, COLORS.coral, COLORS.amber], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } } } }
      });
    }

    /* Doctors by Experience */
    var staffCounts = data.getStaffCounts();
    var elExp = document.getElementById("chartExperience");
    if (elExp) {
      new Chart(elExp, {
        type: "bar",
        data: {
          labels: staffCounts.byExperience.map(function (e) { return e.band; }),
          datasets: [{ data: staffCounts.byExperience.map(function (e) { return e.count; }), backgroundColor: COLORS.amber, borderRadius: 6, maxBarThickness: 30 }]
        },
        options: baseOptions()
      });
    }

    /* Bonus: Occupancy % by Hospital */
    var elHOcc = document.getElementById("chartHospitalOcc");
    if (elHOcc) {
      new Chart(elHOcc, {
        type: "bar",
        data: {
          labels: hospitals.map(function (h) { return h.name.split(" ")[0]; }),
          datasets: [{ data: hospitals.map(function (h) { return h.occupancyRate; }), backgroundColor: COLORS.mint, borderRadius: 6, maxBarThickness: 34 }]
        },
        options: baseOptions({ scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, callback: function (v) { return v + "%"; } }, beginAtZero: true, max: 100 } } })
      });
    }

    void doctors; // reserved for future drill-down interactions
  });
})();

/* ==========================================================================
   HEALTH SAHAYAK — MEDICAL EFFICIENCY (efficiency.html)
   ========================================================================== */
(function () {
  "use strict";

  var COLORS = { primary: "#4338CA", mint: "#12A585", coral: "#F4512B", amber: "#C97A0E", cyan: "#0E88A8", grid: "#E4E7F2", ink: "#565B7A" };

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data) return;

    var efficiency = data.getEfficiency();
    var overview = data.getOverview();
    var staffPerformance = data.getStaffPerformance();

    document.getElementById("kpiEffBed").textContent = efficiency.bedUtilization + "%";
    document.getElementById("kpiEffStay").textContent = efficiency.avgLengthOfStay + " days";
    document.getElementById("kpiEffDischarge").textContent = efficiency.dischargeEfficiency + "%";
    document.getElementById("kpiEffDoctor").textContent = efficiency.doctorUtilization + "%";

    var elDept = document.getElementById("chartEffDept");
    if (elDept && typeof Chart !== "undefined") {
      new Chart(elDept, {
        type: "bar",
        data: {
          labels: efficiency.departmentEfficiency.map(function (d) { return d.department; }),
          datasets: [{ data: efficiency.departmentEfficiency.map(function (d) { return d.score; }), backgroundColor: efficiency.departmentEfficiency.map(function (d) {
            return d.score >= 88 ? COLORS.mint : d.score >= 80 ? COLORS.amber : COLORS.coral;
          }), borderRadius: 6, maxBarThickness: 26 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          indexAxis: "y",
          plugins: { legend: { display: false }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } },
          scales: { x: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, callback: function (v) { return v + "%"; } }, max: 100, beginAtZero: true }, y: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } } }
        }
      });
    }

    var elFlow = document.getElementById("chartEffFlow");
    if (elFlow && typeof Chart !== "undefined") {
      new Chart(elFlow, {
        type: "line",
        data: {
          labels: overview.months,
          datasets: [
            { label: "Occupancy %", data: efficiency.occupancyTrendByMonth, borderColor: COLORS.primary, backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 2, yAxisID: "y" },
            { label: "Admissions", data: overview.admissionsByMonth, borderColor: COLORS.cyan, backgroundColor: "transparent", tension: 0.35, borderWidth: 2, pointRadius: 0, borderDash: [4, 3], yAxisID: "y1" }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } },
          scales: {
            x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } },
            y: { position: "left", grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, callback: function (v) { return v + "%"; } }, min: 0, max: 100 },
            y1: { position: "right", grid: { display: false }, ticks: { color: COLORS.ink } }
          }
        }
      });
    }

    var tbody = document.getElementById("effTableBody");
    tbody.innerHTML = efficiency.departmentEfficiency.map(function (d) {
      var perf = staffPerformance.filter(function (s) { return s.department === d.department; })[0];
      var ratio = perf ? perf.patientToDoctorRatio : "—";
      return "<tr><td>" + d.department + "</td><td>" + d.score + " / 100</td><td>" + ratio + "</td></tr>";
    }).join("");
  });
})();

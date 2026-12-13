/* ==========================================================================
   HEALTH SAHAYAK — PATIENT INSIGHTS (patients.html)
   ========================================================================== */
(function () {
  "use strict";

  var COLORS = { primary: "#4338CA", mint: "#12A585", coral: "#F4512B", amber: "#C97A0E", cyan: "#0E88A8", grid: "#E4E7F2", ink: "#565B7A" };
  var MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var charts = {};

  function baseOptions(extra) {
    var o = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } },
      scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, font: { size: 11 } }, beginAtZero: true } }
    };
    return Object.assign(o, extra || {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    var ui = window.HS && window.HS.ui;
    if (!data || !ui) return;

    var overview = data.getOverview();
    var departments = data.getDepartments();

    /* Populate static KPIs (network-wide, not filter dependent) */
    document.getElementById("kpiPiTotal").textContent = overview.totalPatients.toLocaleString("en-IN");
    document.getElementById("kpiPiStay").textContent = overview.avgPatientStayDays;
    document.getElementById("kpiPiDepts").textContent = departments.length;

    /* Populate Month filter */
    var monthSel = document.getElementById("fMonth");
    overview.months.forEach(function (m, i) {
      var opt = document.createElement("option");
      opt.value = String(i + 1).padStart(2, "0");
      opt.textContent = m;
      monthSel.appendChild(opt);
    });

    /* Populate Department filter */
    var deptSel = document.getElementById("fDept");
    departments.forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = d.name;
      deptSel.appendChild(opt);
    });

    /* Static charts — network-wide age / gender / department mix */
    var elAge = document.getElementById("chartPiAge");
    if (elAge && typeof Chart !== "undefined") {
      charts.age = new Chart(elAge, {
        type: "bar",
        data: { labels: overview.ageGroups.map(function (a) { return a.label; }), datasets: [{ data: overview.ageGroups.map(function (a) { return a.count; }), backgroundColor: COLORS.primary, borderRadius: 6, maxBarThickness: 28 }] },
        options: baseOptions()
      });
    }

    var elGender = document.getElementById("chartPiGender");
    if (elGender && typeof Chart !== "undefined") {
      new Chart(elGender, {
        type: "doughnut",
        data: { labels: ["Female", "Male"], datasets: [{ data: [overview.genderSplit.female, overview.genderSplit.male], backgroundColor: [COLORS.coral, COLORS.primary], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: "65%", plugins: { legend: { position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } } } }
      });
    }

    var patientsByDept = data.getPatientsByDepartment();
    var elDept = document.getElementById("chartPiDept");
    if (elDept && typeof Chart !== "undefined") {
      new Chart(elDept, {
        type: "bar",
        data: { labels: departments.map(function (d) { return d.name; }), datasets: [{ data: departments.map(function (d) { return patientsByDept[d.id] || 0; }), backgroundColor: COLORS.cyan, borderRadius: 6, maxBarThickness: 24 }] },
        options: baseOptions({ scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 10 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink }, beginAtZero: true } } })
      });
    }

    var elTrend = document.getElementById("chartPiTrend");
    if (elTrend && typeof Chart !== "undefined") {
      new Chart(elTrend, {
        type: "line",
        data: {
          labels: overview.months,
          datasets: [
            { label: "Admissions", data: overview.admissionsByMonth, borderColor: COLORS.primary, backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 2 },
            { label: "Discharges", data: overview.dischargesByMonth, borderColor: COLORS.mint, backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 2 }
          ]
        },
        options: baseOptions({ plugins: { legend: { display: true, position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8 } } })
      });
    }

    /* -------------------- Filterable table -------------------- */
    var tbody = document.getElementById("piTableBody");
    var emptyEl = document.getElementById("piEmpty");
    var countEl = document.getElementById("piRecordCount");
    var filteredKpi = document.getElementById("kpiPiFiltered");

    function currentFilters() {
      return {
        month: monthSel.value || undefined,
        departmentId: deptSel.value || undefined,
        ward: document.getElementById("fWard").value || undefined,
        admissionType: document.getElementById("fAdmType").value || undefined
      };
    }

    function statusChipHtml(status) {
      var cls = status === "Admitted" ? "status-occupied" : "status-available";
      return '<span class="hs-chip ' + cls + '">' + status + '</span>';
    }

    function formatDate(iso) {
      var parts = iso.split("-");
      return parts[2] + " " + MONTH_NAMES[parseInt(parts[1], 10) - 1] + " " + parts[0];
    }

    function render() {
      var records = data.getPatientRecords(currentFilters());
      filteredKpi.textContent = records.length;
      countEl.textContent = records.length + (records.length === 1 ? " record" : " records") + " shown";

      if (!records.length) {
        tbody.innerHTML = "";
        emptyEl.classList.remove("d-none");
        return;
      }
      emptyEl.classList.add("d-none");

      tbody.innerHTML = records.map(function (p) {
        return "<tr>" +
          "<td>" + p.id + "</td>" +
          "<td>" + p.name + "</td>" +
          "<td>" + p.age + "</td>" +
          "<td>" + p.sex + "</td>" +
          "<td>" + p.department + "</td>" +
          "<td>" + p.ward + "</td>" +
          "<td>" + p.admissionType + "</td>" +
          "<td>" + formatDate(p.admissionDate) + "</td>" +
          "<td>" + p.hospital + "</td>" +
          "<td>" + p.doctor + "</td>" +
          "<td>" + statusChipHtml(p.status) + "</td>" +
          "</tr>";
      }).join("");
    }

    ["fYear", "fMonth", "fDept", "fWard", "fAdmType"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", render);
    });

    document.getElementById("fReset").addEventListener("click", function () {
      monthSel.value = "";
      deptSel.value = "";
      document.getElementById("fWard").value = "";
      document.getElementById("fAdmType").value = "";
      render();
      ui.toast("Filters reset.");
    });

    render();
  });
})();

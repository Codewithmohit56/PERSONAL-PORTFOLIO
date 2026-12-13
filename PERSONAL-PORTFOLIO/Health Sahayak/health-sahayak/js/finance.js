/* ==========================================================================
   HEALTH SAHAYAK — FINANCE EVALUATION (finance.html)
   ========================================================================== */
(function () {
  "use strict";

  var COLORS = { primary: "#4338CA", mint: "#12A585", coral: "#F4512B", amber: "#C97A0E", cyan: "#0E88A8", gray: "#6B7280", grid: "#E4E7F2", ink: "#565B7A" };
  var DEPT_PALETTE = [COLORS.primary, COLORS.mint, COLORS.coral, COLORS.amber, COLORS.cyan, "#8B7EF0", "#5FCBB0", COLORS.gray];

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    if (!data) return;

    var finance = data.getFinance();

    document.getElementById("kpiFinRevenue").textContent = "₹" + finance.totalRevenue;
    document.getElementById("kpiFinExpenses").textContent = "₹" + finance.totalExpenses;
    document.getElementById("kpiFinNet").textContent = "₹" + finance.netIncome;
    document.getElementById("kpiFinCost").textContent = "₹" + finance.costPerPatient.toLocaleString("en-IN");

    var elTrend = document.getElementById("chartFinTrend");
    if (elTrend && typeof Chart !== "undefined") {
      new Chart(elTrend, {
        type: "line",
        data: {
          labels: data.getOverview().months,
          datasets: [
            { label: "Revenue", data: finance.revenueByMonth, borderColor: COLORS.mint, backgroundColor: "rgba(18,165,133,0.08)", tension: 0.35, borderWidth: 2.5, pointRadius: 2, fill: true },
            { label: "Expenses", data: finance.expensesByMonth, borderColor: COLORS.coral, backgroundColor: "rgba(244,81,43,0.08)", tension: 0.35, borderWidth: 2.5, pointRadius: 2, fill: true }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: true, position: "bottom", labels: { color: COLORS.ink, boxWidth: 12, font: { size: 11 } } }, tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8, callbacks: { label: function (ctx) { return ctx.dataset.label + ": ₹" + ctx.parsed.y + " Lakhs"; } } } },
          scales: { x: { grid: { display: false }, ticks: { color: COLORS.ink, font: { size: 11 } } }, y: { grid: { color: COLORS.grid }, ticks: { color: COLORS.ink, callback: function (v) { return "₹" + v; } } } }
        }
      });
    }

    var elDept = document.getElementById("chartFinDept");
    if (elDept && typeof Chart !== "undefined") {
      new Chart(elDept, {
        type: "doughnut",
        data: {
          labels: finance.departmentCosts.map(function (d) { return d.department; }),
          datasets: [{ data: finance.departmentCosts.map(function (d) { return d.cost; }), backgroundColor: DEPT_PALETTE, borderWidth: 0 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: "62%",
          plugins: {
            legend: { position: "bottom", labels: { color: COLORS.ink, boxWidth: 11, font: { size: 10 } } },
            tooltip: { backgroundColor: "#12142B", padding: 10, cornerRadius: 8, callbacks: { label: function (ctx) { return ctx.label + ": ₹" + ctx.parsed + " Lakhs"; } } }
          }
        }
      });
    }

    var tbody = document.getElementById("finTableBody");
    tbody.innerHTML = finance.departmentCosts.map(function (d) {
      var share = ((d.cost / finance.totalExpenses) * 100).toFixed(1);
      return "<tr><td>" + d.department + "</td><td>₹" + d.cost + "</td><td>" + share + "%</td></tr>";
    }).join("");
  });
})();

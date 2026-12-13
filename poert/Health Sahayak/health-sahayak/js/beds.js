/* ==========================================================================
   HEALTH SAHAYAK — BED MANAGEMENT (beds.html)
   ========================================================================== */
(function () {
  "use strict";

  var PAGE_SIZE = 60;
  var shownCount = PAGE_SIZE;
  var lastResults = [];

  var STATUS_LABEL = { available: "Available", occupied: "Occupied", reserved: "Reserved", cleaning: "Cleaning", maintenance: "Maintenance" };

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    var ui = window.HS && window.HS.ui;
    if (!data || !ui) return;

    var overview = data.getOverview();
    document.getElementById("kpiBedTotal").textContent = overview.totalBeds;
    document.getElementById("kpiBedAvail").textContent = overview.availableBeds;
    document.getElementById("kpiBedOcc").textContent = overview.occupiedBeds;
    document.getElementById("kpiBedReserved").textContent = overview.reservedBeds;
    document.getElementById("kpiBedClean").textContent = overview.cleaningBeds;
    document.getElementById("kpiBedMaint").textContent = overview.maintenanceBeds;

    var emergency = data.getEmergencyBeds();
    var erAvail = emergency.reduce(function (s, e) { return s + e.emergencyAvailable; }, 0);
    document.getElementById("kpiBedEr").textContent = erAvail;
    document.getElementById("kpiBedOccRate").textContent = overview.bedOccupancyRate + "%";

    /* Populate hospital & department filter options */
    var hospitalSel = document.getElementById("bfHospital");
    data.getHospitals().forEach(function (h) {
      var opt = document.createElement("option");
      opt.value = h.id; opt.textContent = h.name;
      hospitalSel.appendChild(opt);
    });
    var deptSel = document.getElementById("bfDept");
    data.getDepartments().forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.id; opt.textContent = d.name;
      deptSel.appendChild(opt);
    });

    var grid = document.getElementById("bedGrid");
    var emptyEl = document.getElementById("bedEmpty");
    var countEl = document.getElementById("bedResultCount");
    var loadMoreBtn = document.getElementById("bedLoadMore");
    var searchInput = document.getElementById("bfSearch");
    var wardSel = document.getElementById("bfWard");
    var typeSel = document.getElementById("bfType");
    var statusSel = document.getElementById("bfStatus");

    function currentFilters() {
      return {
        hospitalId: hospitalSel.value || undefined,
        departmentId: deptSel.value || undefined,
        ward: wardSel.value || undefined,
        bedType: typeSel.value || undefined,
        status: statusSel.value || undefined,
        query: searchInput.value.trim() || undefined
      };
    }

    function cardHtml(bed) {
      var meta = bed.hospitalName.split(" ")[0] + " &middot; " + bed.ward;
      var patientLine = bed.patient
        ? '<div class="small">' + bed.patient.name + '</div>'
        : '<div class="small text-body-secondary">Unoccupied</div>';
      return '<div class="hs-bed-card bed-' + bed.status + '" data-bed-id="' + bed.id + '" role="button" tabindex="0">' +
        '<div class="bed-id">' + bed.id + '</div>' +
        '<div class="bed-meta">' + meta + '</div>' +
        '<span class="hs-chip status-' + bed.status + '">' + STATUS_LABEL[bed.status] + '</span>' +
        patientLine +
        '</div>';
    }

    function render(resetPage) {
      if (resetPage) shownCount = PAGE_SIZE;
      lastResults = data.getBeds(currentFilters());
      countEl.textContent = lastResults.length.toLocaleString("en-IN") + " beds";

      if (!lastResults.length) {
        grid.innerHTML = "";
        emptyEl.classList.remove("d-none");
        loadMoreBtn.classList.add("d-none");
        return;
      }
      emptyEl.classList.add("d-none");

      var slice = lastResults.slice(0, shownCount);
      grid.innerHTML = slice.map(cardHtml).join("");
      loadMoreBtn.classList.toggle("d-none", shownCount >= lastResults.length);
    }

    grid.addEventListener("click", function (e) {
      var card = e.target.closest("[data-bed-id]");
      if (!card) return;
      openBedModal(card.getAttribute("data-bed-id"));
    });
    grid.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest("[data-bed-id]");
      if (!card) return;
      e.preventDefault();
      openBedModal(card.getAttribute("data-bed-id"));
    });

    function openBedModal(bedId) {
      var bed = lastResults.filter(function (b) { return b.id === bedId; })[0];
      if (!bed) return;
      document.getElementById("bedModalTitle").textContent = bed.id;
      var body = document.getElementById("bedModalBody");
      var rows = [
        ["Hospital", bed.hospitalName],
        ["Department", bed.departmentId.replace(/-/g, " ")],
        ["Ward", bed.ward],
        ["Bed Type", bed.bedType],
        ["Status", '<span class="hs-chip status-' + bed.status + '">' + STATUS_LABEL[bed.status] + "</span>"]
      ];
      if (bed.patient) {
        rows.push(["Patient", bed.patient.name]);
        rows.push(["Age / Sex", bed.patient.age + " / " + bed.patient.sex]);
        rows.push(["Admitted", bed.patient.admissionDate]);
      }
      body.innerHTML = rows.map(function (r) {
        return '<div class="d-flex justify-content-between border-bottom py-2"><span class="text-body-secondary small">' + r[0] + '</span><span class="fw-semibold small text-end">' + r[1] + '</span></div>';
      }).join("");
      var modalEl = document.getElementById("bedModal");
      if (window.bootstrap) {
        var modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
      }
    }

    [hospitalSel, deptSel, wardSel, typeSel, statusSel].forEach(function (el) {
      el.addEventListener("change", function () { render(true); });
    });
    searchInput.addEventListener("input", ui.debounce(function () { render(true); }, 250));

    loadMoreBtn.addEventListener("click", function () {
      shownCount += PAGE_SIZE;
      render(false);
    });

    render(true);
  });
})();

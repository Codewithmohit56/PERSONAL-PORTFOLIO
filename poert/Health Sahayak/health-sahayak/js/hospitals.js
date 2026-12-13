/* ==========================================================================
   HEALTH SAHAYAK — FIND HOSPITALS (hospitals.html)
   --------------------------------------------------------------------------
   The map here is an intentional PLACEHOLDER: hospitals are positioned on a
   flat percentage grid (h.x / h.y, 0-100) inside a styled div, not on a real
   geographic projection. It is structured so a real map layer can be
   dropped in later — see swapInRealMap() below for exactly what that swap
   would look like with Leaflet + OpenStreetMap tiles.
   ========================================================================== */
(function () {
  "use strict";

  var activeHospitalId = null;

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.HS && window.HS.data;
    var ui = window.HS && window.HS.ui;
    if (!data || !ui) return;

    var mapEl = document.getElementById("hospitalMap");
    var listEl = document.getElementById("hospitalList");
    var emptyEl = document.getElementById("hospitalEmpty");
    var deptSel = document.getElementById("hfDept");

    data.getDepartments().forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.id; opt.textContent = d.name;
      deptSel.appendChild(opt);
    });

    /* Preselect department from a ?q= or nav search redirect, if present */
    var qParam = ui.param("q");
    var searchInput = document.getElementById("hfSearch");
    if (qParam && searchInput) searchInput.value = qParam;

    function currentFilters() {
      return {
        query: searchInput.value.trim() || undefined,
        departmentId: deptSel.value || undefined,
        emergencyOnly: document.getElementById("hfEmergency").checked || undefined,
        openOnly: document.getElementById("hfOpen").checked || undefined
      };
    }

    function pinHtml(h) {
      var emCls = h.emergency.available > 0 ? " has-emergency" : "";
      return '<div class="hs-map-pin' + emCls + '" data-hospital-id="' + h.id + '" style="left:' + h.x + '%;top:' + h.y + '%;">' +
        '<div class="pin-dot"><i class="bi bi-hospital"></i></div>' +
        '<div class="pin-label">' + h.name + '</div>' +
        '</div>';
    }

    function renderMap(hospitals) {
      mapEl.querySelectorAll(".hs-map-pin").forEach(function (p) { p.remove(); });
      mapEl.insertAdjacentHTML("beforeend", hospitals.map(pinHtml).join(""));
    }

    function cardHtml(h) {
      var statusCls = h.status === "open" ? "status-open" : "status-closed";
      return '<div class="hs-hospital-card" data-hospital-id="' + h.id + '" role="button" tabindex="0">' +
        '<div class="hh-top"><h3>' + h.name + '</h3><span class="hs-chip ' + statusCls + '">' + (h.status === "open" ? "Open" : "Closed") + '</span></div>' +
        '<div class="hh-meta"><i class="bi bi-geo-alt"></i> ' + h.address + ' &middot; ' + h.distanceKm + ' km &middot; ' + h.hours + '</div>' +
        '<div class="hh-stats">' +
        '<span><b>' + h.beds.available + '</b> / ' + h.beds.total + ' beds free</span>' +
        '<span><b>' + h.doctorsAvailable + '</b> doctors</span>' +
        '<span><b>' + h.emergency.available + '</b> / ' + h.emergency.total + ' ER beds</span>' +
        '<span><i class="bi bi-star-fill text-warning"></i> ' + h.rating + '</span>' +
        '</div>' +
        '<a class="small fw-semibold text-primary-hs mt-2 d-inline-block" href="hospital-details.html?id=' + h.id + '">View details <i class="bi bi-arrow-right"></i></a>' +
        '</div>';
    }

    function setActive(hospitalId) {
      activeHospitalId = hospitalId;
      listEl.querySelectorAll(".hs-hospital-card").forEach(function (c) {
        c.classList.toggle("is-active", c.getAttribute("data-hospital-id") === hospitalId);
      });
      mapEl.querySelectorAll(".hs-map-pin").forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-hospital-id") === hospitalId);
      });
    }

    function render() {
      var hospitals = data.getHospitals(currentFilters());
      renderMap(hospitals);

      if (!hospitals.length) {
        listEl.innerHTML = "";
        emptyEl.classList.remove("d-none");
        return;
      }
      emptyEl.classList.add("d-none");
      listEl.innerHTML = hospitals.map(cardHtml).join("");
      if (activeHospitalId) setActive(activeHospitalId);
    }

    listEl.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link) return; // let "View details" navigate normally
      var card = e.target.closest("[data-hospital-id]");
      if (card) setActive(card.getAttribute("data-hospital-id"));
    });

    mapEl.addEventListener("click", function (e) {
      var pin = e.target.closest("[data-hospital-id]");
      if (!pin) return;
      var id = pin.getAttribute("data-hospital-id");
      setActive(id);
      var card = listEl.querySelector('[data-hospital-id="' + id + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    [deptSel, document.getElementById("hfEmergency"), document.getElementById("hfOpen")].forEach(function (el) {
      el.addEventListener("change", render);
    });
    searchInput.addEventListener("input", ui.debounce(render, 250));

    document.getElementById("hfReset").addEventListener("click", function () {
      searchInput.value = ""; deptSel.value = "";
      document.getElementById("hfEmergency").checked = false;
      document.getElementById("hfOpen").checked = false;
      render();
      ui.toast("Filters reset.");
    });

    render();
  });

  /* -------------------------------------------------------------------
     FUTURE INTEGRATION NOTE — swap the placeholder for a real map:
     1. Include Leaflet's CSS/JS and an OpenStreetMap tile layer.
     2. Replace #hospitalMap's percentage-positioned pins with
        L.marker([h.lat, h.lng]) markers added to an L.map instance.
     3. Keep everything else (filters, list, setActive) unchanged — they
        already operate on hospital objects, not on pixel coordinates.
     ------------------------------------------------------------------- */
  function swapInRealMap() {
    /* Reference implementation only — not called. Requires Leaflet CDN. */
    // var map = L.map('hospitalMap').setView([28.61, 77.22], 12);
    // L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    // hospitals.forEach(function (h) { L.marker([h.lat, h.lng]).addTo(map).bindPopup(h.name); });
  }
  void swapInRealMap;
})();

/* ==========================================================================
   HEALTH SAHAYAK — CHATBOT
   --------------------------------------------------------------------------
   This is a RULE-BASED demo assistant. It answers only from HS.data (the
   sample dataset) and does not call any external AI model. It is NOT
   connected to a real AI/API. To upgrade it later:
     1. Keep respond(text) as the single entry point used by the UI.
     2. Inside respond(), call your backend / LLM API instead of the
        keyword rules below, e.g.:
          return fetch('/api/assistant', {method:'POST', body: JSON.stringify({text})})
            .then(r => r.json()).then(data => ({ text: data.reply }));
     3. Everything else (mounting, rendering, quick replies) stays the same.
   ========================================================================== */
(function (global) {
  "use strict";

  var SUGGESTIONS = [
    "Find hospitals near me",
    "Which hospitals have emergency beds?",
    "Show available beds",
    "Find a cardiologist",
    "Show hospital occupancy",
    "Which hospital is closest?",
    "Show doctors available today"
  ];

  function fmt(n) { return n.toLocaleString ? n.toLocaleString("en-IN") : n; }

  /* ------------------------------------------------------------------ */
  /* Response engine — pure function of text -> { text, html }           */
  /* ------------------------------------------------------------------ */
  function respond(raw) {
    var text = (raw || "").toLowerCase().trim();
    var data = global.HS.data;

    function list(items) { return "<ul>" + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>"; }

    if (!text) {
      return { text: "Could you tell me a bit more? Try one of the suggestions below." };
    }

    // Nearest hospital
    if (/closest|nearest/.test(text)) {
      var nearest = data.findNearbyHospitals(1)[0];
      return {
        text: "The closest facility to your demo location is <b>" + nearest.name + "</b> (" +
          nearest.distanceKm + " km away), " + nearest.hours.toLowerCase() + "."
      };
    }

    // Find hospitals near me
    if (/hospitals? near|find.*hospital|nearby hospital/.test(text)) {
      var near = data.findNearbyHospitals(3);
      return {
        text: "Here are the 3 nearest hospitals in the demo dataset:" +
          list(near.map(function (h) {
            return "<b>" + h.name + "</b> — " + h.distanceKm + " km, " + h.beds.available + " beds available";
          }))
      };
    }

    // Emergency beds
    if (/emergency bed|er bed|trauma/.test(text)) {
      var er = data.getEmergencyBeds().filter(function (h) { return h.emergencyAvailable > 0; }).slice(0, 4);
      if (!er.length) return { text: "No hospitals currently show free emergency beds in the demo data. Please call 108 for ambulance dispatch." };
      return {
        text: "Hospitals with free emergency beds right now:" +
          list(er.map(function (h) { return "<b>" + h.hospitalName + "</b> — " + h.emergencyAvailable + "/" + h.emergencyTotal + " emergency beds, " + h.distanceKm + " km"; })) +
          "<br>Need one urgently? Open the <b>Emergency Beds</b> page."
      };
    }

    // Available beds (general)
    if (/available bed|free bed|open bed/.test(text)) {
      var overview = data.getOverview();
      return {
        text: "Across the network there are <b>" + fmt(overview.availableBeds) + "</b> beds currently available out of " +
          fmt(overview.totalBeds) + " total (" + overview.bedOccupancyRate + "% occupied). Check the <b>Bed Management</b> page to filter by hospital or ward."
      };
    }

    // Hospital occupancy
    if (/occupanc/.test(text)) {
      var ov = data.getOverview();
      return { text: "Network-wide bed occupancy is <b>" + ov.bedOccupancyRate + "%</b> (" + fmt(ov.occupiedBeds) + " of " + fmt(ov.totalBeds) + " beds occupied)." };
    }

    // Doctors available today
    if (/available today|doctors? available|on duty/.test(text)) {
      var docsToday = data.getDoctors({ availability: "Available Today" }).slice(0, 5);
      return {
        text: "Doctors available today (sample):" +
          list(docsToday.map(function (d) { return d.name + " — " + d.specialization + ", " + d.hospitalName; }))
      };
    }

    // Specialist search e.g. cardiologist, neurologist, pediatrician, etc.
    var specialistMatch = text.match(/find a ([a-z\s]+?)($|near|at|in)/) || text.match(/(cardiologist|neurologist|oncologist|pediatrician|orthopedic|dermatologist|physician|surgeon)/);
    if (specialistMatch) {
      var term = (specialistMatch[1] || specialistMatch[0]).trim();
      var found = data.getDoctors({ query: term }).slice(0, 5);
      if (!found.length) return { text: "I couldn't find a \"" + term + "\" in the demo roster. Try the Doctors directory to browse by department." };
      return {
        text: "Here's who matched \"" + term + "\":" +
          list(found.map(function (d) { return d.name + " — " + d.specialization + ", " + d.hospitalName + " (" + d.availability + ")"; }))
      };
    }

    // Total beds / patients / doctors quick stats
    if (/total (beds|patients|doctors|nurses)/.test(text)) {
      var o = data.getOverview();
      if (/beds/.test(text)) return { text: "Total network beds: <b>" + fmt(o.totalBeds) + "</b> (" + fmt(o.availableBeds) + " available)." };
      if (/patients/.test(text)) return { text: "Total patients recorded this year: <b>" + fmt(o.totalPatients) + "</b>." };
      if (/doctors/.test(text)) return { text: "Total doctors on the network: <b>" + fmt(o.totalDoctors) + "</b>." };
      if (/nurses/.test(text)) return { text: "Total nurses on the network: <b>" + fmt(o.totalNurses) + "</b>." };
    }

    // Greeting
    if (/^(hi|hello|hey|namaste)/.test(text)) {
      return { text: "Hi! I'm the Health Sahayak assistant. Ask me about hospitals, beds, doctors or occupancy — I can only answer from the demo dataset right now." };
    }

    // Fallback
    return {
      text: "I can help with hospitals, beds, doctors and occupancy from the demo dataset. Try: \"Find hospitals near me\" or \"Show available beds\"."
    };
  }

  /* ------------------------------------------------------------------ */
  /* Widget rendering                                                    */
  /* ------------------------------------------------------------------ */
  var WIDGET_HTML =
    '<button class="hs-chat-fab" id="hsChatFab" aria-label="Open Health Sahayak assistant" aria-expanded="false">' +
      '<i class="bi bi-chat-heart-fill"></i><span class="badge-dot"></span>' +
    '</button>' +
    '<div class="hs-chat-panel" id="hsChatPanel" role="dialog" aria-label="Health Sahayak assistant">' +
      '<div class="hs-chat-header">' +
        '<i class="bi bi-robot fs-5"></i>' +
        '<div><div class="title">Health Sahayak Assistant</div><div class="sub">Demo assistant · sample data only</div></div>' +
        '<button class="hs-chat-close" id="hsChatClose" aria-label="Close chat"><i class="bi bi-x-lg"></i></button>' +
      '</div>' +
      '<div class="hs-chat-body" id="hsChatBody"></div>' +
      '<div class="hs-chat-suggestions" id="hsChatSuggestions"></div>' +
      '<form class="hs-chat-input" id="hsChatForm">' +
        '<input type="text" id="hsChatInput" placeholder="Ask about hospitals, beds, doctors…" autocomplete="off" aria-label="Message">' +
        '<button type="submit" aria-label="Send"><i class="bi bi-send-fill"></i></button>' +
      '</form>' +
    '</div>';

  function buildSuggestions(container, onPick) {
    container.innerHTML = "";
    SUGGESTIONS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.addEventListener("click", function () { onPick(s); });
      container.appendChild(b);
    });
  }

  function appendMessage(body, who, html) {
    var el = document.createElement("div");
    el.className = "hs-msg " + who;
    el.innerHTML = html;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  function wireChatUI(root) {
    var body = root.querySelector("#hsChatBody");
    var form = root.querySelector("#hsChatForm");
    var input = root.querySelector("#hsChatInput");
    var suggestionsEl = root.querySelector("#hsChatSuggestions");

    appendMessage(body, "bot", "Hi, I'm your Health Sahayak assistant. I answer using the platform's demo dataset — try a suggestion below or type your own question.");
    buildSuggestions(suggestionsEl, function (s) { input.value = s; form.dispatchEvent(new Event("submit")); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = input.value.trim();
      if (!val) return;
      appendMessage(body, "user", val);
      input.value = "";
      setTimeout(function () {
        var res = respond(val);
        appendMessage(body, "bot", res.text);
      }, 260);
    });
  }

  function mount() {
    if (document.getElementById("hsChatFab")) return; // already mounted
    var wrap = document.createElement("div");
    wrap.innerHTML = WIDGET_HTML;
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

    var fab = document.getElementById("hsChatFab");
    var panel = document.getElementById("hsChatPanel");
    var closeBtn = document.getElementById("hsChatClose");

    wireChatUI(panel);

    function open() { panel.classList.add("is-open"); fab.setAttribute("aria-expanded", "true"); document.getElementById("hsChatInput").focus(); }
    function close() { panel.classList.remove("is-open"); fab.setAttribute("aria-expanded", "false"); }

    fab.addEventListener("click", function () {
      panel.classList.contains("is-open") ? close() : open();
    });
    closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    global.HS.chatbot.open = open;
    global.HS.chatbot.close = close;
  }

  // For the standalone full-page chatbot.html
  function mountFullPage(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML =
      '<div class="hs-chat-header rounded-top-4"><i class="bi bi-robot fs-5"></i>' +
      '<div><div class="title">Health Sahayak Assistant</div><div class="sub">Demo assistant · sample data only</div></div></div>' +
      '<div class="hs-chat-body" id="hsFullBody"></div>' +
      '<div class="hs-chat-suggestions" id="hsFullSuggestions"></div>' +
      '<form class="hs-chat-input" id="hsFullForm">' +
      '<input type="text" id="hsFullInput" placeholder="Ask about hospitals, beds, doctors…" autocomplete="off" aria-label="Message">' +
      '<button type="submit" aria-label="Send"><i class="bi bi-send-fill"></i></button></form>';
    var body = document.getElementById("hsFullBody");
    var form = document.getElementById("hsFullForm");
    var input = document.getElementById("hsFullInput");
    var suggestionsEl = document.getElementById("hsFullSuggestions");
    body.innerHTML = "";
    appendMessage(body, "bot", "Hi, I'm your Health Sahayak assistant. Ask me anything about hospitals, beds, doctors or occupancy.");
    buildSuggestions(suggestionsEl, function (s) { input.value = s; form.dispatchEvent(new Event("submit")); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = input.value.trim();
      if (!val) return;
      appendMessage(body, "user", val);
      input.value = "";
      setTimeout(function () { appendMessage(body, "bot", respond(val).text); }, 260);
    });
  }

  global.HS = global.HS || {};
  global.HS.chatbot = { mount: mount, mountFullPage: mountFullPage, respond: respond };
})(window);

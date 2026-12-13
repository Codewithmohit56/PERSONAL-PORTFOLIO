# Health Sahayak

**Health Sahayak** ("sahayak" is Hindi for *helper*) is a front-end demo of a
hospital-network management platform: hospital analytics, bed availability,
doctor discovery, an emergency-bed finder, and a rule-based AI-style chat
assistant, all in one place.

> **This is a demo project.** Every hospital, doctor, patient, and number in
> it is fictional sample data generated for this prototype. Nothing here
> represents a real hospital, a real person, or real medical information.

---

## 1. What's inside

| Area | Page(s) | What it shows |
|---|---|---|
| Home | `index.html` | Overview, quick actions, network snapshot |
| Hospital Overview | `dashboard.html` | Network-wide KPIs and 7 charts (patients, admissions/discharges, age, gender, ward occupancy, doctor experience, per-hospital occupancy) |
| Patient Insights | `patients.html` | Demographics + a filterable sample patient-record table |
| Staff Performance | `staff.html` | Doctors/nurses by department and experience, sample doctor cards |
| Finance Evaluation | `finance.html` | Revenue vs. expenses, department cost breakdown |
| Medical Efficiency | `efficiency.html` | Bed utilization, length of stay, discharge & doctor efficiency |
| Bed Management | `beds.html` | Bed-by-bed status grid (available/occupied/reserved/cleaning/maintenance), filters, detail modal |
| Find Hospitals | `hospitals.html` | Hospital locator with a placeholder map and filterable list |
| Hospital Details | `hospital-details.html` | Full profile for one hospital (`?id=`), rendered entirely client-side |
| Find Doctors | `doctors.html` | Searchable doctor directory |
| Emergency Bed Finder | `emergency.html` | Hospitals with free ER beds, sorted by availability & distance |
| AI Health Assistant | `chatbot.html` + floating widget on every page | Rule-based Q&A over the demo dataset |

The five analytics pages (Hospital Overview, Patient Insights, Staff
Performance, Finance Evaluation, Medical Efficiency) share a tab bar so you
can jump between them without going back to the nav.

---

## 2. Tech stack

- **HTML5 / CSS3** — one hand-written design system in `css/style.css`
  (custom properties for color/spacing/radius, no framework overrides beyond
  Bootstrap's grid & components)
- **Bootstrap 5.3** (CDN) — grid, offcanvas mobile menu, modal, dropdown
- **Bootstrap Icons 1.11** (CDN)
- **Chart.js 4.4** (CDN) — all charts
- **Vanilla JavaScript** — no build step, no framework, no TypeScript
- **Google Fonts** — Fraunces (headings) + Inter (body/UI)

Nothing is compiled or bundled. Every page is a static file you can open
directly or serve with any static file server.

---

## 3. Folder structure

```
health-sahayak/
├── index.html
├── dashboard.html
├── patients.html
├── staff.html
├── finance.html
├── efficiency.html
├── beds.html
├── hospitals.html
├── hospital-details.html
├── doctors.html
├── emergency.html
├── chatbot.html
├── css/
│   └── style.css
├── js/
│   ├── data.js              ← central demo dataset + data-access functions
│   ├── app.js                ← shared UI helpers (toasts, nav, search, params)
│   ├── chatbot.js             ← floating + full-page chat widget logic
│   ├── home.js, dashboard.js, patients.js, staff.js, finance.js,
│   │   efficiency.js, beds.js, hospitals.js, hospital-details.js,
│   │   doctors.js, emergency.js, chatbot-page.js
│   │                          ← one file per page, reads from HS.data/HS.ui
├── assets/
│   ├── images/                ← empty by design, see "Why no photos" below
│   └── icons/
└── README.md
```

---

## 4. Running it locally

No install, no build. From inside the `health-sahayak/` folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/index.html`. (A plain double-click on
`index.html` also works for browsing, but a local server is safer for the
`fetch`-style relative links between pages and for the query-string-driven
`hospital-details.html`.)

---

## 5. The central dataset — `js/data.js`

Every page reads through one file, `js/data.js`, which exposes a single
`window.HS.data` object with these functions:

```
getDepartments()
getHospitals(filters)          getHospitalById(id)     findNearbyHospitals(limit)
getDoctors(filters)             getDoctorById(id)
getBeds(filters)                 getEmergencyBeds()      updateBedAvailability(bedId, status, patientInfo)
getPatientRecords(filters)
getOverview()  getFinance()  getEfficiency()  getStaffPerformance()
getStaffCounts()  getPatientsByDepartment()  getAppointments()
```

All data is generated with a **seeded random number generator**, so the
numbers are stable across reloads (they won't reshuffle every time you
refresh the page) but are clearly synthetic — every hospital, doctor and
patient name is fictional.

### How to connect a real backend later

Nothing outside `data.js` needs to change. Keep the function names and the
shape of what they return the same, and replace each function body with a
`fetch()` call to a REST API, a GraphQL query, a WebSocket subscription, or
a Firebase/Firestore read. For example:

```js
// Before (demo):
function getHospitals(filters) { return hospitals.filter(/* ... */); }

// After (real API):
async function getHospitals(filters) {
  const res = await fetch("/api/hospitals?" + new URLSearchParams(filters));
  return res.json();
}
```

Every page (`dashboard.js`, `beds.js`, `hospitals.js`, `chatbot.js`, etc.)
calls these functions the same way regardless of what's behind them.

---

## 6. The map — placeholder by design

`hospitals.html` and `hospital-details.html` show hospital locations on a
styled div with percentage-positioned pins (`hospital.x` / `hospital.y`,
0–100). This is **explicitly a placeholder**, not a real map — there is no
claim of live GPS or real-time tracking anywhere in the code or copy.

Each hospital record also carries real-looking `lat` / `lng` fields so the
placeholder can be swapped for an actual map without changing the data
model. `js/hospitals.js` ends with a commented-out `swapInRealMap()`
function showing exactly what that swap looks like with
[Leaflet](https://leafletjs.com/) + OpenStreetMap tiles:

```js
var map = L.map('hospitalMap').setView([28.61, 77.22], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
hospitals.forEach(function (h) {
  L.marker([h.lat, h.lng]).addTo(map).bindPopup(h.name);
});
```

Everything else on the page (filters, the hospital list, click-to-highlight)
already operates on hospital objects, not on pixel coordinates, so it needs
no changes when the real map goes in.

---

## 7. The chatbot — rule-based by design

The floating chat widget (bottom-right on every page) and the full-page
`chatbot.html` both run on the same engine in `js/chatbot.js`. It is a
**keyword/pattern matcher over the demo dataset** — it is not connected to
any real AI model, and the UI says so explicitly ("Rule-based demo · not
connected to a real AI model").

It can answer things like:
- "What's the closest hospital?"
- "Find emergency beds"
- "Are there any available beds?"
- "What's the occupancy at Green Valley General?"
- "Find me a cardiologist"
- "How many doctors are on the network?"

### How to connect a real model later

Replace the body of `respond(text)` in `chatbot.js` with a call to your LLM
API of choice, optionally still grounding the answer in `HS.data` (e.g. by
passing relevant hospital/bed/doctor records as context). The `mount()` /
`mountFullPage()` / `open()` / `close()` widget plumbing around it does not
need to change.

---

## 8. Why there are no stock photos

The four reference screenshots this project is based on use a photographed
doctor, colored circular icon badges, and a teal-and-navy dashboard theme.
To keep this build 100% original (no risk of reusing anyone else's imagery)
and to keep the file size small and dependency-free, this build uses:

- an abstract, illustrated "product glimpse" panel on the homepage instead
  of a photo hero,
- Bootstrap Icons (line-style, single color) instead of photo/badge icons,
- CSS-drawn avatars (colored initials) instead of headshot photos for
  doctors.

`assets/images/` and `assets/icons/` are kept as empty folders in case you
want to drop in real photography later — nothing in the code assumes they
contain files.

---

## 9. Accessibility & UX notes

- All interactive controls (filters, buttons, bed cards, map pins) are
  reachable by keyboard and carry `aria-label` / `role` attributes where
  appropriate.
- Every list/grid/table has an explicit **empty state** (e.g. "No beds
  match these filters") rather than showing nothing.
- The hospital-details page shows **loading skeletons** before content is
  rendered, and an explicit **not-found state** for an invalid `?id=`.
- Toasts confirm actions like "Filters reset."
- `prefers-reduced-motion` is respected — the one hero fade-in is skipped
  for users who've asked for reduced motion.

---

## 10. Known limitations (demo scope)

- The individual patient/bed records (26 sample patients, ~900 individual
  beds) are a **representative sample**, generated to match the network's
  aggregate totals — they are not 4,020 individually hand-authored patient
  rows.
- `getAppointments()` returns a small, fixed, network-wide sample; it is not
  filtered per hospital (there's no `hospitalId` on the sample appointment
  records), so the "Sample Care Schedule" section on
  `hospital-details.html` is labeled as demo data rather than implying it
  belongs to that specific hospital.
- `updateBedAvailability()` exists and works (it mutates the in-memory bed
  array), but no page currently calls it to actually change a bed's status
  — it's there, tested, and ready for a future "admit / discharge" action
  to be wired up.

---

## 11. Credits

Built with [Bootstrap 5](https://getbootstrap.com/),
[Bootstrap Icons](https://icons.getbootstrap.com/), and
[Chart.js](https://www.chartjs.org/). Fonts via
[Google Fonts](https://fonts.google.com/) (Fraunces, Inter).

Built for portfolio / academic demonstration purposes.

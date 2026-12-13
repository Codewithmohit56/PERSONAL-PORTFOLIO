/* ==========================================================================
   HEALTH SAHAYAK — DEMO DATA LAYER
   --------------------------------------------------------------------------
   Everything in this file is SAMPLE / DEMO data for a frontend prototype.
   No values here represent a real hospital, doctor or patient.

   ARCHITECTURE NOTE FOR FUTURE INTEGRATION
   Every read in the app goes through the functions at the bottom of this
   file (getHospitals, getDoctors, getBeds, getEmergencyBeds,
   updateBedAvailability, findNearbyHospitals, ...). To connect a real
   backend later, keep the function names and return shapes the same and
   replace the body of each function with a fetch() to your REST API,
   a WebSocket subscription, or a Firebase/Firestore read — the rest of
   the app (dashboard.js, beds.js, hospitals.js, chatbot.js, etc.) does not
   need to change.
   ========================================================================== */

(function (global) {
  "use strict";

  /* ---------------------------------------------------------------------
     0. Small seeded random helper (keeps demo data stable between loads)
     --------------------------------------------------------------------- */
  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = mulberry32(20260927);
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
  function randInt(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }

  /* ---------------------------------------------------------------------
     1. DEPARTMENTS
     --------------------------------------------------------------------- */
  var departments = [
    { id: "cardiology", name: "Cardiology", icon: "bi-heart-pulse", blurb: "Heart & vascular care" },
    { id: "neurology", name: "Neurology", icon: "bi-cpu", blurb: "Brain, spine & nerve care" },
    { id: "oncology", name: "Oncology", icon: "bi-radioactive", blurb: "Cancer diagnosis & treatment" },
    { id: "general-medicine", name: "General Medicine", icon: "bi-clipboard2-pulse", blurb: "Primary & internal medicine" },
    { id: "orthopedics", name: "Orthopedics", icon: "bi-bandaid", blurb: "Bone, joint & spine care" },
    { id: "pediatrics", name: "Pediatrics", icon: "bi-emoji-smile", blurb: "Child & infant care" },
    { id: "emergency-medicine", name: "Emergency Medicine", icon: "bi-lightning-charge", blurb: "Trauma & acute emergency care" },
    { id: "dermatology", name: "Dermatology", icon: "bi-droplet-half", blurb: "Skin & cosmetic care" }
  ];

  /* ---------------------------------------------------------------------
     2. HOSPITALS  (network-wide, fictional demo entities)
     --------------------------------------------------------------------- */
  var hospitals = [
    {
      id: "gvgh",
      name: "Green Valley General Hospital",
      tagline: "Flagship multi-specialty campus",
      address: "Sector 12, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 1200",
      distanceKm: 2.3,
      lat: 28.612, lng: 77.229, x: 46, y: 40,
      status: "open", hours: "Open 24/7",
      departments: ["cardiology", "neurology", "oncology", "general-medicine", "orthopedics", "pediatrics"],
      beds: { total: 320, occupied: 246, reserved: 14, cleaning: 9, maintenance: 5 },
      emergency: { total: 20, available: 6 },
      doctorsAvailable: 27,
      rating: 4.6
    },
    {
      id: "smh",
      name: "Sunrise Multispecialty Hospital",
      tagline: "Advanced surgical & diagnostic centre",
      address: "Cedar Road, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 3300",
      distanceKm: 4.1,
      lat: 28.634, lng: 77.201, x: 27, y: 22,
      status: "open", hours: "Open 24/7",
      departments: ["cardiology", "orthopedics", "general-medicine", "dermatology"],
      beds: { total: 180, occupied: 132, reserved: 8, cleaning: 5, maintenance: 3 },
      emergency: { total: 12, available: 3 },
      doctorsAvailable: 16,
      rating: 4.4
    },
    {
      id: "chmc",
      name: "Cedar Heights Medical Center",
      tagline: "Neuroscience & oncology institute",
      address: "Cedar Heights, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 5500",
      distanceKm: 5.6,
      lat: 28.647, lng: 77.256, x: 68, y: 16,
      status: "open", hours: "OPD: 8:00 AM – 8:00 PM",
      departments: ["neurology", "oncology", "pediatrics"],
      beds: { total: 150, occupied: 98, reserved: 6, cleaning: 4, maintenance: 2 },
      emergency: { total: 10, available: 5 },
      doctorsAvailable: 13,
      rating: 4.5
    },
    {
      id: "rch",
      name: "Riverside Community Hospital",
      tagline: "Community-focused general care",
      address: "Riverside Avenue, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 7700",
      distanceKm: 3.2,
      lat: 28.598, lng: 77.245, x: 58, y: 62,
      status: "open", hours: "OPD: 7:00 AM – 10:00 PM",
      departments: ["general-medicine", "orthopedics"],
      beds: { total: 100, occupied: 81, reserved: 4, cleaning: 3, maintenance: 1 },
      emergency: { total: 6, available: 1 },
      doctorsAvailable: 8,
      rating: 4.1
    },
    {
      id: "lch",
      name: "Lakeside Children's Hospital",
      tagline: "Dedicated pediatric care campus",
      address: "Lakeside Park, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 9900",
      distanceKm: 6.8,
      lat: 28.589, lng: 77.191, x: 16, y: 70,
      status: "open", hours: "OPD: 8:00 AM – 9:00 PM",
      departments: ["pediatrics", "general-medicine"],
      beds: { total: 90, occupied: 58, reserved: 5, cleaning: 3, maintenance: 2 },
      emergency: { total: 8, available: 4 },
      doctorsAvailable: 9,
      rating: 4.7
    },
    {
      id: "metc",
      name: "Metro Emergency & Trauma Center",
      tagline: "Dedicated trauma & critical care",
      address: "Metro Junction, Green Valley",
      city: "Green Valley",
      phone: "+91 11 4000 1080",
      distanceKm: 1.5,
      lat: 28.621, lng: 77.214, x: 38, y: 52,
      status: "open", hours: "Open 24/7 · Trauma Center",
      departments: ["emergency-medicine", "orthopedics", "general-medicine"],
      beds: { total: 60, occupied: 45, reserved: 3, cleaning: 2, maintenance: 1 },
      emergency: { total: 25, available: 9 },
      doctorsAvailable: 11,
      rating: 4.3
    }
  ];

  hospitals.forEach(function (h) {
    var b = h.beds;
    b.available = b.total - b.occupied - b.reserved - b.cleaning - b.maintenance;
    h.occupancyRate = +((b.occupied / b.total) * 100).toFixed(1);
  });

  /* ---------------------------------------------------------------------
     3. DOCTORS  (representative sample roster — not the full staff count)
     --------------------------------------------------------------------- */
  var firstNames = ["Aarav", "Priya", "Rohan", "Ananya", "Vikram", "Isha", "Karan", "Meera",
    "Arjun", "Divya", "Nikhil", "Sneha", "Rahul", "Pooja", "Aditya", "Kavya",
    "Sanjay", "Neha", "Manish", "Ritu", "Suresh", "Anjali", "Varun", "Leela"];
  var lastNames = ["Sharma", "Verma", "Kapoor", "Iyer", "Nair", "Gupta", "Malhotra", "Chatterjee",
    "Reddy", "Bhatt", "Joshi", "Menon", "Rao", "Bose", "Khanna", "Mehta"];

  var doctorSeed = [
    ["cardiology", "Cardiologist"], ["cardiology", "Interventional Cardiologist"],
    ["neurology", "Neurologist"], ["neurology", "Neurosurgeon"],
    ["oncology", "Oncologist"], ["oncology", "Radiation Oncologist"],
    ["general-medicine", "General Physician"], ["general-medicine", "Internal Medicine Specialist"],
    ["orthopedics", "Orthopedic Surgeon"], ["orthopedics", "Sports Medicine Specialist"],
    ["pediatrics", "Pediatrician"], ["pediatrics", "Pediatric Surgeon"],
    ["emergency-medicine", "Emergency Medicine Physician"], ["emergency-medicine", "Trauma Surgeon"],
    ["dermatology", "Dermatologist"]
  ];

  var availabilityStates = ["Available Today", "Available Today", "In Consultation", "In Surgery", "Off Duty", "On Leave"];

  var doctors = [];
  (function buildDoctors() {
    var id = 1;
    hospitals.forEach(function (h) {
      h.departments.forEach(function (deptId) {
        var seeds = doctorSeed.filter(function (s) { return s[0] === deptId; });
        var count = deptId === "general-medicine" ? 3 : 2;
        for (var i = 0; i < count; i++) {
          var seed = seeds[i % seeds.length];
          var name = "Dr. " + pick(firstNames) + " " + pick(lastNames);
          var avail = pick(availabilityStates);
          doctors.push({
            id: "doc-" + (id++),
            name: name,
            specialization: seed[1],
            departmentId: deptId,
            hospitalId: h.id,
            hospitalName: h.name,
            experienceYears: randInt(2, 28),
            availability: avail,
            consultationStatus: avail === "Available Today" ? "Accepting walk-ins & appointments"
              : avail === "In Consultation" ? "With a patient — next slot in ~20 min"
              : avail === "In Surgery" ? "In the OT — unavailable for consultation"
              : avail === "Off Duty" ? "Off duty today"
              : "On leave — back next week",
            location: h.city
          });
        }
      });
    });
  })();

  /* ---------------------------------------------------------------------
     4. HOSPITAL OVERVIEW — network-wide aggregate analytics
     --------------------------------------------------------------------- */
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var admissionsByMonth = [298, 245, 312, 287, 330, 305, 340, 355, 368, 372, 398, 410];
  var dischargesByMonth = [210, 230, 260, 270, 300, 295, 320, 330, 345, 360, 370, 400];
  var totalPatients = admissionsByMonth.reduce(function (a, b) { return a + b; }, 0);
  var totalDischarges = dischargesByMonth.reduce(function (a, b) { return a + b; }, 0);

  var totalBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.total; }, 0);
  var occupiedBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.occupied; }, 0);
  var availableBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.available; }, 0);
  var reservedBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.reserved; }, 0);
  var cleaningBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.cleaning; }, 0);
  var maintenanceBedsNetwork = hospitals.reduce(function (s, h) { return s + h.beds.maintenance; }, 0);
  var emergencyTotalNetwork = hospitals.reduce(function (s, h) { return s + h.emergency.total; }, 0);
  var emergencyAvailableNetwork = hospitals.reduce(function (s, h) { return s + h.emergency.available; }, 0);

  var staffCounts = {
    totalDoctors: 135,
    totalNurses: 198,
    byDepartment: {
      "cardiology": { doctors: 22, nurses: 32 },
      "neurology": { doctors: 18, nurses: 26 },
      "oncology": { doctors: 15, nurses: 22 },
      "general-medicine": { doctors: 30, nurses: 44 },
      "orthopedics": { doctors: 20, nurses: 29 },
      "pediatrics": { doctors: 15, nurses: 22 },
      "emergency-medicine": { doctors: 10, nurses: 15 },
      "dermatology": { doctors: 5, nurses: 8 }
    },
    byExperience: [
      { band: "0–5 yrs", count: 34 },
      { band: "6–10 yrs", count: 28 },
      { band: "11–15 yrs", count: 26 },
      { band: "16–20 yrs", count: 22 },
      { band: "20+ yrs", count: 25 }
    ]
  };

  var patientsByDepartment = {
    "cardiology": 620, "neurology": 480, "oncology": 410, "general-medicine": 980,
    "orthopedics": 560, "pediatrics": 540, "emergency-medicine": 300, "dermatology": 130
  };

  var overview = {
    totalPatients: totalPatients,
    totalDoctors: staffCounts.totalDoctors,
    totalNurses: staffCounts.totalNurses,
    totalBeds: totalBedsNetwork,
    availableBeds: availableBedsNetwork,
    occupiedBeds: occupiedBedsNetwork,
    reservedBeds: reservedBedsNetwork,
    cleaningBeds: cleaningBedsNetwork,
    maintenanceBeds: maintenanceBedsNetwork,
    bedOccupancyRate: +((occupiedBedsNetwork / totalBedsNetwork) * 100).toFixed(1),
    bedToPatientRatio: +(totalBedsNetwork / totalPatients).toFixed(2),
    avgPatientStayDays: 9.4,
    genderSplit: { female: 1890, male: 2130 },
    admissionsByMonth: admissionsByMonth,
    dischargesByMonth: dischargesByMonth,
    months: months,
    ageGroups: [
      { label: "0–18", count: 430 },
      { label: "19–30", count: 990 },
      { label: "31–45", count: 760 },
      { label: "46–60", count: 870 },
      { label: "61–75", count: 750 },
      { label: "76–90", count: 220 }
    ],
    occupiedBedsByWard: [
      { label: "General", count: 340 },
      { label: "ICU", count: 210 },
      { label: "Private", count: 110 }
    ]
  };

  /* ---------------------------------------------------------------------
     5. FINANCE
     --------------------------------------------------------------------- */
  var revenueByMonth = [42, 38, 45, 41, 48, 44, 50, 52, 55, 57, 60, 63];
  var expensesByMonth = [30, 28, 31, 29, 33, 31, 34, 35, 37, 38, 40, 42];
  var totalRevenue = revenueByMonth.reduce(function (a, b) { return a + b; }, 0);
  var totalExpenses = expensesByMonth.reduce(function (a, b) { return a + b; }, 0);

  var finance = {
    currency: "₹ Lakhs",
    revenueByMonth: revenueByMonth,
    expensesByMonth: expensesByMonth,
    totalRevenue: totalRevenue,
    totalExpenses: totalExpenses,
    netIncome: +(totalRevenue - totalExpenses).toFixed(1),
    costPerPatient: Math.round((totalExpenses * 100000) / totalPatients),
    departmentCosts: [
      { department: "General Medicine", cost: 95 },
      { department: "Cardiology", cost: 70 },
      { department: "Orthopedics", cost: 58 },
      { department: "Oncology", cost: 55 },
      { department: "Neurology", cost: 48 },
      { department: "Pediatrics", cost: 42 },
      { department: "Emergency Medicine", cost: 30 },
      { department: "Dermatology", cost: 10 }
    ]
  };

  /* ---------------------------------------------------------------------
     6. MEDICAL EFFICIENCY
     --------------------------------------------------------------------- */
  var efficiency = {
    bedUtilization: overview.bedOccupancyRate,
    avgLengthOfStay: overview.avgPatientStayDays,
    dischargeEfficiency: +((totalDischarges / totalPatients) * 100).toFixed(1),
    doctorUtilization: 84,
    occupancyTrendByMonth: [65, 66, 67, 68, 69, 70, 70, 71, 72, 72, 73, 73],
    departmentEfficiency: [
      { department: "Pediatrics", score: 93 },
      { department: "General Medicine", score: 91 },
      { department: "Dermatology", score: 90 },
      { department: "Cardiology", score: 88 },
      { department: "Orthopedics", score: 85 },
      { department: "Neurology", score: 82 },
      { department: "Oncology", score: 79 },
      { department: "Emergency Medicine", score: 76 }
    ]
  };

  /* ---------------------------------------------------------------------
     7. STAFF PERFORMANCE (department staffing table)
     --------------------------------------------------------------------- */
  var staffPerformance = departments.map(function (d) {
    var s = staffCounts.byDepartment[d.id] || { doctors: 0, nurses: 0 };
    var patients = patientsByDepartment[d.id] || 0;
    return {
      department: d.name,
      doctors: s.doctors,
      nurses: s.nurses,
      patients: patients,
      patientToDoctorRatio: s.doctors ? +(patients / s.doctors).toFixed(1) : 0
    };
  });

  /* ---------------------------------------------------------------------
     8. PATIENT RECORDS (sample table — not the full 4,020 patient set)
     --------------------------------------------------------------------- */
  var wards = ["General", "ICU", "Private"];
  var admissionTypes = ["Emergency", "Elective", "OPD Referral", "Transfer"];
  var patientFirst = ["Michael", "Steve", "James", "Cindy", "Maria", "Robert", "Fatima", "Arjun",
    "Sara", "David", "Liu", "Emma", "Noah", "Olivia", "Ethan", "Ava", "Kabir", "Zara", "Wei", "Grace"];
  var patientLast = ["Scott", "Smith", "Love", "Garcia", "Johnson", "Khan", "Mehta", "Brown",
    "Chen", "Patel", "Wilson", "Das", "Ali", "Kaur", "Fernandes", "Rao"];

  var patientRecords = [];
  (function buildPatients() {
    for (var i = 0; i < 26; i++) {
      var dept = pick(departments);
      var candidates = hospitals.filter(function (h) { return h.departments.indexOf(dept.id) !== -1; });
      var hosp = pick(candidates.length ? candidates : hospitals);
      var doctorsInDept = doctors.filter(function (d) { return d.departmentId === dept.id && d.hospitalId === hosp.id; });
      var day = randInt(1, 28);
      patientRecords.push({
        id: "PT-" + (1000 + i),
        name: pick(patientFirst) + " " + pick(patientLast),
        age: randInt(1, 90),
        sex: pick(["Male", "Female"]),
        department: dept.name,
        departmentId: dept.id,
        ward: pick(wards),
        admissionType: pick(admissionTypes),
        admissionDate: "2026-" + String(randInt(1, 9)).padStart(2, "0") + "-" + String(day).padStart(2, "0"),
        hospital: hosp.name,
        doctor: doctorsInDept.length ? pick(doctorsInDept).name : "Unassigned",
        status: rand() > 0.3 ? "Admitted" : "Discharged"
      });
    }
  })();

  /* ---------------------------------------------------------------------
     9. BEDS  (individual bed-level records, generated per hospital)
     --------------------------------------------------------------------- */
  var bedTypes = ["Standard", "Electric", "Isolation"];
  var beds = [];
  (function buildBeds() {
    hospitals.forEach(function (h) {
      var counts = { occupied: h.beds.occupied, reserved: h.beds.reserved, cleaning: h.beds.cleaning,
        maintenance: h.beds.maintenance, available: h.beds.available };
      var statusPool = [];
      Object.keys(counts).forEach(function (status) {
        for (var i = 0; i < counts[status]; i++) statusPool.push(status);
      });
      for (var i = statusPool.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = statusPool[i]; statusPool[i] = statusPool[j]; statusPool[j] = tmp;
      }
      var deptCycle = h.departments.slice();
      statusPool.forEach(function (status, idx) {
        var dept = deptCycle[idx % deptCycle.length];
        var ward = idx % 10 < 5 ? "General" : (idx % 10 < 8 ? "ICU" : "Private");
        var occupiedLike = (status === "occupied" || status === "reserved");
        var bed = {
          id: h.id.toUpperCase() + "-" + dept.slice(0, 4).toUpperCase() + "-" + String(idx + 1).padStart(3, "0"),
          hospitalId: h.id,
          hospitalName: h.name,
          departmentId: dept,
          ward: ward,
          bedType: pick(bedTypes),
          status: status,
          patient: occupiedLike ? {
            name: pick(patientFirst) + " " + pick(patientLast),
            age: randInt(1, 92),
            sex: pick(["Male", "Female"]),
            admissionDate: "2026-" + String(randInt(1, 9)).padStart(2, "0") + "-" + String(randInt(1, 28)).padStart(2, "0")
          } : null
        };
        beds.push(bed);
      });
    });
  })();

  /* ---------------------------------------------------------------------
     10. APPOINTMENTS / SCHEDULE SAMPLES
     --------------------------------------------------------------------- */
  var appointments = [
    { id: "AP-01", patient: "Andrien Bertrand", doctor: "Dr. Anastasia Lindsey", type: "Physiotherapy", date: "2026-10-07", time: "08:00 AM" },
    { id: "AP-02", patient: "Andrien Bertrand", doctor: "Dr. Minerva Tingey", type: "Medical Checkup", date: "2026-10-08", time: "09:30 AM" },
    { id: "AP-03", patient: "Sara Khan", doctor: "Dr. Priya Verma", type: "Follow-up Consultation", date: "2026-10-09", time: "11:00 AM" },
    { id: "AP-04", patient: "Noah Wilson", doctor: "Dr. Karan Nair", type: "Cardiac Screening", date: "2026-10-10", time: "02:00 PM" }
  ];

  /* ---------------------------------------------------------------------
     11. PUBLIC DATA-ACCESS FUNCTIONS
     --------------------------------------------------------------------- */
  function getDepartments() { return departments.slice(); }

  function getHospitals(filters) {
    filters = filters || {};
    return hospitals.filter(function (h) {
      if (filters.query) {
        var q = filters.query.toLowerCase();
        if (h.name.toLowerCase().indexOf(q) === -1 && h.address.toLowerCase().indexOf(q) === -1) return false;
      }
      if (filters.departmentId && h.departments.indexOf(filters.departmentId) === -1) return false;
      if (filters.emergencyOnly && h.emergency.available <= 0) return false;
      if (filters.openOnly && h.status !== "open") return false;
      return true;
    }).sort(function (a, b) { return a.distanceKm - b.distanceKm; });
  }

  function getHospitalById(id) {
    return hospitals.filter(function (h) { return h.id === id; })[0] || null;
  }

  function findNearbyHospitals(limit) {
    return hospitals.slice().sort(function (a, b) { return a.distanceKm - b.distanceKm; }).slice(0, limit || hospitals.length);
  }

  function getDoctors(filters) {
    filters = filters || {};
    return doctors.filter(function (d) {
      if (filters.query) {
        var q = filters.query.toLowerCase();
        if (d.name.toLowerCase().indexOf(q) === -1 && d.specialization.toLowerCase().indexOf(q) === -1) return false;
      }
      if (filters.departmentId && d.departmentId !== filters.departmentId) return false;
      if (filters.hospitalId && d.hospitalId !== filters.hospitalId) return false;
      if (filters.availability && d.availability !== filters.availability) return false;
      return true;
    });
  }

  function getDoctorById(id) {
    return doctors.filter(function (d) { return d.id === id; })[0] || null;
  }

  function getBeds(filters) {
    filters = filters || {};
    return beds.filter(function (b) {
      if (filters.hospitalId && b.hospitalId !== filters.hospitalId) return false;
      if (filters.departmentId && b.departmentId !== filters.departmentId) return false;
      if (filters.ward && b.ward !== filters.ward) return false;
      if (filters.bedType && b.bedType !== filters.bedType) return false;
      if (filters.status && b.status !== filters.status) return false;
      if (filters.query) {
        var q = filters.query.toLowerCase();
        var hay = b.id.toLowerCase() + " " + (b.patient ? b.patient.name.toLowerCase() : "");
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function getEmergencyBeds() {
    return hospitals.map(function (h) {
      return {
        hospitalId: h.id, hospitalName: h.name, address: h.address, distanceKm: h.distanceKm,
        status: h.status, hours: h.hours, phone: h.phone,
        emergencyTotal: h.emergency.total, emergencyAvailable: h.emergency.available
      };
    }).sort(function (a, b) { return b.emergencyAvailable - a.emergencyAvailable || a.distanceKm - b.distanceKm; });
  }

  function updateBedAvailability(bedId, newStatus, patientInfo) {
    var bed = beds.filter(function (b) { return b.id === bedId; })[0];
    if (!bed) return null;
    bed.status = newStatus;
    bed.patient = (newStatus === "occupied" || newStatus === "reserved") ? (patientInfo || bed.patient) : null;
    return bed;
  }

  function getPatientRecords(filters) {
    filters = filters || {};
    return patientRecords.filter(function (p) {
      if (filters.departmentId && p.departmentId !== filters.departmentId) return false;
      if (filters.ward && p.ward !== filters.ward) return false;
      if (filters.admissionType && p.admissionType !== filters.admissionType) return false;
      if (filters.month) {
        var m = p.admissionDate.split("-")[1];
        if (m !== filters.month) return false;
      }
      return true;
    });
  }

  function getOverview() { return overview; }
  function getFinance() { return finance; }
  function getEfficiency() { return efficiency; }
  function getStaffPerformance() { return staffPerformance; }
  function getStaffCounts() { return staffCounts; }
  function getPatientsByDepartment() { return patientsByDepartment; }
  function getAppointments() { return appointments; }

  global.HS = global.HS || {};
  global.HS.data = {
    isDemo: true,
    getDepartments: getDepartments,
    getHospitals: getHospitals,
    getHospitalById: getHospitalById,
    findNearbyHospitals: findNearbyHospitals,
    getDoctors: getDoctors,
    getDoctorById: getDoctorById,
    getBeds: getBeds,
    getEmergencyBeds: getEmergencyBeds,
    updateBedAvailability: updateBedAvailability,
    getPatientRecords: getPatientRecords,
    getOverview: getOverview,
    getFinance: getFinance,
    getEfficiency: getEfficiency,
    getStaffPerformance: getStaffPerformance,
    getStaffCounts: getStaffCounts,
    getPatientsByDepartment: getPatientsByDepartment,
    getAppointments: getAppointments
  };
})(window);

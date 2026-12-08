function getSidebarCollapsedState() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return false;
  return sidebar.classList.contains("is-collapsed");
}

function readSavedSidebarState() {
  try {
    const saved = localStorage.getItem("tungkopcare_sidebar_collapsed");
    if (saved === "true") return true;
    if (saved === "false") return false;
  } catch (_) {}
  return null;
}

function saveSidebarCollapsedState(isCollapsed) {
  try {
    localStorage.setItem("tungkopcare_sidebar_collapsed", String(Boolean(isCollapsed)));
  } catch (_) {}
}

function setSidebarTransitionDisabled(disabled) {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;
  sidebar.classList.toggle("no-sidebar-transition", Boolean(disabled));
}

function initSidebarIconStates() {
  document.querySelectorAll(".sidebar-nav .nav-link[data-icon-base]").forEach((link) => {
    const img = link.querySelector(".nav-icon");
    if (!img) return;

    const baseSrc = `../images/${link.dataset.iconBase}.svg`;
    const selectSrc = `../images/${link.dataset.iconSelect}.svg`;

    const setIcon = (isSelected) => {
      img.src = isSelected ? selectSrc : baseSrc;
    };

    setIcon(link.classList.contains("active"));

    link.addEventListener("pointerdown", () => setIcon(true));

    const resetIfInactive = () => setIcon(link.classList.contains("active"));
    link.addEventListener("pointerup", resetIfInactive);
    link.addEventListener("pointerleave", resetIfInactive);
    link.addEventListener("pointercancel", resetIfInactive);
  });
}

function initSidebarCollapse() {
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("sidebarToggleBtn");
  if (!sidebar || !toggleBtn) return;

  const isMobile = () => window.innerWidth <= 991.98;

  const applyWithoutAnimation = (collapsed) => {
    setSidebarTransitionDisabled(true);
    sidebar.classList.toggle("is-collapsed", collapsed);
    void sidebar.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSidebarTransitionDisabled(false);
      });
    });
  };

  const savedState = readSavedSidebarState();
  const initialCollapsed =
    savedState !== null
      ? savedState
      : sidebar.dataset.sidebarInitial === "closed" || sidebar.classList.contains("is-collapsed");

  if (!isMobile()) {
    applyWithoutAnimation(initialCollapsed);
    saveSidebarCollapsedState(initialCollapsed);
  } else {
    applyWithoutAnimation(false);
  }

  toggleBtn.addEventListener("click", () => {
    setSidebarTransitionDisabled(false);
    if (isMobile()) {
      sidebar.classList.toggle("is-collapsed");
      return;
    }
    const nextCollapsed = !sidebar.classList.contains("is-collapsed");
    sidebar.classList.toggle("is-collapsed", nextCollapsed);
    saveSidebarCollapsedState(nextCollapsed);
  });

  window.addEventListener("resize", () => {
    if (isMobile()) {
      applyWithoutAnimation(false);
    } else {
      const currentSaved = readSavedSidebarState();
      applyWithoutAnimation(currentSaved !== null ? currentSaved : getSidebarCollapsedState());
    }
  });
}

function initPageLeaveAnimation() {
  const mainContent = document.querySelector(".main-content");
  if (!mainContent) return;

  document.querySelectorAll(".sidebar-nav .nav-link[href]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      e.preventDefault();

      const targetFile = href.split("/").pop();
      const currentFile = window.location.pathname.split("/").pop();
      if (targetFile === currentFile) return;

      if (window.innerWidth > 991.98) {
        saveSidebarCollapsedState(getSidebarCollapsedState());
      }

      setSidebarTransitionDisabled(true);
      mainContent.classList.remove("is-page-entering");
      mainContent.classList.add("is-page-leaving");
      setTimeout(() => { window.location.href = href; }, 140);
    });
  });

  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    setSidebarTransitionDisabled(false);
    mainContent.classList.remove("is-page-leaving", "is-page-entering");
    void mainContent.offsetWidth;
    mainContent.classList.add("is-page-entering");
  });
}

const PUROKS = [
  "ACACIA: Katambak",
  "ACACIA: Lipti",
  "ACACIA: Tala-tala",
  "BANTAYAN: Blue Marlin",
  "BANTAYAN: Bangus",
  "BANTAYAN: Lapu-lapu",
  "HESPERANIAN: Solid 1",
  "HESPERANIAN: Solid 2",
  "MIDORI",
  "NAZARETH: Tangigue",
  "NAZARETH: Tamban",
  "SOUTH: Tulingan",
  "SOUTH: Bolinao",
  "TULILIK: Mamsa",
  "TULILIK: Maya-maya"
];

const PATIENTS_STORAGE_KEY = "tungkopcare_patients_v1";

const IMMUNIZATION_ROWS = [
  {
    bakuna: "BCG",
    doses: [{ badge: "1", schedule: "At birth" }],
    datesCount: 1
  },
  {
    bakuna: "Hepatitis B",
    doses: [{ badge: "1", schedule: "At birth" }],
    datesCount: 1
  },
  {
    bakuna: "Pentavalent (DPT-HepB-HiB)",
    doses: [
      { badge: "1", schedule: "6 wks" },
      { badge: "2", schedule: "10 wks" },
      { badge: "3", schedule: "14 wks" }
    ],
    datesCount: 3
  },
  {
    bakuna: "Oral Polio Vaccine (OPV)",
    doses: [
      { badge: "1", schedule: "6 wks" },
      { badge: "2", schedule: "10 wks" },
      { badge: "3", schedule: "14 wks" }
    ],
    datesCount: 3
  },
  {
    bakuna: "Inactivated Polio Vaccine (IPV)",
    doses: [
      { badge: "1", schedule: "14 wks" },
      { badge: "2", schedule: "9 mos" }
    ],
    datesCount: 2
  },
  {
    bakuna: "Pneumococcal Conjugate Vaccine (PCV)",
    doses: [
      { badge: "1", schedule: "6 wks" },
      { badge: "2", schedule: "10 wks" },
      { badge: "3", schedule: "14 wks" }
    ],
    datesCount: 3
  },
  {
    bakuna: "Measles, Mumps, Rubella (MMR)",
    doses: [
      { badge: "1", schedule: "9 mos" },
      { badge: "2", schedule: "1 yr" }
    ],
    datesCount: 2
  },
  { blank: true },
  { blank: true },
  { blank: true }
];

const DUMMY_PATIENTS = [
  {
    patientId: "PAT-00001",
    firstName: "Juan",
    middleName: "Santos",
    lastName: "Dela Cruz",
    birthDate: "1984-05-12",
    age: 42,
    gender: "Male",
    purok: "ACACIA: Katambak",
    contact: "0917-555-0101",
    status: "Active",
    dispensations: [
      {
        batchNo: "BCH-2026-08",
        dateTime: "2026-10-18\n10:30 AM",
        medicine: "Amoxicillin 500mg Capsule",
        qty: 21,
        expiration: "2027-08-15",
        dispensedBy: "Nurse Maria Santos"
      },
      {
        batchNo: "BCH-2026-14",
        dateTime: "2026-09-05\n2:15 PM",
        medicine: "Losartan 50mg Tablet",
        qty: 30,
        expiration: "2028-01-20",
        dispensedBy: "Midwife Elena Reyes"
      }
    ]
  },
  {
    patientId: "PAT-00002",
    firstName: "Rosa",
    middleName: "Lopez",
    lastName: "Morales",
    birthDate: "1972-08-21",
    age: 54,
    gender: "Female",
    purok: "SOUTH: Tulingan",
    contact: "0918-555-0102",
    status: "Active",
    dispensations: [
      {
        batchNo: "BCH-2026-14",
        dateTime: "2026-10-20\n9:00 AM",
        medicine: "Losartan 50mg Tablet",
        qty: 30,
        expiration: "2028-01-20",
        dispensedBy: "Nurse Maria Santos"
      }
    ]
  },
  {
    patientId: "PAT-00003",
    firstName: "Mateo",
    middleName: "Reyes",
    lastName: "Bautista",
    birthDate: "2026-04-10",
    age: 6,
    ageUnit: "months",
    gender: "Male",
    purok: "MIDORI",
    contact: "0919-555-0103",
    status: "Active",
    dispensations: [
      {
        batchNo: "BCH-2026-22",
        dateTime: "2026-10-12\n11:05 AM",
        medicine: "Paracetamol 250mg/5mL Syrup",
        qty: 1,
        expiration: "2027-06-30",
        dispensedBy: "Midwife Elena Reyes"
      }
    ]
  },
  {
    patientId: "PAT-00004",
    firstName: "Lucia",
    middleName: "Mendoza",
    lastName: "Castillo",
    birthDate: "1958-11-02",
    age: 67,
    gender: "Female",
    purok: "BANTAYAN: Bangus",
    contact: "0920-555-0104",
    status: "Archived",
    dateArchived: "2026-08-19",
    dispensations: []
  }
];

let patients = [];
let selectedPatientId = null;
let isEditingImmCard = false;

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const purokFilter = document.getElementById("purokFilter");
const genderFilter = document.getElementById("genderFilter");
const ageFilter = document.getElementById("ageFilter");
const statusFilter = document.getElementById("statusFilter");

const archivedSearchInput = document.getElementById("archivedSearchInput");
const clearArchivedSearchBtn = document.getElementById("clearArchivedSearchBtn");
const archivedPurokFilter = document.getElementById("archivedPurokFilter");

function populatePurokSelects() {
  document.querySelectorAll("select.purok-select").forEach((sel) => {
    const keepFirst = sel.querySelector("option:first-child");
    sel.innerHTML = "";
    if (keepFirst) sel.appendChild(keepFirst);
    PUROKS.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      sel.appendChild(opt);
    });
  });
}

function syncSelectDropdowns(select) {
  const wrapper = select.closest(".pm-dropdown-wrap");
  if (!wrapper) return;
  const trigger = wrapper.querySelector(".pm-dropdown-trigger");
  const menu = wrapper.querySelector(".pm-dropdown-menu");
  const selectedOption = select.options[select.selectedIndex];

  if (trigger) {
    trigger.textContent = selectedOption ? selectedOption.textContent : "";
  }
  if (menu) {
    menu.innerHTML = "";
    Array.from(select.options).forEach((opt) => {
      if (opt.disabled) return;
      const item = document.createElement("div");
      item.className = `pm-dropdown-item ${opt.value === select.value ? "is-selected" : ""}`;
      item.dataset.value = opt.value;
      item.textContent = opt.textContent;
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        select.value = opt.value;
        syncSelectDropdowns(select);
        menu.classList.add("d-none");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      menu.appendChild(item);
    });
  }
}

function enhanceSelectDropdowns() {
  document.querySelectorAll("select.custom-select").forEach((select) => {
    if (select.dataset.pmEnhanced === "true") {
      syncSelectDropdowns(select);
      return;
    }

    select.dataset.pmEnhanced = "true";
    const wrapper = document.createElement("div");
    wrapper.className = "pm-dropdown-wrap";
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    select.classList.add("d-none");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "pm-dropdown-trigger";
    trigger.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "pm-dropdown-menu d-none";

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains("d-none");
      document.querySelectorAll(".pm-dropdown-menu").forEach((m) => m.classList.add("d-none"));
      document
        .querySelectorAll(".pm-dropdown-trigger")
        .forEach((b) => b.setAttribute("aria-expanded", "false"));
      if (willOpen) {
        menu.classList.remove("d-none");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    syncSelectDropdowns(select);
  });
}

document.addEventListener("click", () => {
  document.querySelectorAll(".pm-dropdown-menu").forEach((m) => m.classList.add("d-none"));
  document
    .querySelectorAll(".pm-dropdown-trigger")
    .forEach((b) => b.setAttribute("aria-expanded", "false"));
});

function formatAgeDisplay(patient) {
  if (patient.ageUnit === "months") {
    return `${patient.age} ${Number(patient.age) === 1 ? "mo" : "mos"}`;
  }
  return `${patient.age} ${Number(patient.age) === 1 ? "yr" : "yrs"}`;
}

function matchesAgeCategory(patient, category) {
  if (!category) return true;
  const ageVal = Number(patient.age) || 0;
  const isMonths = patient.ageUnit === "months";

  if (category === "infant") {
    return isMonths && ageVal >= 1 && ageVal <= 11;
  }
  if (category === "minor") {
    return !isMonths && ageVal >= 1 && ageVal <= 17;
  }
  if (category === "adult") {
    return !isMonths && ageVal >= 18 && ageVal <= 59;
  }
  if (category === "senior") {
    return !isMonths && ageVal >= 60;
  }
  return true;
}

function getNextPatientId() {
  const maxNum = patients.reduce((max, p) => {
    const match = String(p.patientId || "").match(/(\d+)$/);
    const n = match ? Number(match[1]) : 0;
    return Math.max(max, n);
  }, 0);
  return `PAT-${String(maxNum + 1).padStart(5, "0")}`;
}

function persistPatients() {
  try {
    localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
  } catch (_) {}
}

function loadPatients() {
  try {
    const raw = localStorage.getItem(PATIENTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      patients = DUMMY_PATIENTS.slice();
      persistPatients();
    } else {
      patients = parsed;
    }
  } catch (_) {
    patients = DUMMY_PATIENTS.slice();
  }

  document.getElementById("nextPatientIdBadge").textContent = getNextPatientId();
  renderPatientTable();
  renderArchivedTable();
}

function renderPatientTable() {
  const tbody = document.getElementById("patientTableBody");
  const q = searchInput.value.toLowerCase().trim();
  const purok = purokFilter.value;
  const gender = genderFilter.value;
  const ageCat = ageFilter.value;
  const status = statusFilter.value;

  const filtered = patients.filter((p) => {
    const fullName = [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ").toLowerCase();
    const ageText = formatAgeDisplay(p).toLowerCase();
    const matchesText =
      !q ||
      (p.patientId || "").toLowerCase().includes(q) ||
      fullName.includes(q) ||
      (p.purok || "").toLowerCase().includes(q) ||
      ageText.includes(q);
    const matchesPurok = !purok || p.purok === purok;
    const matchesGender = !gender || p.gender === gender;
    const matchesAge = matchesAgeCategory(p, ageCat);
    const matchesStatus = !status || p.status === status;
    return matchesText && matchesPurok && matchesGender && matchesAge && matchesStatus;
  });

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No matching patient records found.</td></tr>`;
    return;
  }

  filtered.forEach((p) => {
    const isArchived = p.status === "Archived";
    const statusBadgeHtml = isArchived
      ? `<span class="status-badge status-archived"><span class="status-dot"></span>Archived</span>`
      : `<span class="status-badge status-active"><span class="status-dot"></span>Active</span>`;

    const tr = document.createElement("tr");
    tr.className = `clickable-row ${isArchived ? "row-archived" : ""}`;
    tr.innerHTML = `
      <td class="patient-id">${p.patientId}</td>
      <td class="patient-firstname">${p.firstName || "--"}</td>
      <td>${p.middleName || "--"}</td>
      <td>${p.lastName || "--"}</td>
      <td>${p.purok || "--"}</td>
      <td>${formatAgeDisplay(p)}</td>
      <td>${p.gender || "--"}</td>
      <td>${statusBadgeHtml}</td>
    `;

    tr.addEventListener("click", () => {
      openPatientDetailsModal(p.patientId);
    });

    tbody.appendChild(tr);
  });
}

function renderArchivedTable() {
  const tbody = document.getElementById("archivedTableBody");
  const q = archivedSearchInput.value.toLowerCase().trim();
  const purok = archivedPurokFilter.value;

  const archivedList = patients.filter((p) => {
    if (p.status !== "Archived") return false;
    const fullName = [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ").toLowerCase();
    const ageText = formatAgeDisplay(p).toLowerCase();
    const matchesText =
      !q ||
      (p.patientId || "").toLowerCase().includes(q) ||
      fullName.includes(q) ||
      (p.purok || "").toLowerCase().includes(q) ||
      ageText.includes(q);
    const matchesPurok = !purok || p.purok === purok;
    return matchesText && matchesPurok;
  });

  document.getElementById("archivedCountBadge").textContent =
    `${archivedList.length} ${archivedList.length === 1 ? "Archived Record" : "Archived Records"}`;

  tbody.innerHTML = "";
  if (archivedList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">No archived patient records found.</td></tr>`;
    return;
  }

  archivedList.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="patient-id">${p.patientId}</td>
      <td class="patient-firstname">${p.firstName || "--"}</td>
      <td>${p.middleName || "--"}</td>
      <td>${p.lastName || "--"}</td>
      <td>${p.purok || "--"}</td>
      <td>${formatAgeDisplay(p)}</td>
      <td>${p.gender || "--"}</td>
      <td>${p.dateArchived || "--"}</td>
      <td class="text-end">
        <button type="button" class="btn btn-restore-outline" data-restore-id="${p.patientId}">Restore</button>
      </td>
    `;

    tr.querySelector("[data-restore-id]").addEventListener("click", (e) => {
      e.stopPropagation();
      restorePatient(p.patientId);
    });

    tbody.appendChild(tr);
  });
}

function restorePatient(patientId) {
  const target = patients.find((p) => p.patientId === patientId);
  if (!target) return;
  target.status = "Active";
  delete target.dateArchived;
  persistPatients();
  renderPatientTable();
  renderArchivedTable();
  if (selectedPatientId === patientId) {
    openPatientDetailsModal(patientId);
  }
}

function openPatientDetailsModal(patientId) {
  const patient = patients.find((p) => p.patientId === patientId);
  if (!patient) return;

  selectedPatientId = patient.patientId;
  const fullName = [patient.firstName, patient.middleName, patient.lastName].filter(Boolean).join(" ");
  const isArchived = patient.status === "Archived";

  document.getElementById("detailFullName").textContent = fullName || "--";
  document.getElementById("detailPatientId").textContent = patient.patientId;
  document.getElementById("detailAge").textContent = formatAgeDisplay(patient);
  document.getElementById("detailGender").textContent = patient.gender || "--";
  document.getElementById("detailBirthdate").textContent = patient.birthDate || "--";
  document.getElementById("detailPurok").textContent = patient.purok || "--";
  document.getElementById("detailContact").textContent = patient.contact || "--";

  const badge = document.getElementById("detailStatusBadge");
  badge.className = `status-badge ${isArchived ? "status-archived" : "status-active"}`;
  badge.innerHTML = `<span class="status-dot"></span>${isArchived ? "Archived" : "Active"}`;

  const logs = Array.isArray(patient.dispensations) ? patient.dispensations : [];
  document.getElementById("detailDispensationCount").innerHTML = `
    <img src="../images/dispense_medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
    <span>${logs.length} ${logs.length === 1 ? "Total Dispensation Log" : "Total Dispensation Logs"}</span>
  `;

  const ledgerBody = document.getElementById("dispensationLedgerBody");
  ledgerBody.innerHTML = "";
  if (logs.length === 0) {
    ledgerBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No dispensation logs recorded for this patient yet.</td></tr>`;
  } else {
    logs.forEach((log) => {
      const dtLines = String(log.dateTime || "--").split("\n");
      const dtHtml = dtLines[1]
        ? `<div class="d-flex flex-column"><span class="fw-medium text-dark">${dtLines[0]}</span><span class="small text-muted">${dtLines[1]}</span></div>`
        : dtLines[0];

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="patient-id">${log.batchNo || "--"}</td>
        <td>${dtHtml}</td>
        <td class="patient-firstname">${log.medicine || "--"}</td>
        <td>${log.qty ?? "--"}</td>
        <td>${log.expiration || "--"}</td>
        <td>${log.dispensedBy || "--"}</td>
      `;
      ledgerBody.appendChild(tr);
    });
  }

  document.getElementById("editPatientInfoForm").classList.add("d-none");
  document.getElementById("archivePatientBtn").classList.toggle("d-none", isArchived);

  bootstrap.Modal.getOrCreateInstance(document.getElementById("patientDetailsModal")).show();
}

function buildImmunizationScheduleRows() {
  const tbody = document.getElementById("immunizationScheduleBody");
  tbody.innerHTML = "";

  IMMUNIZATION_ROWS.forEach((row, rIdx) => {
    const tr = document.createElement("tr");
    if (row.blank) {
      tr.className = "imm-blank-row";
      tr.innerHTML = `
        <td><input type="text" class="imm-input imm-editable-field" data-imm-blank-name="${rIdx}" disabled /></td>
        <td class="imm-dose-cell"><input type="text" class="imm-input imm-editable-field" data-imm-blank-dose="${rIdx}" disabled /></td>
        <td><input type="text" class="imm-date-input imm-editable-field" data-imm-blank-date="${rIdx}" placeholder="MM/DD/YY" disabled /></td>
        <td><input type="text" class="imm-remarks-input imm-editable-field" data-imm-blank-rem="${rIdx}" disabled /></td>
      `;
      tbody.appendChild(tr);
      return;
    }

    const doseHtml = row.doses
      .map(
        (d) =>
          `<div class="d-flex align-items-center justify-content-center mb-1 last:mb-0"><span class="imm-dose-badge">${d.badge}</span><span class="imm-dose-schedule">${d.schedule}</span></div>`
      )
      .join("");

    const dateInputsHtml = Array.from({ length: row.datesCount }, (_, dIdx) => {
      return `
        <div class="imm-date-slot">
          <input type="text" class="imm-date-input imm-editable-field" data-imm-row="${rIdx}" data-imm-dose="${dIdx}" placeholder="MM/DD/YY" disabled />
        </div>
      `;
    }).join("");

    tr.innerHTML = `
      <td>${row.bakuna}</td>
      <td class="imm-dose-cell">${doseHtml}</td>
      <td><div class="imm-dates-wrap">${dateInputsHtml}</div></td>
      <td><input type="text" class="imm-remarks-input imm-editable-field" data-imm-rem="${rIdx}" placeholder="Next dose / notes" disabled /></td>
    `;
    tbody.appendChild(tr);
  });
}

function setImmunizationEditMode(editing) {
  isEditingImmCard = Boolean(editing);
  document.querySelectorAll(".imm-editable-field").forEach((el) => {
    el.disabled = !isEditingImmCard;
  });
  document.getElementById("toggleEditImmCardBtn").classList.toggle("d-none", isEditingImmCard);
  document.getElementById("cancelEditImmCardBtn").classList.toggle("d-none", !isEditingImmCard);
  document.getElementById("saveImmCardBtn").classList.toggle("d-none", !isEditingImmCard);
}

function loadImmunizationCardForPatient(patient) {
  const imm = patient.immunizationCard || {};
  const fullName = [patient.firstName, patient.middleName, patient.lastName].filter(Boolean).join(" ");

  document.getElementById("immModalPatientId").textContent = patient.patientId;
  document.getElementById("immChildName").value = imm.childName || fullName;
  document.getElementById("immDob").value = imm.dob || patient.birthDate || "";
  document.getElementById("immPob").value = imm.pob || "";
  document.getElementById("immAddress").value = imm.address || patient.purok || "";
  document.getElementById("immMotherName").value = imm.motherName || "";
  document.getElementById("immFatherName").value = imm.fatherName || "";
  document.getElementById("immBirthHeight").value = imm.birthHeight || "";
  document.getElementById("immBirthWeight").value = imm.birthWeight || "";
  document.getElementById("immHealthCenter").value = imm.healthCenter || "Tungkop Health Center";
  document.getElementById("immBarangay").value = imm.barangay || "Tungkop";
  document.getElementById("immFamilyNo").value = imm.familyNo || "";

  const sexVal = imm.sex || patient.gender || "";
  document.getElementById("immSexMale").checked = sexVal === "Male";
  document.getElementById("immSexFemale").checked = sexVal === "Female";

  document.querySelectorAll("[data-imm-row]").forEach((inp) => {
    const r = inp.dataset.immRow;
    const d = inp.dataset.immDose;
    inp.value = (imm.dates && imm.dates[`${r}_${d}`]) || "";
  });

  document.querySelectorAll("[data-imm-rem]").forEach((inp) => {
    const r = inp.dataset.immRem;
    inp.value = (imm.remarks && imm.remarks[r]) || "";
  });

  document.querySelectorAll("[data-imm-blank-name]").forEach((inp) => {
    const r = inp.dataset.immBlankName;
    inp.value = (imm.blanks && imm.blanks[r] && imm.blanks[r].name) || "";
  });
  document.querySelectorAll("[data-imm-blank-dose]").forEach((inp) => {
    const r = inp.dataset.immBlankDose;
    inp.value = (imm.blanks && imm.blanks[r] && imm.blanks[r].dose) || "";
  });
  document.querySelectorAll("[data-imm-blank-date]").forEach((inp) => {
    const r = inp.dataset.immBlankDate;
    inp.value = (imm.blanks && imm.blanks[r] && imm.blanks[r].date) || "";
  });
  document.querySelectorAll("[data-imm-blank-rem]").forEach((inp) => {
    const r = inp.dataset.immBlankRem;
    inp.value = (imm.blanks && imm.blanks[r] && imm.blanks[r].rem) || "";
  });

  setImmunizationEditMode(false);
}

document.getElementById("addPatientModal").addEventListener("show.bs.modal", () => {
  document.getElementById("nextPatientIdBadge").textContent = getNextPatientId();
  document.getElementById("addPatientForm").reset();
  enhanceSelectDropdowns();
});

document.getElementById("addPatientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newPatient = {
    patientId: getNextPatientId(),
    firstName: document.getElementById("regFirstName").value.trim(),
    middleName: document.getElementById("regMiddleName").value.trim(),
    lastName: document.getElementById("regLastName").value.trim(),
    birthDate: document.getElementById("regBirthDate").value,
    age: Number(document.getElementById("regAge").value) || 0,
    gender: document.getElementById("regGender").value,
    purok: document.getElementById("regPurok").value,
    contact: document.getElementById("regContact").value.trim(),
    status: "Active",
    dispensations: []
  };

  patients.unshift(newPatient);
  persistPatients();
  document.getElementById("nextPatientIdBadge").textContent = getNextPatientId();
  renderPatientTable();
  bootstrap.Modal.getInstance(document.getElementById("addPatientModal")).hide();
});

document.getElementById("editPatientInfoBtn").addEventListener("click", () => {
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (!patient) return;

  document.getElementById("editFirstName").value = patient.firstName || "";
  document.getElementById("editMiddleName").value = patient.middleName || "";
  document.getElementById("editLastName").value = patient.lastName || "";
  document.getElementById("editBirthDate").value = patient.birthDate || "";
  document.getElementById("editAge").value = patient.age ?? "";
  document.getElementById("editGender").value = patient.gender || "Male";
  document.getElementById("editPurok").value = patient.purok || "";
  document.getElementById("editContact").value = patient.contact || "";
  enhanceSelectDropdowns();

  document.getElementById("editPatientInfoForm").classList.remove("d-none");
});

document.getElementById("cancelEditPatientInfoBtn").addEventListener("click", () => {
  document.getElementById("editPatientInfoForm").classList.add("d-none");
});

document.getElementById("editPatientInfoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (!patient) return;

  patient.firstName = document.getElementById("editFirstName").value.trim();
  patient.middleName = document.getElementById("editMiddleName").value.trim();
  patient.lastName = document.getElementById("editLastName").value.trim();
  patient.birthDate = document.getElementById("editBirthDate").value;
  patient.age = Number(document.getElementById("editAge").value) || 0;
  patient.gender = document.getElementById("editGender").value;
  patient.purok = document.getElementById("editPurok").value;
  patient.contact = document.getElementById("editContact").value.trim();

  persistPatients();
  renderPatientTable();
  openPatientDetailsModal(patient.patientId);
});

document.getElementById("archivePatientBtn").addEventListener("click", () => {
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (!patient) return;
  patient.status = "Archived";
  patient.dateArchived = new Date().toISOString().slice(0, 10);
  persistPatients();
  renderPatientTable();
  renderArchivedTable();
  openPatientDetailsModal(patient.patientId);
});

document.getElementById("immunizationCardBtn").addEventListener("click", () => {
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (!patient) return;
  loadImmunizationCardForPatient(patient);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("immunizationCardModal")).show();
});

document.getElementById("toggleEditImmCardBtn").addEventListener("click", () => {
  setImmunizationEditMode(true);
});

document.getElementById("cancelEditImmCardBtn").addEventListener("click", () => {
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (patient) loadImmunizationCardForPatient(patient);
});

document.getElementById("immunizationCardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const patient = patients.find((p) => p.patientId === selectedPatientId);
  if (!patient) return;

  const dates = {};
  document.querySelectorAll("[data-imm-row]").forEach((inp) => {
    dates[`${inp.dataset.immRow}_${inp.dataset.immDose}`] = inp.value.trim();
  });

  const remarks = {};
  document.querySelectorAll("[data-imm-rem]").forEach((inp) => {
    remarks[inp.dataset.immRem] = inp.value.trim();
  });

  const blanks = {};
  for (let r = 0; r < IMMUNIZATION_ROWS.length; r++) {
    const nameEl = document.querySelector(`[data-imm-blank-name="${r}"]`);
    if (!nameEl) continue;
    blanks[r] = {
      name: nameEl.value.trim(),
      dose: (document.querySelector(`[data-imm-blank-dose="${r}"]`)?.value || "").trim(),
      date: (document.querySelector(`[data-imm-blank-date="${r}"]`)?.value || "").trim(),
      rem: (document.querySelector(`[data-imm-blank-rem="${r}"]`)?.value || "").trim()
    };
  }

  patient.immunizationCard = {
    childName: document.getElementById("immChildName").value.trim(),
    dob: document.getElementById("immDob").value,
    pob: document.getElementById("immPob").value.trim(),
    address: document.getElementById("immAddress").value.trim(),
    motherName: document.getElementById("immMotherName").value.trim(),
    fatherName: document.getElementById("immFatherName").value.trim(),
    birthHeight: document.getElementById("immBirthHeight").value.trim(),
    birthWeight: document.getElementById("immBirthWeight").value.trim(),
    sex: document.getElementById("immSexMale").checked
      ? "Male"
      : document.getElementById("immSexFemale").checked
      ? "Female"
      : "",
    healthCenter: document.getElementById("immHealthCenter").value.trim(),
    barangay: document.getElementById("immBarangay").value.trim(),
    familyNo: document.getElementById("immFamilyNo").value.trim(),
    dates,
    remarks,
    blanks
  };

  persistPatients();
  setImmunizationEditMode(false);
});

function syncClearBtn(input, btn) {
  btn.classList.toggle("d-none", input.value.trim().length === 0);
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  syncClearBtn(searchInput, clearSearchBtn);
  searchInput.focus();
  renderPatientTable();
});

searchInput.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderPatientTable();
});

purokFilter.addEventListener("change", renderPatientTable);
genderFilter.addEventListener("change", renderPatientTable);
ageFilter.addEventListener("change", renderPatientTable);
statusFilter.addEventListener("change", renderPatientTable);

clearArchivedSearchBtn.addEventListener("click", () => {
  archivedSearchInput.value = "";
  syncClearBtn(archivedSearchInput, clearArchivedSearchBtn);
  archivedSearchInput.focus();
  renderArchivedTable();
});

archivedSearchInput.addEventListener("input", () => {
  syncClearBtn(archivedSearchInput, clearArchivedSearchBtn);
  renderArchivedTable();
});

archivedPurokFilter.addEventListener("change", renderArchivedTable);

initSidebarIconStates();
initSidebarCollapse();
initPageLeaveAnimation();
populatePurokSelects();
enhanceSelectDropdowns();
buildImmunizationScheduleRows();
loadPatients();
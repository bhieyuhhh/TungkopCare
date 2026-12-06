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

let patients = [
  {
    id: "PAT-00412",
    firstName: "Juan",
    middleName: "Santos",
    lastName: "Dela Cruz",
    purok: "ACACIA: Katambak",
    age: 42,
    gender: "Male",
    status: "Active",
    birthDate: "1984-05-12",
    contact: "0917-555-0142",
    dispensations: [
      { batch: "BTH-00001", dateTime: "2024-10-24 10:45 AM", medicine: "Amoxicillin 500mg Capsule", qty: "21 capsules", expiration: "2025-10-14", by: "Maria Santos" },
      { batch: "BTH-00003", dateTime: "2024-09-10 02:15 PM", medicine: "Paracetamol 500mg Tablet", qty: "15 tablets", expiration: "2026-05-22", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00389",
    firstName: "Rosa",
    middleName: "Lopez",
    lastName: "Morales",
    purok: "SOUTH: Tulingan",
    age: 54,
    gender: "Female",
    status: "Active",
    birthDate: "1972-08-21",
    contact: "0918-555-0198",
    dispensations: [
      { batch: "BTH-00002", dateTime: "2024-10-24 08:50 AM", medicine: "Paracetamol 500mg Tablet", qty: "20 tablets", expiration: "2026-08-31", by: "Maria Santos" }
    ]
  },
  {
    id: "PAT-00215",
    firstName: "Antonio",
    middleName: "Reyes",
    lastName: "Bautista",
    purok: "ACACIA: Katambak",
    age: 61,
    gender: "Male",
    status: "Active",
    birthDate: "1965-02-04",
    contact: "0920-555-0174",
    dispensations: [
      { batch: "BTH-00001", dateTime: "2024-10-23 04:15 PM", medicine: "Amoxicillin 500mg Capsule", qty: "14 capsules", expiration: "2025-10-14", by: "Carlos Garcia" }
    ]
  },
  {
    id: "PAT-00194",
    firstName: "Corazon",
    middleName: "Gomez",
    lastName: "Ramos",
    purok: "NAZARETH: Tangigue",
    age: 36,
    gender: "Female",
    status: "Active",
    birthDate: "1990-11-19",
    contact: "0921-555-0133",
    dispensations: [
      { batch: "BTH-00003", dateTime: "2024-10-23 02:20 PM", medicine: "Cetirizine 10mg Tablet", qty: "10 tablets", expiration: "2027-01-31", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00502",
    firstName: "Eduardo",
    middleName: "Cruz",
    lastName: "Mendoza",
    purok: "MIDORI",
    age: 49,
    gender: "Male",
    status: "Active",
    birthDate: "1977-03-30",
    contact: "0922-555-0181",
    dispensations: [
      { batch: "BTH-00002", dateTime: "2024-10-23 10:05 AM", medicine: "Paracetamol 500mg Tablet", qty: "12 tablets", expiration: "2026-08-31", by: "Maria Santos" }
    ]
  },
  {
    id: "PAT-00108",
    firstName: "Luzviminda",
    middleName: "Aquino",
    lastName: "Cruz",
    purok: "BANTAYAN: Blue Marlin",
    age: 66,
    gender: "Female",
    status: "Active",
    birthDate: "1960-07-15",
    contact: "0923-555-0165",
    dispensations: [
      { batch: "BTH-00001", dateTime: "2024-10-22 03:40 PM", medicine: "Amoxicillin 500mg Capsule", qty: "21 capsules", expiration: "2025-10-14", by: "Carlos Garcia" }
    ]
  },
  {
    id: "PAT-00503",
    firstName: "Mateo",
    middleName: "Navarro",
    lastName: "Soriano",
    purok: "ACACIA: Tala-tala",
    age: 0,
    gender: "Male",
    status: "Active",
    birthDate: "2024-06-14",
    contact: "0917-555-0211",
    dispensations: [
      { batch: "BTH-00004", dateTime: "2024-10-21 09:30 AM", medicine: "Paracetamol 100mg/mL Drops", qty: "1 bottle", expiration: "2026-03-18", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00504",
    firstName: "Althea",
    middleName: "Castillo",
    lastName: "Lim",
    purok: "BANTAYAN: Bangus",
    age: 7,
    gender: "Female",
    status: "Active",
    birthDate: "2017-04-09",
    contact: "0919-555-0224",
    dispensations: [
      { batch: "BTH-00005", dateTime: "2024-10-20 11:15 AM", medicine: "Amoxicillin 250mg/5mL Suspension", qty: "1 bottle", expiration: "2025-12-10", by: "Maria Santos" },
      { batch: "BTH-00006", dateTime: "2024-08-14 03:00 PM", medicine: "Ascorbic Acid 100mg/5mL Syrup", qty: "1 bottle", expiration: "2026-04-30", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00505",
    firstName: "Gabriel",
    middleName: "Fernandez",
    lastName: "Tolentino",
    purok: "BANTAYAN: Lapu-lapu",
    age: 15,
    gender: "Male",
    status: "Active",
    birthDate: "2009-09-28",
    contact: "0926-555-0237",
    dispensations: [
      { batch: "BTH-00003", dateTime: "2024-10-19 01:45 PM", medicine: "Cetirizine 10mg Tablet", qty: "10 tablets", expiration: "2027-01-31", by: "Carlos Garcia" }
    ]
  },
  {
    id: "PAT-00506",
    firstName: "Marisol",
    middleName: "Dizon",
    lastName: "Pascual",
    purok: "HESPERANIAN: Solid 1",
    age: 29,
    gender: "Female",
    status: "Active",
    birthDate: "1995-12-03",
    contact: "0917-555-0249",
    dispensations: [
      { batch: "BTH-00007", dateTime: "2024-10-18 09:10 AM", medicine: "Ferrous Sulfate + Folic Acid Tablet", qty: "30 tablets", expiration: "2026-09-15", by: "Maria Santos" }
    ]
  },
  {
    id: "PAT-00507",
    firstName: "Roberto",
    middleName: "Alvarez",
    lastName: "Salazar",
    purok: "HESPERANIAN: Solid 2",
    age: 68,
    gender: "Male",
    status: "Active",
    birthDate: "1956-01-17",
    contact: "0928-555-0260",
    dispensations: [
      { batch: "BTH-00008", dateTime: "2024-10-17 08:25 AM", medicine: "Losartan 50mg Tablet", qty: "30 tablets", expiration: "2026-11-20", by: "Elena Rivera" },
      { batch: "BTH-00009", dateTime: "2024-10-17 08:25 AM", medicine: "Amlodipine 5mg Tablet", qty: "30 tablets", expiration: "2026-10-05", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00508",
    firstName: "clarissa",
    middleName: "Mercado",
    lastName: "De Guzman",
    purok: "NAZARETH: Tamban",
    age: 23,
    gender: "Female",
    status: "Active",
    birthDate: "2001-06-22",
    contact: "0935-555-0273",
    dispensations: [
      { batch: "BTH-00010", dateTime: "2024-10-15 02:50 PM", medicine: "Mefenamic Acid 500mg Capsule", qty: "12 capsules", expiration: "2026-07-12", by: "Carlos Garcia" }
    ]
  },
  {
    id: "PAT-00509",
    firstName: "Danilo",
    middleName: "Ocampo",
    lastName: "Evangelista",
    purok: "SOUTH: Bolinao",
    age: 46,
    gender: "Male",
    status: "Active",
    birthDate: "1978-10-11",
    contact: "0915-555-0285",
    dispensations: [
      { batch: "BTH-00011", dateTime: "2024-10-14 04:05 PM", medicine: "Metformin 500mg Tablet", qty: "30 tablets", expiration: "2026-12-01", by: "Maria Santos" }
    ]
  },
  {
    id: "PAT-00510",
    firstName: "Teresa",
    middleName: "Velasco",
    lastName: "Magbanua",
    purok: "TULILIK: Maya-maya",
    age: 63,
    gender: "Female",
    status: "Active",
    birthDate: "1961-03-08",
    contact: "0921-555-0299",
    dispensations: [
      { batch: "BTH-00008", dateTime: "2024-10-12 10:20 AM", medicine: "Losartan 50mg Tablet", qty: "30 tablets", expiration: "2026-11-20", by: "Elena Rivera" }
    ]
  },
  {
    id: "PAT-00511",
    firstName: "Baby Girl",
    middleName: "Castro",
    lastName: "Villamor",
    purok: "MIDORI",
    age: 0,
    gender: "Female",
    status: "Active",
    birthDate: "2024-08-02",
    contact: "0918-555-0312",
    dispensations: [
      { batch: "BTH-00012", dateTime: "2024-10-11 09:00 AM", medicine: "Oral Rehydration Salts (ORS) Sachet", qty: "4 sachets", expiration: "2027-02-28", by: "Maria Santos" }
    ]
  },
  {
    id: "PAT-00512",
    firstName: "Jomar",
    middleName: "",
    lastName: "Abad",
    purok: "SOUTH: Tulingan",
    age: 12,
    gender: "Male",
    status: "Active",
    birthDate: "2012-11-30",
    contact: "0927-555-0328",
    dispensations: []
  },
  {
    id: "PAT-00095",
    firstName: "Pedro",
    middleName: "Diaz",
    lastName: "Villanueva",
    purok: "ACACIA: Lipti",
    age: 58,
    gender: "Male",
    status: "Archived",
    dateArchived: "2024-09-18",
    birthDate: "1966-04-10",
    contact: "0915-555-0119",
    dispensations: []
  },
  {
    id: "PAT-00084",
    firstName: "Remedios",
    middleName: "Torres",
    lastName: "Flores",
    purok: "TULILIK: Mamsa",
    age: 71,
    gender: "Female",
    status: "Archived",
    dateArchived: "2024-08-29",
    birthDate: "1953-01-25",
    contact: "0916-555-0154",
    dispensations: []
  },
  {
    id: "PAT-00072",
    firstName: "Ernesto",
    middleName: "Padilla",
    lastName: "Macapagal",
    purok: "HESPERANIAN: Solid 1",
    age: 64,
    gender: "Male",
    status: "Archived",
    dateArchived: "2024-07-14",
    birthDate: "1960-09-02",
    contact: "0920-555-0341",
    dispensations: [
      { batch: "BTH-00002", dateTime: "2024-05-19 11:10 AM", medicine: "Paracetamol 500mg Tablet", qty: "10 tablets", expiration: "2026-08-31", by: "Carlos Garcia" }
    ]
  },
  {
    id: "PAT-00061",
    firstName: "Natividad",
    middleName: "Serrano",
    lastName: "Pangilinan",
    purok: "NAZARETH: Tangigue",
    age: 52,
    gender: "Female",
    status: "Archived",
    dateArchived: "2024-06-03",
    birthDate: "1972-12-19",
    contact: "0919-555-0356",
    dispensations: []
  }
];

let patientSeq = 513;
let activeDetailPatient = null;

const patientTableBody = document.getElementById("patientTableBody");
const archivedTableBody = document.getElementById("archivedTableBody");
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

function getNextPatientId() {
  return `PAT-${String(patientSeq).padStart(5, "0")}`;
}

function matchesAgeCategory(age, category) {
  if (!category) return true;
  if (category === "infant") return age === 0 || age < 1;
  if (category === "minor") return age >= 1 && age <= 17;
  if (category === "adult") return age >= 18 && age <= 59;
  if (category === "senior") return age >= 60;
  return true;
}

function matchesAgeTextQuery(age, q) {
  const mosMatch = q.match(/^(\d+)\s*-\s*(\d+)\s*m(os?|onths?)?$/);
  if (mosMatch) return age === 0;

  const yrsMatch = q.match(/^(\d+)\s*-\s*(\d+)\s*(y(rs?|ears?)?)?$/);
  if (yrsMatch) {
    const min = Number(yrsMatch[1]);
    const max = Number(yrsMatch[2]);
    return age >= min && age <= max;
  }
  return false;
}

function renderPatients() {
  const q = searchInput.value.toLowerCase().trim();
  const purok = purokFilter.value;
  const gender = genderFilter.value;
  const ageCat = ageFilter.value;
  const status = statusFilter.value;

  const filtered = patients.filter((p) => {
    const matchesText =
      !q ||
      p.id.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      (p.middleName || "").toLowerCase().includes(q) ||
      p.lastName.toLowerCase().includes(q) ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      p.purok.toLowerCase().includes(q) ||
      String(p.age) === q ||
      matchesAgeTextQuery(p.age, q);

    const matchesPurok = !purok || p.purok === purok;
    const matchesGender = !gender || p.gender === gender;
    const matchesAge = matchesAgeCategory(p.age, ageCat);
    const matchesStatus = !status || p.status === status;

    return matchesText && matchesPurok && matchesGender && matchesAge && matchesStatus;
  });

  patientTableBody.innerHTML = "";
  if (filtered.length === 0) {
    patientTableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No patient records match your filter.</td></tr>`;
    return;
  }

  filtered.forEach((p) => {
    const isArchived = p.status === "Archived";
    const row = document.createElement("tr");
    row.className = `clickable-row ${isArchived ? "row-archived" : ""}`;
    row.innerHTML = `
      <td class="patient-id">${p.id}</td>
      <td class="patient-firstname">${p.firstName}</td>
      <td>${p.middleName || "--"}</td>
      <td>${p.lastName}</td>
      <td>${p.purok}</td>
      <td>${p.age}</td>
      <td>${p.gender}</td>
      <td>
        <span class="status-badge ${isArchived ? "status-archived" : "status-active"}">
          <span class="status-dot"></span>
          ${p.status}
        </span>
      </td>
    `;
    row.addEventListener("click", () => openPatientDetailsModal(p.id));
    patientTableBody.appendChild(row);
  });
}

function renderArchivedPatients() {
  const archivedList = patients.filter((p) => p.status === "Archived");
  document.getElementById("archivedCountBadge").textContent =
    `${archivedList.length} ${archivedList.length === 1 ? "Archived Record" : "Archived Records"}`;

  const q = archivedSearchInput.value.toLowerCase().trim();
  const purok = archivedPurokFilter.value;

  const filtered = archivedList.filter((p) => {
    const matchesText =
      !q ||
      p.id.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      (p.middleName || "").toLowerCase().includes(q) ||
      p.lastName.toLowerCase().includes(q) ||
      p.purok.toLowerCase().includes(q) ||
      String(p.age) === q;
    const matchesPurok = !purok || p.purok === purok;
    return matchesText && matchesPurok;
  });

  archivedTableBody.innerHTML = "";
  if (filtered.length === 0) {
    archivedTableBody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">No archived patients found.</td></tr>`;
    return;
  }

  filtered.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="patient-id">${p.id}</td>
      <td class="patient-firstname">${p.firstName}</td>
      <td>${p.middleName || "--"}</td>
      <td>${p.lastName}</td>
      <td>${p.purok}</td>
      <td>${p.age}</td>
      <td>${p.gender}</td>
      <td>${p.dateArchived || "2024-10-24"}</td>
      <td class="text-end">
        <button type="button" class="btn btn-restore-outline" data-restore-id="${p.id}">Restore</button>
      </td>
    `;
    tr.querySelector("[data-restore-id]").addEventListener("click", (e) => {
      e.stopPropagation();
      p.status = "Active";
      delete p.dateArchived;
      renderPatients();
      renderArchivedPatients();
    });
    archivedTableBody.appendChild(tr);
  });
}

function syncPatientDetailsView(patient) {
  activeDetailPatient = patient;
  if (!patient) return;

  const fullName = [patient.firstName, patient.middleName, patient.lastName]
    .filter(Boolean)
    .join(" ");

  document.getElementById("detailFullName").textContent = fullName || "--";
  document.getElementById("detailPatientId").textContent = patient.id || "--";
  document.getElementById("detailAge").textContent = patient.age ?? "--";
  document.getElementById("detailGender").textContent = patient.gender || "--";
  document.getElementById("detailBirthdate").textContent = patient.birthDate || "--";
  document.getElementById("detailPurok").textContent = patient.purok || "--";
  document.getElementById("detailContact").textContent = patient.contact || "--";

  const isArchived = patient.status === "Archived";
  const badge = document.getElementById("detailStatusBadge");
  badge.className = `status-badge ${isArchived ? "status-archived" : "status-active"}`;
  badge.innerHTML = `<span class="status-dot"></span>${patient.status}`;

  const archiveBtn = document.getElementById("archivePatientBtn");
  archiveBtn.classList.toggle("d-none", isArchived);
}

function setPatientInfoEditMode(isEditing) {
  const form = document.getElementById("editPatientInfoForm");
  const grid = document.getElementById("patientInfoDisplayGrid");
  const editBtn = document.getElementById("editPatientInfoBtn");

  if (!activeDetailPatient) return;

  if (isEditing) {
    document.getElementById("editFirstName").value = activeDetailPatient.firstName || "";
    document.getElementById("editMiddleName").value = activeDetailPatient.middleName || "";
    document.getElementById("editLastName").value = activeDetailPatient.lastName || "";
    document.getElementById("editBirthDate").value = activeDetailPatient.birthDate || "";
    document.getElementById("editAge").value = activeDetailPatient.age ?? "";
    const genderSelect = document.getElementById("editGender");
    genderSelect.value = activeDetailPatient.gender || "Male";
    syncSelectDropdowns(genderSelect);

    const purokSelect = document.getElementById("editPurok");
    purokSelect.value = activeDetailPatient.purok || PUROKS[0] || "";
    syncSelectDropdowns(purokSelect);

    document.getElementById("editContact").value = activeDetailPatient.contact || "";
  }

  form.classList.toggle("d-none", !isEditing);
  grid.classList.toggle("d-none", isEditing);
  editBtn.classList.toggle("d-none", isEditing);
}

/* ==================== CHILD IMMUNIZATION CARD POP-UP ==================== */
const IMMUNIZATION_VACCINES = [
  { key: "bcg", label: "BCG Vaccine", dosesCount: 1, schedule: "At birth" },
  { key: "hep_b", label: "Hepatitis B Vaccine", dosesCount: 1, schedule: "At birth" },
  { key: "pentavalent", label: "Pentavalent Vaccine (DPT-Hep B-HIB)", dosesCount: 3, schedule: "1½, 2½, 3½ months" },
  { key: "opv", label: "Oral Polio Vaccine (OPV)", dosesCount: 3, schedule: "1½, 2½, 3½ months" },
  { key: "ipv", label: "Inactivated Polio Vaccine (IPV)", dosesCount: 2, schedule: "3½ & 9 months" },
  { key: "pcv", label: "Pneumococcal Conjugate Vaccine (PCV)", dosesCount: 3, schedule: "1½, 2½, 3½ months" },
  { key: "mmr", label: "Measles, Mumps, Rubella Vaccine (MMR)", dosesCount: 2, schedule: "9 months & 1 year" }
];

const EXTRA_BLANK_ROWS = 3;

function buildDefaultImmunizationData(patient) {
  const fullName = [patient.firstName, patient.middleName, patient.lastName]
    .filter(Boolean)
    .join(" ");

  const vaccines = {};
  IMMUNIZATION_VACCINES.forEach((v) => {
    vaccines[v.key] = {
      dates: Array.from({ length: v.dosesCount }, () => ""),
      remarks: ""
    };
  });

  const extraRows = Array.from({ length: EXTRA_BLANK_ROWS }, () => ({
    vaccineName: "",
    doses: "",
    dates: ["", ""],
    remarks: ""
  }));

  return {
    childName: fullName,
    dob: patient.birthDate || "",
    pob: "",
    address: patient.purok || "",
    motherName: "",
    fatherName: "",
    birthHeight: "",
    birthWeight: "",
    sex: patient.gender === "Female" ? "Female" : "Male",
    healthCenter: "Barangay Tungkop Health Center",
    barangay: "Tungkop",
    familyNo: "",
    vaccines,
    extraRows
  };
}

function renderImmunizationScheduleRows(cardData, isEditing) {
  const tbody = document.getElementById("immunizationScheduleBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  const disabledAttr = isEditing ? "" : "disabled";

  IMMUNIZATION_VACCINES.forEach((vax) => {
    const existing = cardData.vaccines?.[vax.key] || {
      dates: Array.from({ length: vax.dosesCount }, () => ""),
      remarks: ""
    };

    const doseInputsHtml = Array.from({ length: vax.dosesCount }, (_, idx) => {
      const val = existing.dates?.[idx] || "";
      return `
        <div class="imm-date-slot">
          <input
            type="text"
            class="imm-date-input imm-editable-field"
            data-vax-key="${vax.key}"
            data-dose-index="${idx}"
            value="${val.replace(/"/g, "&quot;")}"
            placeholder="${idx + 1} (MM/DD/YY)"
            title="Dose ${idx + 1}"
            ${disabledAttr}
          />
        </div>
      `;
    }).join("");

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${vax.label}</td>
      <td class="imm-dose-cell">
        <span class="imm-dose-badge">${vax.dosesCount}</span>
        <span class="imm-dose-schedule">${vax.schedule}</span>
      </td>
      <td>
        <div class="imm-dates-wrap">${doseInputsHtml}</div>
      </td>
      <td>
        <input
          type="text"
          class="imm-remarks-input imm-editable-field"
          data-vax-remarks="${vax.key}"
          value="${(existing.remarks || "").replace(/"/g, "&quot;")}"
          placeholder="Return date / remarks"
          ${disabledAttr}
        />
      </td>
    `;
    tbody.appendChild(tr);
  });

  const extraRows = Array.isArray(cardData.extraRows) && cardData.extraRows.length === EXTRA_BLANK_ROWS
    ? cardData.extraRows
    : Array.from({ length: EXTRA_BLANK_ROWS }, () => ({
        vaccineName: "",
        doses: "",
        dates: ["", ""],
        remarks: ""
      }));

  extraRows.forEach((row, idx) => {
    const tr = document.createElement("tr");
    tr.className = "imm-blank-row";
    tr.innerHTML = `
      <td>
        <input
          type="text"
          class="imm-input w-100 imm-editable-field"
          data-extra-name="${idx}"
          value="${(row.vaccineName || "").replace(/"/g, "&quot;")}"
          ${disabledAttr}
        />
      </td>
      <td class="imm-dose-cell">
        <input
          type="text"
          class="imm-date-input imm-editable-field"
          data-extra-doses="${idx}"
          value="${(row.doses || "").replace(/"/g, "&quot;")}"
          ${disabledAttr}
        />
      </td>
      <td>
        <div class="imm-dates-wrap">
          <div class="imm-date-slot">
            <input
              type="text"
              class="imm-date-input imm-editable-field"
              data-extra-date="${idx}-0"
              value="${(row.dates?.[0] || "").replace(/"/g, "&quot;")}"
              ${disabledAttr}
            />
          </div>
          <div class="imm-date-slot">
            <input
              type="text"
              class="imm-date-input imm-editable-field"
              data-extra-date="${idx}-1"
              value="${(row.dates?.[1] || "").replace(/"/g, "&quot;")}"
              ${disabledAttr}
            />
          </div>
        </div>
      </td>
      <td>
        <input
          type="text"
          class="imm-remarks-input imm-editable-field"
          data-extra-remarks="${idx}"
          value="${(row.remarks || "").replace(/"/g, "&quot;")}"
          ${disabledAttr}
        />
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function populateImmunizationForm(patient, isEditing) {
  if (!patient.immunizationCard) {
    patient.immunizationCard = buildDefaultImmunizationData(patient);
  }
  const data = patient.immunizationCard;

  const fullName = [patient.firstName, patient.middleName, patient.lastName]
    .filter(Boolean)
    .join(" ");

  document.getElementById("immModalPatientId").textContent = patient.id || "--";
  document.getElementById("immModalSubtitle").textContent =
    fullName ? `Patient: ${fullName}` : "View or edit child immunization details and vaccine dates.";

  document.getElementById("immChildName").value = data.childName || "";
  document.getElementById("immDob").value = data.dob || "";
  document.getElementById("immPob").value = data.pob || "";
  document.getElementById("immAddress").value = data.address || "";
  document.getElementById("immMotherName").value = data.motherName || "";
  document.getElementById("immFatherName").value = data.fatherName || "";
  document.getElementById("immBirthHeight").value = data.birthHeight || "";
  document.getElementById("immBirthWeight").value = data.birthWeight || "";
  document.getElementById("immHealthCenter").value = data.healthCenter || "";
  document.getElementById("immBarangay").value = data.barangay || "";
  document.getElementById("immFamilyNo").value = data.familyNo || "";

  document.getElementById("immSexMale").checked = data.sex === "Male";
  document.getElementById("immSexFemale").checked = data.sex === "Female";

  setImmunizationEditMode(isEditing, data);
}

function setImmunizationEditMode(isEditing, cardData = null) {
  const data = cardData || activeDetailPatient?.immunizationCard;
  if (!data) return;

  renderImmunizationScheduleRows(data, isEditing);

  document.querySelectorAll("#immunizationCardForm .imm-editable-field").forEach((el) => {
    el.disabled = !isEditing;
  });

  document.getElementById("toggleEditImmCardBtn").classList.toggle("d-none", isEditing);
  document.getElementById("cancelEditImmCardBtn").classList.toggle("d-none", !isEditing);
  document.getElementById("saveImmCardBtn").classList.toggle("d-none", !isEditing);
}

document.getElementById("immunizationCardBtn").addEventListener("click", () => {
  if (!activeDetailPatient) return;
  populateImmunizationForm(activeDetailPatient, false);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("immunizationCardModal")).show();
});

document.getElementById("toggleEditImmCardBtn").addEventListener("click", () => {
  setImmunizationEditMode(true);
});

document.getElementById("cancelEditImmCardBtn").addEventListener("click", () => {
  if (!activeDetailPatient) return;
  populateImmunizationForm(activeDetailPatient, false);
});

document.getElementById("immunizationCardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeDetailPatient) return;

  const selectedSex = document.querySelector('input[name="immSex"]:checked')?.value || "Male";
  const vaccines = {};

  IMMUNIZATION_VACCINES.forEach((vax) => {
    const dateEls = Array.from(
      document.querySelectorAll(`.imm-date-input[data-vax-key="${vax.key}"]`)
    );
    const remarksEl = document.querySelector(`.imm-remarks-input[data-vax-remarks="${vax.key}"]`);
    vaccines[vax.key] = {
      dates: dateEls.map((el) => el.value.trim()),
      remarks: remarksEl ? remarksEl.value.trim() : ""
    };
  });

  const extraRows = Array.from({ length: EXTRA_BLANK_ROWS }, (_, idx) => ({
    vaccineName: (document.querySelector(`[data-extra-name="${idx}"]`)?.value || "").trim(),
    doses: (document.querySelector(`[data-extra-doses="${idx}"]`)?.value || "").trim(),
    dates: [
      (document.querySelector(`[data-extra-date="${idx}-0"]`)?.value || "").trim(),
      (document.querySelector(`[data-extra-date="${idx}-1"]`)?.value || "").trim()
    ],
    remarks: (document.querySelector(`[data-extra-remarks="${idx}"]`)?.value || "").trim()
  }));

  activeDetailPatient.immunizationCard = {
    childName: document.getElementById("immChildName").value.trim(),
    dob: document.getElementById("immDob").value,
    pob: document.getElementById("immPob").value.trim(),
    address: document.getElementById("immAddress").value.trim(),
    motherName: document.getElementById("immMotherName").value.trim(),
    fatherName: document.getElementById("immFatherName").value.trim(),
    birthHeight: document.getElementById("immBirthHeight").value.trim(),
    birthWeight: document.getElementById("immBirthWeight").value.trim(),
    sex: selectedSex,
    healthCenter: document.getElementById("immHealthCenter").value.trim(),
    barangay: document.getElementById("immBarangay").value.trim(),
    familyNo: document.getElementById("immFamilyNo").value.trim(),
    vaccines,
    extraRows
  };

  setImmunizationEditMode(false, activeDetailPatient.immunizationCard);
});

function openPatientDetailsModal(patientId) {
  const patient = patients.find((p) => p.id === patientId);
  if (!patient) return;

  syncPatientDetailsView(patient);
  setPatientInfoEditMode(false);

  const logs = patient.dispensations || [];
  document.getElementById("detailDispensationCount").innerHTML = `
    <img src="../images/dispense_medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
    <span>${logs.length} ${logs.length === 1 ? "Total Dispensation Log" : "Total Dispensation Logs"}</span>
  `;

  const ledgerBody = document.getElementById("dispensationLedgerBody");
  ledgerBody.innerHTML = "";

  if (logs.length === 0) {
    ledgerBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No dispensation records found for this patient.</td></tr>`;
  } else {
    logs.forEach((entry) => {
      ledgerBody.insertAdjacentHTML("beforeend", `
        <tr>
          <td class="patient-id">${entry.batch}</td>
          <td>${entry.dateTime}</td>
          <td class="fw-semibold text-dark">${entry.medicine}</td>
          <td class="fw-bold text-teal">${entry.qty}</td>
          <td>${entry.expiration}</td>
          <td>${entry.by}</td>
        </tr>
      `);
    });
  }

  document.getElementById("archivePatientBtn").onclick = () => {
    patient.status = "Archived";
    patient.dateArchived = "2024-10-24";
    bootstrap.Modal.getInstance(document.getElementById("patientDetailsModal")).hide();
    renderPatients();
    renderArchivedPatients();
  };

  bootstrap.Modal.getOrCreateInstance(document.getElementById("patientDetailsModal")).show();
}

document.getElementById("editPatientInfoBtn").addEventListener("click", () => {
  setPatientInfoEditMode(true);
});

document.getElementById("cancelEditPatientInfoBtn").addEventListener("click", () => {
  setPatientInfoEditMode(false);
});

document.getElementById("editPatientInfoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeDetailPatient) return;

  activeDetailPatient.firstName = document.getElementById("editFirstName").value.trim();
  activeDetailPatient.middleName = document.getElementById("editMiddleName").value.trim();
  activeDetailPatient.lastName = document.getElementById("editLastName").value.trim();
  activeDetailPatient.birthDate = document.getElementById("editBirthDate").value;
  activeDetailPatient.age = Number(document.getElementById("editAge").value);
  activeDetailPatient.gender = document.getElementById("editGender").value;
  activeDetailPatient.purok = document.getElementById("editPurok").value;
  activeDetailPatient.contact = document.getElementById("editContact").value.trim();

  syncPatientDetailsView(activeDetailPatient);
  setPatientInfoEditMode(false);
  renderPatients();
  renderArchivedPatients();
});

document.getElementById("addPatientModal").addEventListener("show.bs.modal", () => {
  document.getElementById("nextPatientIdBadge").textContent = getNextPatientId();
  document.getElementById("addPatientForm").reset();
  document.querySelectorAll("#addPatientForm select.custom-select").forEach(syncSelectDropdowns);
});

document.getElementById("addPatientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newId = getNextPatientId();
  patientSeq += 1;

  const purokVal = document.getElementById("regPurok").value;
  patients.unshift({
    id: newId,
    firstName: document.getElementById("regFirstName").value.trim(),
    middleName: document.getElementById("regMiddleName").value.trim(),
    lastName: document.getElementById("regLastName").value.trim(),
    purok: purokVal,
    age: Number(document.getElementById("regAge").value),
    gender: document.getElementById("regGender").value,
    status: "Active",
    birthDate: document.getElementById("regBirthDate").value,
    contact: document.getElementById("regContact").value.trim(),
    dispensations: []
  });

  bootstrap.Modal.getInstance(document.getElementById("addPatientModal")).hide();
  renderPatients();
});

document.getElementById("archivedPatientsModal").addEventListener("show.bs.modal", () => {
  renderArchivedPatients();
});

function syncClearBtn(input, btn) {
  btn.classList.toggle("d-none", input.value.trim().length === 0);
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  syncClearBtn(searchInput, clearSearchBtn);
  searchInput.focus();
  renderPatients();
});

searchInput.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderPatients();
});

[purokFilter, genderFilter, ageFilter, statusFilter].forEach((el) => {
  el.addEventListener("change", () => {
    renderPatients();
  });
});

clearArchivedSearchBtn.addEventListener("click", () => {
  archivedSearchInput.value = "";
  syncClearBtn(archivedSearchInput, clearArchivedSearchBtn);
  archivedSearchInput.focus();
  renderArchivedPatients();
});

archivedSearchInput.addEventListener("input", () => {
  syncClearBtn(archivedSearchInput, clearArchivedSearchBtn);
  renderArchivedPatients();
});

archivedPurokFilter.addEventListener("change", () => {
  renderArchivedPatients();
});

/* Fade out before going to another page */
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

initSidebarIconStates();
initSidebarCollapse();
populatePurokSelects();
enhanceSelectDropdowns();
initPageLeaveAnimation();
renderPatients();
renderArchivedPatients();
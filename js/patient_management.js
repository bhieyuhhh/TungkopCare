/* =========================================
   SIDEBAR FUNCTIONS
========================================= */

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
    localStorage.setItem(
      "tungkopcare_sidebar_collapsed",
      String(Boolean(isCollapsed))
    );
  } catch (_) {}
}

function setSidebarTransitionDisabled(disabled) {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;

  sidebar.classList.toggle(
    "no-sidebar-transition",
    Boolean(disabled)
  );
}

function initSidebarIconStates() {
  document
    .querySelectorAll(".sidebar-nav .nav-link[data-icon-base]")
    .forEach((link) => {
      const img = link.querySelector(".nav-icon");
      if (!img) return;

      const baseSrc = `../images/${link.dataset.iconBase}.svg`;
      const selectSrc = `../images/${link.dataset.iconSelect}.svg`;

      const setIcon = (isSelected) => {
        img.src = isSelected ? selectSrc : baseSrc;
      };

      setIcon(link.classList.contains("active"));

      link.addEventListener("pointerdown", () => setIcon(true));

      const resetIfInactive = () => {
        setIcon(link.classList.contains("active"));
      };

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
      : sidebar.dataset.sidebarInitial === "closed" ||
        sidebar.classList.contains("is-collapsed");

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

      applyWithoutAnimation(
        currentSaved !== null
          ? currentSaved
          : getSidebarCollapsedState()
      );
    }
  });
}

function initPageLeaveAnimation() {
  const mainContent = document.querySelector(".main-content");
  if (!mainContent) return;

  document
    .querySelectorAll(".sidebar-nav .nav-link[href]")
    .forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");

        if (
          !href ||
          href.startsWith("#") ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        ) {
          return;
        }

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

        setTimeout(() => {
          window.location.href = href;
        }, 140);
      });
    });

  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;

    setSidebarTransitionDisabled(false);

    mainContent.classList.remove(
      "is-page-leaving",
      "is-page-entering"
    );

    void mainContent.offsetWidth;

    mainContent.classList.add("is-page-entering");
  });
}


/* =========================================
   SUPABASE PATIENT API
========================================= */

const PATIENTS_API = "../api/patients.php";
const REFERENCE_API = "../api/reference_data.php";
const TRANSACTIONS_API = "../api/transactions.php";

async function referenceApiRequest(type) {
  const response = await fetch(
    `${REFERENCE_API}?type=${encodeURIComponent(type)}`
  );

  let result;

  try {
    result = await response.json();
  } catch (_) {
    throw new Error("Invalid response from the reference API.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to load reference data."
    );
  }

  return result.data || [];
}

async function patientApiRequest(method = "GET", data = null) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json"
    }
  };

  if (data !== null) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(PATIENTS_API, options);

  let result;

  try {
    result = await response.json();
  } catch (_) {
    throw new Error("Invalid response from the patient API.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Patient API request failed."
    );
  }

  return result.data;
}


/* =========================================
   PATIENT DISPENSATION HISTORY API
========================================= */

async function fetchPatientDispensationHistory(patientId) {
  const response = await fetch(
    `${TRANSACTIONS_API}?resource=transactions`
  );

  let result;

  try {
    result = await response.json();
  } catch (_) {
    throw new Error("Invalid response from the transactions API.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.error ||
      result.message ||
      "Unable to load dispensing history."
    );
  }

  const transactions = Array.isArray(result.data)
    ? result.data
    : [];

  // Only get medicine dispensing transactions
  // belonging to the selected patient.
  const patientTransactions = transactions.filter((transaction) => {
    const transactionType = String(
      transaction.transactionType || ""
    ).trim().toLowerCase();

    const transactionPatientID =
      transaction.patientInfo?.id ||
      transaction.patientID ||
      transaction.partyCode ||
      "";

    return (
      transactionType === "medicine dispensing" &&
      String(transactionPatientID) === String(patientId)
    );
  });

  // Each medicine item becomes one ledger row.
  const logs = patientTransactions.flatMap((transaction) => {
    const items = Array.isArray(transaction.items)
      ? transaction.items
      : [];

    return items.map((item) => {
      const medicineName = [
        item.medicineName,
        item.dosage,
        item.unit
      ]
        .filter(Boolean)
        .join(" ");

      const date = transaction.transactionDate || "--";

      const time = transaction.transactionTime
        ? String(transaction.transactionTime).split(".")[0]
        : "";

      return {
        batchNo: item.batchID || transaction.batchID || "--",
        dateTime: time ? `${date}\n${time}` : date,
        medicine: medicineName || item.medicineID || "--",
        qty: item.quantity ?? "--",
        expiration: item.expirationDate || "--",
        dispensedBy: transaction.staffName || "--"
      };
    });
  });

  return logs;
}


/* =========================================
   RENDER PATIENT DISPENSATION HISTORY
========================================= */

function renderPatientDispensationHistory(logs) {
  const ledgerBody = document.getElementById(
    "dispensationLedgerBody"
  );

  const countElement = document.getElementById(
    "detailDispensationCount"
  );

  const total = logs.length;

  countElement.innerHTML = `
    <img
      src="../images/dispense_medicine.svg"
      alt=""
      class="ui-icon-sm ui-icon-teal"
    />
    <span>
      ${total}
      ${
        total === 1
          ? "Total Dispensation Log"
          : "Total Dispensation Logs"
      }
    </span>
  `;

  ledgerBody.innerHTML = "";

  if (total === 0) {
    ledgerBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-muted">
          No dispensation logs recorded for this patient yet.
        </td>
      </tr>
    `;

    return;
  }

  logs.forEach((log) => {
    const tr = document.createElement("tr");

    const batchCell = document.createElement("td");
    batchCell.className = "patient-id";
    batchCell.textContent = log.batchNo;

    const dateCell = document.createElement("td");

    const dateLines = String(log.dateTime).split("\n");

    if (dateLines[1]) {
      const wrapper = document.createElement("div");
      wrapper.className = "d-flex flex-column";

      const dateText = document.createElement("span");
      dateText.className = "fw-medium text-dark";
      dateText.textContent = dateLines[0];

      const timeText = document.createElement("span");
      timeText.className = "small text-muted";
      timeText.textContent = dateLines[1];

      wrapper.append(dateText, timeText);
      dateCell.appendChild(wrapper);
    } else {
      dateCell.textContent = dateLines[0];
    }

    const medicineCell = document.createElement("td");
    medicineCell.className = "patient-firstname";
    medicineCell.textContent = log.medicine;

    const quantityCell = document.createElement("td");
    quantityCell.textContent = String(log.qty);

    const expirationCell = document.createElement("td");
    expirationCell.textContent = log.expiration;

    const staffCell = document.createElement("td");
    staffCell.textContent = log.dispensedBy;

    tr.append(
      batchCell,
      dateCell,
      medicineCell,
      quantityCell,
      expirationCell,
      staffCell
    );

    ledgerBody.appendChild(tr);
  });
}


/* =========================================
   LOAD SELECTED PATIENT DISPENSATION HISTORY
========================================= */

async function loadPatientDispensationHistory(patientId) {
  const ledgerBody = document.getElementById(
    "dispensationLedgerBody"
  );

  const countElement = document.getElementById(
    "detailDispensationCount"
  );

  ledgerBody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-4 text-muted">
        Loading dispensation history...
      </td>
    </tr>
  `;

  countElement.innerHTML = `
    <img
      src="../images/dispense_medicine.svg"
      alt=""
      class="ui-icon-sm ui-icon-teal"
    />
    <span>Loading dispensation history...</span>
  `;

  try {
    const logs = await fetchPatientDispensationHistory(patientId);

    // Prevent an older request from updating another patient's modal.
    if (String(selectedPatientId) !== String(patientId)) {
      return;
    }

    renderPatientDispensationHistory(logs);

  } catch (error) {
    console.error(
      "Unable to load patient dispensation history:",
      error
    );

    if (String(selectedPatientId) !== String(patientId)) {
      return;
    }

    countElement.innerHTML = `
      <img
        src="../images/dispense_medicine.svg"
        alt=""
        class="ui-icon-sm ui-icon-teal"
      />
      <span>Unable to load dispensation history</span>
    `;

    ledgerBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-danger">
          Unable to load dispensation history. Please try again.
        </td>
      </tr>
    `;
  }
}


// Convert Supabase database fields into the format used by this page.
function mapPatientFromDatabase(row) {
  return {
    patientId: row.patient_id,
    patientNumber: row.patient_number,

    firstName: row.first_name || "",
    middleName: row.middle_name || "",
    lastName: row.last_name || "",

    birthDate: row.birth_date || "",
    age: Number(row.age) || 0,
    ageUnit: row.age_unit || "years",

    gender: row.gender || "",
    purok: row.purok || "",
    contact: row.contact || "",

    status: row.status || "Active",
    dateArchived: row.date_archived || "",

    dispensations: [],
    immunizationCard: {}
  };
}

// Calculate age using the patient's birth date.
function calculateAgeFromBirthDate(birthDate) {
  if (!birthDate) return null;

  const birth = new Date(`${birthDate}T00:00:00`);
  const today = new Date();

  if (Number.isNaN(birth.getTime()) || birth > today) {
    return null;
  }

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years >= 1) {
    return {
      age: years,
      ageUnit: "years"
    };
  }

  return {
    age: months,
    ageUnit: "months"
  };
}

// Update the age input when the birth date changes.
function updateAgeField(birthDateId, ageFieldId) {
  const birthDate = document.getElementById(birthDateId).value;
  const ageField = document.getElementById(ageFieldId);

  const calculated = calculateAgeFromBirthDate(birthDate);

  ageField.value = calculated ? calculated.age : "";
}

// Keep only digits up to 11 characters for Philippine mobile numbers.
function sanitizePhilippineContact(value) {
  return String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, 11);
}

// Validate 11-digit Philippine mobile number starting with 09.
function isValidPhilippineContact(value) {
  return /^09\d{9}$/.test(String(value ?? "").trim());
}

function capitalizeFirstLetters(value) {
  return String(value ?? "").replace(
    /(^|[\s\-'])([a-zA-Z\u00C0-\u024F])/g,
    (_, prefix, char) => `${prefix}${char.toUpperCase()}`
  );
}

function bindNameAutoCapitalize(inputIds) {
  inputIds.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener("input", () => {
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const formatted = capitalizeFirstLetters(input.value);

      if (input.value !== formatted) {
        input.value = formatted;
        if (typeof start === "number" && typeof end === "number") {
          input.setSelectionRange(start, end);
        }
      }
    });
  });
}

/* =========================================
   DYNAMIC REFERENCE DATA
========================================= */

let PUROKS = [];
let IMMUNIZATION_ROWS = [];

let patients = [];
let selectedPatientId = null;
let isEditingImmCard = false;


/* =========================================
   DOM ELEMENTS
========================================= */

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const purokFilter = document.getElementById("purokFilter");
const genderFilter = document.getElementById("genderFilter");
const ageFilter = document.getElementById("ageFilter");
const statusFilter = document.getElementById("statusFilter");

const archivedSearchInput = document.getElementById("archivedSearchInput");
const clearArchivedSearchBtn = document.getElementById("clearArchivedSearchBtn");
const archivedPurokFilter = document.getElementById("archivedPurokFilter");


/* =========================================
   PUROK DROPDOWNS
========================================= */

async function loadPuroks() {
  try {
    const rows = await referenceApiRequest("puroks");

    PUROKS = rows
      .filter((row) => row.is_active === true)
      .map((row) => row.purok_name);

    populatePurokSelects();

  } catch (error) {
    console.error("Unable to load puroks:", error);
    alert("Unable to load purok options. Please check your connection.");
  }
}

function populatePurokSelects() {
  document.querySelectorAll("select.purok-select").forEach((sel) => {
    const currentValue = sel.value;
    const firstOption = sel.querySelector("option:first-child");

    sel.innerHTML = "";

    if (firstOption) {
      sel.appendChild(firstOption);
    } else {
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Select Purok";
      sel.appendChild(placeholder);
    }

    PUROKS.forEach((purok) => {
      const opt = document.createElement("option");

      opt.value = purok;
      opt.textContent = purok;

      sel.appendChild(opt);
    });

    sel.value = currentValue;
  });

  enhanceSelectDropdowns();
}


/* =========================================
   CUSTOM SELECT DROPDOWN UI (FROM BHCMIS)
========================================= */

function closeAllDropdownMenus() {
  document.querySelectorAll(".pm-dropdown-menu").forEach((menu) => {
    menu.classList.add("d-none");
  });

  document.querySelectorAll(".pm-dropdown-trigger").forEach((button) => {
    button.setAttribute("aria-expanded", "false");
  });
}

function positionDropdownMenu(trigger, menu) {
  if (!trigger || !menu) return;

  const rect = trigger.getBoundingClientRect();
  const maxAllowedHeight = 220;
  const gap = 4;
  const margin = 12;

  menu.style.left = `${Math.max(margin, rect.left)}px`;
  menu.style.width = `${rect.width}px`;
  menu.style.maxHeight = `${maxAllowedHeight}px`;

  const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
  const spaceAbove = rect.top - gap - margin;
  const desiredHeight = Math.min(maxAllowedHeight, menu.scrollHeight || maxAllowedHeight);

  if (spaceBelow < desiredHeight && spaceAbove > spaceBelow) {
    menu.style.top = "auto";
    menu.style.bottom = `${window.innerHeight - rect.top + gap}px`;
    menu.style.maxHeight = `${Math.min(maxAllowedHeight, Math.max(120, spaceAbove))}px`;
  } else {
    menu.style.top = `${rect.bottom + gap}px`;
    menu.style.bottom = "auto";
    menu.style.maxHeight = `${Math.min(maxAllowedHeight, Math.max(120, spaceBelow))}px`;
  }
}

function syncSelectDropdowns(select) {
  if (!select) return;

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

    Array.from(select.options).forEach((option) => {
      if (option.disabled) return;

      const item = document.createElement("div");
      item.className =
        `pm-dropdown-item ${option.value === select.value ? "is-selected" : ""}`;
      item.dataset.value = option.value;
      item.textContent = option.textContent;

      item.addEventListener("click", (event) => {
        event.stopPropagation();
        select.value = option.value;
        syncSelectDropdowns(select);
        closeAllDropdownMenus();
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

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();

      const willOpen = menu.classList.contains("d-none");
      closeAllDropdownMenus();

      if (willOpen) {
        menu.classList.remove("d-none");
        trigger.setAttribute("aria-expanded", "true");
        positionDropdownMenu(trigger, menu);
      }
    });

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    syncSelectDropdowns(select);
  });
}

document.addEventListener("click", () => {
  closeAllDropdownMenus();
});

window.addEventListener("resize", () => {
  document.querySelectorAll(".pm-dropdown-wrap").forEach((wrapper) => {
    const trigger = wrapper.querySelector(".pm-dropdown-trigger");
    const menu = wrapper.querySelector(".pm-dropdown-menu");
    if (menu && !menu.classList.contains("d-none") && trigger) {
      positionDropdownMenu(trigger, menu);
    }
  });
});

document.addEventListener(
  "scroll",
  (event) => {
    if (event.target && event.target.classList && event.target.classList.contains("pm-dropdown-menu")) {
      return;
    }
    closeAllDropdownMenus();
  },
  true
);


/* =========================================
   AGE DISPLAY AND FILTERS
========================================= */

function formatAgeDisplay(patient) {
  if (patient.ageUnit === "months") {
    return `${patient.age} ${
      Number(patient.age) === 1 ? "mo" : "mos"
    }`;
  }

  return `${patient.age} ${
    Number(patient.age) === 1 ? "yr" : "yrs"
  }`;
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


/* =========================================
   LOAD PATIENTS FROM SUPABASE
========================================= */

async function loadPatients() {
  const tbody = document.getElementById("patientTableBody");

  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="text-center py-4 text-muted">
        Loading patient records...
      </td>
    </tr>
  `;

  try {
    const rows = await patientApiRequest("GET");

    patients = (rows || []).map(mapPatientFromDatabase);

    document.getElementById("nextPatientIdBadge").textContent =
      "Generated upon registration";

    renderPatientTable();
    renderArchivedTable();

  } catch (error) {
    console.error("Unable to load patients:", error);

    patients = [];

    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-4 text-danger">
          Unable to load patient records. Please check your connection.
        </td>
      </tr>
    `;

    document.getElementById("archivedTableBody").innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-4 text-danger">
          Unable to load archived patient records.
        </td>
      </tr>
    `;
  }
}


/* =========================================
   RENDER ACTIVE PATIENT TABLE
========================================= */

function renderPatientTable() {
  const tbody = document.getElementById("patientTableBody");

  const q = searchInput.value.toLowerCase().trim();
  const purok = purokFilter.value;
  const gender = genderFilter.value;
  const ageCat = ageFilter.value;
  const status = statusFilter.value;

  const filtered = patients.filter((p) => {
    const fullName = [
      p.firstName,
      p.middleName,
      p.lastName
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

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

    return (
      matchesText &&
      matchesPurok &&
      matchesGender &&
      matchesAge &&
      matchesStatus
    );
  });

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-4 text-muted">
          No matching patient records found.
        </td>
      </tr>
    `;

    return;
  }

  filtered.forEach((p) => {
    const isArchived = p.status === "Archived";

    const statusBadgeHtml = isArchived
      ? `<span class="status-badge status-archived">
           <span class="status-dot"></span>Archived
         </span>`
      : `<span class="status-badge status-active">
           <span class="status-dot"></span>Active
         </span>`;

    const tr = document.createElement("tr");

    tr.className = `clickable-row ${
      isArchived ? "row-archived" : ""
    }`;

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


/* =========================================
   RENDER ARCHIVED PATIENT TABLE
========================================= */

function renderArchivedTable() {
  const tbody = document.getElementById("archivedTableBody");

  const q = archivedSearchInput.value.toLowerCase().trim();
  const purok = archivedPurokFilter.value;

  const archivedList = patients.filter((p) => {
    if (p.status !== "Archived") return false;

    const fullName = [
      p.firstName,
      p.middleName,
      p.lastName
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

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
    `${archivedList.length} ${
      archivedList.length === 1
        ? "Archived Record"
        : "Archived Records"
    }`;

  tbody.innerHTML = "";

  if (archivedList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-4 text-muted">
          No archived patient records found.
        </td>
      </tr>
    `;

    return;
  }

  archivedList.forEach((p) => {
    const tr = document.createElement("tr");
    const fullName = [p.firstName, p.middleName, p.lastName]
      .filter(Boolean)
      .join(" ") || p.patientId;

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
        <button
          type="button"
          class="restore-medicine-btn"
          data-restore-id="${p.patientId}"
          title="Restore Patient"
        >
          <img src="../images/restore.svg" alt="" />
          Restore
        </button>
      </td>
    `;

    const restoreBtn = tr.querySelector("[data-restore-id]");
    restoreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      restorePatient(p.patientId, fullName, restoreBtn);
    });

    tbody.appendChild(tr);
  });
}


/* =========================================
   RESTORE PATIENT
========================================= */

async function restorePatient(patientId, patientLabel = "", restoreBtn = null) {
  if (!patientId) return;

  const displayName = patientLabel ? `${patientLabel} (${patientId})` : patientId;
  const confirmed = confirm(
    `Restore ${displayName} back to active patient records?`
  );
  if (!confirmed) return;

  if (restoreBtn) {
    restoreBtn.disabled = true;
  }

  try {
    await patientApiRequest("PATCH", {
      patient_id: patientId,
      action: "restore"
    });

    const archivedModal = bootstrap.Modal.getInstance(
      document.getElementById("archivedPatientsModal")
    );
    if (archivedModal) archivedModal.hide();

    await loadPatients();

    if (selectedPatientId === patientId) {
      openPatientDetailsModal(patientId);
    }

    alert("Patient successfully restored to active records.");
  } catch (error) {
    console.error("Restore error:", error);

    alert(
      error.message || "Unable to restore patient."
    );

    if (restoreBtn) {
      restoreBtn.disabled = false;
    }
  }
}


/* =========================================
   PATIENT DETAILS MODAL
========================================= */


async function openPatientDetailsModal(patientId) {
  const patient = patients.find(
    (p) => String(p.patientId) === String(patientId)
  );

  if (!patient) return;

  selectedPatientId = patient.patientId;

  const fullName = [
    patient.firstName,
    patient.middleName,
    patient.lastName
  ]
    .filter(Boolean)
    .join(" ");

  const isArchived = patient.status === "Archived";

  document.getElementById("detailFullName").textContent =
    fullName || "--";

  document.getElementById("detailPatientId").textContent =
    patient.patientId;

  document.getElementById("detailAge").textContent =
    formatAgeDisplay(patient);

  document.getElementById("detailGender").textContent =
    patient.gender || "--";

  document.getElementById("detailBirthdate").textContent =
    patient.birthDate || "--";

  document.getElementById("detailPurok").textContent =
    patient.purok || "--";

  document.getElementById("detailContact").textContent =
    patient.contact || "--";

  const badge = document.getElementById("detailStatusBadge");

  badge.className = `status-badge ${
    isArchived ? "status-archived" : "status-active"
  }`;

  badge.innerHTML = `
    <span class="status-dot"></span>
    ${isArchived ? "Archived" : "Active"}
  `;

  document
    .getElementById("editPatientInfoForm")
    .classList.add("d-none");

  document
    .getElementById("archivePatientBtn")
    .classList.toggle("d-none", isArchived);

  // Open the patient details modal first.
  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("patientDetailsModal")
  ).show();

  // Automatically fetch the actual dispensing transactions
  // associated with this patient's ID.
  await loadPatientDispensationHistory(patient.patientId);
}



/* =========================================
   IMMUNIZATION SCHEDULE
========================================= */

async function loadImmunizationSchedule() {
  try {
    const rows = await referenceApiRequest("immunization_schedule");

    IMMUNIZATION_ROWS = rows
      .filter((row) => row.is_active === true)
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((row) => {
        const schedules = Array.isArray(row.dose_schedule)
          ? row.dose_schedule
          : [];

        return {
          bakuna: row.vaccine_name,
          doses: schedules.map((schedule, index) => ({
            badge: String(index + 1),
            schedule: schedule
          })),
          datesCount: schedules.length
        };
      });

    buildImmunizationScheduleRows();

  } catch (error) {
    console.error("Unable to load immunization schedule:", error);

    document.getElementById("immunizationScheduleBody").innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-danger py-4">
          Unable to load immunization schedule.
        </td>
      </tr>
    `;
  }
}

function buildImmunizationScheduleRows() {
  const tbody = document.getElementById(
    "immunizationScheduleBody"
  );

  tbody.innerHTML = "";

  IMMUNIZATION_ROWS.forEach((row, rIdx) => {
    const tr = document.createElement("tr");

    const doseHtml = row.doses
      .map(
        (d) => `
          <div class="d-flex align-items-center justify-content-center mb-1 last:mb-0">
            <span class="imm-dose-badge">${d.badge}</span>
            <span class="imm-dose-schedule">${d.schedule}</span>
          </div>
        `
      )
      .join("");

    const dateInputsHtml = Array.from(
      { length: row.datesCount },
      (_, dIdx) => `
        <div class="imm-date-slot">
          <input
            type="text"
            class="imm-date-input imm-editable-field"
            data-imm-row="${rIdx}"
            data-imm-dose="${dIdx}"
            placeholder="MM/DD/YY"
            disabled
          />
        </div>
      `
    ).join("");

    tr.innerHTML = `
      <td>${row.bakuna}</td>

      <td class="imm-dose-cell">
        ${doseHtml}
      </td>

      <td>
        <div class="imm-dates-wrap">
          ${dateInputsHtml}
        </div>
      </td>

      <td>
        <input
          type="text"
          class="imm-remarks-input imm-editable-field"
          data-imm-rem="${rIdx}"
          placeholder="Next dose / notes"
          disabled
        />
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function setImmunizationEditMode(editing) {
  isEditingImmCard = Boolean(editing);

  document
    .querySelectorAll(".imm-editable-field")
    .forEach((el) => {
      el.disabled = !isEditingImmCard;
    });

  document
    .getElementById("toggleEditImmCardBtn")
    .classList.toggle("d-none", isEditingImmCard);

  document
    .getElementById("cancelEditImmCardBtn")
    .classList.toggle("d-none", !isEditingImmCard);

  document
    .getElementById("saveImmCardBtn")
    .classList.toggle("d-none", !isEditingImmCard);
}

function loadImmunizationCardForPatient(patient) {
  const imm = patient.immunizationCard || {};

  const fullName = [    patient.firstName,    patient.middleName,    patient.lastName  ]
    .filter(Boolean)
    .join(" ");

  document.getElementById("immModalPatientId").textContent =
    patient.patientId;

  document.getElementById("immChildName").value =
    imm.childName || fullName;

  document.getElementById("immDob").value =
    imm.dob || patient.birthDate || "";

  document.getElementById("immPob").value =
    imm.pob || "";

  document.getElementById("immAddress").value =
    imm.address || patient.purok || "";

  document.getElementById("immMotherName").value =
    imm.motherName || "";

  document.getElementById("immFatherName").value =
    imm.fatherName || "";

  document.getElementById("immBirthHeight").value =
    imm.birthHeight || "";

  document.getElementById("immBirthWeight").value =
    imm.birthWeight || "";

  document.getElementById("immHealthCenter").value =
    imm.healthCenter || "Tungkop Health Center";

  document.getElementById("immBarangay").value =
    imm.barangay || "Tungkop";

  document.getElementById("immFamilyNo").value =
    imm.familyNo || "";

  const sexVal = imm.sex || patient.gender || "";

  document.getElementById("immSexMale").checked =
    sexVal === "Male";

  document.getElementById("immSexFemale").checked =
    sexVal === "Female";

  document.querySelectorAll("[data-imm-row]").forEach((inp) => {
    const r = inp.dataset.immRow;
    const d = inp.dataset.immDose;

    inp.value =
      (imm.dates && imm.dates[`${r}_${d}`]) || "";
  });

  document.querySelectorAll("[data-imm-rem]").forEach((inp) => {
    const r = inp.dataset.immRem;

    inp.value =
      (imm.remarks && imm.remarks[r]) || "";
  });

  setImmunizationEditMode(false);
}


/* =========================================
   REGISTER PATIENT
========================================= */

// Validate registration contact number: exactly 11 digits.
const regContactInput = document.getElementById("regContact");

regContactInput.addEventListener("input", () => {
  // Remove anything that is not a digit.
  regContactInput.value = regContactInput.value
    .replace(/\D/g, "")
    .slice(0, 11);

  const isValid = /^\d{11}$/.test(regContactInput.value);

  regContactInput.setCustomValidity(
    isValid
      ? ""
      : "Contact number must contain exactly 11 digits."
  );
});

document
  .getElementById("addPatientModal")
  .addEventListener("show.bs.modal", () => {
    document.getElementById("addPatientForm").reset();

    document.querySelectorAll("#addPatientForm select.custom-select")
      .forEach(syncSelectDropdowns);

    document.getElementById("nextPatientIdBadge").textContent =
      "Generated upon registration";

    updateAgeField("regBirthDate", "regAge");
  });

document
  .getElementById("addPatientForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

// Validate contact number before submitting.
const contactNumber = regContactInput.value.trim();

if (!/^\d{11}$/.test(contactNumber)) {
  regContactInput.setCustomValidity(
    "Contact number must contain exactly 11 digits."
  );

  regContactInput.reportValidity();
  return;
}

regContactInput.setCustomValidity("");

const birthDate =
  document.getElementById("regBirthDate").value;

    const newPatient = {
      first_name: document
        .getElementById("regFirstName").value.trim(),

      middle_name: document
        .getElementById("regMiddleName").value.trim(),

      last_name: document
        .getElementById("regLastName").value.trim(),

      birth_date: birthDate,

      gender: document
        .getElementById("regGender").value,

      purok: document
        .getElementById("regPurok").value,

      contact: contactNumber
    };

    try {
      await patientApiRequest("POST", newPatient);

      await loadPatients();

      bootstrap.Modal.getOrCreateInstance(
        document.getElementById("addPatientModal")
      ).hide();

      alert("Patient registered successfully.");

    } catch (error) {
      console.error("Registration error:", error);

      alert(
        error.message || "Unable to register patient."
      );
    }
  });


/* =========================================
   EDIT PATIENT
========================================= */

document
  .getElementById("editPatientInfoBtn")
  .addEventListener("click", () => {
    const patient = patients.find(
      (p) => p.patientId === selectedPatientId
    );

    if (!patient) return;

    document.getElementById("editFirstName").value =
      patient.firstName;

    document.getElementById("editMiddleName").value =
      patient.middleName;

    document.getElementById("editLastName").value =
      patient.lastName;

    document.getElementById("editBirthDate").value =
      patient.birthDate;

    document.getElementById("editGender").value =
      patient.gender || "Male";

    document.getElementById("editPurok").value =
      patient.purok || "";

    document.getElementById("editContact").value =
      patient.contact || "";

    enhanceSelectDropdowns();

    updateAgeField("editBirthDate", "editAge");

    document
      .getElementById("editPatientInfoForm")
      .classList.remove("d-none");
  });

document
  .getElementById("cancelEditPatientInfoBtn")
  .addEventListener("click", () => {
    document
      .getElementById("editPatientInfoForm")
      .classList.add("d-none");
  });

document
  .getElementById("editPatientInfoForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!selectedPatientId) return;

    const birthDate =
      document.getElementById("editBirthDate").value;

    if (!calculateAgeFromBirthDate(birthDate)) {
      alert(
        "Please enter a valid birth date that is not in the future."
      );
      return;
    }

    const updatedPatient = {
      patient_id: selectedPatientId,
      action: "update",

      first_name: document
        .getElementById("editFirstName").value.trim(),

      middle_name: document
        .getElementById("editMiddleName").value.trim(),

      last_name: document
        .getElementById("editLastName").value.trim(),

      birth_date: birthDate,

      gender: document
        .getElementById("editGender").value,

      purok: document
        .getElementById("editPurok").value,

      contact: document
        .getElementById("editContact").value.trim()
    };

    try {
      await patientApiRequest("PATCH", updatedPatient);

      await loadPatients();

      document
        .getElementById("editPatientInfoForm")
        .classList.add("d-none");

      openPatientDetailsModal(selectedPatientId);

      alert("Patient information updated successfully.");

    } catch (error) {
      console.error("Update error:", error);

      alert(
        error.message || "Unable to update patient."
      );
    }
  });


/* =========================================
   ARCHIVE PATIENT
========================================= */

document
  .getElementById("archivePatientBtn")
  .addEventListener("click", async () => {
    if (!selectedPatientId) return;

    if (
      !confirm("Are you sure you want to archive this patient?")
    ) {
      return;
    }

    try {
      await patientApiRequest("PATCH", {
        patient_id: selectedPatientId,
        action: "archive"
      });

      await loadPatients();

      openPatientDetailsModal(selectedPatientId);

      alert("Patient archived successfully.");

    } catch (error) {
      console.error("Archive error:", error);

      alert(
        error.message || "Unable to archive patient."
      );
    }
  });


/* =========================================
   IMMUNIZATION CARD EVENTS
========================================= */

document
  .getElementById("immunizationCardBtn")
  .addEventListener("click", () => {
    const patient = patients.find(
      (p) => p.patientId === selectedPatientId
    );

    if (!patient) return;

    loadImmunizationCardForPatient(patient);

    bootstrap.Modal.getOrCreateInstance(
      document.getElementById("immunizationCardModal")
    ).show();
  });

document
  .getElementById("toggleEditImmCardBtn")
  .addEventListener("click", () => {
    setImmunizationEditMode(true);
  });

document
  .getElementById("cancelEditImmCardBtn")
  .addEventListener("click", () => {
    const patient = patients.find(
      (p) => p.patientId === selectedPatientId
    );

    if (patient) {
      loadImmunizationCardForPatient(patient);
    }
  });

// Temporary save handler.
// Immunization saving will be connected to Supabase separately.
document
  .getElementById("immunizationCardForm")
  .addEventListener("submit", (e) => {
    e.preventDefault();

    alert(
      "Immunization card saving is not connected to the database yet."
    );

    setImmunizationEditMode(false);
  });


/* =========================================
   SEARCH AND FILTER EVENTS
========================================= */

function syncClearBtn(input, btn) {
  btn.classList.toggle(
    "d-none",
    input.value.trim().length === 0
  );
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

  syncClearBtn(
    archivedSearchInput,
    clearArchivedSearchBtn
  );

  archivedSearchInput.focus();

  renderArchivedTable();
});

archivedSearchInput.addEventListener("input", () => {
  syncClearBtn(
    archivedSearchInput,
    clearArchivedSearchBtn
  );

  renderArchivedTable();
});

archivedPurokFilter.addEventListener(
  "change",
  renderArchivedTable
);


/* =========================================
   AGE INPUT EVENTS
========================================= */

document
  .getElementById("regBirthDate")
  .addEventListener("change", () => {
    updateAgeField("regBirthDate", "regAge");
  });

document
  .getElementById("editBirthDate")
  .addEventListener("change", () => {
    updateAgeField("editBirthDate", "editAge");
  });

// Prevent manual age editing.
document.getElementById("regAge").readOnly = true;
document.getElementById("editAge").readOnly = true;


/* =========================================
   INITIALIZE PAGE
========================================= */

async function initializePage() {
  initSidebarIconStates();
  initSidebarCollapse();
  initPageLeaveAnimation();
  enhanceSelectDropdowns();
  bindNameAutoCapitalize([
    "regFirstName",
    "regMiddleName",
    "regLastName",
    "editFirstName",
    "editMiddleName",
    "editLastName"
  ]);

  await Promise.all([
    loadPuroks(),
    loadImmunizationSchedule()
  ]);

  await loadPatients();
}

initializePage();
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

const PATIENTS_DIRECTORY = [
  { id: "PAT-00412", name: "Juan Dela Cruz", age: 42, gender: "Male", purok: "ACACIA: Katambak" },
  { id: "PAT-00389", name: "Rosa Morales", age: 54, gender: "Female", purok: "SOUTH: Tulingan" },
  { id: "PAT-00215", name: "Antonio Bautista", age: 61, gender: "Male", purok: "ACACIA: Katambak" },
  { id: "PAT-00194", name: "Corazon Ramos", age: 36, gender: "Female", purok: "NAZARETH: Tangigue" },
  { id: "PAT-00502", name: "Eduardo Mendoza", age: 49, gender: "Male", purok: "MIDORI" },
  { id: "PAT-00108", name: "Luzviminda Cruz", age: 66, gender: "Female", purok: "BANTAYAN: Blue Marlin" }
];

const MEDICINE_CATALOG = [
  {
    code: "MED-00101",
    id: "MED-00101",
    name: "Amoxicillin",
    fullTitle: "Amoxicillin 500mg Capsule",
    dosage: "500mg",
    unit: "Capsule",
    category: "Antibiotics",
    minStock: 250,
    dailyBurnRate: 25,
    status: "Active"
  },
  {
    code: "MED-00102",
    id: "MED-00102",
    name: "Paracetamol",
    fullTitle: "Paracetamol 500mg Tablet",
    dosage: "500mg",
    unit: "Tablet",
    category: "Pain and Fever Medicines",
    minStock: 200,
    dailyBurnRate: 18,
    status: "Active"
  },
  {
    code: "MED-00106",
    id: "MED-00106",
    name: "Paracetamol",
    fullTitle: "Paracetamol 250mg/5ml Syrup",
    dosage: "250mg/5ml",
    unit: "Bottle",
    category: "Pain and Fever Medicines",
    minStock: 150,
    dailyBurnRate: 12,
    status: "Active"
  },
  {
    code: "MED-00103",
    id: "MED-00103",
    name: "Cetirizine",
    fullTitle: "Cetirizine 10mg Tablet",
    dosage: "10mg",
    unit: "Tablet",
    category: "Non-Communicable Disease Medicines",
    minStock: 200,
    dailyBurnRate: 15,
    status: "Active"
  }
];

let availableStock = [
  {
    batchId: "BTH-00001",
    batchDetailId: "BTD-00001",
    medicineId: "MED-00101",
    name: "Amoxicillin",
    dosage: "500mg",
    unit: "Capsule",
    category: "Antibiotics",
    availableQty: 450,
    earliestExpiry: "2026-12-26"
  },
  {
    batchId: "BTH-00005",
    batchDetailId: "BTD-00005",
    medicineId: "MED-00101",
    name: "Amoxicillin",
    dosage: "500mg",
    unit: "Capsule",
    category: "Antibiotics",
    availableQty: 400,
    earliestExpiry: "2027-03-15"
  },
  {
    batchId: "BTH-00002",
    batchDetailId: "BTD-00002",
    medicineId: "MED-00102",
    name: "Paracetamol",
    dosage: "500mg",
    unit: "Tablet",
    category: "Pain and Fever Medicines",
    availableQty: 140,
    earliestExpiry: "2027-01-08"
  },
  {
    batchId: "BTH-00004",
    batchDetailId: "BTD-00004",
    medicineId: "MED-00102",
    name: "Paracetamol",
    dosage: "500mg",
    unit: "Tablet",
    category: "Pain and Fever Medicines",
    availableQty: 40,
    earliestExpiry: "2027-05-30"
  },
  {
    batchId: "BTH-00006",
    batchDetailId: "BTD-00006",
    medicineId: "MED-00106",
    name: "Paracetamol",
    dosage: "250mg/5ml",
    unit: "Bottle",
    category: "Pain and Fever Medicines",
    availableQty: 95,
    earliestExpiry: "2027-02-10"
  },
  {
    batchId: "BTH-00003",
    batchDetailId: "BTD-00003",
    medicineId: "MED-00103",
    name: "Cetirizine",
    dosage: "10mg",
    unit: "Tablet",
    category: "Non-Communicable Disease Medicines",
    availableQty: 640,
    earliestExpiry: "2027-06-30"
  }
];

let transactions = [
  {
    id: "TXN-00342",
    type: "Medicine Dispensing",
    date: "2026-12-09",
    time: "10:45 AM",
    partyName: "Juan Dela Cruz",
    partyCode: "PAT-00412",
    batchId: "BTH-00001",
    patientInfo: {
      id: "PAT-00412",
      name: "Juan Dela Cruz",
      age: 42,
      gender: "Male",
      purok: "ACACIA: Katambak"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Santos",
    items: [
      {
        batchId: "BTH-00001",
        batchDetailId: "BTD-00001",
        medicineId: "MED-00101",
        medicineName: "Amoxicillin",
        dosage: "500mg",
        unit: "Capsule",
        qty: 21,
        expiration: "2026-12-26"
      },
      {
        batchId: "BTH-00002",
        batchDetailId: "BTD-00002",
        medicineId: "MED-00102",
        medicineName: "Paracetamol",
        dosage: "500mg",
        unit: "Tablet",
        qty: 15,
        expiration: "2027-01-08"
      }
    ]
  },
  {
    id: "TXN-00341",
    type: "Stock Received",
    date: "2026-12-09",
    time: "09:30 AM",
    partyName: "DNC Drug Store",
    partyCode: "BTH-00001",
    batchId: "BTH-00001",
    patientInfo: null,
    staffName: "Elena Rivera",
    staffFullName: "Elena Rivera",
    items: [
      {
        batchId: "BTH-00001",
        batchDetailId: "BTD-00001",
        medicineId: "MED-00101",
        medicineName: "Amoxicillin",
        dosage: "500mg",
        unit: "Capsule",
        qty: 300,
        expiration: "2026-12-26"
      },
      {
        batchId: "BTH-00002",
        batchDetailId: "BTD-00002",
        medicineId: "MED-00102",
        medicineName: "Paracetamol",
        dosage: "500mg",
        unit: "Tablet",
        qty: 200,
        expiration: "2027-01-08"
      }
    ]
  },
  {
    id: "TXN-00340",
    type: "Medicine Dispensing",
    date: "2026-12-08",
    time: "02:15 PM",
    partyName: "Rosa Morales",
    partyCode: "PAT-00389",
    batchId: "BTH-00002",
    patientInfo: {
      id: "PAT-00389",
      name: "Rosa Morales",
      age: 54,
      gender: "Female",
      purok: "SOUTH: Tulingan"
    },
    staffName: "Carlos Garcia",
    staffFullName: "Carlos Garcia",
    items: [
      {
        batchId: "BTH-00002",
        batchDetailId: "BTD-00002",
        medicineId: "MED-00102",
        medicineName: "Paracetamol",
        dosage: "500mg",
        unit: "Tablet",
        qty: 20,
        expiration: "2027-01-08"
      }
    ]
  },
  {
    id: "TXN-00339",
    type: "Stock Received",
    date: "2026-12-05",
    time: "11:00 AM",
    partyName: "Cebu Surgical",
    partyCode: "BTH-00004",
    batchId: "BTH-00004",
    patientInfo: null,
    staffName: "Roberto Diaz",
    staffFullName: "Roberto Diaz",
    items: [
      {
        batchId: "BTH-00004",
        batchDetailId: "BTD-00004",
        medicineId: "MED-00102",
        medicineName: "Paracetamol",
        dosage: "500mg",
        unit: "Tablet",
        qty: 500,
        expiration: "2027-05-30"
      }
    ]
  },
  {
    id: "TXN-00338",
    type: "Medicine Dispensing",
    date: "2026-12-04",
    time: "03:50 PM",
    partyName: "Antonio Bautista",
    partyCode: "PAT-00215",
    batchId: "BTH-00003",
    patientInfo: {
      id: "PAT-00215",
      name: "Antonio Bautista",
      age: 61,
      gender: "Male",
      purok: "ACACIA: Katambak"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Santos",
    items: [
      {
        batchId: "BTH-00003",
        batchDetailId: "BTD-00003",
        medicineId: "MED-00103",
        medicineName: "Cetirizine",
        dosage: "10mg",
        unit: "Tablet",
        qty: 10,
        expiration: "2027-06-30"
      }
    ]
  }
];

let txnCounter = 342;
let batchCounter = 6;
let batchDetailCounter = 6;

let draftStockItems = [];
let draftDispenseItems = [];

let selectedStockFormulation = null;
let selectedDispenseMed = null;
let reopenParentModalId = null;
let currentStockBatchId = null;

const recentTransactionsBody = document.getElementById("recentTransactionsBody");
const recentSearchInput = document.getElementById("recentSearchInput");
const recentTypeFilter = document.getElementById("recentTypeFilter");
const clearRecentSearchBtn = document.getElementById("clearRecentSearchBtn");

const stockSupplierSelect = document.getElementById("stockSupplierInput");
const customSupplierWrapper = document.getElementById("customSupplierWrapper");
const customSupplierInput = document.getElementById("customSupplierInput");
const stockReceivedByInput = document.getElementById("stockReceivedByInput");

const dispensePatientSelect = document.getElementById("dispensePatientSelect");
const dispensePatientSearchInput = document.getElementById("dispensePatientSearchInput");
const dispensePatientDropdown = document.getElementById("dispensePatientDropdown");
const clearDispensePatientBtn = document.getElementById("clearDispensePatientBtn");
const dispenseByInput = document.getElementById("dispenseByInput");

/* ==================== HELPERS ==================== */

function todayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatNowTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function safeText(value) {
  return String(value ?? "");
}

function getNextTxnId() {
  return `TXN-${String(txnCounter + 1).padStart(5, "0")}`;
}

function getNextBatchId() {
  return `BTH-${String(batchCounter + 1).padStart(5, "0")}`;
}

function getDaysUntilDate(dateStr) {
  if (!dateStr) return null;
  const cleanStr = String(dateStr).trim().slice(0, 10);
  const parsed = new Date(`${cleanStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((parsed - today) / (1000 * 60 * 60 * 24));
}

function getFefoPriority(expirationDate) {
  const daysLeft = getDaysUntilDate(expirationDate);
  if (daysLeft === null) return { level: "unknown", label: "No Expiry", badgeClass: "fefo-expired" };
  if (daysLeft < 0) return { level: "expired", label: "Expired", badgeClass: "fefo-expired" };
  if (daysLeft <= 21) return { level: "urgent", label: "Dispense First (≤21d)", badgeClass: "fefo-urgent" };
  if (daysLeft <= 45) return { level: "soon", label: "Near Expiry (22–45d)", badgeClass: "fefo-soon" };
  if (daysLeft <= 90) return { level: "watch", label: "Watchlist (46–90d)", badgeClass: "fefo-watch" };
  return { level: "normal", label: "Normal Shelf Life", badgeClass: "fefo-normal" };
}

function getMedicineStockSummary(medicineId) {
  const batches = availableStock.filter((stock) => {
    if (stock.medicineId !== medicineId || stock.availableQty <= 0) return false;
    const daysLeft = getDaysUntilDate(stock.earliestExpiry);
    return daysLeft === null || daysLeft >= 0;
  });

  if (batches.length === 0) {
    return {
      availableQty: 0,
      batches: [],
      earliestExpiry: "--"
    };
  }

  const totalAvailable = batches.reduce((total, batch) => total + batch.availableQty, 0);

  const sortedBatches = [...batches].sort((a, b) => {
    const expiryComparison = safeText(a.earliestExpiry).localeCompare(safeText(b.earliestExpiry));
    if (expiryComparison !== 0) return expiryComparison;
    return safeText(a.batchDetailId).localeCompare(safeText(b.batchDetailId));
  });

  return {
    availableQty: totalAvailable,
    batches: sortedBatches,
    earliestExpiry: sortedBatches[0].earliestExpiry || "--"
  };
}

function getEstimatedDailyBurn(med) {
  if (Number(med.dailyBurnRate) > 0) return Number(med.dailyBurnRate);
  const minStock = Math.max(20, Number(med.minStock) || 100);
  return Math.max(5, Math.round(minStock / 14));
}

function getMedicineDepletionPrediction(med) {
  const summary = getMedicineStockSummary(med.id);
  const qty = summary.availableQty;
  const minStock = Number(med.minStock) || 0;
  const dailyRate = getEstimatedDailyBurn(med);

  if (qty <= 0) {
    return {
      hasStock: false,
      usableQty: 0,
      daysLeft: 0,
      dailyRate,
      deficit: 0 - minStock,
      runoutDateLabel: "No usable stock",
      badgeText: "0 days left"
    };
  }

  const daysLeft = Math.max(1, Math.ceil(qty / dailyRate));
  const runoutDate = new Date();
  runoutDate.setHours(0, 0, 0, 0);
  runoutDate.setDate(runoutDate.getDate() + daysLeft);

  const formattedDate = runoutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return {
    hasStock: true,
    usableQty: qty,
    daysLeft,
    dailyRate,
    deficit: qty - minStock,
    runoutDateLabel: formattedDate,
    badgeText: `~${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`
  };
}

function getDepletionRiskItems() {
  const activeMeds = MEDICINE_CATALOG.filter((m) => m.status !== "Archived");
  return activeMeds
    .map((med) => ({
      med,
      pred: getMedicineDepletionPrediction(med)
    }))
    .filter(({ med, pred }) => pred.usableQty <= (Number(med.minStock) || 0) || (pred.daysLeft !== null && pred.daysLeft <= 21))
    .sort((a, b) => (a.pred.daysLeft ?? 999) - (b.pred.daysLeft ?? 999));
}

function getNearExpiryItems() {
  const items = [];
  const activeMap = new Map(
    MEDICINE_CATALOG.filter((m) => m.status !== "Archived").map((m) => [m.id, m])
  );

  availableStock.forEach((batch) => {
    const med = activeMap.get(batch.medicineId);
    if (!med) return;

    const qty = Number(batch.availableQty || 0);
    if (qty <= 0) return;

    const expiryRaw = String(batch.earliestExpiry || "").trim();
    const daysLeft = getDaysUntilDate(expiryRaw);
    if (daysLeft === null || daysLeft < 0 || daysLeft > 90) return;

    const expiryFormatted = new Date(`${expiryRaw.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", {
      month: "long",
      day: "2-digit",
      year: "numeric"
    });

    const priority = getFefoPriority(expiryRaw);

    items.push({
      medId: med.id,
      medName: med.name,
      dosage: med.dosage,
      unit: med.unit,
      category: med.category,
      batchCode: batch.batchId || "Batch",
      qty,
      expiryRaw,
      expiryFormatted,
      daysLeft,
      statusLabel: priority.label
    });
  });

  return items.sort((a, b) => {
    if (a.daysLeft !== b.daysLeft) return a.daysLeft - b.daysLeft;
    return String(a.expiryRaw).localeCompare(String(b.expiryRaw));
  });
}

function updateDashboardKpis() {
  const activeMeds = MEDICINE_CATALOG.filter((m) => m.status !== "Archived");
  const lowStockMeds = activeMeds.filter((med) => {
    const summary = getMedicineStockSummary(med.id);
    return summary.availableQty <= (Number(med.minStock) || 0);
  });

  const depletionRisks = getDepletionRiskItems();
  const nearExpiryItems = getNearExpiryItems();

  const totalPatientsEl = document.getElementById("kpiTotalPatients");
  const totalMedicinesEl = document.getElementById("kpiTotalMedicines");
  const lowStockEl = document.getElementById("kpiLowStock");
  const riskLabelEl = document.getElementById("kpiDepletionRiskLabel");
  const nearExpiryEl = document.getElementById("kpiNearExpiration");

  if (totalPatientsEl) totalPatientsEl.textContent = PATIENTS_DIRECTORY.length.toLocaleString();
  if (totalMedicinesEl) totalMedicinesEl.textContent = activeMeds.length.toLocaleString();
  if (lowStockEl) lowStockEl.textContent = lowStockMeds.length.toLocaleString();
  if (riskLabelEl) {
    riskLabelEl.textContent = `${depletionRisks.length} ${depletionRisks.length === 1 ? "Depletion Risk" : "Depletion Risks"}`;
  }
  if (nearExpiryEl) nearExpiryEl.textContent = nearExpiryItems.length.toLocaleString();
}

function showError(message) {
  alert(message);
}

function showSuccess(message) {
  alert(message);
}

function swapToSubModal(parentModalId, subModalId) {
  reopenParentModalId = parentModalId;
  const parentEl = document.getElementById(parentModalId);
  const subEl = document.getElementById(subModalId);
  const parentInstance = bootstrap.Modal.getInstance(parentEl);

  if (parentInstance) {
    parentEl.addEventListener("hidden.bs.modal", function onParentHidden() {
      parentEl.removeEventListener("hidden.bs.modal", onParentHidden);
      bootstrap.Modal.getOrCreateInstance(subEl).show();
    });
    parentInstance.hide();
  } else {
    bootstrap.Modal.getOrCreateInstance(subEl).show();
  }
}

function closeSubModalAndReopenParent(subModalId) {
  const subEl = document.getElementById(subModalId);
  const subInstance = bootstrap.Modal.getInstance(subEl);
  const targetParentId = reopenParentModalId;
  reopenParentModalId = null;

  if (subInstance) {
    subEl.addEventListener("hidden.bs.modal", function onSubHidden() {
      subEl.removeEventListener("hidden.bs.modal", onSubHidden);
      if (targetParentId) {
        bootstrap.Modal.getOrCreateInstance(document.getElementById(targetParentId)).show();
      }
    });
    subInstance.hide();
  } else if (targetParentId) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(targetParentId)).show();
  }
}

/* ==================== PREDICTION MODALS (RED & YELLOW/AMBER) ==================== */

function openDepletionPredictionsModal() {
  const container = document.getElementById("depletionPredictionsBody");
  const risks = getDepletionRiskItems();

  if (risks.length === 0) {
    container.innerHTML = `
      <div class="prediction-item-card prediction-item-rose text-center py-4 text-muted">
        No medicines currently have critical stock depletion risk.
      </div>
    `;
  } else {
    container.innerHTML = risks
      .map(({ med, pred }) => {
        const deficitLabel =
          pred.deficit < 0 ? `${pred.deficit.toLocaleString()} ${med.unit.toLowerCase()}s` : "Near Min.";
        return `
          <div class="prediction-item-card prediction-item-rose">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div class="fw-bold text-dark">${med.name} ${med.dosage}</div>
                <div class="small text-teal fw-medium">${med.id} • ${med.category}</div>
              </div>
              <span class="prediction-days-pill days-pill-rose">${pred.badgeText}</span>
            </div>

            <div class="prediction-metrics-box metrics-box-rose">
              <div>
                <div class="metric-mini-label">USABLE STOCK</div>
                <div class="metric-mini-val-rose">${Number(pred.usableQty).toLocaleString()} ${med.unit.toLowerCase()}s</div>
              </div>
              <div>
                <div class="metric-mini-label">VS MIN. STOCK</div>
                <div class="metric-mini-val-rose">${deficitLabel}</div>
              </div>
              <div>
                <div class="metric-mini-label">BURN RATE</div>
                <div class="metric-mini-val-rose">~${pred.dailyRate} /day</div>
              </div>
            </div>

            <div class="small text-muted">
              Estimated runout around <strong class="text-danger">${pred.runoutDateLabel}</strong> based on clinic consumption rate.
            </div>
          </div>
        `;
      })
      .join("");
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById("depletionPredictionsModal")).show();
}

function openNearExpiryPredictionsModal() {
  const container = document.getElementById("nearExpiryPredictionsBody");
  const items = getNearExpiryItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="prediction-item-card prediction-item-amber text-center py-4 text-muted">
        No batches expiring within the next 90 days.
      </div>
    `;
  } else {
    container.innerHTML = items
      .map(
        (item) => `
          <div class="prediction-item-card prediction-item-amber">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div class="fw-bold text-dark">${item.medName} ${item.dosage}</div>
                <div class="small text-teal fw-medium">${item.category} • ${item.batchCode}</div>
              </div>
              <span class="prediction-days-pill days-pill-amber">~${item.daysLeft} ${item.daysLeft === 1 ? "Day Left" : "Days Left"}</span>
            </div>

            <div class="prediction-metrics-box metrics-box-amber">
              <div>
                <div class="metric-mini-label">CURRENT</div>
                <div class="metric-mini-val-amber">${item.qty.toLocaleString()} ${item.unit.toLowerCase()}s</div>
              </div>
              <div>
                <div class="metric-mini-label">EXPIRY DATE</div>
                <div class="metric-mini-val-amber">${item.expiryFormatted}</div>
              </div>
              <div>
                <div class="metric-mini-label">FEFO PRIORITY</div>
                <div class="metric-mini-val-amber">${item.statusLabel}</div>
              </div>
            </div>

            <div class="small text-muted">
              Dispense first under FEFO guidelines to minimize medicine wastage.
            </div>
          </div>
        `
      )
      .join("");
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById("nearExpiryPredictionsModal")).show();
}

document.getElementById("openLowStockPredictionsBtn").addEventListener("click", openDepletionPredictionsModal);
document.getElementById("openNearExpiryPredictionsBtn").addEventListener("click", openNearExpiryPredictionsModal);

/* ==================== RECENT TRANSACTIONS TABLE ==================== */

function renderRecentTransactions() {
  if (!recentTransactionsBody) return;

  const query = recentSearchInput ? recentSearchInput.value.toLowerCase().trim() : "";
  const selectedType = recentTypeFilter ? recentTypeFilter.value : "";

  const filtered = transactions
    .filter((t) => {
      const itemMatch = (t.items || []).some(
        (item) =>
          safeText(item.batchDetailId).toLowerCase().includes(query) ||
          safeText(item.batchId).toLowerCase().includes(query) ||
          safeText(item.medicineName).toLowerCase().includes(query)
      );

      const matchesText =
        !query ||
        safeText(t.id).toLowerCase().includes(query) ||
        safeText(t.batchId).toLowerCase().includes(query) ||
        safeText(t.partyName).toLowerCase().includes(query) ||
        safeText(t.partyCode).toLowerCase().includes(query) ||
        safeText(t.staffName).toLowerCase().includes(query) ||
        (t.staffFullName && safeText(t.staffFullName).toLowerCase().includes(query)) ||
        safeText(t.type).toLowerCase().includes(query) ||
        itemMatch;

      const matchesType = !selectedType || t.type === selectedType;
      return matchesText && matchesType;
    })
    .slice(0, 5);

  recentTransactionsBody.innerHTML = "";

  if (filtered.length === 0) {
    recentTransactionsBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No recent transactions match your filter.</td></tr>`;
    return;
  }

  filtered.forEach((t) => {
    const isStock = t.type === "Stock Received";
    const iconSrc = isStock ? "../images/supplier.svg" : "../images/person.svg";
    const badgeClass = isStock ? "type-received" : "type-dispensed";
    const subCode = isStock ? (t.batchId || t.partyCode) : t.partyCode;

    const row = document.createElement("tr");
    row.className = "clickable-row";
    row.innerHTML = `
      <td class="txn-id-cell">${t.id}</td>
      <td>
        <div class="d-flex align-items-center gap-2">
          <span class="entity-icon-box">
            <img src="${iconSrc}" alt="" class="ui-icon-sm ui-icon-teal" />
          </span>
          <div>
            <div class="fw-semibold text-dark">${t.partyName}</div>
            <div class="small text-muted">${subCode || "--"}</div>
          </div>
        </div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${t.staffName}</div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${t.date}</div>
        <div class="small text-muted">${t.time}</div>
      </td>
      <td>
        <span class="type-pill ${badgeClass}">
          <span class="type-dot"></span>
          <span>${t.type}</span>
        </span>
      </td>
    `;
    row.addEventListener("click", () => openTransactionDetailsModal(t.id));
    recentTransactionsBody.appendChild(row);
  });
}

function openTransactionDetailsModal(txnId) {
  const txn = transactions.find((t) => t.id === txnId);
  if (!txn) return;

  const isStock = txn.type === "Stock Received";
  const batchId = txn.batchId || txn.items?.[0]?.batchId || txn.partyCode || "--";

  document.getElementById("detailTxnId").textContent = txn.id;

  const badgeEl = document.getElementById("detailTxnTypeBadge");
  badgeEl.className = `type-pill ${isStock ? "type-received" : "type-dispensed"}`;
  document.getElementById("detailTxnTypeLabel").textContent = isStock ? "Stock Received" : "Medicine Dispensed";

  document.getElementById("detailTxnSubtitle").textContent = isStock
    ? "Inventory replenishment and intake audit record"
    : "Medicine dispensation audit log and patient record";

  const cardsRow = document.getElementById("detailInfoCardsRow");
  if (isStock) {
    cardsRow.innerHTML = `
      <div class="col-md-6">
        <div class="info-panel-card h-100">
          <div class="info-panel-head">
            <img src="../images/supplier.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>SUPPLIER &amp; BATCH ID</span>
          </div>
          <div class="fw-bold fs-6 text-dark">${txn.partyName}</div>
          <div class="small text-muted mt-1">
            Batch ID: <span class="id-pill">${batchId}</span>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="info-panel-card h-100">
          <div class="info-panel-head">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>RECEIVED BY</span>
          </div>
          <div class="fw-bold text-dark mb-1">${txn.staffFullName || txn.staffName}</div>
          <div class="small text-muted">Date Received: ${txn.date} ${txn.time}</div>
        </div>
      </div>
    `;
    document.getElementById("detailItemsTitle").textContent = "RECEIVED MEDICINES & SUPPLIES";
    document.getElementById("detailQtyColHeader").textContent = "QUANTITY";
    document.getElementById("detailItemsCountBadge").textContent = `${txn.items.length} ${txn.items.length === 1 ? "Item" : "Items"} Received`;
  } else {
    const p = txn.patientInfo || {
      name: txn.partyName,
      id: txn.partyCode,
      age: "--",
      gender: "--",
      purok: "--"
    };
    cardsRow.innerHTML = `
      <div class="col-md-7">
        <div class="info-panel-card h-100">
          <div class="info-panel-head">
            <img src="../images/person.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>PATIENT INFORMATION</span>
          </div>
          <div class="fw-bold fs-6 text-dark mb-1">${p.name}</div>
          <div class="small text-muted">Patient ID: <span class="text-dark">${p.id}</span></div>
          <div class="small text-muted">Age: <span class="text-dark">${p.age}</span></div>
          <div class="small text-muted">Gender: <span class="text-dark">${p.gender}</span></div>
          <div class="small text-muted">Purok: <span class="text-dark">${p.purok}</span></div>
        </div>
      </div>
      <div class="col-md-5">
        <div class="info-panel-card h-100">
          <div class="info-panel-head">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>DISPENSED BY</span>
          </div>
          <div class="fw-bold text-dark mb-2">${txn.staffFullName || txn.staffName}</div>
          <div class="small text-muted">Timestamp:</div>
          <div class="small fw-semibold text-dark">${txn.date} ${txn.time}</div>
        </div>
      </div>
    `;
    document.getElementById("detailItemsTitle").innerHTML =
      `DISPENSED MEDICINES <span class="id-pill ms-1">Batch: ${batchId}</span>`;
    document.getElementById("detailQtyColHeader").textContent = "QTY";
    document.getElementById("detailItemsCountBadge").textContent = `${txn.items.length} ${txn.items.length === 1 ? "Item" : "Items"} Prescribed`;
  }

  const itemsBody = document.getElementById("detailItemsTableBody");
  itemsBody.innerHTML = "";

  (txn.items || []).forEach((item) => {
    itemsBody.insertAdjacentHTML("beforeend", `
      <tr>
        <td class="txn-id-cell">${item.batchDetailId || item.batchId || "--"}</td>
        <td class="fw-semibold text-dark">${item.medicineName}</td>
        <td>${item.dosage || "--"}</td>
        <td><span class="badge bg-light text-dark border">${item.unit || "--"}</span></td>
        <td class="fw-bold text-teal">${item.qty}</td>
        <td>${item.expiration || "--"}</td>
      </tr>
    `);
  });

  bootstrap.Modal.getOrCreateInstance(document.getElementById("transactionDetailsModal")).show();
}

/* ==================== SUPPLIER INPUT ==================== */

if (stockSupplierSelect) {
  stockSupplierSelect.addEventListener("change", () => {
    const isOther = stockSupplierSelect.value === "Other";
    customSupplierWrapper.classList.toggle("d-none", !isOther);
    customSupplierInput.required = isOther;

    if (isOther) {
      customSupplierInput.focus();
    } else {
      customSupplierInput.value = "";
    }
  });
}

/* ==================== RECORD STOCK RECEIVED WORKFLOW ==================== */

function renderDraftStockItems() {
  const listEl = document.getElementById("stockItemsList");
  const badge = document.getElementById("stockBatchIdBadge");
  listEl.innerHTML = "";

  if (badge) {
    badge.textContent = currentStockBatchId || "New Batch";
  }

  if (draftStockItems.length === 0) {
    listEl.innerHTML = `<div class="text-center small text-muted py-3">No medicine items added yet. Click below to add one.</div>`;
    return;
  }

  draftStockItems.forEach((item, index) => {
    const unitLabel = item.qty === 1 ? item.unit.toLowerCase() : `${item.unit.toLowerCase()}s`;
    const row = document.createElement("div");
    row.className = "staged-item-row";
    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <span class="staged-link-icon">
          <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        </span>
        <div>
          <div class="fw-bold small text-dark">${item.fullTitle}</div>
          <div class="small text-muted">
            Exp: <strong class="text-teal">${item.expiration}</strong>
          </div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="fw-bold small text-dark">${item.qty.toLocaleString()} ${unitLabel}</span>
        <button type="button" class="btn btn-sm btn-link text-danger p-0" data-remove-stock="${index}" aria-label="Remove item">
          <img src="../images/x_search.svg" alt="" class="ui-icon-sm ui-icon-danger" />
        </button>
      </div>
    `;
    row.querySelector("[data-remove-stock]").addEventListener("click", () => {
      draftStockItems.splice(index, 1);
      renderDraftStockItems();
    });
    listEl.appendChild(row);
  });
}

function resetStockFormulationPicker() {
  selectedStockFormulation = null;
  document.getElementById("stockMedicineSearchInput").value = "";
  document.getElementById("clearStockMedSearchBtn").classList.add("d-none");
  renderStockFormulations();
}

function renderStockFormulations() {
  const q = document.getElementById("stockMedicineSearchInput").value.toLowerCase().trim();
  const badgeEl = document.getElementById("stockFormulationCountBadge");
  const container = document.getElementById("stockFormulationList");

  if (!q) {
    selectedStockFormulation = null;
    badgeEl.textContent = "0 formulations found";
    container.innerHTML = `<div class="formulation-empty-state">Type a medicine name above to view available formulations.</div>`;
    return;
  }

  const matches = MEDICINE_CATALOG.filter((m) =>
    m.fullTitle.toLowerCase().includes(q) ||
    m.name.toLowerCase().includes(q) ||
    m.code.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q)
  );

  if (selectedStockFormulation && !matches.some((m) => m.code === selectedStockFormulation.code)) {
    selectedStockFormulation = null;
  }

  badgeEl.textContent = `${matches.length} ${matches.length === 1 ? "formulation" : "formulations"} found`;
  container.innerHTML = "";

  if (matches.length === 0) {
    container.innerHTML = `<div class="formulation-empty-state">No matching active medicines found.</div>`;
    return;
  }

  matches.slice(0, 10).forEach((med) => {
    const isSelected = selectedStockFormulation && selectedStockFormulation.code === med.code;
    const stockSummary = getMedicineStockSummary(med.id);
    const opt = document.createElement("div");
    opt.className = `formulation-option flex-column align-items-start gap-1 ${isSelected ? "is-selected" : ""}`;
    opt.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        <span class="fw-bold small text-dark">${med.fullTitle}</span>
        <span class="badge bg-light text-dark border">${med.unit}</span>
      </div>
      <div class="small text-muted ps-4">${med.code} &bull; ${med.category}</div>
      <div class="small text-teal ps-4 mt-1">
        Current Available Stock: <strong>${stockSummary.availableQty.toLocaleString()}</strong> ${med.unit}
      </div>
    `;
    opt.addEventListener("click", () => {
      selectedStockFormulation = med;
      renderStockFormulations();
    });
    container.appendChild(opt);
  });
}

document.getElementById("openRecordStockBtn").addEventListener("click", () => {
  draftStockItems = [];
  currentStockBatchId = getNextBatchId();

  document.getElementById("stockNextTxnBadge").textContent = getNextTxnId();
  document.getElementById("stockDateReceived").value = todayDate();
  stockReceivedByInput.value = "";

  stockSupplierSelect.value = "";
  customSupplierInput.value = "";
  customSupplierInput.required = false;
  customSupplierWrapper.classList.add("d-none");

  renderDraftStockItems();
  bootstrap.Modal.getOrCreateInstance(document.getElementById("recordStockModal")).show();
});

document.getElementById("openAddStockItemBtn").addEventListener("click", () => {
  document.getElementById("stockItemQty").value = "";
  document.getElementById("stockItemExpiry").value = "";
  resetStockFormulationPicker();
  swapToSubModal("recordStockModal", "addStockItemModal");
});

document.getElementById("cancelStockItemBtn").addEventListener("click", () => {
  closeSubModalAndReopenParent("addStockItemModal");
});

const stockMedicineSearchInput = document.getElementById("stockMedicineSearchInput");
stockMedicineSearchInput.addEventListener("input", (e) => {
  document.getElementById("clearStockMedSearchBtn").classList.toggle("d-none", !e.target.value.trim());
  renderStockFormulations();
});
stockMedicineSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    renderStockFormulations();
  }
});

document.getElementById("clearStockMedSearchBtn").addEventListener("click", () => {
  resetStockFormulationPicker();
  stockMedicineSearchInput.focus();
});

document.getElementById("addStockItemForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedStockFormulation) {
    stockMedicineSearchInput.focus();
    return;
  }
  const qty = Number(document.getElementById("stockItemQty").value);
  const expiry = document.getElementById("stockItemExpiry").value;
  if (!Number.isInteger(qty) || qty <= 0 || !expiry) {
    showError("Enter a valid quantity and expiration date.");
    return;
  }

  draftStockItems.push({
    medicineID: selectedStockFormulation.id,
    medicineName: selectedStockFormulation.name,
    fullTitle: selectedStockFormulation.fullTitle,
    dosage: selectedStockFormulation.dosage,
    unit: selectedStockFormulation.unit,
    category: selectedStockFormulation.category,
    qty,
    expiration: expiry
  });

  renderDraftStockItems();
  closeSubModalAndReopenParent("addStockItemModal");
});

document.getElementById("recordStockForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const selectedSupplier = stockSupplierSelect.value;
  const supplier = selectedSupplier === "Other"
    ? customSupplierInput.value.trim()
    : selectedSupplier;
  const dateRec = document.getElementById("stockDateReceived").value;
  const receivedBy = stockReceivedByInput.value.trim();

  if (!supplier) {
    showError("Please select or enter a supplier.");
    return;
  }

  if (!receivedBy) {
    showError("Please enter who received the stock.");
    stockReceivedByInput.focus();
    return;
  }

  if (!dateRec || draftStockItems.length === 0) {
    showError("Please enter the date received and add at least one medicine.");
    return;
  }

  txnCounter += 1;
  batchCounter += 1;

  const newId = `TXN-${String(txnCounter).padStart(5, "0")}`;
  const newBatchId = currentStockBatchId || `BTH-${String(batchCounter).padStart(5, "0")}`;

  const savedItems = draftStockItems.map((item) => {
    batchDetailCounter += 1;
    const newBatchDetailId = `BTD-${String(batchDetailCounter).padStart(5, "0")}`;

    availableStock.push({
      batchId: newBatchId,
      batchDetailId: newBatchDetailId,
      medicineId: item.medicineID,
      name: item.medicineName,
      dosage: item.dosage,
      unit: item.unit,
      category: item.category,
      availableQty: item.qty,
      earliestExpiry: item.expiration
    });

    return {
      batchId: newBatchId,
      batchDetailId: newBatchDetailId,
      medicineId: item.medicineID,
      medicineName: item.medicineName,
      dosage: item.dosage,
      unit: item.unit,
      qty: item.qty,
      expiration: item.expiration
    };
  });

  transactions.unshift({
    id: newId,
    type: "Stock Received",
    date: dateRec,
    time: formatNowTime(),
    partyName: supplier,
    partyCode: newBatchId,
    batchId: newBatchId,
    patientInfo: null,
    staffName: receivedBy,
    staffFullName: receivedBy,
    items: savedItems
  });

  bootstrap.Modal.getInstance(document.getElementById("recordStockModal")).hide();
  draftStockItems = [];
  currentStockBatchId = null;

  updateDashboardKpis();
  renderRecentTransactions();
  showSuccess(`Stock received (${newId}).`);
});

/* ==================== RECORD DISPENSE MEDICINE WORKFLOW (FEFO) ==================== */

function renderDispensePatientDropdown(forceShow = false) {
  const q = dispensePatientSearchInput.value.toLowerCase().trim();
  const selectedId = dispensePatientSelect.value;

  const matches = PATIENTS_DIRECTORY.filter((p) => {
    const label = `${p.name} (${p.id})`.toLowerCase();
    return (
      !q ||
      label.includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.purok.toLowerCase().includes(q)
    );
  });

  dispensePatientDropdown.innerHTML = "";
  if (matches.length === 0) {
    dispensePatientDropdown.innerHTML = `<div class="small text-muted px-3 py-2">No matching patients found.</div>`;
  } else {
    matches.forEach((p) => {
      const item = document.createElement("div");
      item.className = `patient-picker-item ${p.id === selectedId ? "is-selected" : ""}`;
      item.innerHTML = `
        <div class="fw-semibold small text-dark">${p.name} <span class="text-teal">(${p.id})</span></div>
        <div class="small text-muted">${p.purok} &bull; ${p.age} yrs, ${p.gender}</div>
      `;
      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        dispensePatientSelect.value = p.id;
        dispensePatientSearchInput.value = `${p.name} (${p.id})`;
        clearDispensePatientBtn.classList.remove("d-none");
        dispensePatientDropdown.classList.add("d-none");
      });
      dispensePatientDropdown.appendChild(item);
    });
  }

  if (forceShow || document.activeElement === dispensePatientSearchInput) {
    dispensePatientDropdown.classList.remove("d-none");
  }
}

function initDispensePatientDefault() {
  dispensePatientSelect.value = "";
  dispensePatientSearchInput.value = "";
  clearDispensePatientBtn.classList.add("d-none");
  dispensePatientDropdown.classList.add("d-none");
}

dispensePatientSearchInput.addEventListener("focus", () => renderDispensePatientDropdown(true));
dispensePatientSearchInput.addEventListener("input", () => {
  dispensePatientSelect.value = "";
  const val = dispensePatientSearchInput.value.trim();
  clearDispensePatientBtn.classList.toggle("d-none", val.length === 0);
  renderDispensePatientDropdown(true);
});
dispensePatientSearchInput.addEventListener("blur", () => {
  setTimeout(() => dispensePatientDropdown.classList.add("d-none"), 120);
});

clearDispensePatientBtn.addEventListener("click", () => {
  dispensePatientSelect.value = "";
  dispensePatientSearchInput.value = "";
  clearDispensePatientBtn.classList.add("d-none");
  dispensePatientSearchInput.focus();
  renderDispensePatientDropdown(true);
});

function getDraftDispenseBatchAllocations() {
  const plannedByBatch = {};

  return draftDispenseItems.map((item) => {
    const batches = availableStock
      .filter((stock) => {
        if (stock.medicineId !== item.medicineId || stock.availableQty <= 0) return false;
        const daysLeft = getDaysUntilDate(stock.earliestExpiry);
        return daysLeft === null || daysLeft >= 0;
      })
      .sort((a, b) => {
        const expiryComparison = safeText(a.earliestExpiry).localeCompare(safeText(b.earliestExpiry));
        if (expiryComparison !== 0) return expiryComparison;
        return safeText(a.batchDetailId).localeCompare(safeText(b.batchDetailId));
      });

    let remainingToDispense = item.qty;
    const allocations = [];

    batches.forEach((batch) => {
      if (remainingToDispense <= 0) return;

      const key = `${item.medicineId}_${batch.batchDetailId}`;
      const alreadyPlanned = plannedByBatch[key] || 0;
      const available = Math.max(0, batch.availableQty - alreadyPlanned);
      if (available <= 0) return;

      const quantityToTake = Math.min(available, remainingToDispense);
      allocations.push({
        batchId: batch.batchId,
        batchDetailId: batch.batchDetailId,
        expiration: batch.earliestExpiry,
        quantity: quantityToTake
      });

      plannedByBatch[key] = alreadyPlanned + quantityToTake;
      remainingToDispense -= quantityToTake;
    });

    return allocations;
  });
}

function renderDraftDispenseItems() {
  const listEl = document.getElementById("dispenseItemsList");
  listEl.innerHTML = "";

  if (draftDispenseItems.length === 0) {
    listEl.innerHTML = `<div class="text-center small text-muted py-3">No medicine items added yet. Click below to add one.</div>`;
    return;
  }

  const allAllocations = getDraftDispenseBatchAllocations();

  draftDispenseItems.forEach((item, index) => {
    const unitLabel = item.qty === 1 ? item.unit.toLowerCase() : `${item.unit.toLowerCase()}s`;
    const batchDetails = allAllocations[index]
      .map(
        (batch) => `
          <div class="small text-muted">
            Batch: <strong class="text-dark">${batch.batchId || "--"}</strong> (${batch.quantity} ${item.unit}) &bull;
            Exp: <strong class="text-teal">${batch.expiration || "--"}</strong>
          </div>
        `
      )
      .join("");

    const row = document.createElement("div");
    row.className = "staged-item-row";
    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <span class="staged-link-icon">
          <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        </span>
        <div>
          <div class="fw-bold small text-dark">${item.fullTitle}</div>
          ${batchDetails || `<div class="small text-muted">Batch allocation unavailable</div>`}
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="fw-bold small text-dark">${item.qty.toLocaleString()} ${unitLabel}</span>
        <button type="button" class="btn btn-sm btn-link text-danger p-0" data-remove-dispense="${index}" aria-label="Remove item">
          <img src="../images/x_search.svg" alt="" class="ui-icon-sm ui-icon-danger" />
        </button>
      </div>
    `;
    row.querySelector("[data-remove-dispense]").addEventListener("click", () => {
      draftDispenseItems.splice(index, 1);
      renderDraftDispenseItems();
    });
    listEl.appendChild(row);
  });
}

function resetDispenseStockPicker() {
  selectedDispenseMed = null;
  document.getElementById("dispenseMedicineSearchInput").value = "";
  document.getElementById("clearDispenseMedSearchBtn").classList.add("d-none");
  renderDispenseStockOptions();
}

function formatExpiryDate(dateValue) {
  if (!dateValue || dateValue === "--") return "--";
  const datePart = safeText(dateValue).split(" ")[0];
  const parts = datePart.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[1]}/${parts[2]}/${parts[0]}`;
  }
  return datePart;
}

function renderDispenseStockOptions() {
  const q = document.getElementById("dispenseMedicineSearchInput").value.toLowerCase().trim();
  const badgeEl = document.getElementById("dispenseStockCountBadge");
  const container = document.getElementById("dispenseStockList");

  if (!q) {
    selectedDispenseMed = null;
    badgeEl.textContent = "0 medicines found";
    container.innerHTML = `<div class="formulation-empty-state">Type a medicine name above to view available stock.</div>`;
    return;
  }

  const groupedStock = MEDICINE_CATALOG.map((medicine) => {
    const summary = getMedicineStockSummary(medicine.id);
    return {
      ...medicine,
      medicineId: medicine.id,
      availableQty: summary.availableQty,
      batches: summary.batches,
      earliestExpiry: summary.earliestExpiry
    };
  }).filter((medicine) => medicine.availableQty > 0);

  const matches = groupedStock.filter((m) =>
    m.fullTitle.toLowerCase().includes(q) ||
    m.name.toLowerCase().includes(q) ||
    m.dosage.toLowerCase().includes(q) ||
    m.unit.toLowerCase().includes(q) ||
    m.code.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q)
  );

  if (selectedDispenseMed && !matches.some((m) => m.medicineId === selectedDispenseMed.medicineId)) {
    selectedDispenseMed = null;
  }

  badgeEl.textContent = `${matches.length} ${matches.length === 1 ? "medicine" : "medicines"} found`;
  container.innerHTML = "";

  if (matches.length === 0) {
    container.innerHTML = `<div class="formulation-empty-state">No medicines in stock match your search.</div>`;
    return;
  }

  matches.slice(0, 10).forEach((med) => {
    const isSelected = selectedDispenseMed && selectedDispenseMed.medicineId === med.medicineId;
    const opt = document.createElement("div");
    opt.className = `formulation-option justify-content-between ${isSelected ? "is-selected" : ""}`;
    opt.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        <div>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <span class="fw-bold small text-dark">${med.name} ${med.dosage}</span>
            <span class="badge bg-light text-dark border">${med.unit}</span>
            <span class="formulation-category-badge">${med.category}</span>
          </div>
          <div class="small text-muted">
            ${med.code} (Earliest expiry: ${formatExpiryDate(med.earliestExpiry)})
          </div>
        </div>
      </div>
      <div class="text-end flex-shrink-0">
        <span class="fw-bold small text-dark">${med.availableQty.toLocaleString()}</span>
        <span class="small text-muted">Available</span>
      </div>
    `;
    opt.addEventListener("click", () => {
      selectedDispenseMed = med;
      renderDispenseStockOptions();
    });
    container.appendChild(opt);
  });
}

document.getElementById("openDispenseBtn").addEventListener("click", () => {
  draftDispenseItems = [];
  document.getElementById("dispenseNextTxnBadge").textContent = getNextTxnId();
  document.getElementById("dispenseDateInput").value = todayDate();
  dispenseByInput.value = "";
  initDispensePatientDefault();
  renderDraftDispenseItems();
  bootstrap.Modal.getOrCreateInstance(document.getElementById("recordDispenseModal")).show();
});

document.getElementById("openAddDispenseItemBtn").addEventListener("click", () => {
  document.getElementById("dispenseItemQty").value = "";
  resetDispenseStockPicker();
  swapToSubModal("recordDispenseModal", "addDispenseItemModal");
});

document.getElementById("cancelDispenseItemBtn").addEventListener("click", () => {
  closeSubModalAndReopenParent("addDispenseItemModal");
});

const dispenseMedicineSearchInput = document.getElementById("dispenseMedicineSearchInput");
dispenseMedicineSearchInput.addEventListener("input", (e) => {
  document.getElementById("clearDispenseMedSearchBtn").classList.toggle("d-none", !e.target.value.trim());
  renderDispenseStockOptions();
});
dispenseMedicineSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    renderDispenseStockOptions();
  }
});

document.getElementById("clearDispenseMedSearchBtn").addEventListener("click", () => {
  resetDispenseStockPicker();
  dispenseMedicineSearchInput.focus();
});

document.getElementById("addDispenseItemForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedDispenseMed) {
    dispenseMedicineSearchInput.focus();
    return;
  }
  const qty = Number(document.getElementById("dispenseItemQty").value);
  if (!Number.isInteger(qty) || qty <= 0) {
    showError("Enter a valid quantity.");
    return;
  }

  const alreadyAdded = draftDispenseItems
    .filter((item) => item.medicineId === selectedDispenseMed.medicineId)
    .reduce((sum, item) => sum + item.qty, 0);

  const stockSummary = getMedicineStockSummary(selectedDispenseMed.medicineId);

  if (alreadyAdded + qty > stockSummary.availableQty) {
    showError(`Insufficient stock. Available: ${stockSummary.availableQty} ${selectedDispenseMed.unit}.`);
    return;
  }

  draftDispenseItems.push({
    medicineId: selectedDispenseMed.medicineId,
    medicineName: selectedDispenseMed.name,
    fullTitle: selectedDispenseMed.fullTitle,
    dosage: selectedDispenseMed.dosage,
    unit: selectedDispenseMed.unit,
    qty,
    expiration: selectedDispenseMed.earliestExpiry
  });

  renderDraftDispenseItems();
  closeSubModalAndReopenParent("addDispenseItemModal");
});

document.getElementById("recordDispenseForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const patientId = dispensePatientSelect.value;
  const dateDisp = document.getElementById("dispenseDateInput").value;
  const dispensedBy = dispenseByInput.value.trim();

  if (!patientId) {
    showError("Please select a patient.");
    dispensePatientSearchInput.focus();
    return;
  }

  if (!dispensedBy) {
    showError("Please enter who dispensed the medicine.");
    dispenseByInput.focus();
    return;
  }

  if (!dateDisp || draftDispenseItems.length === 0) {
    showError("Please enter the date and add at least one medicine.");
    return;
  }

  const patientObj = PATIENTS_DIRECTORY.find((p) => p.id === patientId) || {
    id: patientId,
    name: patientId,
    age: "--",
    gender: "--",
    purok: "--"
  };

  const allAllocations = getDraftDispenseBatchAllocations();
  const dispensedLineItems = [];
  let hasShortage = false;

  draftDispenseItems.forEach((item, idx) => {
    if (hasShortage) return;
    const allocations = allAllocations[idx] || [];
    let needed = item.qty;

    allocations.forEach((alloc) => {
      if (needed <= 0) return;

      const stockBatch = availableStock.find(
        (b) => b.medicineId === item.medicineId && b.batchDetailId === alloc.batchDetailId
      );

      if (!stockBatch || stockBatch.availableQty <= 0) return;

      const takeQty = Math.min(stockBatch.availableQty, needed);
      stockBatch.availableQty -= takeQty;
      needed -= takeQty;

      dispensedLineItems.push({
        batchId: stockBatch.batchId,
        batchDetailId: stockBatch.batchDetailId,
        medicineId: item.medicineId,
        medicineName: item.medicineName,
        dosage: item.dosage,
        unit: item.unit,
        qty: takeQty,
        expiration: stockBatch.earliestExpiry
      });
    });

    if (needed > 0) {
      hasShortage = true;
      showError(`Insufficient batch stock for ${item.fullTitle}.`);
    }
  });

  if (hasShortage || dispensedLineItems.length === 0) return;

  txnCounter += 1;
  const newId = `TXN-${String(txnCounter).padStart(5, "0")}`;

  transactions.unshift({
    id: newId,
    type: "Medicine Dispensing",
    date: dateDisp,
    time: formatNowTime(),
    partyName: patientObj.name,
    partyCode: patientObj.id,
    batchId: dispensedLineItems[0]?.batchId || "--",
    patientInfo: { ...patientObj },
    staffName: dispensedBy,
    staffFullName: dispensedBy,
    items: dispensedLineItems
  });

  bootstrap.Modal.getInstance(document.getElementById("recordDispenseModal")).hide();
  draftDispenseItems = [];

  updateDashboardKpis();
  renderRecentTransactions();
  showSuccess(`Medicine dispensed via FEFO (${newId}).`);
});

/* ==================== FLOATING SELECT MENUS ==================== */

function initFloatingSelectBoxes() {
  const activeMenus = new Set();

  function closeAllMenus(except = null) {
    activeMenus.forEach((menu) => {
      if (menu !== except) menu.classList.add("d-none");
    });
  }

  document.querySelectorAll("select.custom-select").forEach((select) => {
    if (select.dataset.floatingBound === "true") return;
    select.dataset.floatingBound = "true";

    const wrapper = document.createElement("div");
    wrapper.className = "position-relative";
    if (select.classList.contains("recent-type-select")) {
      wrapper.classList.add("recent-type-select");
    }

    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    const menu = document.createElement("div");
    menu.className = "bhcmis-dropdown-box d-none";
    wrapper.appendChild(menu);

    activeMenus.add(menu);

    const buildOptions = () => {
      menu.innerHTML = "";
      Array.from(select.options).forEach((option) => {
        if (option.disabled) return;

        const item = document.createElement("div");
        item.className = `bhcmis-dropdown-option ${option.value === select.value ? "is-selected" : ""}`;
        item.textContent = option.textContent;

        item.addEventListener("mousedown", (event) => {
          event.preventDefault();
          select.value = option.value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          menu.classList.add("d-none");
          select.blur();
        });

        menu.appendChild(item);
      });
    };

    const openMenu = () => {
      closeAllMenus(menu);
      buildOptions();
      menu.classList.remove("d-none");
    };

    select.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      if (!menu.classList.contains("d-none")) {
        menu.classList.add("d-none");
      } else {
        openMenu();
      }
    });

    select.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter" || event.key === "ArrowDown") {
        event.preventDefault();
        openMenu();
      } else if (event.key === "Escape") {
        menu.classList.add("d-none");
      }
    });

    const observer = new MutationObserver(buildOptions);
    observer.observe(select, { childList: true, subtree: true });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".bhcmis-dropdown-box, select.custom-select")) {
      closeAllMenus();
    }
  });
}

/* ==================== SEARCH & FILTER LISTENERS ==================== */

function syncRecentClearBtn() {
  if (!recentSearchInput || !clearRecentSearchBtn) return;
  clearRecentSearchBtn.classList.toggle("d-none", recentSearchInput.value.trim().length === 0);
}

if (clearRecentSearchBtn && recentSearchInput) {
  clearRecentSearchBtn.addEventListener("click", () => {
    recentSearchInput.value = "";
    syncRecentClearBtn();
    recentSearchInput.focus();
    renderRecentTransactions();
  });

  recentSearchInput.addEventListener("input", () => {
    syncRecentClearBtn();
    renderRecentTransactions();
  });
}

if (recentTypeFilter) {
  recentTypeFilter.addEventListener("change", (event) => {
    renderRecentTransactions();
    requestAnimationFrame(() => event.target.blur());
  });
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".custom-select, .search-field")) {
    document.querySelectorAll(".custom-select, .search-field").forEach((control) => {
      control.blur();
    });
  }
});

initSidebarIconStates();
initSidebarCollapse();
initFloatingSelectBoxes();
initPageLeaveAnimation();
updateDashboardKpis();
renderRecentTransactions();
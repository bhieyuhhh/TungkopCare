// ==================== SUPABASE TRANSACTIONS API ====================

function formatTransactionTime(timeValue) {
    if (!timeValue) return "--";

    const parts = String(timeValue).split(":");
    if (parts.length < 2) return timeValue;

    const date = new Date();
    date.setHours(Number(parts[0]), Number(parts[1]), Number(parts[2] || 0));

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

const TRANSACTIONS_API = "../api/transactions.php";

// LOAD MEDICINES, PATIENTS, AND AVAILABLE STOCK
async function loadTransactionReferenceData() {
    try {
        const [medicineResponse, patientResponse, stockResponse] =
            await Promise.all([
                fetch(`${TRANSACTIONS_API}?resource=medicines`),
                fetch(`${TRANSACTIONS_API}?resource=patients`),
                fetch(`${TRANSACTIONS_API}?resource=stock`)
            ]);

        const [medicineResult, patientResult, stockResult] =
            await Promise.all([
                medicineResponse.json(),
                patientResponse.json(),
                stockResponse.json()
            ]);

        if (!medicineResponse.ok || !medicineResult.success) {
            throw new Error(medicineResult.error || "Failed to load medicines.");
        }

        if (!patientResponse.ok || !patientResult.success) {
            throw new Error(patientResult.error || "Failed to load patients.");
        }

        if (!stockResponse.ok || !stockResult.success) {
            throw new Error(stockResult.error || "Failed to load stock.");
        }

        // MEDICINES FROM SUPABASE
        MEDICINE_CATALOG = (medicineResult.data || []).map((medicine) => ({
            code: medicine.medicineID,
            id: medicine.medicineID,
            name: medicine.medicineName,
            fullTitle: `${medicine.medicineName} ${medicine.dosage || ""} ${medicine.unit || ""}`.trim(),
            dosage: medicine.dosage || "",
            unit: medicine.unit || "",
            category: medicine.category || "",
            status: medicine.status || "Active"
        }));

        // PATIENTS FROM SUPABASE
        PATIENTS_DIRECTORY = (patientResult.data || []).map((patient) => ({
            id: patient.patient_id,
            name: [
                patient.first_name,
                patient.middle_name,
                patient.last_name
            ].filter(Boolean).join(" "),
            age: patient.age ?? "--",
            ageUnit: patient.age_unit || "years",
            gender: patient.gender || "--",
            purok: patient.purok || "--"
        }));

        // AVAILABLE STOCK FROM SUPABASE
        availableStock = (stockResult.data || []).map((stock) => ({
            batchId: stock.batchID,
            batchDetailId: stock.batchDetailID,
            medicineId: stock.medicineID,
            name: stock.medicineName,
            dosage: stock.dosage || "",
            unit: stock.unit || "",
            category: stock.category || "",
            availableQty: Number(stock.remainingQty || 0),
            earliestExpiry: stock.expirationDate || "--"
        }));

        console.log("Medicines loaded:", MEDICINE_CATALOG);
        console.log("Patients loaded:", PATIENTS_DIRECTORY);
        console.log("Available stock loaded:", availableStock);

    } catch (error) {
        console.error("Reference data loading error:", error);
        showError("Unable to load medicines, patients, or available stock from Supabase.");
    }
}


// LOAD TRANSACTION HISTORY
async function loadTransactionsFromSupabase() {
    try {
        const response = await fetch(TRANSACTIONS_API);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Failed to load transactions.");
        }

        function getTxnNumericId(txnId) {
            const match = String(txnId ?? "").match(/(\d+)/);
            return match ? Number(match[1]) : 0;
        }

        transactions = (result.data || [])
            .map((txn) => ({
                id: txn.transactionID,
                type: txn.transactionType,
                date: txn.transactionDate,
                time: formatTransactionTime(txn.transactionTime),
                partyName: txn.partyName,
                partyCode: txn.partyCode,
                batchId: txn.batchID,
                patientInfo: txn.patientInfo,
                staffName: txn.staffName,
                staffFullName: txn.staffName,

                items: (txn.items || []).map((item) => ({
                    batchId: item.batchID,
                    batchDetailId: item.batchDetailID,
                    medicineId: item.medicineID,
                    medicineName: item.medicineName,
                    dosage: item.dosage,
                    unit: item.unit,
                    qty: item.quantity,
                    expiration: item.expirationDate
                }))
            }))
            .sort((a, b) => getTxnNumericId(b.id) - getTxnNumericId(a.id));

        renderTransactions();

        console.log("Transactions loaded from Supabase:", transactions);

    } catch (error) {
        console.error("Transaction loading error:", error);
        showError(error.message || "Unable to load transaction history from Supabase.");
    }
}

/* =========================================================
   TRANSACTIONS.JS
   TungkopCare - Frontend-Only with FEFO & Typed Personnel
========================================================= */

/* ==================== SIDEBAR ==================== */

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

    const setIcon = (selected) => {
      img.src = selected ? selectSrc : baseSrc;
    };

    setIcon(link.classList.contains("active"));

    link.addEventListener("pointerdown", () => setIcon(true));

    const reset = () => setIcon(link.classList.contains("active"));
    link.addEventListener("pointerup", reset);
    link.addEventListener("pointerleave", reset);
    link.addEventListener("pointercancel", reset);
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

    const collapsed = !sidebar.classList.contains("is-collapsed");
    sidebar.classList.toggle("is-collapsed", collapsed);
    saveSidebarCollapsedState(collapsed);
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

/*/* ==================== SUPABASE DATA ==================== */

let PATIENTS_DIRECTORY = [];
let MEDICINE_CATALOG = [];
let availableStock = [];
let transactions = [];

let txnCounter = 0;
let batchCounter = 0;
let batchDetailCounter = 0;

let draftStockItems = [];
let draftDispenseItems = [];

let selectedStockFormulation = null;
let selectedDispenseMed = null;
let reopenParentModalId = null;

let currentStockBatchId = null;

const transactionTableBody = document.getElementById("transactionTableBody");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const dateFilter = document.getElementById("dateFilter");
const clearSearchBtn = document.getElementById("clearSearchBtn");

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

function formatPatientAge(patient) {
  if (!patient || patient.age === "--" || patient.age === null || patient.age === undefined || patient.age === "") {
    return "--";
  }

  const numericAge = Number(patient.age);
  const displayAge = Number.isNaN(numericAge) ? patient.age : numericAge;

  if (patient.ageUnit === "months") {
    return `${displayAge} ${numericAge === 1 ? "mo" : "mos"}`;
  }

  return `${displayAge} ${numericAge === 1 ? "yr" : "yrs"}`;
}

function getNextTxnId() {
  return `TXN-${String(txnCounter + 1).padStart(5, "0")}`;
}

function getNextBatchId() {
  return `BTH-${String(batchCounter + 1).padStart(5, "0")}`;
}

function getMedicineStockSummary(medicineId) {
  const batches = availableStock.filter(
    (stock) => stock.medicineId === medicineId && stock.availableQty > 0
  );

  if (batches.length === 0) {
    return {
      availableQty: 0,
      batches: [],
      earliestExpiry: "--"
    };
  }

  const totalAvailable = batches.reduce(
    (total, batch) => total + batch.availableQty,
    0
  );

  const sortedBatches = [...batches].sort((a, b) => {
    const expiryComparison = safeText(a.earliestExpiry).localeCompare(
      safeText(b.earliestExpiry)
    );

    if (expiryComparison !== 0) {
      return expiryComparison;
    }

    return safeText(a.batchDetailId).localeCompare(
      safeText(b.batchDetailId)
    );
  });

  return {
    availableQty: totalAvailable,
    batches: sortedBatches,
    earliestExpiry: sortedBatches[0].earliestExpiry || "--"
  };
}

function showError(message) {
  alert(message);
}

function showSuccess(message) {
  alert(message);
}

/* ==================== MODAL HELPERS ==================== */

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
  const parentId = reopenParentModalId;

  reopenParentModalId = null;

  if (subInstance) {
    subEl.addEventListener("hidden.bs.modal", function onSubHidden() {
      subEl.removeEventListener("hidden.bs.modal", onSubHidden);

      if (parentId) {
        bootstrap.Modal.getOrCreateInstance(
          document.getElementById(parentId)
        ).show();
      }
    });

    subInstance.hide();
  } else if (parentId) {
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById(parentId)
    ).show();
  }
}

/* ==================== TRANSACTION TABLE ==================== */

function renderTransactions() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedType = typeFilter.value;
  const selectedDate = dateFilter.value;

  const filtered = [...transactions]
    .sort((a, b) => {
      const numA = Number(String(a.id ?? "").replace(/\D+/g, "")) || 0;
      const numB = Number(String(b.id ?? "").replace(/\D+/g, "")) || 0;
      return numB - numA;
    })
    .filter((transaction) => {
    const itemMatch = (transaction.items || []).some((item) =>
      safeText(item.batchDetailId).toLowerCase().includes(query) ||
      safeText(item.batchId).toLowerCase().includes(query) ||
      safeText(item.medicineName).toLowerCase().includes(query)
    );

    const matchesText =
      !query ||
      safeText(transaction.id).toLowerCase().includes(query) ||
      safeText(transaction.batchId).toLowerCase().includes(query) ||
      safeText(transaction.partyName).toLowerCase().includes(query) ||
      safeText(transaction.partyCode).toLowerCase().includes(query) ||
      safeText(transaction.staffName).toLowerCase().includes(query) ||
      safeText(transaction.type).toLowerCase().includes(query) ||
      itemMatch;

    const matchesType = !selectedType || transaction.type === selectedType;

    const today = todayDate();

    const yesterdayObj = new Date();
    yesterdayObj.setDate(yesterdayObj.getDate() - 1);

    const yesterday =
      `${yesterdayObj.getFullYear()}-${String(yesterdayObj.getMonth() + 1).padStart(2, "0")}-${String(yesterdayObj.getDate()).padStart(2, "0")}`;

    let matchesDate = true;

    if (selectedDate === "today") {
      matchesDate = transaction.date === today;
    } else if (selectedDate === "yesterday") {
      matchesDate = transaction.date === yesterday;
    } else if (selectedDate === "older") {
      matchesDate = transaction.date < yesterday;
    }

    return matchesText && matchesType && matchesDate;
  });

  transactionTableBody.innerHTML = "";

  if (filtered.length === 0) {
    transactionTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          No transaction records match your filter.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((transaction) => {
    const isStock = transaction.type === "Stock Received";
    const iconSrc = isStock
      ? "../images/supplier.svg"
      : "../images/person.svg";

    const badgeClass = isStock ? "type-stock" : "type-dispense";
    const subCode = isStock
      ? transaction.batchId || transaction.partyCode
      : transaction.partyCode;

    const row = document.createElement("tr");
    row.className = "clickable-row";

    row.innerHTML = `
      <td class="txn-id-cell">${transaction.id}</td>
      <td>
        <div class="d-flex align-items-center gap-2">
          <span class="party-icon-box">
            <img src="${iconSrc}" alt="" class="ui-icon-sm ui-icon-teal" />
          </span>
          <div>
            <div class="party-title">${transaction.partyName}</div>
            <div class="party-sub">${subCode || "--"}</div>
          </div>
        </div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${transaction.staffName}</div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${transaction.date}</div>
        <div class="party-sub">${transaction.time}</div>
      </td>
      <td>
        <span class="type-pill ${badgeClass}">
          <span class="type-dot"></span>
          <span>${transaction.type}</span>
        </span>
      </td>
    `;

    row.addEventListener("click", () => {
      openTransactionDetailsModal(transaction.id);
    });

    transactionTableBody.appendChild(row);
  });
}

/* ==================== TRANSACTION DETAILS ==================== */

function openTransactionDetailsModal(txnId) {
  const txn = transactions.find((item) => item.id === txnId);
  if (!txn) return;

  const isStock = txn.type === "Stock Received";

  const batchId =
    txn.batchId ||
    txn.items?.[0]?.batchId ||
    txn.partyCode ||
    "--";

  document.getElementById("detailTxnId").textContent = txn.id;

  const badge = document.getElementById("detailTxnTypeBadge");
  badge.className = `type-pill ${isStock ? "type-stock" : "type-dispense"}`;

  document.getElementById("detailTxnTypeLabel").textContent =
    isStock ? "Stock Received" : "Medicine Dispensed";

  document.getElementById("detailTxnSubtitle").textContent = isStock
    ? "Inventory replenishment and intake audit record"
    : "Medicine dispensation audit log and patient record";

  const cardsRow = document.getElementById("detailInfoCardsRow");

  if (isStock) {
    cardsRow.innerHTML = `
      <div class="col-md-6">
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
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
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>RECEIVED BY</span>
          </div>
          <div class="fw-bold text-dark">${txn.staffFullName || txn.staffName}</div>
          <div class="small text-muted mt-1">
            Date Received: ${txn.date} ${txn.time}
          </div>
        </div>
      </div>
    `;

    document.getElementById("detailItemsTitle").textContent =
      "RECEIVED MEDICINES & SUPPLIES";

    document.getElementById("detailQtyColHeader").textContent = "QUANTITY";

    document.getElementById("detailItemsCountBadge").textContent =
      `${txn.items.length} ${txn.items.length === 1 ? "Item" : "Items"} Received`;
  } else {
    const patient = txn.patientInfo || {
      name: txn.partyName,
      id: txn.partyCode,
      age: "--",
      gender: "--",
      purok: "--"
    };

    cardsRow.innerHTML = `
      <div class="col-md-7">
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
            <img src="../images/person.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>PATIENT INFORMATION</span>
          </div>
          <div class="fw-bold fs-6 text-dark mb-1">${patient.name}</div>
          <div class="small text-muted">Patient ID: ${patient.id}</div>
          <div class="small text-muted">Age: ${patient.age}</div>
          <div class="small text-muted">Gender: ${patient.gender}</div>
          <div class="small text-muted">Purok: ${patient.purok}</div>
        </div>
      </div>
      <div class="col-md-5">
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>DISPENSED BY</span>
          </div>
          <div class="fw-bold text-dark">${txn.staffFullName || txn.staffName}</div>
          <div class="small text-muted mt-2">Timestamp:</div>
          <div class="small fw-semibold text-dark">${txn.date} ${txn.time}</div>
        </div>
      </div>
    `;

    document.getElementById("detailItemsTitle").innerHTML =
      `DISPENSED MEDICINES
       <span class="id-pill ms-1">Batch: ${batchId}</span>`;

    document.getElementById("detailQtyColHeader").textContent = "QTY";

    document.getElementById("detailItemsCountBadge").textContent =
      `${txn.items.length} ${txn.items.length === 1 ? "Item" : "Items"} Prescribed`;
  }

  const itemsBody = document.getElementById("detailItemsTableBody");
  itemsBody.innerHTML = "";

  (txn.items || []).forEach((item) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td class="txn-id-cell">${item.batchDetailId || item.batchId || "--"}</td>
      <td class="fw-semibold text-dark">${item.medicineName}</td>
      <td>${item.dosage || "--"}</td>
      <td><span class="badge bg-light text-dark border">${item.unit || "--"}</span></td>
      <td class="fw-bold text-teal">${item.qty}</td>
      <td>${item.expiration || "--"}</td>
    `;

    itemsBody.appendChild(row);
  });

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("transactionDetailsModal")
  ).show();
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

/* ==================== STOCK RECEIVING ==================== */

function renderDraftStockItems() {
  const list = document.getElementById("stockItemsList");
  const badge = document.getElementById("stockBatchIdBadge");

  list.innerHTML = "";

  if (badge) {
    badge.textContent = currentStockBatchId || "New Batch";
  }

  if (draftStockItems.length === 0) {
    list.innerHTML = `
      <div class="text-center small text-muted py-3">
        No medicine items added yet. Click below to add one.
      </div>
    `;
    return;
  }

  draftStockItems.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "draft-item-row d-flex justify-content-between align-items-center gap-2";

    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="../images/medicine.svg" alt="" class="ui-icon ui-icon-teal" />
        <div>
          <div class="fw-bold small text-dark">${item.fullTitle}</div>
          <div class="small text-muted">
            Exp: <strong class="text-teal">${item.expiration}</strong>
          </div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="fw-bold small text-dark">
          ${item.qty.toLocaleString()} ${item.unit}
        </span>
        <button type="button"
          class="btn btn-sm btn-link text-danger p-0"
          data-remove-stock="${index}">
          <img src="../images/x_search.svg" alt="" class="ui-icon-sm ui-icon-danger" />
        </button>
      </div>
    `;

    row.querySelector("[data-remove-stock]").addEventListener("click", () => {
      draftStockItems.splice(index, 1);
      renderDraftStockItems();
    });

    list.appendChild(row);
  });
}

function resetStockFormulationPicker() {
  selectedStockFormulation = null;

  document.getElementById("stockMedicineSearchInput").value = "";
  document.getElementById("clearStockMedSearchBtn").classList.add("d-none");

  renderStockFormulations();
}

function renderStockFormulations() {
  const input = document.getElementById("stockMedicineSearchInput");
  const badge = document.getElementById("stockFormulationCountBadge");
  const container = document.getElementById("stockFormulationList");

  const query = input.value.toLowerCase().trim();

  if (!query) {
    selectedStockFormulation = null;
    badge.textContent = "0 formulations found";
    container.innerHTML = `
      <div class="formulation-empty-state">
        Type a medicine name above to view available formulations.
      </div>
    `;
    return;
  }

  const matches = MEDICINE_CATALOG.filter((medicine) =>
    medicine.fullTitle.toLowerCase().includes(query) ||
    medicine.name.toLowerCase().includes(query) ||
    medicine.code.toLowerCase().includes(query) ||
    medicine.category.toLowerCase().includes(query)
  );

  badge.textContent =
    `${matches.length} ${matches.length === 1 ? "formulation" : "formulations"} found`;

  container.innerHTML = "";

  if (matches.length === 0) {
    container.innerHTML = `
      <div class="formulation-empty-state">
        No matching active medicines found.
      </div>
    `;
    return;
  }

  matches.slice(0, 10).forEach((medicine) => {
    const option = document.createElement("div");

    option.className =
      `formulation-option ${
        selectedStockFormulation?.code === medicine.code ? "is-selected" : ""
      }`;

    const stockSummary = getMedicineStockSummary(medicine.id);

    option.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        <span class="fw-bold small text-dark">${medicine.fullTitle}</span>
        <span class="badge bg-light text-dark border">${medicine.unit}</span>
      </div>

      <div class="small text-muted ps-4">
        ${medicine.code} &bull; ${medicine.category}
      </div>

      <div class="small text-teal ps-4 mt-1">
        Current Available Stock:
        <strong>${stockSummary.availableQty.toLocaleString()}</strong>
        ${medicine.unit}
      </div>
    `;

    option.addEventListener("click", () => {
      selectedStockFormulation = medicine;
      renderStockFormulations();
    });

    container.appendChild(option);
  });
}

document.getElementById("openRecordStockBtn").addEventListener("click", () => {
  draftStockItems = [];
  currentStockBatchId = null;

  document.getElementById("stockNextTxnBadge").textContent = "Generated on save";
  document.getElementById("stockDateReceived").value = todayDate();
  stockReceivedByInput.value = "";

  stockSupplierSelect.value = "";
  customSupplierInput.value = "";
  customSupplierInput.required = false;
  customSupplierWrapper.classList.add("d-none");

  renderDraftStockItems();

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("recordStockModal")
  ).show();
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

const stockMedicineSearchInput =
  document.getElementById("stockMedicineSearchInput");

stockMedicineSearchInput.addEventListener("input", (event) => {
  document.getElementById("clearStockMedSearchBtn").classList.toggle(
    "d-none",
    !event.target.value.trim()
  );

  renderStockFormulations();
});

stockMedicineSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    renderStockFormulations();
  }
});

document.getElementById("clearStockMedSearchBtn").addEventListener("click", () => {
  resetStockFormulationPicker();
  stockMedicineSearchInput.focus();
});

document.getElementById("addStockItemForm").addEventListener("submit", (event) => {
  event.preventDefault();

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


document.getElementById("recordStockForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const selectedSupplier = stockSupplierSelect.value;

    const supplier = selectedSupplier === "Other"
        ? customSupplierInput.value.trim()
        : selectedSupplier;

    const dateReceived = document.getElementById("stockDateReceived").value;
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

    if (!dateReceived || draftStockItems.length === 0) {
        showError("Please enter the date received and add at least one medicine.");
        return;
    }

    // Prepare medicine items for the PHP API.
    const items = draftStockItems.map((item) => ({
        medicineID: item.medicineID,
        quantity: item.qty,
        expirationDate: item.expiration
    }));

    const submitButton = event.submitter;
    if (submitButton) submitButton.disabled = true;

    try {
        const response = await fetch(TRANSACTIONS_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "receive",
                supplierName: supplier,
                receivedDate: dateReceived,
                receivedBy: receivedBy,
                items: items
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Failed to save received stock.");
        }

        // Reload actual database records.
        await loadTransactionReferenceData();
        await loadTransactionsFromSupabase();

        // Close and reset the form only after successful saving.
        bootstrap.Modal.getInstance(
            document.getElementById("recordStockModal")
        ).hide();

        draftStockItems = [];
        currentStockBatchId = null;

        renderDraftStockItems();

        showSuccess(
            result.data?.message || "Stock received and saved successfully!"
        );

    } catch (error) {
        console.error("Stock receiving error:", error);
        showError(error.message || "Unable to save received stock.");
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});

/* ==================== PATIENT SEARCH ==================== */

function renderDispensePatientDropdown(forceShow = false) {
  const query = dispensePatientSearchInput.value.toLowerCase().trim();

  const selectedId = dispensePatientSelect.value;

  const matches = PATIENTS_DIRECTORY.filter((patient) => {
    const label = `${patient.name} (${patient.id})`.toLowerCase();

    return (
      !query ||
      label.includes(query) ||
      patient.name.toLowerCase().includes(query) ||
      patient.id.toLowerCase().includes(query) ||
      patient.purok.toLowerCase().includes(query)
    );
  });

  dispensePatientDropdown.innerHTML = "";

  if (matches.length === 0) {
    dispensePatientDropdown.innerHTML = `
      <div class="small text-muted px-3 py-2">
        No matching patients found.
      </div>
    `;
  } else {
    matches.forEach((patient) => {
      const item = document.createElement("div");

      item.className =
        `patient-picker-item ${
          patient.id === selectedId ? "is-selected" : ""
        }`;

      item.innerHTML = `
        <div class="fw-semibold small text-dark">
          ${patient.name}
          <span class="text-teal">(${patient.id})</span>
        </div>
        <div class="small text-muted">
          ${patient.purok} &bull; ${formatPatientAge(patient)}, ${patient.gender}
        </div>
      `;

      item.addEventListener("mousedown", (event) => {
        event.preventDefault();

        dispensePatientSelect.value = patient.id;
        dispensePatientSearchInput.value =
          `${patient.name} (${patient.id})`;

        clearDispensePatientBtn.classList.remove("d-none");
        dispensePatientDropdown.classList.add("d-none");
      });

      dispensePatientDropdown.appendChild(item);
    });
  }

  if (
    forceShow ||
    document.activeElement === dispensePatientSearchInput
  ) {
    dispensePatientDropdown.classList.remove("d-none");
  }
}

function initDispensePatientDefault() {
  dispensePatientSelect.value = "";
  dispensePatientSearchInput.value = "";
  clearDispensePatientBtn.classList.add("d-none");
  dispensePatientDropdown.classList.add("d-none");
}

dispensePatientSearchInput.addEventListener("focus", () => {
  renderDispensePatientDropdown(true);
});

dispensePatientSearchInput.addEventListener("input", () => {
  dispensePatientSelect.value = "";

  clearDispensePatientBtn.classList.toggle(
    "d-none",
    !dispensePatientSearchInput.value.trim()
  );

  renderDispensePatientDropdown(true);
});

dispensePatientSearchInput.addEventListener("blur", () => {
  setTimeout(() => {
    dispensePatientDropdown.classList.add("d-none");
  }, 120);
});

clearDispensePatientBtn.addEventListener("click", () => {
  dispensePatientSelect.value = "";
  dispensePatientSearchInput.value = "";

  clearDispensePatientBtn.classList.add("d-none");

  dispensePatientSearchInput.focus();
  renderDispensePatientDropdown(true);
});

/* ==================== DISPENSING (FEFO) ==================== */

function getDraftDispenseBatchAllocations() {
  const plannedByBatch = {};

  return draftDispenseItems.map((item) => {
    const batches = availableStock
      .filter((stock) => stock.medicineId === item.medicineId && stock.availableQty > 0)
      .sort((a, b) => {
        const expiryComparison = safeText(a.earliestExpiry).localeCompare(
          safeText(b.earliestExpiry)
        );

        if (expiryComparison !== 0) {
          return expiryComparison;
        }

        return safeText(a.batchDetailId).localeCompare(
          safeText(b.batchDetailId)
        );
      });

    let remainingToDispense = item.qty;
    const allocations = [];

    batches.forEach((batch) => {
      if (remainingToDispense <= 0) return;

      const key = `${item.medicineId}_${batch.batchDetailId}`;

      const alreadyPlanned = plannedByBatch[key] || 0;
      const available = Math.max(
        0,
        batch.availableQty - alreadyPlanned
      );

      if (available <= 0) return;

      const quantityToTake = Math.min(
        available,
        remainingToDispense
      );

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
  const list = document.getElementById("dispenseItemsList");

  list.innerHTML = "";

  if (draftDispenseItems.length === 0) {
    list.innerHTML = `
      <div class="text-center small text-muted py-3">
        No medicine items added yet. Click below to add one.
      </div>
    `;
    return;
  }

  const allAllocations = getDraftDispenseBatchAllocations();

  draftDispenseItems.forEach((item, index) => {
    const row = document.createElement("div");

    row.className =
      "draft-item-row d-flex justify-content-between align-items-center gap-2";

    const batchDetails = allAllocations[index]
      .map((batch) => `
        <div class="small text-muted">
          Batch:
          <strong class="text-dark">${batch.batchId || "--"}</strong>
          (${batch.quantity} ${item.unit}) &bull;
          Exp:
          <strong class="text-teal">${batch.expiration || "--"}</strong>
        </div>
      `)
      .join("");

    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="../images/medicine.svg"
          alt=""
          class="ui-icon ui-icon-teal" />

        <div>
          <div class="fw-bold small text-dark">
            ${item.fullTitle}
          </div>

          ${batchDetails || `
            <div class="small text-muted">
              Batch allocation unavailable
            </div>
          `}
        </div>
      </div>

      <div class="d-flex align-items-center gap-3">
        <span class="fw-bold small text-dark">
          ${item.qty.toLocaleString()} ${item.unit}
        </span>

        <button type="button"
          class="btn btn-sm btn-link text-danger p-0"
          data-remove-dispense="${index}">
          <img src="../images/x_search.svg"
            alt=""
            class="ui-icon-sm ui-icon-danger" />
        </button>
      </div>
    `;

    row.querySelector("[data-remove-dispense]").addEventListener("click", () => {
      draftDispenseItems.splice(index, 1);
      renderDraftDispenseItems();
    });

    list.appendChild(row);
  });
}

function resetDispenseStockPicker() {
  selectedDispenseMed = null;

  document.getElementById("dispenseMedicineSearchInput").value = "";
  document.getElementById("clearDispenseMedSearchBtn").classList.add("d-none");

  renderDispenseStockOptions();
}

function renderDispenseStockOptions() {
  const input = document.getElementById("dispenseMedicineSearchInput");
  const badge = document.getElementById("dispenseStockCountBadge");
  const container = document.getElementById("dispenseStockList");

  const query = input.value.toLowerCase().trim();

  if (!query) {
    selectedDispenseMed = null;
    badge.textContent = "0 medicines found";

    container.innerHTML = `
      <div class="formulation-empty-state">
        Type a medicine name above to view available stock.
      </div>
    `;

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

  const matches = groupedStock.filter((medicine) =>
    medicine.fullTitle.toLowerCase().includes(query) ||
    medicine.name.toLowerCase().includes(query) ||
    medicine.dosage.toLowerCase().includes(query) ||
    medicine.unit.toLowerCase().includes(query) ||
    medicine.code.toLowerCase().includes(query) ||
    medicine.category.toLowerCase().includes(query)
  );

  badge.textContent =
    `${matches.length} ${matches.length === 1 ? "medicine" : "medicines"} found`;

  container.innerHTML = "";

  if (matches.length === 0) {
    selectedDispenseMed = null;

    container.innerHTML = `
      <div class="formulation-empty-state">
        No medicines in stock match your search.
      </div>
    `;

    return;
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

  matches.slice(0, 10).forEach((medicine) => {
    const option = document.createElement("div");

    option.className =
      `formulation-option ${
        selectedDispenseMed?.medicineId === medicine.medicineId
          ? "is-selected"
          : ""
      }`;

    const formattedExpiry = formatExpiryDate(medicine.earliestExpiry);

    option.innerHTML = `
      <div class="d-flex justify-content-between align-items-center gap-2">
        <div class="d-flex align-items-start gap-2">
          <img
            src="../images/medicine.svg"
            alt=""
            class="ui-icon-sm ui-icon-teal"
          />

          <div>
            <div class="fw-bold small text-dark">
              ${medicine.name}
              ${medicine.dosage}
              <span class="badge bg-light text-dark border">
                ${medicine.unit}
              </span>
              <span class="formulation-category-badge">
                ${medicine.category}
              </span>
            </div>

            <div class="small text-muted mt-1">
              ${medicine.code}
              (Earliest expiry: ${formattedExpiry})
            </div>
          </div>
        </div>

        <div class="text-end flex-shrink-0">
          <span class="fw-bold small text-dark">
            ${medicine.availableQty.toLocaleString()}
          </span>

          <span class="small text-muted">
            Available
          </span>
        </div>
      </div>
    `;

    option.addEventListener("click", () => {
      selectedDispenseMed = medicine;
      renderDispenseStockOptions();
    });

    container.appendChild(option);
  });
}

document.getElementById("openDispenseBtn").addEventListener("click", () => {
  draftDispenseItems = [];

  document.getElementById("dispenseNextTxnBadge").textContent =
    getNextTxnId();

  document.getElementById("dispenseDateInput").value = todayDate();
  dispenseByInput.value = "";

  initDispensePatientDefault();
  renderDraftDispenseItems();

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("recordDispenseModal")
  ).show();
});

document.getElementById("openAddDispenseItemBtn").addEventListener("click", () => {
  document.getElementById("dispenseItemQty").value = "";

  resetDispenseStockPicker();

  swapToSubModal("recordDispenseModal", "addDispenseItemModal");
});

document.getElementById("cancelDispenseItemBtn").addEventListener("click", () => {
  closeSubModalAndReopenParent("addDispenseItemModal");
});

const dispenseMedicineSearchInput =
  document.getElementById("dispenseMedicineSearchInput");

dispenseMedicineSearchInput.addEventListener("input", (event) => {
  document.getElementById("clearDispenseMedSearchBtn").classList.toggle(
    "d-none",
    !event.target.value.trim()
  );

  renderDispenseStockOptions();
});

dispenseMedicineSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    renderDispenseStockOptions();
  }
});

document.getElementById("clearDispenseMedSearchBtn").addEventListener("click", () => {
  resetDispenseStockPicker();
  dispenseMedicineSearchInput.focus();
});

document.getElementById("addDispenseItemForm").addEventListener("submit", (event) => {
  event.preventDefault();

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

  const stockSummary = getMedicineStockSummary(
    selectedDispenseMed.medicineId
  );

  if (alreadyAdded + qty > stockSummary.availableQty) {
    showError(
      `Insufficient stock. Available: ${stockSummary.availableQty} ${selectedDispenseMed.unit}.`
    );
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


document.getElementById("recordDispenseForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const patientId = dispensePatientSelect.value;
    const dateDispensed = document.getElementById("dispenseDateInput").value;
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

    if (!dateDispensed || draftDispenseItems.length === 0) {
        showError("Please enter the date and add at least one medicine.");
        return;
    }

    // Prepare items for the Supabase API.
    const items = draftDispenseItems.map((item) => ({
        medicineID: item.medicineId,
        quantity: Number(item.qty)
    }));

    if (items.some((item) =>
        !item.medicineID ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
    )) {
        showError("Please check the medicine items and quantities.");
        return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
        submitButton.disabled = true;
    }

    try {
        const response = await fetch(TRANSACTIONS_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "dispense",
                patientID: patientId,
                dispensedDate: dateDispensed,
                dispensedBy: dispensedBy,
                items: items
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.error || "Failed to record medicine dispensing."
            );
        }

        // Reload the actual records from Supabase.
        await loadTransactionReferenceData();
        await loadTransactionsFromSupabase();

        // Close the modal after successful saving.
        bootstrap.Modal.getInstance(
            document.getElementById("recordDispenseModal")
        ).hide();

        draftDispenseItems = [];
        renderDraftDispenseItems();

        showSuccess(
            result.data?.message ||
            "Medicine dispensing successfully recorded!"
        );

    } catch (error) {
        console.error("Medicine dispensing error:", error);

        showError(
            error.message ||
            "Something went wrong while recording the dispensing."
        );

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

/* ==================== SEARCH AND FILTER ==================== */

function syncClearBtn() {
  clearSearchBtn.classList.toggle(
    "d-none",
    searchInput.value.trim().length === 0
  );
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  syncClearBtn();
  searchInput.focus();
  renderTransactions();
});

searchInput.addEventListener("input", () => {
  syncClearBtn();
  renderTransactions();
});

[typeFilter, dateFilter].forEach((element) => {
  element.addEventListener("change", (event) => {
    renderTransactions();
    requestAnimationFrame(() => event.target.blur());
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".custom-select, .search-field")) {
    document.querySelectorAll(".custom-select, .search-field").forEach((control) => {
      control.blur();
    });
  }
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

        item.className =
          `bhcmis-dropdown-option ${
            option.value === select.value ? "is-selected" : ""
          }`;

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
      if (
        event.key === " " ||
        event.key === "Enter" ||
        event.key === "ArrowDown"
      ) {
        event.preventDefault();
        openMenu();
      } else if (event.key === "Escape") {
        menu.classList.add("d-none");
      }
    });

    const observer = new MutationObserver(buildOptions);

    observer.observe(select, {
      childList: true,
      subtree: true
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".bhcmis-dropdown-box, select.custom-select")) {
      closeAllMenus();
    }
  });
}

/* ==================== PAGE LEAVE ANIMATION ==================== */

function initPageLeaveAnimation() {
  const mainContent = document.querySelector(".main-content");
  if (!mainContent) return;

  document.querySelectorAll(".sidebar-nav .nav-link[href]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");

      if (
        !href ||
        href.startsWith("#") ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const targetFile = href.split("/").pop();
      const currentFile = window.location.pathname.split("/").pop();

      if (targetFile === currentFile) {
        event.preventDefault();
        return;
      }

      event.preventDefault();

      if (window.innerWidth > 991.98) {
        saveSidebarCollapsedState(getSidebarCollapsedState());
      }

      setSidebarTransitionDisabled(true);
      mainContent.classList.remove("is-page-entering");
      mainContent.classList.add("is-page-leaving");
      setTimeout(() => { window.location.href = href; }, 140);
    });
  });

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    setSidebarTransitionDisabled(false);
    mainContent.classList.remove("is-page-leaving", "is-page-entering");
    void mainContent.offsetWidth;
    mainContent.classList.add("is-page-entering");
  });
}

/* ==================== INITIALIZE PAGE ==================== */

initSidebarIconStates();
initSidebarCollapse();
initFloatingSelectBoxes();
initPageLeaveAnimation();

async function initializeTransactionsPage() {
    await loadTransactionReferenceData();
    await loadTransactionsFromSupabase();
}

initializeTransactionsPage();
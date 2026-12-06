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
    batchId: "BTH-00001",
    name: "Amoxicillin",
    fullTitle: "Amoxicillin 500mg Capsule",
    dosage: "500mg",
    unit: "Capsule",
    category: "Antibiotic",
    earliestExpiry: "2025-10-14",
    availableQty: 1450
  },
  {
    code: "MED-00102",
    batchId: "BTH-00002",
    name: "Paracetamol",
    fullTitle: "Paracetamol 500mg Tablet",
    dosage: "500mg",
    unit: "Tablet",
    category: "Pain and Fever Medicines",
    earliestExpiry: "2026-08-31",
    availableQty: 980
  },
  {
    code: "MED-00106",
    batchId: "BTH-00006",
    name: "Paracetamol",
    fullTitle: "Paracetamol 250mg/5ml Syrup",
    dosage: "250mg/5ml",
    unit: "Bottle",
    category: "Pain and Fever Medicines",
    earliestExpiry: "2027-01-31",
    availableQty: 120
  },
  {
    code: "MED-00103",
    batchId: "BTH-00003",
    name: "Cetirizine",
    fullTitle: "Cetirizine 10mg Tablet",
    dosage: "10mg",
    unit: "Tablet",
    category: "Antihistamine",
    earliestExpiry: "2027-01-31",
    availableQty: 640
  }
];

let transactions = [
  {
    id: "TXN-00342",
    type: "Medicine Dispensing",
    date: "2024-10-24",
    time: "10:45 AM",
    partyName: "Juan Dela Cruz",
    partyCode: "PAT-00412",
    patientInfo: {
      name: "Juan Dela Cruz",
      id: "PAT-00412",
      age: 42,
      gender: "Male",
      purok: "ACACIA: Katambak"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00001", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 21, expiration: "2025-10-14" },
      { batchId: "BTH-00003", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 15, expiration: "2026-05-22" }
    ]
  },
  {
    id: "TXN-00341",
    type: "Stock Received",
    date: "2024-10-24",
    time: "09:30 AM",
    partyName: "DNC Drug Store",
    partyCode: "BTH-00001",
    staffName: "Elena Rivera",
    staffFullName: "Elena Rivera",
    staffId: "STF-00008",
    items: [
      { batchId: "BTH-00001", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 300, expiration: "2026-12-31" },
      { batchId: "BTH-00002", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 200, expiration: "2026-08-31" },
      { batchId: "BTH-00003", medicineName: "Cetirizine", dosage: "10mg", unit: "Tablet", qty: 120, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00340",
    type: "Medicine Dispensing",
    date: "2024-10-24",
    time: "08:50 AM",
    partyName: "Rosa Morales",
    partyCode: "PAT-00389",
    patientInfo: {
      name: "Rosa Morales",
      id: "PAT-00389",
      age: 54,
      gender: "Female",
      purok: "SOUTH: Tulingan"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00002", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 20, expiration: "2026-08-31" }
    ]
  },
  {
    id: "TXN-00339",
    type: "Medicine Dispensing",
    date: "2024-10-23",
    time: "04:15 PM",
    partyName: "Antonio Bautista",
    partyCode: "PAT-00215",
    patientInfo: {
      name: "Antonio Bautista",
      id: "PAT-00215",
      age: 61,
      gender: "Male",
      purok: "ACACIA: Katambak"
    },
    staffName: "Carlos Garcia",
    staffFullName: "Carlos Garcia",
    staffId: "STF-00045",
    items: [
      { batchId: "BTH-00001", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 14, expiration: "2025-10-14" }
    ]
  },
  {
    id: "TXN-00338",
    type: "Medicine Dispensing",
    date: "2024-10-23",
    time: "02:20 PM",
    partyName: "Corazon Ramos",
    partyCode: "PAT-00194",
    patientInfo: {
      name: "Corazon Ramos",
      id: "PAT-00194",
      age: 36,
      gender: "Female",
      purok: "NAZARETH: Tangigue"
    },
    staffName: "Elena Rivera",
    staffFullName: "Elena Rivera",
    staffId: "STF-00008",
    items: [
      { batchId: "BTH-00003", medicineName: "Cetirizine", dosage: "10mg", unit: "Tablet", qty: 10, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00337",
    type: "Stock Received",
    date: "2024-10-23",
    time: "11:15 AM",
    partyName: "Cebu Surgical",
    partyCode: "BTH-00004",
    staffName: "Roberto Diaz",
    staffFullName: "Roberto Diaz",
    staffId: "STF-00019",
    items: [
      { batchId: "BTH-00004", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 500, expiration: "2026-11-30" }
    ]
  },
  {
    id: "TXN-00336",
    type: "Medicine Dispensing",
    date: "2024-10-23",
    time: "10:05 AM",
    partyName: "Eduardo Mendoza",
    partyCode: "PAT-00502",
    patientInfo: {
      name: "Eduardo Mendoza",
      id: "PAT-00502",
      age: 49,
      gender: "Male",
      purok: "MIDORI"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00002", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 12, expiration: "2026-08-31" }
    ]
  },
  {
    id: "TXN-00335",
    type: "Medicine Dispensing",
    date: "2024-10-22",
    time: "03:40 PM",
    partyName: "Luzviminda Cruz",
    partyCode: "PAT-00108",
    patientInfo: {
      name: "Luzviminda Cruz",
      id: "PAT-00108",
      age: 66,
      gender: "Female",
      purok: "BANTAYAN: Blue Marlin"
    },
    staffName: "Carlos Garcia",
    staffFullName: "Carlos Garcia",
    staffId: "STF-00045",
    items: [
      { batchId: "BTH-00001", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 21, expiration: "2025-10-14" }
    ]
  },
  {
    id: "TXN-00334",
    type: "Stock Received",
    date: "2024-10-22",
    time: "01:10 PM",
    partyName: "West point",
    partyCode: "BTH-00005",
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00005", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 400, expiration: "2027-03-15" }
    ]
  },
  {
    id: "TXN-00333",
    type: "Medicine Dispensing",
    date: "2024-10-22",
    time: "11:25 AM",
    partyName: "Elena Mendoza",
    partyCode: "PAT-00001",
    patientInfo: {
      name: "Elena Mendoza",
      id: "PAT-00001",
      age: 38,
      gender: "Female",
      purok: "SOUTH: Tulingan"
    },
    staffName: "Elena Rivera",
    staffFullName: "Elena Rivera",
    staffId: "STF-00008",
    items: [
      { batchId: "BTH-00002", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 10, expiration: "2026-08-31" }
    ]
  },
  {
    id: "TXN-00332",
    type: "Medicine Dispensing",
    date: "2024-10-22",
    time: "09:15 AM",
    partyName: "Roberto Villanueva",
    partyCode: "PAT-00003",
    patientInfo: {
      name: "Roberto Villanueva",
      id: "PAT-00003",
      age: 67,
      gender: "Male",
      purok: "NAZARETH: Tangigue"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00003", medicineName: "Cetirizine", dosage: "10mg", unit: "Tablet", qty: 15, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00331",
    type: "Stock Received",
    date: "2024-10-21",
    time: "04:00 PM",
    partyName: "Cebu Surgical",
    partyCode: "BTH-00006",
    staffName: "Roberto Diaz",
    staffFullName: "Roberto Diaz",
    staffId: "STF-00019",
    items: [
      { batchId: "BTH-00006", medicineName: "Paracetamol", dosage: "250mg/5ml", unit: "Bottle", qty: 120, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00330",
    type: "Medicine Dispensing",
    date: "2024-10-21",
    time: "02:35 PM",
    partyName: "Gabriel Ramos",
    partyCode: "PAT-00007",
    patientInfo: {
      name: "Gabriel Ramos",
      id: "PAT-00007",
      age: 10,
      gender: "Male",
      purok: "TULILIK: Mamsa"
    },
    staffName: "Carlos Garcia",
    staffFullName: "Carlos Garcia",
    staffId: "STF-00045",
    items: [
      { batchId: "BTH-00006", medicineName: "Paracetamol", dosage: "250mg/5ml", unit: "Bottle", qty: 1, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00329",
    type: "Medicine Dispensing",
    date: "2024-10-21",
    time: "10:50 AM",
    partyName: "Maricel Torres",
    partyCode: "PAT-00008",
    patientInfo: {
      name: "Maricel Torres",
      id: "PAT-00008",
      age: 32,
      gender: "Female",
      purok: "HESPERANIAN: Solid 1"
    },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: [
      { batchId: "BTH-00001", medicineName: "Amoxicillin", dosage: "500mg", unit: "Capsule", qty: 21, expiration: "2025-10-14" }
    ]
  },
  {
    id: "TXN-00328",
    type: "Stock Received",
    date: "2024-10-21",
    time: "08:45 AM",
    partyName: "DNC Drug Store",
    partyCode: "BTH-00003",
    staffName: "Elena Rivera",
    staffFullName: "Elena Rivera",
    staffId: "STF-00008",
    items: [
      { batchId: "BTH-00003", medicineName: "Cetirizine", dosage: "10mg", unit: "Tablet", qty: 300, expiration: "2027-01-31" }
    ]
  },
  {
    id: "TXN-00327",
    type: "Medicine Dispensing",
    date: "2024-10-20",
    time: "03:10 PM",
    partyName: "Danilo Aquino",
    partyCode: "PAT-00009",
    patientInfo: {
      name: "Danilo Aquino",
      id: "PAT-00009",
      age: 65,
      gender: "Male",
      purok: "ACACIA: Lipti"
    },
    staffName: "Carlos Garcia",
    staffFullName: "Carlos Garcia",
    staffId: "STF-00045",
    items: [
      { batchId: "BTH-00002", medicineName: "Paracetamol", dosage: "500mg", unit: "Tablet", qty: 20, expiration: "2026-08-31" }
    ]
  }
];

let txnCounter = 342;
let draftStockItems = [
  { batchId: "BTH-00001", medicineName: "Amoxicillin", fullTitle: "Amoxicillin 500mg Capsule", dosage: "500mg", unit: "Capsule", qty: 500, expiration: "2026-12-31" },
  { batchId: "BTH-00002", medicineName: "Paracetamol", fullTitle: "Paracetamol 500mg Tablet", dosage: "500mg", unit: "Tablet", qty: 1000, expiration: "2026-11-30" }
];
let draftDispenseItems = [
  { batchId: "BTH-00001", medicineName: "Amoxicillin", fullTitle: "Amoxicillin 500mg Capsule", dosage: "500mg", unit: "Capsule", qty: 21, expiration: "2025-10-14" },
  { batchId: "BTH-00002", medicineName: "Paracetamol", fullTitle: "Paracetamol 500mg Tablet", dosage: "500mg", unit: "Tablet", qty: 15, expiration: "2026-11-30" }
];

let selectedStockFormulation = null;
let selectedDispenseMed = null;
let reopenParentModalId = null;

const transactionTableBody = document.getElementById("transactionTableBody");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const dateFilter = document.getElementById("dateFilter");
const clearSearchBtn = document.getElementById("clearSearchBtn");

function getNextTxnId() {
  return `TXN-${String(txnCounter + 1).padStart(5, "0")}`;
}

function formatNowTime() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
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

function renderTransactions() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedType = typeFilter.value;
  const selectedDate = dateFilter.value;

  const filtered = transactions.filter((t) => {
    const matchesText =
      !query ||
      t.id.toLowerCase().includes(query) ||
      t.partyName.toLowerCase().includes(query) ||
      t.partyCode.toLowerCase().includes(query) ||
      t.staffName.toLowerCase().includes(query) ||
      t.staffFullName.toLowerCase().includes(query) ||
      t.staffId.toLowerCase().includes(query) ||
      t.type.toLowerCase().includes(query);

    const matchesType = !selectedType || t.type === selectedType;
    const matchesDate = !selectedDate || t.date === selectedDate;
    return matchesText && matchesType && matchesDate;
  });

  transactionTableBody.innerHTML = "";

  if (filtered.length === 0) {
    transactionTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No transaction records match your filter.</td></tr>`;
    return;
  }

  filtered.forEach((t) => {
    const isStock = t.type === "Stock Received";
    const iconSrc = isStock ? "../images/supplier.svg" : "../images/person.svg";
    const badgeClass = isStock ? "type-stock" : "type-dispense";

    const row = document.createElement("tr");
    row.className = "clickable-row";
    row.innerHTML = `
      <td class="txn-id-cell">${t.id}</td>
      <td>
        <div class="d-flex align-items-center gap-2">
          <span class="party-icon-box">
            <img src="${iconSrc}" alt="" class="ui-icon-sm ui-icon-teal" />
          </span>
          <div>
            <div class="party-title">${t.partyName}</div>
            <div class="party-sub">${t.partyCode}</div>
          </div>
        </div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${t.staffName}</div>
        <div class="party-sub">${t.staffId}</div>
      </td>
      <td>
        <div class="fw-semibold text-dark">${t.date}</div>
        <div class="party-sub">${t.time}</div>
      </td>
      <td>
        <span class="type-pill ${badgeClass}">
          <span class="type-dot"></span>
          <span>${t.type}</span>
        </span>
      </td>
    `;
    row.addEventListener("click", () => openTransactionDetailsModal(t.id));
    transactionTableBody.appendChild(row);
  });
}

function openTransactionDetailsModal(txnId) {
  const txn = transactions.find((t) => t.id === txnId);
  if (!txn) return;

  const isStock = txn.type === "Stock Received";
  document.getElementById("detailTxnId").textContent = txn.id;

  const badgeEl = document.getElementById("detailTxnTypeBadge");
  badgeEl.className = `type-pill ${isStock ? "type-stock" : "type-dispense"}`;
  document.getElementById("detailTxnTypeLabel").textContent = isStock ? "Stock Received" : "Medicine Dispensed";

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
            <span>SUPPLIER / SOURCE</span>
          </div>
          <div class="fw-bold fs-6 text-dark">${txn.partyName}</div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>RECEIVING STAFF</span>
          </div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="fw-bold text-dark">${txn.staffFullName || txn.staffName}</span>
            <span class="small text-muted">${txn.staffId}</span>
          </div>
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
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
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
        <div class="detail-info-card">
          <div class="detail-card-label d-flex align-items-center gap-1">
            <img src="../images/staff.svg" alt="" class="ui-icon-sm ui-icon-teal" />
            <span>ATTENDING STAFF</span>
          </div>
          <div class="fw-bold text-dark">${txn.staffFullName || txn.staffName}</div>
          <div class="small text-muted mb-2">${txn.staffId}</div>
          <div class="small text-muted">Timestamp:</div>
          <div class="small fw-semibold text-dark">${txn.date} ${txn.time}</div>
        </div>
      </div>
    `;
    document.getElementById("detailItemsTitle").textContent = "DISPENSED MEDICINES";
    document.getElementById("detailQtyColHeader").textContent = "QTY";
    document.getElementById("detailItemsCountBadge").textContent = `${txn.items.length} ${txn.items.length === 1 ? "Item" : "Items"} Prescribed`;
  }

  const itemsBody = document.getElementById("detailItemsTableBody");
  itemsBody.innerHTML = "";

  (txn.items || []).forEach((item) => {
    itemsBody.insertAdjacentHTML("beforeend", `
      <tr>
        <td class="txn-id-cell">${item.batchId}</td>
        <td class="fw-semibold text-dark">${item.medicineName}</td>
        <td>${item.dosage}</td>
        <td><span class="badge bg-light text-dark border">${item.unit}</span></td>
        <td class="fw-bold text-teal">${item.qty}</td>
        <td>${item.expiration}</td>
      </tr>
    `);
  });

  new bootstrap.Modal(document.getElementById("transactionDetailsModal")).show();
}

/* ==================== RECORD STOCK RECEIVED WORKFLOW ==================== */
function renderDraftStockItems() {
  const listEl = document.getElementById("stockItemsList");
  listEl.innerHTML = "";

  if (draftStockItems.length === 0) {
    listEl.innerHTML = `<div class="text-center small text-muted py-3">No medicine items added yet. Click below to add one.</div>`;
    return;
  }

  draftStockItems.forEach((item, index) => {
    const unitLabel = item.qty === 1 ? item.unit.toLowerCase() : `${item.unit.toLowerCase()}s`;
    const row = document.createElement("div");
    row.className = "draft-item-row d-flex justify-content-between align-items-center gap-2";
    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="../images/medicine.svg" alt="" class="ui-icon ui-icon-teal" />
        <div>
          <div class="fw-bold small text-dark">${item.fullTitle}</div>
          <div class="small text-muted">
            Batch: <strong class="text-dark">${item.batchId}</strong> &bull;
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
    container.innerHTML = `<div class="formulation-empty-state">No matching formulations.</div>`;
    return;
  }

  matches.slice(0, 2).forEach((med) => {
    const isSelected = selectedStockFormulation && selectedStockFormulation.code === med.code;
    const opt = document.createElement("div");
    opt.className = `formulation-option ${isSelected ? "is-selected" : ""}`;
    opt.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
        <span class="fw-bold small text-dark">${med.fullTitle}</span>
        <span class="badge-soft-green">${med.dosage}</span>
        <span class="badge bg-light text-dark border">${med.unit}</span>
      </div>
      <div class="small text-muted ps-4">${med.code} &bull; ${med.category}</div>
    `;
    opt.addEventListener("click", () => {
      selectedStockFormulation = med;
      renderStockFormulations();
    });
    container.appendChild(opt);
  });
}

document.getElementById("openRecordStockBtn").addEventListener("click", () => {
  document.getElementById("stockNextTxnBadge").textContent = getNextTxnId();
  document.getElementById("stockDateReceived").value = "2024-10-24";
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
  if (!qty || !expiry) return;

  draftStockItems.push({
    batchId: selectedStockFormulation.batchId,
    medicineName: selectedStockFormulation.name,
    fullTitle: selectedStockFormulation.fullTitle,
    dosage: selectedStockFormulation.dosage,
    unit: selectedStockFormulation.unit,
    qty,
    expiration: expiry
  });

  renderDraftStockItems();
  closeSubModalAndReopenParent("addStockItemModal");
});

document.getElementById("recordStockForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const supplier = document.getElementById("stockSupplierInput").value;
  const dateRec = document.getElementById("stockDateReceived").value;
  if (!supplier || !dateRec || draftStockItems.length === 0) return;

  txnCounter += 1;
  const newId = `TXN-${String(txnCounter).padStart(5, "0")}`;

  transactions.unshift({
    id: newId,
    type: "Stock Received",
    date: dateRec,
    time: formatNowTime(),
    partyName: supplier,
    partyCode: draftStockItems[0].batchId,
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: draftStockItems.map((d) => ({
      batchId: d.batchId,
      medicineName: d.medicineName,
      dosage: d.dosage,
      unit: d.unit,
      qty: d.qty,
      expiration: d.expiration
    }))
  });

  bootstrap.Modal.getInstance(document.getElementById("recordStockModal")).hide();
  renderTransactions();
});

/* ==================== RECORD DISPENSE MEDICINE WORKFLOW ==================== */
const dispensePatientSearchInput = document.getElementById("dispensePatientSearchInput");
const dispensePatientSelect = document.getElementById("dispensePatientSelect");
const dispensePatientDropdown = document.getElementById("dispensePatientDropdown");
const clearDispensePatientBtn = document.getElementById("clearDispensePatientBtn");

function renderDispensePatientDropdown(forceShow = false) {
  const q = dispensePatientSearchInput.value.toLowerCase().trim();
  const selectedId = dispensePatientSelect.value;

  const matches = PATIENTS_DIRECTORY.filter((p) => {
    const label = `${p.name} (${p.id})`.toLowerCase();
    return (
      !q ||
      label === q ||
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
  const defaultPatient = PATIENTS_DIRECTORY[0];
  if (defaultPatient) {
    dispensePatientSelect.value = defaultPatient.id;
    dispensePatientSearchInput.value = `${defaultPatient.name} (${defaultPatient.id})`;
    clearDispensePatientBtn.classList.remove("d-none");
  } else {
    dispensePatientSelect.value = "";
    dispensePatientSearchInput.value = "";
    clearDispensePatientBtn.classList.add("d-none");
  }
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

function renderDraftDispenseItems() {
  const listEl = document.getElementById("dispenseItemsList");
  listEl.innerHTML = "";

  if (draftDispenseItems.length === 0) {
    listEl.innerHTML = `<div class="text-center small text-muted py-3">No medicine items added yet. Click below to add one.</div>`;
    return;
  }

  draftDispenseItems.forEach((item, index) => {
    const unitLabel = item.qty === 1 ? item.unit.toLowerCase() : `${item.unit.toLowerCase()}s`;
    const row = document.createElement("div");
    row.className = "draft-item-row d-flex justify-content-between align-items-center gap-2";
    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="../images/medicine.svg" alt="" class="ui-icon ui-icon-teal" />
        <div>
          <div class="fw-bold small text-dark">${item.fullTitle}</div>
          <div class="small text-muted">
            Batch: <strong class="text-dark">${item.batchId}</strong> &bull;
            Exp: <strong class="text-teal">${item.expiration}</strong>
          </div>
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

  const matches = MEDICINE_CATALOG.filter((m) =>
    m.fullTitle.toLowerCase().includes(q) ||
    m.name.toLowerCase().includes(q) ||
    m.code.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q)
  );

  if (selectedDispenseMed && !matches.some((m) => m.code === selectedDispenseMed.code)) {
    selectedDispenseMed = null;
  }

  badgeEl.textContent = `${matches.length} ${matches.length === 1 ? "medicine" : "medicines"} found`;
  container.innerHTML = "";

  if (matches.length === 0) {
    container.innerHTML = `<div class="formulation-empty-state">No medicines in stock match your search.</div>`;
    return;
  }

  matches.slice(0, 2).forEach((med) => {
    const isSelected = selectedDispenseMed && selectedDispenseMed.code === med.code;
    const opt = document.createElement("div");
    opt.className = `formulation-option ${isSelected ? "is-selected" : ""}`;
    opt.innerHTML = `
      <div class="d-flex justify-content-between align-items-center gap-2">
        <div class="d-flex align-items-center gap-2">
          <img src="../images/medicine.svg" alt="" class="ui-icon-sm ui-icon-teal" />
          <div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="fw-bold small text-dark">${med.fullTitle}</span>
              <span class="badge-soft-green">${med.category}</span>
            </div>
            <div class="small text-muted">
              ${med.code} (Earliest expiry: ${med.earliestExpiry})
            </div>
          </div>
        </div>
        <div class="text-end flex-shrink-0">
          <span class="fw-bold small text-dark">${med.availableQty.toLocaleString()}</span>
          <span class="small text-muted">Available</span>
        </div>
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
  document.getElementById("dispenseNextTxnBadge").textContent = getNextTxnId();
  document.getElementById("dispenseDateInput").value = "2024-10-24";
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
  if (!qty) return;

  draftDispenseItems.push({
    batchId: selectedDispenseMed.batchId,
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
  if (!patientId || !dateDisp || draftDispenseItems.length === 0) {
    if (!patientId) dispensePatientSearchInput.focus();
    return;
  }

  const patientObj = PATIENTS_DIRECTORY.find((p) => p.id === patientId) || {
    id: patientId,
    name: patientId,
    age: "--",
    gender: "--",
    purok: "--"
  };

  txnCounter += 1;
  const newId = `TXN-${String(txnCounter).padStart(5, "0")}`;

  transactions.unshift({
    id: newId,
    type: "Medicine Dispensing",
    date: dateDisp,
    time: formatNowTime(),
    partyName: patientObj.name,
    partyCode: patientObj.id,
    patientInfo: { ...patientObj },
    staffName: "Maria Santos",
    staffFullName: "Maria Flores Santos",
    staffId: "STF-00024",
    items: draftDispenseItems.map((d) => ({
      batchId: d.batchId,
      medicineName: d.medicineName,
      dosage: d.dosage,
      unit: d.unit,
      qty: d.qty,
      expiration: d.expiration
    }))
  });

  bootstrap.Modal.getInstance(document.getElementById("recordDispenseModal")).hide();
  renderTransactions();
});

/* ==================== SEARCH & FILTER LISTENERS ==================== */
function syncClearBtn() {
  clearSearchBtn.classList.toggle("d-none", searchInput.value.trim().length === 0);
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

[typeFilter, dateFilter].forEach((el) => {
  el.addEventListener("change", (e) => {
    renderTransactions();
    requestAnimationFrame(() => e.target.blur());
  });
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".custom-select, .search-field")) {
    document.querySelectorAll(".custom-select, .search-field").forEach((ctrl) => ctrl.blur());
  }
});

/* ==================== FLOATING BOX DROPDOWN MENUS ==================== */
function initFloatingSelectBoxes() {
  const activeMenus = new Set();

  function closeAllMenus(exceptEl = null) {
    activeMenus.forEach((menu) => {
      if (menu !== exceptEl) menu.classList.add("d-none");
    });
  }

  document.querySelectorAll("select.custom-select").forEach((selectEl) => {
    if (selectEl.dataset.floatingBound === "true") return;
    selectEl.dataset.floatingBound = "true";

    const wrapper = document.createElement("div");
    wrapper.className = "position-relative";
    selectEl.parentNode.insertBefore(wrapper, selectEl);
    wrapper.appendChild(selectEl);

    const menuEl = document.createElement("div");
    menuEl.className = "bhcmis-dropdown-box d-none";
    wrapper.appendChild(menuEl);
    activeMenus.add(menuEl);

    const buildOptions = () => {
      menuEl.innerHTML = "";
      Array.from(selectEl.options).forEach((opt) => {
        if (opt.disabled) return;
        const item = document.createElement("div");
        const isSelected = opt.value === selectEl.value;
        item.className = `bhcmis-dropdown-option ${isSelected ? "is-selected" : ""}`;
        item.textContent = opt.textContent;
        item.addEventListener("mousedown", (e) => {
          e.preventDefault();
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          menuEl.classList.add("d-none");
          selectEl.blur();
        });
        menuEl.appendChild(item);
      });
    };

    const openMenu = () => {
      closeAllMenus(menuEl);
      buildOptions();
      menuEl.classList.remove("d-none");
    };

    selectEl.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      if (!menuEl.classList.contains("d-none")) {
        menuEl.classList.add("d-none");
      } else {
        openMenu();
      }
    });

    selectEl.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") {
        e.preventDefault();
        openMenu();
      } else if (e.key === "Escape") {
        menuEl.classList.add("d-none");
      }
    });

    const observer = new MutationObserver(buildOptions);
    observer.observe(selectEl, { childList: true, subtree: true });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".bhcmis-dropdown-box, select.custom-select")) {
      closeAllMenus();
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

initSidebarIconStates();
initSidebarCollapse();
initFloatingSelectBoxes();
initPageLeaveAnimation();
renderTransactions();
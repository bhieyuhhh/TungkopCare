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

let medicines = [  {    id: "MED-00101",    name: "Amoxicillin Trihydrate",    dosage: "500mg",    unit: "Capsule",    category: "Antibiotics",    minStock: 250,    stockQty: 1450,    earliestExpiry: "2025-10-14",    nearExpiry: false,    status: "Active",    dateArchived: null,    batches: [      {        batchNo: "BTH-00001",        dateArrived: "2024-01-15",        supplier: "DOH Central Depot",        unit: "Capsules",        dosage: "500mg",        remainingQty: 850,        totalQty: 1000,        expiration: "2025-10-14",        receivedBy: "Maria Flores Santos",        staffId: "STF-00024"      },      {        batchNo: "BTH-00002",        dateArrived: "2024-04-10",        supplier: "Zuellig Pharma",        unit: "Capsules",        dosage: "500mg",        remainingQty: 600,        totalQty: 600,        expiration: "2026-01-20",        receivedBy: "Maria Flores Santos",        staffId: "STF-00024"      }    ]
  },
  {
    id: "MED-00102",
    name: "Paracetamol",
    dosage: "500mg",
    unit: "Tablet",
    category: "Pain and Fever Medicines",
    minStock: 500,
    stockQty: 3800,
    earliestExpiry: "2026-08-31",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00003",
        dateArrived: "2024-02-20",
        supplier: "DNC Drug Store",
        unit: "Tablets",
        dosage: "500mg",
        remainingQty: 3800,
        totalQty: 4000,
        expiration: "2026-08-31",
        receivedBy: "Elena Rivera",
        staffId: "STF-00008"
      }
    ]
  },
  {
    id: "MED-00103",
    name: "Metformin Hydrochloride",
    dosage: "500mg",
    unit: "Tablet",
    category: "Non-Communicable Disease Medicines",
    minStock: 200,
    stockQty: 60,
    earliestExpiry: "2025-07-15",
    nearExpiry: true,
    status: "Low Stock",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00004",
        dateArrived: "2024-03-05",
        supplier: "Metro Health Distribution",
        unit: "Tablets",
        dosage: "500mg",
        remainingQty: 60,
        totalQty: 300,
        expiration: "2025-07-15",
        receivedBy: "Roberto Diaz",
        staffId: "STF-00019"
      }
    ]
  },
  {
    id: "MED-00104",
    name: "Losartan Potassium",
    dosage: "50mg",
    unit: "Tablet",
    category: "Maintenance Medicines",
    minStock: 150,
    stockQty: 680,
    earliestExpiry: "2026-11-30",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00005",
        dateArrived: "2024-05-12",
        supplier: "DNC Drug Store",
        unit: "Tablets",
        dosage: "50mg",
        remainingQty: 680,
        totalQty: 750,
        expiration: "2026-11-30",
        receivedBy: "Maria Flores Santos",
        staffId: "STF-00024"
      }
    ]
  },
  {
    id: "MED-00106",
    name: "Doxycycline Hyclate",
    dosage: "100mg",
    unit: "Capsule",
    category: "Communicable Disease Medicines",
    minStock: 180,
    stockQty: 540,
    earliestExpiry: "2026-09-18",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00006",
        dateArrived: "2024-06-01",
        supplier: "DOH Central Depot",
        unit: "Capsules",
        dosage: "100mg",
        remainingQty: 540,
        totalQty: 600,
        expiration: "2026-09-18",
        receivedBy: "Maria Flores Santos",
        staffId: "STF-00024"
      }
    ]
  },
  {
    id: "MED-00107",
    name: "Levonorgestrel + Ethinyl Estradiol",
    dosage: "150/30mcg",
    unit: "Tablet",
    category: "Family Planning",
    minStock: 120,
    stockQty: 420,
    earliestExpiry: "2027-02-10",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00007",
        dateArrived: "2024-06-14",
        supplier: "Zuellig Pharma",
        unit: "Tablets",
        dosage: "150/30mcg",
        remainingQty: 420,
        totalQty: 500,
        expiration: "2027-02-10",
        receivedBy: "Elena Rivera",
        staffId: "STF-00008"
      }
    ]
  },
  {
    id: "MED-00108",
    name: "Oral Rehydration Salts (ORS)",
    dosage: "20.5g",
    unit: "Sachet",
    category: "Child Health Medicines",
    minStock: 200,
    stockQty: 120,
    earliestExpiry: "2025-12-05",
    nearExpiry: false,
    status: "Low Stock",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00008",
        dateArrived: "2024-04-22",
        supplier: "Metro Health Distribution",
        unit: "Sachets",
        dosage: "20.5g",
        remainingQty: 120,
        totalQty: 400,
        expiration: "2025-12-05",
        receivedBy: "Roberto Diaz",
        staffId: "STF-00019"
      }
    ]
  },
  {
    id: "MED-00109",
    name: "Ascorbic Acid (Vitamin C)",
    dosage: "500mg",
    unit: "Tablet",
    category: "Vitamins and Supplements",
    minStock: 300,
    stockQty: 1650,
    earliestExpiry: "2026-10-25",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00009",
        dateArrived: "2024-05-03",
        supplier: "DNC Drug Store",
        unit: "Tablets",
        dosage: "500mg",
        remainingQty: 1650,
        totalQty: 2000,
        expiration: "2026-10-25",
        receivedBy: "Maria Flores Santos",
        staffId: "STF-00024"
      }
    ]
  },
  {
    id: "MED-00110",
    name: "Carbocisteine",
    dosage: "500mg",
    unit: "Capsule",
    category: "Cough and Cold Medicines",
    minStock: 200,
    stockQty: 920,
    earliestExpiry: "2026-07-19",
    nearExpiry: false,
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00010",
        dateArrived: "2024-05-28",
        supplier: "Zuellig Pharma",
        unit: "Capsules",
        dosage: "500mg",
        remainingQty: 920,
        totalQty: 1000,
        expiration: "2026-07-19",
        receivedBy: "Elena Rivera",
        staffId: "STF-00008"
      }
    ]
  },
  {
    id: "MED-00111",
    name: "Albendazole",
    dosage: "400mg",
    unit: "Tablet",
    category: "Deworming Medicines",
    minStock: 150,
    stockQty: 85,
    earliestExpiry: "2025-09-12",
    nearExpiry: true,
    status: "Low Stock",
    dateArchived: null,
    batches: [
      {
        batchNo: "BTH-00011",
        dateArrived: "2024-03-18",
        supplier: "DOH Central Depot",
        unit: "Tablets",
        dosage: "400mg",
        remainingQty: 85,
        totalQty: 300,
        expiration: "2025-09-12",
        receivedBy: "Roberto Diaz",
        staffId: "STF-00019"
      }
    ]
  },
  {
    id: "MED-00105",
    name: "Ferrous Sulfate + Folic Acid",
    dosage: "60/400mg",
    unit: "Tablet",
    category: "Maternal Health Medicines",
    minStock: 200,
    stockQty: 0,
    earliestExpiry: "--",
    nearExpiry: false,
    status: "Archived",
    dateArchived: "2024-03-05",
    batches: []
  },
  {
    id: "MED-00088",
    name: "Cotrimoxazole",
    dosage: "400/80mg",
    unit: "Tablet",
    category: "Antibiotics",
    minStock: 150,
    stockQty: 0,
    earliestExpiry: "--",
    nearExpiry: false,
    status: "Archived",
    dateArchived: "2024-06-20",
    batches: []
  },
  {
    id: "MED-00042",
    name: "Ranitidine HCl",
    dosage: "150mg",
    unit: "Tablet",
    category: "Maintenance Medicines",
    minStock: 100,
    stockQty: 0,
    earliestExpiry: "--",
    nearExpiry: false,
    status: "Archived",
    dateArchived: "2024-04-11",
    batches: []
  }
];

const KPI_BASELINE = {
  extraMedicines: 81,
  extraStockQty: 8260,
  extraLowStock: 6,
  extraNearExpiry: 11
};

const CATEGORY_COLOR_MAP = {
  "Antibiotics": "cat-1",
  "Pain and Fever Medicines": "cat-7",
  "Non-Communicable Disease Medicines": "cat-3",
  "Maintenance Medicines": "cat-2",
  "Maternal Health Medicines": "cat-5"
};

function getCategoryColorClass(categoryName) {
  if (!categoryName) return "cat-11";
  if (CATEGORY_COLOR_MAP[categoryName]) return CATEGORY_COLOR_MAP[categoryName];

  let hash = 0;
  for (let i = 0; i < categoryName.length; i += 1) {
    hash = (hash * 31 + categoryName.charCodeAt(i)) % 11;
  }
  return `cat-${(Math.abs(hash) % 11) + 1}`;
}

let medSeqCounter = 105;
let selectedMedId = null;
let editingMedId = null;

const medicineTableBody = document.getElementById("medicineTableBody");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const archivedMedTableBody = document.getElementById("archivedMedTableBody");
const archivedMedSearchInput = document.getElementById("archivedMedSearchInput");
const archivedMedCategoryFilter = document.getElementById("archivedMedCategoryFilter");
const clearArchivedMedSearchBtn = document.getElementById("clearArchivedMedSearchBtn");

function computeMedicineStatus(med) {
  if (med.status === "Archived") return "Archived";
  return Number(med.stockQty) <= Number(med.minStock) ? "Low Stock" : "Active";
}

function getStockDeltaInfo(med) {
  const qty = Number(med.stockQty) || 0;
  const min = Number(med.minStock) || 0;
  const delta = qty - min;

  if (med.status === "Archived") {
    return { text: "Archived Formulation", cls: "text-muted" };
  }
  if (delta < 0) {
    return { text: `↓ Deficit (${delta.toLocaleString()})`, cls: "text-danger fw-medium" };
  }
  return { text: `Safe Level (+${delta.toLocaleString()})`, cls: "text-teal fw-medium" };
}

function updateKpiSummary() {
  const liveQty = medicines.reduce((sum, m) => sum + (Number(m.stockQty) || 0), 0);
  const liveLow = medicines.filter((m) => computeMedicineStatus(m) === "Low Stock").length;
  const liveNearExp = medicines.filter((m) => m.status !== "Archived" && m.nearExpiry).length;

  document.getElementById("kpiTotalMedicines").textContent =
    (medicines.length + KPI_BASELINE.extraMedicines).toLocaleString();
  document.getElementById("kpiStockQuantity").textContent =
    (liveQty + KPI_BASELINE.extraStockQty).toLocaleString();
  document.getElementById("kpiLowStock").textContent =
    (liveLow + KPI_BASELINE.extraLowStock).toLocaleString();
  document.getElementById("kpiNearExpiration").textContent =
    (liveNearExp + KPI_BASELINE.extraNearExpiry).toLocaleString();
}

function renderMedicines() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;
  const selectedStatus = statusFilter.value;

  const filtered = medicines.filter((m) => {
    const computedStatus = computeMedicineStatus(m);
    const displayLabel = `${m.name} (${m.dosage})`;
    const batchMatch = (m.batches || []).some((b) => b.batchNo.toLowerCase().includes(query));

    const matchesText =
      !query ||
      m.id.toLowerCase().includes(query) ||
      m.name.toLowerCase().includes(query) ||
      displayLabel.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query) ||
      batchMatch;

    const matchesCategory = !selectedCategory || m.category === selectedCategory;
    const matchesStatus = !selectedStatus || computedStatus === selectedStatus;
    return matchesText && matchesCategory && matchesStatus;
  });

  medicineTableBody.innerHTML = "";

  if (filtered.length === 0) {
    medicineTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No medicine records match your filter.</td></tr>`;
    return;
  }

  filtered.forEach((m) => {
    const computedStatus = computeMedicineStatus(m);
    const isArchived = computedStatus === "Archived";
    const isLow = computedStatus === "Low Stock";
    const delta = getStockDeltaInfo(m);

    const badgeClass = isArchived
      ? "status-archived"
      : isLow
      ? "status-low-stock"
      : "status-active";

    const row = document.createElement("tr");
    row.className = `clickable-row ${isArchived ? "row-archived" : ""}`;
    row.innerHTML = `
      <td class="med-id-cell">${m.id}</td>
      <td class="med-name-cell">${m.name} (${m.dosage})</td>
      <td><span class="category-pill ${getCategoryColorClass(m.category)}">${m.category}</span></td>
      <td class="text-end">
        <div class="fw-bold ${isLow ? "text-danger" : "text-dark"}">${Number(m.stockQty).toLocaleString()}</div>
        <div class="stock-sub ${delta.cls}">${delta.text}</div>
      </td>
      <td>
        <span class="status-badge ${badgeClass}">
          <span class="status-dot"></span>
          ${computedStatus}
        </span>
      </td>
    `;
    row.addEventListener("click", () => openMedicineDetailsModal(m.id));
    medicineTableBody.appendChild(row);
  });
}

function openMedicineDetailsModal(medId) {
  const med = medicines.find((m) => m.id === medId);
  if (!med) return;

  selectedMedId = med.id;
  const computedStatus = computeMedicineStatus(med);
  const isArchived = computedStatus === "Archived";
  const isLow = computedStatus === "Low Stock";
  const delta = getStockDeltaInfo(med);

  document.getElementById("detailMedId").textContent = med.id;
  document.getElementById("detailMedGenericName").textContent = med.name;
  document.getElementById("detailMedDosageChip").textContent = med.dosage;

  const catChip = document.getElementById("detailMedCategoryChip");
  catChip.className = `category-pill ${getCategoryColorClass(med.category)}`;
  catChip.textContent = med.category;

  document.getElementById("detailMedMinStockChip").textContent = `Min. Stock: ${med.minStock}`;

  const statusBadge = document.getElementById("detailMedStatusBadge");
  statusBadge.className = `status-badge ${isArchived ? "status-archived" : isLow ? "status-low-stock" : "status-active"}`;
  statusBadge.innerHTML = `<span class="status-dot"></span>${computedStatus}`;

  document.getElementById("detailTotalStockVal").textContent =
    `${Number(med.stockQty).toLocaleString()} ${med.unit.toLowerCase()}s`;
  const stockNoteEl = document.getElementById("detailStockHealthNote");
  stockNoteEl.className = `small fw-medium ${delta.cls}`;
  stockNoteEl.textContent = delta.text;

  document.getElementById("detailEarliestExpiryVal").textContent = med.earliestExpiry || "--";
  document.getElementById("archiveMedicineBtn").classList.toggle("d-none", isArchived);

  const batchesBody = document.getElementById("detailBatchesTableBody");
  batchesBody.innerHTML = "";

  const batches = med.batches || [];
  if (batches.length === 0) {
    batchesBody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No active stock batches recorded for this medicine.</td></tr>`;
  } else {
    batches.forEach((b) => {
      batchesBody.insertAdjacentHTML("beforeend", `
        <tr>
          <td class="med-id-cell">${b.batchNo}</td>
          <td>
            <div class="fw-semibold text-dark">${b.dateArrived}</div>
            <div class="small text-muted">${b.supplier}</div>
          </td>
          <td>${b.unit}</td>
          <td>${b.dosage}</td>
          <td class="text-end">
            <div class="fw-bold text-dark">${Number(b.remainingQty).toLocaleString()}</div>
            <div class="small text-muted">of ${Number(b.totalQty).toLocaleString()}</div>
          </td>
          <td>${b.expiration}</td>
          <td>
            <div class="fw-medium text-dark">${b.receivedBy}</div>
            <div class="small text-muted">${b.staffId}</div>
          </td>
        </tr>
      `);
    });
  }

  new bootstrap.Modal(document.getElementById("medicineDetailsModal")).show();
}

function openAddMedicineModal() {
  editingMedId = null;
  medSeqCounter += 1;
  document.getElementById("medFormModalTitle").textContent = "Add New Medicine";
  document.getElementById("medFormIdBadge").textContent = `MED-${String(medSeqCounter).padStart(5, "0")}`;
  document.getElementById("medFormModeBadge").textContent = "New Entry";
  document.getElementById("medFormModalSubtitle").textContent =
    "Enter medicine details and initial inventory specifications to register into the health center pharmaceutical stock.";
  document.getElementById("medFormSubmitLabel").textContent = "Save Medicine";

  document.getElementById("medicineForm").reset();
  new bootstrap.Modal(document.getElementById("medicineFormModal")).show();
}

function openEditMedicineModal(medId) {
  const med = medicines.find((m) => m.id === medId);
  if (!med) return;

  editingMedId = med.id;
  document.getElementById("medFormModalTitle").textContent = "Edit Medicine";
  document.getElementById("medFormIdBadge").textContent = med.id;
  document.getElementById("medFormModeBadge").textContent = "Update Record";
  document.getElementById("medFormModalSubtitle").textContent =
    "Update pharmaceutical specification, dosage, unit, or minimum stock threshold.";
  document.getElementById("medFormSubmitLabel").textContent = "Update Medicine";

  document.getElementById("medNameInput").value = med.name;
  document.getElementById("medDosageInput").value = med.dosage;
  document.getElementById("medUnitInput").value = med.unit;
  document.getElementById("medMinStockInput").value = med.minStock;
  document.getElementById("medCategoryInput").value = med.category;

  const detailsModal = bootstrap.Modal.getInstance(document.getElementById("medicineDetailsModal"));
  if (detailsModal) detailsModal.hide();

  new bootstrap.Modal(document.getElementById("medicineFormModal")).show();
}

document.getElementById("openAddMedicineBtn").addEventListener("click", openAddMedicineModal);
document.getElementById("editMedicineBtn").addEventListener("click", () => {
  if (selectedMedId) openEditMedicineModal(selectedMedId);
});

document.getElementById("archiveMedicineBtn").addEventListener("click", () => {
  const med = medicines.find((m) => m.id === selectedMedId);
  if (!med) return;

  med.status = "Archived";
  med.dateArchived = new Date().toISOString().split("T")[0];

  bootstrap.Modal.getInstance(document.getElementById("medicineDetailsModal")).hide();
  updateKpiSummary();
  renderMedicines();
  renderArchivedMedicines();
});

document.getElementById("medicineForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("medNameInput").value.trim();
  const dosage = document.getElementById("medDosageInput").value.trim();
  const unit = document.getElementById("medUnitInput").value;
  const minStock = Number(document.getElementById("medMinStockInput").value);
  const category = document.getElementById("medCategoryInput").value;

  if (!name || !dosage || !unit || !category) return;

  if (editingMedId) {
    const existing = medicines.find((m) => m.id === editingMedId);
    if (existing) {
      existing.name = name;
      existing.dosage = dosage;
      existing.unit = unit;
      existing.minStock = minStock;
      existing.category = category;
      if (existing.status !== "Archived") {
        existing.status = computeMedicineStatus(existing);
      }
    }
  } else {
    const nextId = `MED-${String(medSeqCounter).padStart(5, "0")}`;
    medicines.unshift({
      id: nextId,
      name,
      dosage,
      unit,
      category,
      minStock,
      stockQty: 0,
      earliestExpiry: "--",
      nearExpiry: false,
      status: minStock > 0 ? "Low Stock" : "Active",
      dateArchived: null,
      batches: []
    });
  }

  bootstrap.Modal.getInstance(document.getElementById("medicineFormModal")).hide();
  updateKpiSummary();
  renderMedicines();
  renderArchivedMedicines();
});

function renderArchivedMedicines() {
  const query = archivedMedSearchInput.value.toLowerCase().trim();
  const selectedCat = archivedMedCategoryFilter.value;

  const archivedList = medicines.filter((m) => computeMedicineStatus(m) === "Archived");
  document.getElementById("archivedMedCountBadge").textContent = `${archivedList.length} Archived Records`;

  const filtered = archivedList.filter((m) => {
    const matchesText =
      !query ||
      m.id.toLowerCase().includes(query) ||
      m.name.toLowerCase().includes(query) ||
      `${m.name} (${m.dosage})`.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query);

    const matchesCat = !selectedCat || m.category === selectedCat;
    return matchesText && matchesCat;
  });

  archivedMedTableBody.innerHTML = "";

  if (filtered.length === 0) {
    archivedMedTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No archived medicine records found.</td></tr>`;
    return;
  }

  filtered.forEach((m) => {
    const tr = document.createElement("tr");
    tr.className = "clickable-row";
    tr.innerHTML = `
      <td class="med-id-cell">${m.id}</td>
      <td class="med-name-cell">${m.name} (${m.dosage})</td>
      <td><span class="category-pill ${getCategoryColorClass(m.category)}">${m.category}</span></td>
      <td>${m.dateArchived || "--"}</td>
      <td class="text-end">
        <button type="button" class="btn btn-restore-outline d-inline-flex align-items-center gap-1" data-restore-med="${m.id}">
          <img src="../images/restore.svg" alt="" class="ui-icon-sm ui-icon-teal" />
          <span>Restore</span>
        </button>
      </td>
    `;

    tr.addEventListener("click", () => {
      const modalInst = bootstrap.Modal.getInstance(document.getElementById("archivedMedicinesModal"));
      if (modalInst) modalInst.hide();
      openMedicineDetailsModal(m.id);
    });

    tr.querySelector("[data-restore-med]").addEventListener("click", (e) => {
      e.stopPropagation();
      m.status = Number(m.stockQty) <= Number(m.minStock) ? "Low Stock" : "Active";
      m.dateArchived = null;
      updateKpiSummary();
      renderMedicines();
      renderArchivedMedicines();
    });

    archivedMedTableBody.appendChild(tr);
  });
}

document.getElementById("openArchivedMedsBtn").addEventListener("click", () => {
  renderArchivedMedicines();
  new bootstrap.Modal(document.getElementById("archivedMedicinesModal")).show();
});

function syncClearBtn(inputEl, btnEl) {
  btnEl.classList.toggle("d-none", inputEl.value.trim().length === 0);
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  syncClearBtn(searchInput, clearSearchBtn);
  searchInput.focus();
  renderMedicines();
});

clearArchivedMedSearchBtn.addEventListener("click", () => {
  archivedMedSearchInput.value = "";
  syncClearBtn(archivedMedSearchInput, clearArchivedMedSearchBtn);
  archivedMedSearchInput.focus();
  renderArchivedMedicines();
});

searchInput.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderMedicines();
});

archivedMedSearchInput.addEventListener("input", () => {
  syncClearBtn(archivedMedSearchInput, clearArchivedMedSearchBtn);
  renderArchivedMedicines();
});

[categoryFilter, statusFilter].forEach((el) => {
  el.addEventListener("change", (e) => {
    renderMedicines();
    requestAnimationFrame(() => e.target.blur());
  });
});

archivedMedCategoryFilter.addEventListener("change", (e) => {
  renderArchivedMedicines();
  requestAnimationFrame(() => e.target.blur());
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
initFloatingSelectBoxes();
initPageLeaveAnimation();
updateKpiSummary();
renderMedicines();
renderArchivedMedicines();
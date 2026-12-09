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

/* ==================== EASY-TO-REMOVE SAMPLE DATA (CLEAR OR DELETE WHEN USING LIVE API) ==================== */

const SAMPLE_MEDICINES = [
  {
    id: "MED-00101",
    name: "Amoxicillin Trihydrate",
    dosage: "500mg",
    unit: "Capsule",
    category: "Antibiotics",
    minStock: 250,
    stockQty: 1000,
    dailyBurnRate: 25,
    earliestExpiry: "2027-02-15",
    status: "Active",
    dateArchived: null,
    batches: [
      {
        batchID: "BTH-00001",
        dateReceived: "2026-06-10",
        supplierName: "DOH Central Depot",
        dosage: "500mg",
        receivedQuantity: 1200,
        remainingQuantity: 1000,
        expirationDate: "2027-02-15",
        receivedBy: "Clara Reyes"
      }
    ]
  },
  {
    id: "MED-00102",
    name: "Metformin Hydrochloride",
    dosage: "500mg",
    unit: "Tablet",
    category: "Non-Communicable Disease Medicines",
    minStock: 200,
    stockQty: 60,
    dailyBurnRate: 18,
    earliestExpiry: "2026-12-26",
    status: "Low Stock",
    dateArchived: null,
    batches: [
      {
        batchID: "BTH-00002",
        dateReceived: "2026-03-05",
        supplierName: "Metro Health Distribution",
        dosage: "500mg",
        receivedQuantity: 250,
        remainingQuantity: 60,
        expirationDate: "2026-12-26",
        receivedBy: "Elena Santos"
      }
    ]
  },
  {
    id: "MED-00103",
    name: "Oral Rehydration Salts (ORS)",
    dosage: "20.5g",
    unit: "Sachet",
    category: "Child Health Medicines",
    minStock: 200,
    stockQty: 95,
    dailyBurnRate: 12,
    earliestExpiry: "2027-01-08",
    status: "Low Stock",
    dateArchived: null,
    batches: [
      {
        batchID: "BTH-00003",
        dateReceived: "2026-04-22",
        supplierName: "DOH Central Depot",
        dosage: "20.5g",
        receivedQuantity: 150,
        remainingQuantity: 95,
        expirationDate: "2027-01-08",
        receivedBy: "Clara Reyes"
      },
      {
        batchID: "BTH-00000",
        dateReceived: "2025-08-10",
        supplierName: "DOH Central Depot",
        dosage: "20.5g",
        receivedQuantity: 100,
        remainingQuantity: 40,
        expirationDate: "2026-10-15",
        receivedBy: "Rosa Cruz"
      }
    ]
  },
  {
    id: "MED-00088",
    name: "Cotrimoxazole",
    dosage: "400/80mg",
    unit: "Tablet",
    category: "Antibiotics",
    minStock: 150,
    stockQty: 0,
    dailyBurnRate: 0,
    earliestExpiry: "--",
    status: "Archived",
    dateArchived: "2026-08-19",
    batches: []
  }
];

/* ==================== STATE & DOM REFERENCES ==================== */

let medicines = [];
let dispensationRateByMedId = {};
let usingSampleData = false;
let sampleSeqCounter = 103;
let sampleBatchCounter = 3;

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

/* ==================== LOAD DISPENSATION BURN RATES (OPTIONAL API) ==================== */

async function loadDispensationRates() {
  dispensationRateByMedId = {};

  try {
    const response = await fetch(
      "../api/transactions.php?resource=transactions",
      { credentials: "same-origin" }
    );

    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.data)) {
      throw new Error(result.error || "Unable to load transactions.");
    }

    const transactions = result.data;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 29);

    const startDateString = [
      startDate.getFullYear(),
      String(startDate.getMonth() + 1).padStart(2, "0"),
      String(startDate.getDate()).padStart(2, "0")
    ].join("-");

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");

    const totalsByMedicine = {};

    transactions.forEach((transaction) => {
      if (transaction.transactionType !== "Medicine Dispensing") {
        return;
      }

      const transactionDate = String(
        transaction.transactionDate || ""
      ).slice(0, 10);

      if (
        !transactionDate ||
        transactionDate < startDateString ||
        transactionDate > todayString
      ) {
        return;
      }

      (transaction.items || []).forEach((item) => {
        const medicineID = item.medicineID;
        const quantity = Number(item.quantity);

        if (
          !medicineID ||
          !Number.isFinite(quantity) ||
          quantity <= 0
        ) {
          return;
        }

        totalsByMedicine[medicineID] =
          (totalsByMedicine[medicineID] || 0) + quantity;
      });
    });

    Object.entries(totalsByMedicine).forEach(([medicineID, total]) => {
      dispensationRateByMedId[medicineID] = total / 30;
    });

    console.log("Dashboard-matched dispensing rates:", dispensationRateByMedId);
  } catch (error) {
    console.error("Error loading dispensing rates:", error);
  }
}

/* ==================== FEFO, EXPIRY & DEPLETION HELPERS ==================== */

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

function getFefoSortedBatches(batches = []) {
  return [...batches]
    .filter((b) => Number(b.remainingQuantity ?? b.remainingquantity ?? b.remainingQty ?? 0) > 0)
    .sort((a, b) => {
      const expA = String(a.expirationDate ?? a.expirationdate ?? a.expiration ?? "");
      const expB = String(b.expirationDate ?? b.expirationdate ?? b.expiration ?? "");
      if (expA !== expB) return expA.localeCompare(expB);

      const recA = String(a.dateReceived ?? a.datereceived ?? "");
      const recB = String(b.dateReceived ?? b.datereceived ?? "");
      return recA.localeCompare(recB);
    });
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

function getUsableBatches(batches = []) {
  return getFefoSortedBatches(batches).filter((b) => {
    const remainingQty = Number(
      b.remainingQuantity ??
      b.remainingQty ??
      b.remainingquantity ??
      0
    );

    if (remainingQty <= 0) {
      return false;
    }

    const expRaw = String(
      b.expirationDate ??
      b.expirationdate ??
      b.expiration ??
      ""
    ).trim();

    const daysLeft = getDaysUntilDate(expRaw);

    return daysLeft === null || daysLeft >= 0;
  });
}

function getEstimatedDailyBurn(med) {
  if (Number(med.dailyBurnRate) > 0) {
    return Number(med.dailyBurnRate);
  }

  const apiRate = Number(dispensationRateByMedId[med.id]);

  if (apiRate > 0) {
    return apiRate;
  }

  return 0;
}

function getMedicineDepletionPrediction(med) {
  if (med.status === "Archived") {
    return {
      hasStock: false,
      daysLeft: null,
      dailyRate: 0,
      deficit: 0,
      runoutDateLabel: "--",
      badgeText: "Archived",
      badgeClass: "runout-muted",
      summaryText: "Archived medicine"
    };
  }

  const hasBatchRecords = Array.isArray(med.batches);

  const usableBatches = getUsableBatches(med.batches || []);

  const qty = hasBatchRecords
    ? usableBatches.reduce((sum, b) => {
        return sum + Number(
          b.remainingQuantity ?? b.remainingQty ?? b.remainingquantity ?? 0
        );
      }, 0)
    : Number(med.stockQty) || 0;

  const minStock = Number(med.minStock) || 0;
  const dailyRate = getEstimatedDailyBurn(med);

  if (qty <= 0) {
    return {
      hasStock: false,
      daysLeft: 0,
      dailyRate,
      deficit: -minStock,
      runoutDateLabel: "No usable stock",
      badgeText: "0 days left",
      badgeClass: "runout-critical",
      summaryText: "No usable stock remaining"
    };
  }

  if (dailyRate <= 0) {
    return {
      hasStock: true,
      daysLeft: null,
      dailyRate: 0,
      deficit: qty - minStock,
      runoutDateLabel: "Insufficient data",
      badgeText: "No usage data",
      badgeClass: "runout-muted",
      summaryText: "Insufficient dispensing history for depletion estimate"
    };
  }

  const daysLeft = Math.ceil(qty / dailyRate);

  const runoutDate = new Date();
  runoutDate.setHours(0, 0, 0, 0);
  runoutDate.setDate(runoutDate.getDate() + daysLeft);

  const formattedDate = runoutDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const badgeClass =
    daysLeft <= 14
      ? "runout-critical"
      : daysLeft <= 30
        ? "runout-warning"
        : "runout-healthy";

  return {
    hasStock: true,
    daysLeft,
    dailyRate,
    deficit: qty - minStock,
    runoutDateLabel: formattedDate,
    badgeText: `~${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`,
    badgeClass,
    summaryText: `~${daysLeft}d left (~${dailyRate.toFixed(2)}/day)`
  };
}

function getNearExpiryItems() {
  const items = [];
  const activeMeds = medicines.filter((m) => !isArchivedMedicine(m));

  activeMeds.forEach((med) => {
    const fefoBatches = getFefoSortedBatches(med.batches || []);
    fefoBatches.forEach((batch) => {
      const expiryRaw = String(
        batch.expirationDate ?? batch.expirationdate ?? batch.expiration ?? ""
      ).trim();
      const daysLeft = getDaysUntilDate(expiryRaw);
      if (daysLeft === null || daysLeft < 0 || daysLeft > 90) return;

      const qty = Number(batch.remainingQuantity ?? batch.remainingquantity ?? batch.remainingQty ?? 0);
      if (qty <= 0) return;

      const batchCode = String(batch.batchID ?? batch.batchid ?? batch.batchNo ?? "Batch").trim();
      const expiryFormatted = new Date(`${expiryRaw.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric"
      });

      const priority = getFefoPriority(expiryRaw);
      const statusLabel = priority.label;

      items.push({
        medId: med.id,
        medName: med.name,
        dosage: med.dosage,
        unit: med.unit,
        category: med.category,
        batchCode,
        qty,
        expiryRaw,
        expiryFormatted,
        daysLeft,
        statusLabel
      });
    });
  });

  return items.sort((a, b) => {
    if (a.daysLeft !== b.daysLeft) return a.daysLeft - b.daysLeft;
    return String(a.expiryRaw).localeCompare(String(b.expiryRaw));
  });
}

function getDepletionRiskItems() {
  const activeMeds = medicines.filter((med) => {
    return !isArchivedMedicine(med);
  });

  return activeMeds
    .map((med) => {
      const batches = Array.isArray(med.batches) ? med.batches : [];

      const usableBatches = getUsableBatches(batches);

      const actualStock = usableBatches.reduce((total, batch) => {
        return total + Number(
          batch.remainingQuantity ??
          batch.remainingQty ??
          batch.remainingquantity ??
          0
        );
      }, 0);

      const minStock = Number(med.minStock) || 0;

      const pred = getMedicineDepletionPrediction({
        ...med,
        stockQty: actualStock,
        batches
      });

      return {
        med: {
          ...med,
          stockQty: actualStock
        },
        pred
      };
    })
    .filter(({ med, pred }) => {
      const isLowStock = med.stockQty <= Number(med.minStock || 0);

      const isDepletionRisk =
        pred.daysLeft !== null &&
        pred.daysLeft <= 21;

      return isLowStock || isDepletionRisk;
    })
    .sort((a, b) => {
      return (a.pred.daysLeft ?? 999) - (b.pred.daysLeft ?? 999);
    });
}

/* ==================== LOAD MEDICINES ==================== */

function applySampleFallback() {
  if (!Array.isArray(SAMPLE_MEDICINES) || SAMPLE_MEDICINES.length === 0) {
    usingSampleData = false;
    medicines = [];
    updateKpiSummary();
    renderMedicines();
    renderArchivedMedicines();
    return;
  }

  usingSampleData = true;
  medicines = SAMPLE_MEDICINES.map((med) => {
    const clonedBatches = (med.batches || []).map((b) => ({ ...b }));
    const usable = getUsableBatches(clonedBatches);
    const usableQty = usable.reduce((sum, b) => sum + Number(b.remainingQuantity || 0), 0);
    return {
      ...med,
      stockQty: clonedBatches.length > 0 ? usableQty : Number(med.stockQty || 0),
      batches: clonedBatches
    };
  });
  updateKpiSummary();
  renderMedicines();
  renderArchivedMedicines();
}

async function loadMedicines() {
  try {
    await loadDispensationRates();

    const response = await fetch("../api/medicine.php");
    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.data)) {
      throw new Error(result.message || "Failed to load medicines.");
    }

    usingSampleData = false;

    medicines = result.data.map((med) => ({
      id: med.medicineID,
      name: med.medicineName,
      dosage: med.dosage,
      unit: med.unit,
      category: med.category,
      minStock: Number(med.minimumStock) || 0,
      stockQty: 0,
      earliestExpiry: "--",
      nearExpiry: false,
      status: med.status,
      dateArchived: med.dateArchived || null,
      batches: []
    }));

    const activeMedicines = medicines.filter(
      (med) => !isArchivedMedicine(med)
    );

    await Promise.all(
      activeMedicines.map(async (med) => {
        try {
          const batchResponse = await fetch(
            `../api/medicine.php?action=by_medicine&medicineID=${encodeURIComponent(med.id)}`
          );

          const batchResult = await batchResponse.json();

          if (!batchResponse.ok || !batchResult.success) {
            throw new Error(
              batchResult.message || "Failed to load medicine batches."
            );
          }

          const batches = Array.isArray(batchResult.data)
            ? batchResult.data
            : [];

          med.batches = batches.map((batch) => ({
            ...batch,
            remainingQuantity: Number(batch.remainingQty) || 0,
            expirationDate: batch.expirationDate
          }));

          med.stockQty = med.batches.reduce((total, batch) => {
            return total + batch.remainingQuantity;
          }, 0);

          const expiryDates = med.batches
            .filter((batch) => batch.remainingQuantity > 0)
            .map((batch) => batch.expirationDate)
            .filter((date) => date);

          expiryDates.sort(
            (a, b) => new Date(a) - new Date(b)
          );

          med.earliestExpiry = expiryDates.length > 0
            ? expiryDates[0]
            : "--";

          med.nearExpiry = med.batches.some((batch) => {
            if (batch.remainingQuantity <= 0 || !batch.expirationDate) {
              return false;
            }

            const daysLeft = getDaysUntilDate(batch.expirationDate);

            return daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;
          });
        } catch (batchError) {
          console.error(
            `Failed to load batches for ${med.name}:`,
            batchError
          );
        }
      })
    );

    console.log("Medicines with loaded batches:", medicines);

    updateKpiSummary();
    renderMedicines();
    renderArchivedMedicines();
  } catch (error) {
    console.warn(
      "Medicine API unavailable, using SAMPLE_MEDICINES:",
      error.message
    );

    applySampleFallback();
  }
}

/* ==================== MEDICINE STATUS ==================== */

function computeMedicineStatus(med) {
  if (med.status === "Archived") return "Archived";
  if (med.batches && med.batches.length > 0) {
    return Number(med.stockQty) <= Number(med.minStock) ? "Low Stock" : "Active";
  }
  return med.status;
}

function getStockDeltaInfo(med) {
  if (med.status === "Archived") {
    return {
      text: "Archived Formulation",
      cls: "text-muted"
    };
  }

  if (!med.batches || med.batches.length === 0) {
    return {
      text: "Stock information unavailable",
      cls: "text-muted"
    };
  }

  const qty = Number(med.stockQty) || 0;
  const min = Number(med.minStock) || 0;

  return {
    text: qty <= min
      ? "Below minimum stock"
      : "Stock level sufficient",
    cls: qty <= min
      ? "text-danger"
      : "text-success"
  };
}

/* ==================== KPI SUMMARY ==================== */

function normalizeDetailText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getMedicineSpecificationKey(med) {
  const name = normalizeDetailText(med.name);
  const dosage = normalizeDetailText(med.dosage);
  const category = normalizeDetailText(med.category);

  return JSON.stringify([name, dosage, category]);
}

function isArchivedMedicine(med) {
  return String(computeMedicineStatus(med) ?? "").trim().toLowerCase() === "archived";
}

function updateKpiSummary() {
  const activeMedicines = medicines.filter(
    (m) => !isArchivedMedicine(m)
  );

  const countedSpecs = new Set();
  for (const med of activeMedicines) {
    const specKey = getMedicineSpecificationKey(med);
    if (!countedSpecs.has(specKey)) {
      countedSpecs.add(specKey);
    }
  }

  const lowStockMedicines = activeMedicines.filter(
    (m) => m.batches.length > 0 && m.stockQty <= m.minStock
  );

  const depletionRisks = getDepletionRiskItems();
  const nearExpiryItems = getNearExpiryItems();

  document.getElementById("kpiTotalMedicines").textContent =
    countedSpecs.size.toLocaleString();

  document.getElementById("kpiLowStock").textContent =
    lowStockMedicines.length.toLocaleString();

  const riskLabelEl = document.getElementById("kpiDepletionRiskLabel");
  if (riskLabelEl) {
    riskLabelEl.textContent =
      `${depletionRisks.length} ${depletionRisks.length === 1 ? "Depletion Risk" : "Depletion Risks"}`;
  }

  document.getElementById("kpiNearExpiration").textContent =
    nearExpiryItems.length.toLocaleString();
}

/* ==================== RENDER MEDICINES ==================== */

function renderMedicines() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;
  const selectedStatus = statusFilter.value;

  const filtered = medicines.filter((m) => {
    const computedStatus = computeMedicineStatus(m);
    const displayLabel = `${m.name} (${m.dosage})`;

    const matchesText =
      !query ||
      m.id.toLowerCase().includes(query) ||
      m.name.toLowerCase().includes(query) ||
      displayLabel.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query);

    const matchesCategory =
      !selectedCategory || m.category === selectedCategory;

    const matchesStatus =
      !selectedStatus || computedStatus === selectedStatus;

    return matchesText && matchesCategory && matchesStatus;
  });

  medicineTableBody.innerHTML = "";

  if (filtered.length === 0) {
    medicineTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-muted">
          No medicine records match your filter.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((m) => {
    const computedStatus = computeMedicineStatus(m);
    const isArchived = computedStatus === "Archived";
    const isLow = computedStatus === "Low Stock";
    const delta = getStockDeltaInfo(m);
    const pred = getMedicineDepletionPrediction(m);

    const badgeClass = isArchived
      ? "status-archived"
      : isLow
      ? "status-low-stock"
      : "status-active";

    const runoutCellHtml = !m.batches || m.batches.length === 0 || isArchived
      ? `<span class="runout-pill runout-muted">--</span>`
      : `
        <span class="runout-pill ${pred.badgeClass}">${pred.badgeText}</span>
      `;

    const row = document.createElement("tr");
    row.className = `clickable-row ${isArchived ? "row-archived" : ""}`;

    row.innerHTML = `
      <td class="med-id-cell">${m.id}</td>
      <td class="med-name-cell">${m.name} (${m.dosage})</td>
      <td>
        <span class="category-pill ${getCategoryColorClass(m.category)}">
          ${m.category}
        </span>
      </td>
      <td class="text-end">
        <div class="fw-bold text-dark">
          ${m.batches.length > 0 ? m.stockQty.toLocaleString() : "--"}
        </div>
        <div class="stock-sub ${delta.cls}">${delta.text}</div>
      </td>
      <td>${runoutCellHtml}</td>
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

/* ==================== RENDER BATCH LEDGER ROWS (FEFO + EXPIRED QUARANTINE) ==================== */

function renderBatchTableRows(med, batches, metaByBatchId = {}) {
  const batchesBody = document.getElementById("detailBatchesTableBody");
  const stockNote = document.getElementById("detailStockHealthNote");
  const depletionValEl = document.getElementById("detailDepletionDaysVal");
  const depletionSubEl = document.getElementById("detailDepletionSubNote");

  const fefoSorted = getFefoSortedBatches(batches);
  const usableBatches = getUsableBatches(batches);
  const expiredCount = fefoSorted.length - usableBatches.length;

  const usableStock = usableBatches.reduce(
    (total, batch) => total + Number(batch.remainingQuantity ?? batch.remainingquantity ?? 0),
    0
  );

  med.batches = batches;
  med.stockQty = usableStock;

  document.getElementById("detailTotalStockVal").textContent =
    usableStock.toLocaleString();

  if (fefoSorted.length === 0) {
    med.earliestExpiry = "--";

    document.getElementById("detailEarliestExpiryVal").textContent = "--";
    if (depletionValEl) depletionValEl.textContent = "--";
    if (depletionSubEl) depletionSubEl.textContent = "No active batch stock";

    stockNote.textContent = "No active batch records available";
    stockNote.className = "small fw-medium text-muted";

    batchesBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-4 text-muted">
          No active batch records found for this medicine.
        </td>
      </tr>
    `;

    updateKpiSummary();
    renderMedicines();
    return;
  }

  if (usableBatches.length > 0) {
    med.earliestExpiry = String(
      usableBatches[0].expirationDate ?? usableBatches[0].expirationdate ?? "--"
    ).trim();
    document.getElementById("detailEarliestExpiryVal").textContent = med.earliestExpiry;
  } else {
    med.earliestExpiry = "--";
    document.getElementById("detailEarliestExpiryVal").textContent = "All Expired";
  }

  const pred = getMedicineDepletionPrediction(med);
  if (depletionValEl) {
    depletionValEl.textContent = pred.badgeText;
  }
  if (depletionSubEl) {
    depletionSubEl.textContent = usableBatches.length > 0
      ? `~${pred.dailyRate}/day • Est. runout ${pred.runoutDateLabel}`
      : "Quarantine expired stock; do not dispense";
  }

  if (usableStock <= Number(med.minStock)) {
    stockNote.textContent = expiredCount > 0
      ? `Low usable stock (${expiredCount} expired batch${expiredCount === 1 ? "" : "es"} excluded)`
      : "Low stock - replenishment recommended";
    stockNote.className = "small fw-medium text-danger";
  } else {
    stockNote.textContent = expiredCount > 0
      ? `Stock level sufficient (${expiredCount} expired batch${expiredCount === 1 ? "" : "es"} excluded)`
      : "Stock level is sufficient";
    stockNote.className = "small fw-medium text-success";
  }

  batchesBody.innerHTML = "";

  function pickBatchField(batch, ...keys) {
    for (const key of keys) {
      if (batch && batch[key] !== undefined && batch[key] !== null && String(batch[key]).trim() !== "") {
        return String(batch[key]).trim();
      }
    }
    return "";
  }

  fefoSorted.forEach((batch) => {
    const row = document.createElement("tr");

    const batchCode = pickBatchField(batch, "batchID", "batchid");
    const batchMeta = batchCode ? (metaByBatchId[batchCode] || {}) : {};
    const dateReceived = pickBatchField(batch, "dateReceived", "datereceived") || "--";
    const supplierName =
      pickBatchField(batch, "supplierName", "suppliername", "supplier_name") ||
      batchMeta.supplierName ||
      "--";
    const receivedBy =
      pickBatchField(batch, "receivedBy", "receivedby", "received_by") ||
      batchMeta.receivedBy ||
      "--";
    const expiryDate = pickBatchField(batch, "expirationDate", "expirationdate") || "--";
    const receivedQtyRaw = pickBatchField(
      batch,
      "receivedQuantity",
      "receivedquantity",
      "receivedQty",
      "received_qty",
      "initialQty",
      "initialquantity",
      "quantity"
    );
    const receivedQty = receivedQtyRaw !== "" ? Number(receivedQtyRaw) : null;
    const qty = Number(pickBatchField(batch, "remainingQuantity", "remainingquantity") || 0);
    const priority = getFefoPriority(expiryDate);
    const isExpired = priority.level === "expired";

    if (isExpired) {
      row.className = "row-expired";
    }

    const batchCell = document.createElement("td");
    batchCell.textContent = batchCode || "--";
    row.appendChild(batchCell);

    const dateSupplierCell = document.createElement("td");
    dateSupplierCell.innerHTML = `
      <div class="fw-semibold ${isExpired ? "text-muted" : "text-dark"}">${dateReceived}</div>
      <div class="stock-sub text-muted">${supplierName}</div>
    `;
    row.appendChild(dateSupplierCell);

    const priorityCell = document.createElement("td");
    priorityCell.innerHTML = `<span class="fefo-badge ${priority.badgeClass}">${priority.label}</span>`;
    row.appendChild(priorityCell);

    const receivedQtyCell = document.createElement("td");
    receivedQtyCell.classList.add("text-end", "fw-medium");
    receivedQtyCell.textContent =
      receivedQty !== null && !Number.isNaN(receivedQty)
        ? receivedQty.toLocaleString()
        : "--";
    row.appendChild(receivedQtyCell);

    const qtyCell = document.createElement("td");
    qtyCell.classList.add("text-end", "fw-semibold");
    qtyCell.textContent = qty.toLocaleString();
    row.appendChild(qtyCell);

    const expiryCell = document.createElement("td");
    expiryCell.textContent = expiryDate;
    row.appendChild(expiryCell);

    const receivedByCell = document.createElement("td");
    receivedByCell.className = isExpired ? "text-muted" : "fw-medium text-dark";
    receivedByCell.textContent = receivedBy;
    row.appendChild(receivedByCell);

    batchesBody.appendChild(row);
  });

  updateKpiSummary();
  renderMedicines();
}

/* ==================== LOAD MEDICINE BATCHES ==================== */
async function loadMedicineBatches(med) {
  const tableBody = document.getElementById("detailBatchesTableBody");

  if (!tableBody) {
    console.error("detailBatchesTableBody was not found.");
    return;
  }

  tableBody.innerHTML = `
    <tr>
      <td colspan="7" style="text-align:center;">
        Loading batch records...
      </td>
    </tr>
  `;

  try {
    const medicineID = med.id || med.medicineID;

    const response = await fetch(
      `../api/medicine.php?action=by_medicine&medicineID=${encodeURIComponent(medicineID)}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to load medicine batches.");
    }

    const batches = result.data || [];

    med.batches = batches.map(batch => ({
      ...batch,
      remainingQuantity: Number(batch.remainingQty) || 0,
      expirationDate: batch.expirationDate
    }));

    med.stockQty = med.batches.reduce((total, batch) => {
      return total + batch.remainingQuantity;
    }, 0);

    if (batches.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center;">
            No active batch records found for this medicine.
          </td>
        </tr>
      `;
      return;
    }

    function getFefoPriorityLabel(expirationDate) {
      const today = new Date();
      const expiry = new Date(expirationDate + "T00:00:00");

      today.setHours(0, 0, 0, 0);

      const daysRemaining = Math.ceil(
        (expiry - today) / (1000 * 60 * 60 * 24)
      );

      if (daysRemaining < 0) {
        return "Expired";
      }

      if (daysRemaining <= 21) {
        return "Urgent";
      }

      if (daysRemaining <= 45) {
        return "Near Expiry";
      }

      if (daysRemaining <= 90) {
        return "Watchlist";
      }

      return "Normal";
    }

    tableBody.innerHTML = batches.map(batch => {
      const priority = getFefoPriorityLabel(batch.expirationDate);
      const receivedQtyVal =
        batch.receivedQty ??
        batch.receivedQuantity ??
        batch.initialQty ??
        batch.quantity ??
        null;

      const receivedQtyDisplay =
        receivedQtyVal !== null && receivedQtyVal !== "" && !Number.isNaN(Number(receivedQtyVal))
          ? Number(receivedQtyVal).toLocaleString()
          : "--";

      return `
        <tr>
          <td>${batch.batchID || "-"}</td>

          <td>
            ${batch.receivedDate || "-"}<br>
            ${batch.supplierName || "-"}
          </td>

          <td>${priority}</td>

          <td class="text-end fw-medium">
            ${receivedQtyDisplay}
          </td>

          <td class="text-end fw-semibold">
            ${Number(batch.remainingQty || 0).toLocaleString()}
          </td>

          <td>${batch.expirationDate || "-"}</td>

          <td>${batch.receivedBy || "-"}</td>
        </tr>
      `;
    }).join("");

    console.log("Medicine batches loaded:", batches);
  } catch (error) {
    console.error("Medicine batch loading error:", error);

    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; color:red;">
          Failed to load batch records.
        </td>
      </tr>
    `;
  }
}

/* ==================== PREDICTION MODALS (RED & YELLOW/AMBER) ==================== */

function openDepletionPredictionsModal() {
  const container = document.getElementById("depletionPredictionsBody");
  const risks = getDepletionRiskItems();

  if (!container) {
    console.error("depletionPredictionsBody was not found.");
    return;
  }

  if (risks.length === 0) {
    container.innerHTML = `
      <div class="prediction-item-card prediction-item-rose text-center py-4 text-muted">
        No medicines currently have critical stock depletion risk.
      </div>
    `;
  } else {
    container.innerHTML = risks
      .map(({ med, pred }) => {
        const usableStock = getUsableBatches(med.batches || [])
          .reduce((sum, batch) => {
            return sum + Number(
              batch.remainingQuantity ??
              batch.remainingQty ??
              batch.remainingquantity ??
              0
            );
          }, 0);

        const deficitLabel =
          pred.deficit < 0
            ? `${Math.abs(pred.deficit).toLocaleString()} ${med.unit.toLowerCase()}`
            : "At or above minimum";

        const hasRate = pred.dailyRate > 0;

        const runoutMessage = hasRate
          ? `Estimated runout around <strong class="text-danger">${pred.runoutDateLabel}</strong> based on dispensing history.`
          : `<strong class="text-muted">Runout date unavailable.</strong> Insufficient dispensing history.`;

        return `
          <div class="prediction-item-card prediction-item-rose">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div class="fw-bold text-dark">${med.name} ${med.dosage}</div>
                <div class="small text-teal fw-medium">${med.id} • ${med.category}</div>
              </div>

              <span class="prediction-days-pill days-pill-rose">
                ${pred.badgeText}
              </span>
            </div>

            <div class="prediction-metrics-box metrics-box-rose">
              <div>
                <div class="metric-mini-label">USABLE STOCK</div>
                <div class="metric-mini-val-rose">
                  ${usableStock.toLocaleString()} ${med.unit.toLowerCase()}
                </div>
              </div>

              <div>
                <div class="metric-mini-label">VS MIN. STOCK</div>
                <div class="metric-mini-val-rose">${deficitLabel}</div>
              </div>

            </div>

            <div class="small text-muted">
              ${runoutMessage}
            </div>
          </div>
        `;
      })
      .join("");
  }

  new bootstrap.Modal(
    document.getElementById("depletionPredictionsModal")
  ).show();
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

  new bootstrap.Modal(document.getElementById("nearExpiryPredictionsModal")).show();
}

document
  .getElementById("openLowStockPredictionsBtn")
  .addEventListener("click", openDepletionPredictionsModal);

document
  .getElementById("openNearExpiryPredictionsBtn")
  .addEventListener("click", openNearExpiryPredictionsModal);

/* ==================== MEDICINE DETAILS MODAL ==================== */

async function openMedicineDetailsModal(medId) {
  const med = medicines.find((m) => m.id === medId);
  if (!med) return;

  selectedMedId = med.id;

  const computedStatus = computeMedicineStatus(med);
  const isArchived = computedStatus === "Archived";
  const isLow = computedStatus === "Low Stock";

  document.getElementById("detailMedId").textContent = med.id;
  document.getElementById("detailMedGenericName").textContent = med.name;
  document.getElementById("detailMedDosageChip").textContent = med.dosage;
  const unitChip = document.getElementById("detailMedUnitChip");
  if (unitChip) {
    unitChip.textContent = med.unit || "--";
  }

  const catChip = document.getElementById("detailMedCategoryChip");
  catChip.className = `category-pill ${getCategoryColorClass(med.category)}`;
  catChip.textContent = med.category;

  document.getElementById("detailMedMinStockChip").textContent =
    `Min. Stock: ${med.minStock}`;

  const statusBadge = document.getElementById("detailMedStatusBadge");

  statusBadge.className = `status-badge ${
    isArchived
      ? "status-archived"
      : isLow
      ? "status-low-stock"
      : "status-active"
  }`;

  statusBadge.innerHTML = `<span class="status-dot"></span>${computedStatus}`;

  document.getElementById("detailTotalStockVal").textContent = "--";
  document.getElementById("detailEarliestExpiryVal").textContent = "--";
  if (document.getElementById("detailDepletionDaysVal")) {
    document.getElementById("detailDepletionDaysVal").textContent = "--";
  }

  document.getElementById("detailStockHealthNote").textContent =
    "Loading stock information...";

  document.getElementById("archiveMedicineBtn").classList.toggle(
    "d-none",
    isArchived
  );

  new bootstrap.Modal(
    document.getElementById("medicineDetailsModal")
  ).show();

  await loadMedicineBatches(med);
}

/* ==================== ADD MEDICINE MODAL ==================== */

function setInitialStockSectionVisible(visible) {
  const section = document.getElementById("initialStockSection");
  if (section) {
    section.classList.toggle("d-none", !visible);
  }
}

function resetInitialStockFields() {
  const qtyEl = document.getElementById("medInitialQtyInput");
  const supplierEl = document.getElementById("medInitialSupplierInput");
  const expiryEl = document.getElementById("medInitialExpiryInput");
  const dateRecEl = document.getElementById("medInitialDateReceivedInput");
  const recByEl = document.getElementById("medInitialReceivedByInput");

  if (qtyEl) qtyEl.value = "";
  if (supplierEl) supplierEl.value = "";
  if (expiryEl) expiryEl.value = "";
  if (dateRecEl) dateRecEl.value = getTodayDateString();
  if (recByEl) recByEl.value = "";
}

function openAddMedicineModal() {
  editingMedId = null;

  document.getElementById("medFormModalTitle").textContent =
    "Add New Medicine";

  document.getElementById("medFormIdBadge").textContent =
    "Automatically Generated";

  document.getElementById("medFormModeBadge").textContent = "New Entry";

  document.getElementById("medFormModalSubtitle").textContent =
    "Enter medicine details and optional initial stock batch to register into the health center pharmaceutical stock.";

  document.getElementById("medFormSubmitLabel").textContent =
    "Save Medicine";

  document.getElementById("medicineForm").reset();
  setInitialStockSectionVisible(true);
  resetInitialStockFields();

  new bootstrap.Modal(
    document.getElementById("medicineFormModal")
  ).show();
}

/* ==================== EDIT MEDICINE MODAL ==================== */

function openEditMedicineModal(medId) {
  const med = medicines.find((m) => m.id === medId);
  if (!med) return;

  editingMedId = med.id;

  document.getElementById("medFormModalTitle").textContent =
    "Edit Medicine";

  document.getElementById("medFormIdBadge").textContent = med.id;

  document.getElementById("medFormModeBadge").textContent =
    "Update Record";

  document.getElementById("medFormModalSubtitle").textContent =
    "Update pharmaceutical specification, dosage, unit, or minimum stock threshold.";

  document.getElementById("medFormSubmitLabel").textContent =
    "Update Medicine";

  document.getElementById("medNameInput").value = med.name;
  document.getElementById("medDosageInput").value = med.dosage;
  document.getElementById("medUnitInput").value = med.unit;
  document.getElementById("medMinStockInput").value = med.minStock;
  document.getElementById("medCategoryInput").value = med.category;
  setInitialStockSectionVisible(false);
  resetInitialStockFields();

  const detailsModal = bootstrap.Modal.getInstance(
    document.getElementById("medicineDetailsModal")
  );

  if (detailsModal) detailsModal.hide();

  new bootstrap.Modal(
    document.getElementById("medicineFormModal")
  ).show();
}

/* ==================== OPEN ADD / EDIT MEDICINE ==================== */

document
  .getElementById("openAddMedicineBtn")
  .addEventListener("click", openAddMedicineModal);

document
  .getElementById("editMedicineBtn")
  .addEventListener("click", () => {
    if (selectedMedId) {
      openEditMedicineModal(selectedMedId);
    }
  });

/* ==================== ARCHIVE MEDICINE ==================== */

document
  .getElementById("archiveMedicineBtn")
  .addEventListener("click", async () => {
    if (!selectedMedId) return;

    const confirmed = confirm(
      "Are you sure you want to archive this medicine?"
    );

    if (!confirmed) return;

    if (usingSampleData) {
      const target = medicines.find((m) => m.id === selectedMedId);
      if (target) {
        target.status = "Archived";
        target.dateArchived = new Date().toISOString().slice(0, 10);
      }
      bootstrap.Modal.getInstance(document.getElementById("medicineDetailsModal")).hide();
      updateKpiSummary();
      renderMedicines();
      renderArchivedMedicines();
      alert("Medicine successfully archived.");
      return;
    }

    try {
      const response = await fetch("../api/medicine.php", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          medicineID: selectedMedId
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to archive medicine.");
      }

      bootstrap.Modal.getInstance(
        document.getElementById("medicineDetailsModal")
      ).hide();

      await loadMedicines();

      alert("Medicine successfully archived.");
    } catch (error) {
      console.error("Archive error:", error);
      alert(error.message || "Unable to archive medicine.");
    }
  });

/* ==================== DUPLICATE MEDICINE HELPER ==================== */

function normalizeSpecValue(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function findDuplicateMedicine(candidate, ignoreMedId = null) {
  const candName = normalizeSpecValue(candidate.medicineName);
  const candDosage = normalizeSpecValue(candidate.dosage);
  const candUnit = normalizeSpecValue(candidate.unit);
  const candMinStock = Number(candidate.minimumStock);
  const candCategory = normalizeSpecValue(candidate.category);

  return medicines.find((med) => {
    if (ignoreMedId && med.id === ignoreMedId) return false;

    return (
      normalizeSpecValue(med.name) === candName &&
      normalizeSpecValue(med.dosage) === candDosage &&
      normalizeSpecValue(med.unit) === candUnit &&
      Number(med.minStock) === candMinStock &&
      normalizeSpecValue(med.category) === candCategory
    );
  }) || null;
}

/* ==================== SAVE MEDICINE (WITH OPTIONAL INITIAL STOCK IN) ==================== */

document
  .getElementById("medicineForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("medNameInput").value.trim();
    const dosage = document.getElementById("medDosageInput").value.trim();
    const unit = document.getElementById("medUnitInput").value;

    const minStock = Number(
      document.getElementById("medMinStockInput").value
    );

    const category = document.getElementById("medCategoryInput").value;

    if (!name || !dosage || !unit || !category || Number.isNaN(minStock) || minStock < 0) {
      alert("Please complete all required fields with valid values.");
      return;
    }

    const initialQtyRaw = document.getElementById("medInitialQtyInput")?.value ?? "";
    const initialQty = initialQtyRaw === "" ? 0 : Number(initialQtyRaw);
    const initialSupplier = (document.getElementById("medInitialSupplierInput")?.value ?? "").trim();
    const initialExpiry = document.getElementById("medInitialExpiryInput")?.value ?? "";
    const initialDateReceived = document.getElementById("medInitialDateReceivedInput")?.value || getTodayDateString();
    const initialReceivedBy = (document.getElementById("medInitialReceivedByInput")?.value ?? "").trim();

    if (!editingMedId && initialQty > 0) {
      if (!Number.isInteger(initialQty) || initialQty <= 0) {
        alert("Initial stock quantity must be a whole number greater than 0.");
        return;
      }
      if (!initialExpiry) {
        alert("Please enter an expiration date for the initial stock batch.");
        return;
      }
    }

    const medicineData = {
      medicineName: name,
      dosage: dosage,
      unit: unit,
      minimumStock: minStock,
      category: category
    };

    const duplicateMed = findDuplicateMedicine(medicineData, editingMedId);
    if (duplicateMed) {
      alert(
        `A medicine with the exact same details already exists (${duplicateMed.id}: ${duplicateMed.name} ${duplicateMed.dosage}, ${duplicateMed.unit}, Min. Stock: ${duplicateMed.minStock}, ${duplicateMed.category}).`
      );
      return;
    }

    if (usingSampleData) {
      if (editingMedId) {
        const existing = medicines.find((m) => m.id === editingMedId);
        if (existing) {
          existing.name = name;
          existing.dosage = dosage;
          existing.unit = unit;
          existing.minStock = minStock;
          existing.category = category;
        }
      } else {
        sampleSeqCounter += 1;
        const newMedId = `MED-${String(sampleSeqCounter).padStart(5, "0")}`;
        const batches = [];
        let usableQty = 0;
        let earliestExpiry = "--";

        if (initialQty > 0) {
          sampleBatchCounter += 1;
          const batchId = `BTH-${String(sampleBatchCounter).padStart(5, "0")}`;
          batches.push({
            batchID: batchId,
            dateReceived: initialDateReceived,
            supplierName: initialSupplier || "Initial Stock In",
            dosage,
            receivedQuantity: initialQty,
            remainingQuantity: initialQty,
            expirationDate: initialExpiry,
            receivedBy: initialReceivedBy || "Health Center Staff"
          });
          usableQty = initialQty;
          earliestExpiry = initialExpiry;
        }

        medicines.unshift({
          id: newMedId,
          name,
          dosage,
          unit,
          category,
          minStock,
          stockQty: usableQty,
          dailyBurnRate: 0,
          earliestExpiry,
          status: usableQty <= minStock ? "Low Stock" : "Active",
          dateArchived: null,
          batches
        });
      }

      const modal = bootstrap.Modal.getInstance(document.getElementById("medicineFormModal"));
      if (modal) modal.hide();

      updateKpiSummary();
      renderMedicines();
      renderArchivedMedicines();
      alert(editingMedId ? "Medicine successfully updated." : "Medicine successfully added.");
      editingMedId = null;
      return;
    }

    try {
      let response;
      let createdMedId = editingMedId;

      if (editingMedId) {
        response = await fetch("../api/medicine.php", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            medicineID: editingMedId,
            ...medicineData
          })
        });
      } else {
        response = await fetch("../api/medicine.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(medicineData)
        });
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save medicine.");
      }

      if (!editingMedId) {
        createdMedId =
          result.data?.medicineID ||
          result.medicineID ||
          result.data?.id ||
          null;
      }

      if (!editingMedId && initialQty > 0) {
        if (!createdMedId) {
          throw new Error("Medicine was created, but its Medicine ID was not returned for initial stock.");
        }

        const stockResponse = await fetch("../api/transactions.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            action: "receive",
            supplierName: initialSupplier || "Initial Stock In",
            receivedDate: initialDateReceived,
            receivedBy: initialReceivedBy || "Health Center Staff",
            items: [
              {
                medicineID: createdMedId,
                quantity: initialQty,
                expirationDate: initialExpiry
              }
            ]
          })
        });

        const stockResult = await stockResponse.json();

        if (!stockResponse.ok || !stockResult.success) {
          throw new Error(stockResult.error || stockResult.message || "Medicine saved, but initial stock failed.");
        }
      }

      const modal = bootstrap.Modal.getInstance(
        document.getElementById("medicineFormModal")
      );

      if (modal) modal.hide();

      await loadMedicines();

      alert(
        editingMedId
          ? "Medicine successfully updated."
          : initialQty > 0
            ? "Medicine and initial stock batch successfully saved."
            : "Medicine successfully added."
      );

      editingMedId = null;
    } catch (error) {
      console.error("Medicine save error:", error);
      alert(error.message || "Unable to save medicine.");
    }
  });

/* ==================== ARCHIVED MEDICINES ==================== */

function renderArchivedMedicines() {
  const query = archivedMedSearchInput.value.toLowerCase().trim();
  const selectedCat = archivedMedCategoryFilter.value;

  const archivedList = medicines.filter(
    (m) => computeMedicineStatus(m) === "Archived"
  );

  document.getElementById("archivedMedCountBadge").textContent =
    `${archivedList.length} Archived Records`;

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
    archivedMedTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          No archived medicine records found.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((m) => {
    const tr = document.createElement("tr");
    tr.className = "clickable-row";

    tr.innerHTML = `
      <td class="med-id-cell">${m.id}</td>
      <td class="med-name-cell">${m.name} (${m.dosage})</td>
      <td>
        <span class="category-pill ${getCategoryColorClass(m.category)}">
          ${m.category}
        </span>
      </td>
      <td>${m.dateArchived || "--"}</td>
      <td class="text-end">
        <button
          type="button"
          class="restore-medicine-btn"
          data-medicine-id="${m.id}"
          title="Restore Medicine">
          <img src="../images/restore.svg" alt="">
          Restore
        </button>
      </td>
    `;

    const restoreBtn = tr.querySelector(".restore-medicine-btn");
    restoreBtn.addEventListener("click", async (e) => {
      e.stopPropagation();

      const medIdToRestore = restoreBtn.dataset.medicineId;
      if (!medIdToRestore) return;

      const confirmed = confirm(
        `Restore ${m.name} (${m.dosage}) back to active medicine inventory?`
      );
      if (!confirmed) return;

      if (usingSampleData) {
        m.status = Number(m.stockQty) <= Number(m.minStock) ? "Low Stock" : "Active";
        m.dateArchived = null;
        const archivedModal = bootstrap.Modal.getInstance(
          document.getElementById("archivedMedicinesModal")
        );
        if (archivedModal) archivedModal.hide();
        updateKpiSummary();
        renderMedicines();
        renderArchivedMedicines();
        alert("Medicine successfully restored to active inventory.");
        return;
      }

      restoreBtn.disabled = true;

      try {
        const response = await fetch("../api/medicine.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            action: "restore",
            medicineID: medIdToRestore
          })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to restore medicine.");
        }

        const archivedModal = bootstrap.Modal.getInstance(
          document.getElementById("archivedMedicinesModal")
        );
        if (archivedModal) archivedModal.hide();

        await loadMedicines();

        alert("Medicine successfully restored to active inventory.");
      } catch (error) {
        console.error("Restore error:", error);
        alert(error.message || "Unable to restore medicine.");
        restoreBtn.disabled = false;
      }
    });

    tr.addEventListener("click", () => {
      const modalInst = bootstrap.Modal.getInstance(
        document.getElementById("archivedMedicinesModal")
      );

      if (modalInst) modalInst.hide();

      openMedicineDetailsModal(m.id);
    });

    archivedMedTableBody.appendChild(tr);
  });
}

/* ==================== OPEN ARCHIVED MEDICINES ==================== */

document
  .getElementById("openArchivedMedsBtn")
  .addEventListener("click", () => {
    renderArchivedMedicines();

    new bootstrap.Modal(
      document.getElementById("archivedMedicinesModal")
    ).show();
  });

/* ==================== SEARCH AND FILTERS ==================== */

function syncClearBtn(inputEl, btnEl) {
  btnEl.classList.toggle(
    "d-none",
    inputEl.value.trim().length === 0
  );
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";

  syncClearBtn(searchInput, clearSearchBtn);

  searchInput.focus();
  renderMedicines();
});

clearArchivedMedSearchBtn.addEventListener("click", () => {
  archivedMedSearchInput.value = "";

  syncClearBtn(
    archivedMedSearchInput,
    clearArchivedMedSearchBtn
  );

  archivedMedSearchInput.focus();
  renderArchivedMedicines();
});

searchInput.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderMedicines();
});

archivedMedSearchInput.addEventListener("input", () => {
  syncClearBtn(
    archivedMedSearchInput,
    clearArchivedMedSearchBtn
  );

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
    document
      .querySelectorAll(".custom-select, .search-field")
      .forEach((ctrl) => ctrl.blur());
  }
});

/* ==================== FLOATING DROPDOWN MENUS ==================== */

function initFloatingSelectBoxes() {
  const activeEntries = [];

  function closeAllMenus(exceptMenu = null) {
    activeEntries.forEach(({ menu }) => {
      if (menu !== exceptMenu) {
        menu.classList.add("d-none");
      }
    });
  }

  function positionMenu(selectEl, menuEl) {
    const rect = selectEl.getBoundingClientRect();
    const maxAllowedHeight = 185;
    const gap = 4;
    const margin = 12;

    menuEl.style.left = `${Math.max(margin, rect.left)}px`;
    menuEl.style.width = `${rect.width}px`;

    const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const desiredHeight = Math.min(maxAllowedHeight, menuEl.scrollHeight || maxAllowedHeight);

    if (spaceBelow < desiredHeight && spaceAbove > spaceBelow) {
      menuEl.style.top = "auto";
      menuEl.style.bottom = `${window.innerHeight - rect.top + gap}px`;
      menuEl.style.maxHeight = `${Math.min(maxAllowedHeight, Math.max(110, spaceAbove))}px`;
    } else {
      menuEl.style.top = `${rect.bottom + gap}px`;
      menuEl.style.bottom = "auto";
      menuEl.style.maxHeight = `${Math.min(maxAllowedHeight, Math.max(110, spaceBelow))}px`;
    }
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
    activeEntries.push({ select: selectEl, menu: menuEl });

    const buildOptions = () => {
      menuEl.innerHTML = "";

      Array.from(selectEl.options).forEach((opt) => {
        if (opt.disabled) return;

        const item = document.createElement("div");
        const isSelected = opt.value === selectEl.value;

        item.className =
          `bhcmis-dropdown-option ${
            isSelected ? "is-selected" : ""
          }`;

        item.textContent = opt.textContent;

        item.addEventListener("mousedown", (e) => {
          e.preventDefault();

          selectEl.value = opt.value;

          selectEl.dispatchEvent(
            new Event("change", { bubbles: true })
          );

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
      positionMenu(selectEl, menuEl);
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
      if (
        e.key === " " ||
        e.key === "Enter" ||
        e.key === "ArrowDown"
      ) {
        e.preventDefault();
        openMenu();
      } else if (e.key === "Escape") {
        menuEl.classList.add("d-none");
      }
    });

    const observer = new MutationObserver(buildOptions);

    observer.observe(selectEl, {
      childList: true,
      subtree: true
    });
  });

  document.addEventListener("click", (e) => {
    if (
      !e.target.closest(
        ".bhcmis-dropdown-box, select.custom-select"
      )
    ) {
      closeAllMenus();
    }
  });

  window.addEventListener("resize", () => {
    activeEntries.forEach(({ select, menu }) => {
      if (!menu.classList.contains("d-none")) {
        positionMenu(select, menu);
      }
    });
  });

  document.addEventListener(
    "scroll",
    (event) => {
      if (
        event.target &&
        event.target.classList &&
        event.target.classList.contains("bhcmis-dropdown-box")
      ) {
        return;
      }
      closeAllMenus();
    },
    true
  );
}

/* ==================== PAGE LEAVE ANIMATION ==================== */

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

        const targetFile = href.split("/").pop();

        const currentFile = window.location.pathname
          .split("/")
          .pop();

        if (targetFile === currentFile) return;

        e.preventDefault();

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

/* ==================== INITIALIZE MEDICINE INVENTORY ==================== */

initSidebarIconStates();
initSidebarCollapse();
initFloatingSelectBoxes();
initPageLeaveAnimation();

loadMedicines();
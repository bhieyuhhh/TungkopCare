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
        currentSaved !== null ? currentSaved : getSidebarCollapsedState()
      );
    }
  });
}

function initPageLeaveAnimation() {
  const mainContent = document.querySelector(".main-content");
  if (!mainContent) return;

  document.querySelectorAll(".sidebar-nav .nav-link[href]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");

      if (
        !href ||
        href.startsWith("#") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) return;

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
    mainContent.classList.remove("is-page-leaving", "is-page-entering");
    void mainContent.offsetWidth;
    mainContent.classList.add("is-page-entering");
  });
}

const FAMILY_HISTORY_CONDITIONS = [
  "Hypertension",
  "Stroke",
  "Heart Attack",
  "Diabetes",
  "Asthma",
  "Cancer",
  "Kidney Disease"
];

const API_URL = "../api/risk_assessments.php";

let savedAssessments = [];
let editingRecordId = null;
let editingDatabaseId = null;
let activeRecordForView = null;
let isFormReadOnly = false;
let isEditingFromViewForm = false;

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const riskLevelFilter = document.getElementById("riskLevelFilter");
const riskFormAlert = document.getElementById("riskFormAlert");

function formatDateTimeLines(dateInput) {
  if (!dateInput) {
    return { datePart: "--", timePart: "" };
  }

  if (typeof dateInput === "string" && dateInput.includes("\n")) {
    const [datePart, timePart] = dateInput.split("\n");
    return {
      datePart: datePart || "--",
      timePart: timePart || ""
    };
  }

  const dateObj =
    dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (Number.isNaN(dateObj.getTime())) {
    return {
      datePart: String(dateInput),
      timePart: ""
    };
  }

  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");

  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12;

  return {
    datePart: `${year}-${month}-${day}`,
    timePart: `${hours}:${minutes} ${ampm}`
  };
}

function formatAssessmentId(id) {
  return `RKA-${String(id).padStart(5, "0")}`;
}

function mapDatabaseRecord(row) {
  const data = row.assessment_data || {};

  return {
    databaseId: row.assessment_id,
    recordId: formatAssessmentId(row.assessment_id),
    idNo: row.id_no || "",
    clientName: row.client_name || "",
    age: row.age,
    sex: row.sex || "",
    address: row.address || "",
    riskLevel: row.risk_level || "Unspecified",
    bmi: row.bmi ?? "--",
    bpSummary: row.bp_summary || "--",
    findings: row.findings || "",
    managementSummary: row.management_summary || "",
    savedAt: row.created_at || row.assessment_date || "",
    data
  };
}

async function sendAssessmentRequest(method, body = null, databaseId = null) {
  const url = API_URL;

  const options = {
    method,
    headers: {
      "Content-Type": "application/json"
    }
  };

  if (body !== null) {
    const payloadWithId =
      databaseId !== null && !body.assessment_id
        ? { ...body, assessment_id: databaseId }
        : body;
    options.body = JSON.stringify(payloadWithId);
  } else if (databaseId !== null) {
    options.body = JSON.stringify({ assessment_id: databaseId });
  }

  const response = await fetch(url, options);

  let result;

  try {
    result = await response.json();
  } catch (_) {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to process the risk assessment request."
    );
  }

  return result;
}

function buildFamilyHistoryTable() {
  const tbody = document.getElementById("familyHistoryBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  FAMILY_HISTORY_CONDITIONS.forEach((cond) => {
    const safeName = `fh_${cond.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${cond}</td>
      <td class="text-center">
        <input type="checkbox" name="${safeName}" value="Yes" class="ra-sq-check" />
      </td>
      <td class="text-center">
        <input type="checkbox" name="${safeName}" value="No" class="ra-sq-check" />
      </td>
    `;

    tbody.appendChild(tr);
  });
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

    Array.from(select.options).forEach((opt) => {
      if (opt.disabled) return;

      const item = document.createElement("div");

      item.className =
        `pm-dropdown-item ${opt.value === select.value ? "is-selected" : ""}`;

      item.dataset.value = opt.value;
      item.textContent = opt.textContent;

      item.addEventListener("click", (e) => {
        e.stopPropagation();

        select.value = opt.value;
        syncSelectDropdowns(select);
        menu.classList.add("d-none");

        if (trigger) {
          trigger.setAttribute("aria-expanded", "false");
        }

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

      document.querySelectorAll(".pm-dropdown-menu").forEach((m) => {
        m.classList.add("d-none");
      });

      document.querySelectorAll(".pm-dropdown-trigger").forEach((b) => {
        b.setAttribute("aria-expanded", "false");
      });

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
  document.querySelectorAll(".pm-dropdown-menu").forEach((m) => {
    m.classList.add("d-none");
  });

  document.querySelectorAll(".pm-dropdown-trigger").forEach((b) => {
    b.setAttribute("aria-expanded", "false");
  });
});

function setFormReadOnly(readOnly) {
  isFormReadOnly = Boolean(readOnly);

  const form = document.getElementById("riskAssessmentForm");
  const paper = document.querySelector(".ra-form-paper");
  const modalTitle = document.getElementById("formModalTitle");
  const modeBadge = document.getElementById("formModeBadge");
  const editBtn = document.getElementById("editFormBtn");
  const printBtn = document.getElementById("printFormBtn");
  const resetBtn = document.getElementById("resetModalFormBtn");
  const saveBtn = document.getElementById("saveFormBtn");
  const closeBtn = document.querySelector('#riskFormModal [data-bs-dismiss="modal"], #closeFormModalBtn, #riskFormModal .btn-close');

  if (paper) {
    paper.classList.toggle("is-readonly", isFormReadOnly);
  }

  if (form) {
    form.querySelectorAll("input, textarea, select").forEach((el) => {
      el.disabled = false;
      if (el.type !== "checkbox") {
        if (el.id === "raBmiValue" || el.id === "bpSysAvg" || el.id === "bpDiaAvg") {
          el.readOnly = true;
        } else {
          el.readOnly = isFormReadOnly;
        }
      }
    });
  }

  if (isFormReadOnly) {
    isEditingFromViewForm = false;
    if (modalTitle) modalTitle.textContent = "View Form";
    if (modeBadge) modeBadge.textContent = "View Only";
    if (editBtn) editBtn.classList.remove("d-none");
    if (printBtn) printBtn.classList.remove("d-none");
    if (resetBtn) resetBtn.classList.add("d-none");
    if (saveBtn) saveBtn.classList.add("d-none");
    if (closeBtn) closeBtn.setAttribute("data-bs-dismiss", "modal");
  } else {
    if (modalTitle) {
      modalTitle.textContent = editingDatabaseId !== null
        ? "Edit Risk Assessment Form"
        : "CVD/NCD Risk Assessment Form";
    }
    if (modeBadge) {
      modeBadge.textContent = editingRecordId
        ? `Editing ${editingRecordId}`
        : "Adults 20+ Only";
    }
    if (editBtn) editBtn.classList.add("d-none");
    if (printBtn) printBtn.classList.add("d-none");
    if (resetBtn) resetBtn.classList.remove("d-none");
    if (saveBtn) saveBtn.classList.remove("d-none");
    if (closeBtn) {
      if (isEditingFromViewForm && activeRecordForView) {
        closeBtn.removeAttribute("data-bs-dismiss");
      } else {
        closeBtn.setAttribute("data-bs-dismiss", "modal");
      }
    }
  }
}

function initAutoCalculations() {
  const htInput = document.getElementById("raHeightCm");
  const wtInput = document.getElementById("raWeightKg");
  const bmiInput = document.getElementById("raBmiValue");

  if (htInput && wtInput && bmiInput) {
    const updateBmi = () => {
      if (isFormReadOnly) return;
      const ht = parseFloat(htInput.value);
      const wt = parseFloat(wtInput.value);

      if (ht > 0 && wt > 0) {
        const bmi = ((wt / ht / ht) * 10000).toFixed(1);
        bmiInput.value = bmi;
      } else {
        bmiInput.value = "";
      }
    };

    htInput.addEventListener("input", updateBmi);
    wtInput.addEventListener("input", updateBmi);
  }

  const calcPairAvg = (aId, bId, outId) => {
    const aEl = document.getElementById(aId);
    const bEl = document.getElementById(bId);
    const outEl = document.getElementById(outId);

    if (!aEl || !bEl || !outEl) return;

    const run = () => {
      if (isFormReadOnly) return;
      const a = parseFloat(aEl.value);
      const b = parseFloat(bEl.value);

      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        outEl.value = String(Math.round((a + b) / 2));
      } else if (!Number.isNaN(a)) {
        outEl.value = String(Math.round(a));
      } else if (!Number.isNaN(b)) {
        outEl.value = String(Math.round(b));
      } else {
        outEl.value = "";
      }
    };

    aEl.addEventListener("input", run);
    bEl.addEventListener("input", run);
  };

  calcPairAvg("bpSys1", "bpSys2", "bpSysAvg");
  calcPairAvg("bpDia1", "bpDia2", "bpDiaAvg");

  const bdayInput = document.getElementById("raBirthDate");
  const ageInput = document.getElementById("raAge");

  if (bdayInput && ageInput) {
    bdayInput.addEventListener("change", () => {
      if (isFormReadOnly) return;
      if (!bdayInput.value) return;

      const birth = new Date(bdayInput.value);
      if (Number.isNaN(birth.getTime())) return;

      const today = new Date();

      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }

      if (age >= 0) {
        ageInput.value = String(age);
      }
    });
  }
}

function showFormAlert(message) {
  if (!riskFormAlert) {
    alert(message);
    return;
  }

  riskFormAlert.textContent = message;
  riskFormAlert.classList.remove("d-none");
}

function hideFormAlert() {
  if (!riskFormAlert) return;

  riskFormAlert.textContent = "";
  riskFormAlert.classList.add("d-none");
}

function collectFormData() {
  const checkboxes = {};

  document.querySelectorAll(
    '#riskAssessmentForm input[type="checkbox"][name]'
  ).forEach((chk) => {
    const key = `${chk.name}::${chk.value}`;
    checkboxes[key] = chk.checked;
  });

  const fieldIds = [
    "raIdNo", "raDateOfAssessment", "raClientName", "raAddress", "raOccupation",
    "raBirthDate", "raAge", "raContactNo", "raEducation",
    "raHeightCm", "raWeightKg", "raBmiValue", "raWaistCm",
    "bpSys1", "bpSys2", "bpSysAvg", "bpDia1", "bpDia2", "bpDiaAvg",
    "raAssessedBy", "raNameSignature",
    "raFbsRbs", "raGlucoseDate", "raCholesterol", "raLipidsDate",
    "raUrineKetone", "raKetoneDate", "raUrineProtein", "raProteinDate",
    "raFollowUp", "raBottomSignature", "raFindings"
  ];

  const payload = { checkboxes };

  fieldIds.forEach((id) => {
    const el = document.getElementById(id);
    payload[id] = el ? el.value : "";
  });

  return payload;
}

function applyFormData(data) {
  const fieldIds = [
    "raIdNo", "raDateOfAssessment", "raClientName", "raAddress", "raOccupation",
    "raBirthDate", "raAge", "raContactNo", "raEducation",
    "raHeightCm", "raWeightKg", "raBmiValue", "raWaistCm",
    "bpSys1", "bpSys2", "bpSysAvg", "bpDia1", "bpDia2", "bpDiaAvg",
    "raAssessedBy", "raNameSignature",
    "raFbsRbs", "raGlucoseDate", "raCholesterol", "raLipidsDate",
    "raUrineKetone", "raKetoneDate", "raUrineProtein", "raProteinDate",
    "raFollowUp", "raBottomSignature", "raFindings"
  ];

  fieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = data[id] || "";
  });

  document.querySelectorAll(
    '#riskAssessmentForm input[type="checkbox"][name]'
  ).forEach((chk) => {
    const key = `${chk.name}::${chk.value}`;
    chk.checked = Boolean(data.checkboxes && data.checkboxes[key]);
  });
}

function prepareNewForm() {
  editingRecordId = null;
  editingDatabaseId = null;
  activeRecordForView = null;
  isEditingFromViewForm = false;

  hideFormAlert();

  const activePill = document.getElementById("activeAssessmentPill");
  if (activePill) activePill.textContent = "RA-NEW";

  applyFormData({
    raDateOfAssessment: new Date().toISOString().slice(0, 10)
  });

  setFormReadOnly(false);
}

function openViewFormModal(recordId) {
  const rec = savedAssessments.find((item) => item.recordId === recordId);
  if (!rec) return;

  activeRecordForView = rec;
  editingRecordId = rec.recordId;
  editingDatabaseId = rec.databaseId;
  isEditingFromViewForm = false;

  hideFormAlert();
  applyFormData(rec.data || {});

  const activePill = document.getElementById("activeAssessmentPill");
  if (activePill) {
    activePill.textContent = rec.idNo || rec.recordId;
  }

  setFormReadOnly(true);

  bootstrap.Modal
    .getOrCreateInstance(document.getElementById("riskFormModal"))
    .show();
}

function enableEditingCurrentRecord() {
  if (!activeRecordForView) return;

  editingRecordId = activeRecordForView.recordId;
  editingDatabaseId = activeRecordForView.databaseId;
  isEditingFromViewForm = true;

  hideFormAlert();
  setFormReadOnly(false);
}

function returnToViewFormFromEdit() {
  if (!activeRecordForView) return;

  editingRecordId = activeRecordForView.recordId;
  editingDatabaseId = activeRecordForView.databaseId;
  isEditingFromViewForm = false;

  hideFormAlert();
  applyFormData(activeRecordForView.data || {});

  const activePill = document.getElementById("activeAssessmentPill");
  if (activePill) {
    activePill.textContent = activeRecordForView.idNo || activeRecordForView.recordId;
  }

  setFormReadOnly(true);
}

async function loadSavedAssessments() {
  const tbody = document.getElementById("savedAssessmentsTableBody");

  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          Loading risk assessments...
        </td>
      </tr>
    `;
  }

  try {
    const result = await sendAssessmentRequest("GET");

    savedAssessments = (result.data || [])
      .filter((item) => Number(item.age) >= 20)
      .map(mapDatabaseRecord);

    renderAssessmentsTable();
  } catch (error) {
    console.error("Error loading risk assessments:", error);

    savedAssessments = [];
    renderAssessmentsTable();

    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-4 text-danger">
            Failed to load risk assessments. Please refresh the page.
          </td>
        </tr>
      `;
    }
  }
}

function updateSummaryCards() {
  const totalEl = document.getElementById("kpiTotalAssessed");
  const highRiskEl = document.getElementById("kpiHighRiskCount");

  const totalAssessed = savedAssessments.length;

  const highRiskCount = savedAssessments.filter((rec) => {
    const lvl = rec.riskLevel || "";

    const bpRaised = Boolean(
      rec.data &&
      rec.data.checkboxes &&
      rec.data.checkboxes["raisedBp::Yes"]
    );

    return (
      lvl === "20% to <30%" ||
      lvl === ">=30%" ||
      bpRaised
    );
  }).length;

  if (totalEl) {
    totalEl.textContent = totalAssessed.toLocaleString();
  }

  if (highRiskEl) {
    highRiskEl.textContent = highRiskCount.toLocaleString();
  }
}

function renderAssessmentsTable() {
  updateSummaryCards();

  const tbody = document.getElementById("savedAssessmentsTableBody");

  if (!tbody) return;

  const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const levelFilter = riskLevelFilter ? riskLevelFilter.value : "";

  const filtered = savedAssessments.filter((rec) => {
    const matchesText =
      !q ||
      rec.recordId.toLowerCase().includes(q) ||
      (rec.idNo || "").toLowerCase().includes(q) ||
      (rec.clientName || "").toLowerCase().includes(q) ||
      (rec.address || "").toLowerCase().includes(q);

    const matchesLevel =
      !levelFilter || rec.riskLevel === levelFilter;

    return matchesText && matchesLevel;
  });

  const savedCountBadge = document.getElementById("savedCountBadge");

  if (savedCountBadge) {
    savedCountBadge.textContent =
      `${filtered.length} ${filtered.length === 1 ? "Saved Assessment" : "Saved Assessments"}`;
  }

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          No risk assessment records for adults 20+ yet.
          Click "Risk Assessment Form" to add one.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((rec) => {
    const { datePart, timePart } = formatDateTimeLines(rec.savedAt);

    const dateTimeHtml = timePart
      ? `<div class="dt-cell"><span class="dt-date">${datePart}</span><span class="dt-time">${timePart}</span></div>`
      : datePart;

    const tr = document.createElement("tr");
    tr.className = "clickable-row";

    tr.innerHTML = `
      <td class="patient-id">${rec.recordId}</td>
      <td class="patient-firstname">${rec.clientName || "--"}</td>
      <td>${rec.age} yrs / ${rec.sex || "--"}</td>
      <td><span class="badge-soft-green">${rec.riskLevel || "--"}</span></td>
      <td>${dateTimeHtml}</td>
    `;

    tr.addEventListener("click", () => {
      openViewFormModal(rec.recordId);
    });

    tbody.appendChild(tr);
  });
}

// Open a new editable risk assessment form.
const openRiskFormBtn = document.getElementById("openRiskFormBtn");
if (openRiskFormBtn) {
  openRiskFormBtn.addEventListener("click", () => {
    prepareNewForm();
  });
}

// Switch from View Form to editable form.
const editFormBtn = document.getElementById("editFormBtn");
if (editFormBtn) {
  editFormBtn.addEventListener("click", () => {
    enableEditingCurrentRecord();
  });
}

// Print the risk assessment form from View Form.
const printFormBtn = document.getElementById("printFormBtn");
if (printFormBtn) {
  printFormBtn.addEventListener("click", () => {
    if (!isFormReadOnly) return;
    window.print();
  });
}

// Intercept Close in Edit Form (opened from View Form) to return to View Form instead of closing modal.
const riskFormModalEl = document.getElementById("riskFormModal");
if (riskFormModalEl) {
  riskFormModalEl.addEventListener("click", (e) => {
    const closeTrigger = e.target.closest('[data-bs-dismiss="modal"], #closeFormModalBtn, .btn-close');
    if (!closeTrigger) return;
    if (!isFormReadOnly && isEditingFromViewForm && activeRecordForView) {
      e.preventDefault();
      e.stopPropagation();
      returnToViewFormFromEdit();
    }
  }, true);

  riskFormModalEl.addEventListener("hidden.bs.modal", () => {
    isEditingFromViewForm = false;
  });
}

// Reset the risk assessment form.
const resetModalFormBtn = document.getElementById("resetModalFormBtn");
if (resetModalFormBtn) {
  resetModalFormBtn.addEventListener("click", () => {
    if (isFormReadOnly) return;
    if (activeRecordForView && editingDatabaseId !== null) {
      applyFormData(activeRecordForView.data || {});
      hideFormAlert();
    } else {
      prepareNewForm();
    }
  });
}

// Submit the risk assessment form to Supabase.
const riskAssessmentForm = document.getElementById("riskAssessmentForm");
if (riskAssessmentForm) {
  riskAssessmentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isFormReadOnly) return;

    hideFormAlert();

    const submitBtn = e.submitter;
    const data = collectFormData();

    const numericAge = Number(data.raAge);
    const clientName = (data.raClientName || "").trim();

    if (!clientName) {
      showFormAlert("Please enter the client's name.");
      return;
    }

    if (!Number.isFinite(numericAge) || numericAge < 20) {
      showFormAlert(
        "This CVD/NCD Risk Assessment Form is only for adults aged 20 years old and above."
      );
      return;
    }

    const checkedSex = ["M", "F"].find(
      (s) => data.checkboxes[`sex::${s}`]
    ) || "";

    const checkedRisk = [
      "<10%",
      "10% to <20%",
      "20% to <30%",
      ">=30%"
    ].find((lvl) => data.checkboxes[`riskLevel::${lvl}`]) || "Unspecified";

    const mgmtList = [
      "Lifestyle Modification",
      "Medications"
    ].filter((m) => data.checkboxes[`management::${m}`]);

    const sysAvg = data.bpSysAvg || "--";
    const diaAvg = data.bpDiaAvg || "--";

    const bpSummary =
      sysAvg !== "--" || diaAvg !== "--"
        ? `${sysAvg}/${diaAvg} mmHg`
        : "--";

    const databasePayload = {
      id_no: (data.raIdNo || "").trim(),
      client_name: clientName,
      age: numericAge,
      sex: checkedSex,
      address: (data.raAddress || "").trim(),
      risk_level: checkedRisk,
      bmi: data.raBmiValue ? Number(data.raBmiValue) : null,
      bp_summary: bpSummary,
      findings: (data.raFindings || "").trim(),
      management_summary: mgmtList.join(", "),
      assessment_date: data.raDateOfAssessment || null,
      assessment_data: data
    };

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
      }

      const wasEditingExisting = editingDatabaseId !== null;
      const savedDbId = editingDatabaseId;

      if (wasEditingExisting) {
        await sendAssessmentRequest(
          "PATCH",
          databasePayload,
          savedDbId
        );
      } else {
        await sendAssessmentRequest(
          "POST",
          databasePayload
        );
      }

      await loadSavedAssessments();

      if (wasEditingExisting) {
        const updatedRecord =
          savedAssessments.find((item) => item.databaseId === savedDbId) || {
            ...(activeRecordForView || {}),
            databaseId: savedDbId,
            recordId: editingRecordId || formatAssessmentId(savedDbId),
            idNo: databasePayload.id_no,
            clientName: databasePayload.client_name,
            age: databasePayload.age,
            sex: databasePayload.sex,
            address: databasePayload.address,
            riskLevel: databasePayload.risk_level,
            bmi: databasePayload.bmi ?? "--",
            bpSummary: databasePayload.bp_summary,
            findings: databasePayload.findings,
            managementSummary: databasePayload.management_summary,
            data
          };

        activeRecordForView = updatedRecord;
        editingRecordId = updatedRecord.recordId;
        editingDatabaseId = updatedRecord.databaseId;
        isEditingFromViewForm = false;

        hideFormAlert();
        applyFormData(updatedRecord.data || {});

        const activePill = document.getElementById("activeAssessmentPill");
        if (activePill) {
          activePill.textContent = updatedRecord.idNo || updatedRecord.recordId;
        }

        setFormReadOnly(true);
      } else {
        bootstrap.Modal
          .getOrCreateInstance(document.getElementById("riskFormModal"))
          .hide();

        prepareNewForm();
      }

    } catch (error) {
      console.error("Error saving risk assessment:", error);

      showFormAlert(
        error.message || "Failed to save the risk assessment. Please try again."
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });
}

function syncClearBtn(input, btn) {
  if (!input || !btn) return;

  btn.classList.toggle(
    "d-none",
    input.value.trim().length === 0
  );
}

// Clear search.
if (clearSearchBtn && searchInput) {
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";

    syncClearBtn(searchInput, clearSearchBtn);
    searchInput.focus();

    renderAssessmentsTable();
  });
}

// Search assessments.
if (searchInput) {
  searchInput.addEventListener("input", () => {
    syncClearBtn(searchInput, clearSearchBtn);
    renderAssessmentsTable();
  });
}

// Filter by risk level.
if (riskLevelFilter) {
  riskLevelFilter.addEventListener("change", () => {
    syncSelectDropdowns(riskLevelFilter);
    renderAssessmentsTable();
  });
}

// Initialize page features.
initSidebarIconStates();
initSidebarCollapse();
initPageLeaveAnimation();
buildFamilyHistoryTable();
enhanceSelectDropdowns();
initAutoCalculations();

// Load actual assessment records from Supabase.
loadSavedAssessments();
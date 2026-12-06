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

const FAMILY_HISTORY_CONDITIONS = [
  "Hypertension",
  "Stroke",
  "Heart Attack",
  "Diabetes",
  "Asthma",
  "Cancer",
  "Kidney Disease"
];

const STORAGE_KEY = "tungkopcare_risk_assessments_20plus_v1";

function formatDateTimeLines(dateInput) {
  if (!dateInput) {
    return { datePart: "--", timePart: "" };
  }

  if (typeof dateInput === "string" && dateInput.includes("\n")) {
    const [datePart, timePart] = dateInput.split("\n");
    return { datePart: datePart || "--", timePart: timePart || "" };
  }

  const dateObj = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(dateObj.getTime())) {
    return { datePart: String(dateInput), timePart: "" };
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

const DUMMY_ASSESSMENTS = [
  {
    recordId: "RKA-00001",
    idNo: "CVD-2001",
    clientName: "Dela Cruz, Juan Santos",
    age: 42,
    sex: "M",
    address: "ACACIA: Katambak, Poblacion",
    riskLevel: "10% to <20%",
    bmi: "23.7",
    bpSummary: "120/80 mmHg",
    findings: "Mildly elevated risk; advised dietary fiber increase and regular exercise.",
    managementSummary: "Lifestyle Modification",
    savedAt: "2026-10-24\n10:30 PM",
    data: {
      raIdNo: "CVD-2001",
      raDateOfAssessment: "2026-10-24",
      raClientName: "Dela Cruz, Juan Santos",
      raAddress: "ACACIA: Katambak, Poblacion",
      raOccupation: "Vendor",
      raBirthDate: "1984-05-12",
      raAge: "42",
      raContactNo: "0917-555-0101",
      raEducation: "College Graduate",
      raHeightCm: "168",
      raWeightKg: "67",
      raBmiValue: "23.7",
      raWaistCm: "82",
      bpSys1: "120",
      bpSys2: "120",
      bpSysAvg: "120",
      bpDia1: "80",
      bpDia2: "80",
      bpDiaAvg: "80",
      raAssessedBy: "Maria Flores Santos, BHW",
      raNameSignature: "Maria Flores Santos",
      raBottomSignature: "Dela Cruz, Juan Santos",
      raFindings: "Mildly elevated risk; advised dietary fiber increase and regular exercise.",
      checkboxes: {
        "civilStatus::M": true,
        "sex::M": true,
        "q1ChestPain::No": true,
        "q8StrokeSymptom::No": true,
        "obesityFlag::No": true,
        "centralAdiposity::No": true,
        "raisedBp::No": true,
        "smoking::Never smoke": true,
        "alcoholIntake::Never consumed": true,
        "highFatSalt::No": true,
        "vegDaily::Yes": true,
        "fruitDaily::Yes": true,
        "physicalActivity::Yes": true,
        "management::Lifestyle Modification": true,
        "riskLevel::10% to <20%": true
      }
    }
  },
  {
    recordId: "RKA-00002",
    idNo: "CVD-2002",
    clientName: "Morales, Rosa Lopez",
    age: 54,
    sex: "F",
    address: "SOUTH: Tulingan, Poblacion",
    riskLevel: "20% to <30%",
    bmi: "24.1",
    bpSummary: "140/90 mmHg",
    findings: "Raised BP noted; referred to RHM/physician for BP and lipid evaluation.",
    managementSummary: "Lifestyle Modification, Medications",
    savedAt: "2026-10-23\n2:40 PM",
    data: {
      raIdNo: "CVD-2002",
      raDateOfAssessment: "2026-10-23",
      raClientName: "Morales, Rosa Lopez",
      raAddress: "SOUTH: Tulingan, Poblacion",
      raOccupation: "Retired",
      raBirthDate: "1972-08-21",
      raAge: "54",
      raContactNo: "0918-555-0192",
      raEducation: "Senior High School Graduate",
      raHeightCm: "155",
      raWeightKg: "58",
      raBmiValue: "24.1",
      raWaistCm: "84",
      bpSys1: "140",
      bpSys2: "140",
      bpSysAvg: "140",
      bpDia1: "90",
      bpDia2: "90",
      bpDiaAvg: "90",
      raAssessedBy: "Carlos Garcia, BHW",
      raNameSignature: "Carlos Garcia",
      raBottomSignature: "Morales, Rosa Lopez",
      raFindings: "Raised BP noted; referred to RHM/physician for BP and lipid evaluation.",
      checkboxes: {
        "civilStatus::W": true,
        "sex::F": true,
        "q1ChestPain::No": true,
        "q8StrokeSymptom::No": true,
        "obesityFlag::No": true,
        "centralAdiposity::No": true,
        "raisedBp::Yes": true,
        "smoking::Never smoke": true,
        "alcoholIntake::Never consumed": true,
        "highFatSalt::No": true,
        "vegDaily::Yes": true,
        "fruitDaily::No": true,
        "physicalActivity::No": true,
        "management::Lifestyle Modification": true,
        "management::Medications": true,
        "riskLevel::20% to <30%": true
      }
    }
  }
];

let savedAssessments = [];
let editingRecordId = null;

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const riskLevelFilter = document.getElementById("riskLevelFilter");
const riskFormAlert = document.getElementById("riskFormAlert");

function buildFamilyHistoryTable() {
  const tbody = document.getElementById("familyHistoryBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  FAMILY_HISTORY_CONDITIONS.forEach((cond) => {
    const safeName = `fh_${cond.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${cond}</td>
      <td class="text-center"><input type="checkbox" name="${safeName}" value="Yes" class="ra-sq-check" /></td>
      <td class="text-center"><input type="checkbox" name="${safeName}" value="No" class="ra-sq-check" /></td>
    `;
    tbody.appendChild(tr);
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

function initAutoCalculations() {
  const htInput = document.getElementById("raHeightCm");
  const wtInput = document.getElementById("raWeightKg");
  const bmiInput = document.getElementById("raBmiValue");

  const updateBmi = () => {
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

  const calcPairAvg = (aId, bId, outId) => {
    const aEl = document.getElementById(aId);
    const bEl = document.getElementById(bId);
    const outEl = document.getElementById(outId);
    const run = () => {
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
  bdayInput.addEventListener("change", () => {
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

function showFormAlert(message) {
  riskFormAlert.textContent = message;
  riskFormAlert.classList.remove("d-none");
}

function hideFormAlert() {
  riskFormAlert.textContent = "";
  riskFormAlert.classList.add("d-none");
}

function collectFormData() {
  const checkboxes = {};
  document.querySelectorAll('#riskAssessmentForm input[type="checkbox"][name]').forEach((chk) => {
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

  document.querySelectorAll('#riskAssessmentForm input[type="checkbox"][name]').forEach((chk) => {
    const key = `${chk.name}::${chk.value}`;
    chk.checked = Boolean(data.checkboxes && data.checkboxes[key]);
  });
}

function prepareNewForm() {
  editingRecordId = null;
  hideFormAlert();
  document.getElementById("activeAssessmentPill").textContent = "RA-NEW";
  document.getElementById("formModeBadge").textContent = "Adults 20+ Only";
  applyFormData({
    raDateOfAssessment: new Date().toISOString().slice(0, 10)
  });
}

function loadSavedAssessments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      savedAssessments = DUMMY_ASSESSMENTS.slice();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedAssessments));
    } else {
      savedAssessments = parsed.filter((item) => Number(item.age) >= 20);
    }
  } catch {
    savedAssessments = DUMMY_ASSESSMENTS.slice();
  }
  renderAssessmentsTable();
}

function persistSavedAssessments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedAssessments));
  renderAssessmentsTable();
}

function deleteAssessmentRecord(recordId) {
  savedAssessments = savedAssessments.filter((item) => item.recordId !== recordId);
  if (editingRecordId === recordId) {
    prepareNewForm();
  }
  persistSavedAssessments();
}

function openFormForRecord(rec) {
  editingRecordId = rec.recordId;
  hideFormAlert();
  document.getElementById("activeAssessmentPill").textContent = rec.idNo || rec.recordId;
  document.getElementById("formModeBadge").textContent = `Editing ${rec.recordId}`;
  applyFormData(rec.data);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("riskFormModal")).show();
}

function openAssessmentRecordModal(recordId) {
  const rec = savedAssessments.find((item) => item.recordId === recordId);
  if (!rec) return;

  const formattedSavedAt = formatDateTimeLines(rec.savedAt);
  document.getElementById("recModalId").textContent = rec.recordId;
  document.getElementById("recModalRiskLevel").textContent = rec.riskLevel || "Unspecified";
  document.getElementById("recModalName").textContent = rec.clientName || "Unnamed Client";
  document.getElementById("recModalIdNo").textContent = rec.idNo || "--";
  document.getElementById("recModalAgeSex").textContent = `${rec.age} yrs / ${rec.sex || "--"}`;
  document.getElementById("recModalAddress").textContent = rec.address || "--";
  document.getElementById("recModalBmi").textContent = rec.bmi || "--";
  document.getElementById("recModalBp").textContent = rec.bpSummary || "--";
  document.getElementById("recModalSavedAt").textContent = formattedSavedAt.timePart
    ? `${formattedSavedAt.datePart} • ${formattedSavedAt.timePart}`
    : formattedSavedAt.datePart;
  document.getElementById("recModalFindings").textContent = rec.findings || "No findings recorded.";
  document.getElementById("recModalManagement").textContent = rec.managementSummary
    ? `Management: ${rec.managementSummary}`
    : "Management: --";

  document.getElementById("recModalEditBtn").onclick = () => {
    const detailInst = bootstrap.Modal.getInstance(document.getElementById("riskRecordModal"));
    if (detailInst) detailInst.hide();
    openFormForRecord(rec);
  };

  document.getElementById("recModalDeleteBtn").onclick = () => {
    const detailInst = bootstrap.Modal.getInstance(document.getElementById("riskRecordModal"));
    if (detailInst) detailInst.hide();
    deleteAssessmentRecord(rec.recordId);
  };

  bootstrap.Modal.getOrCreateInstance(document.getElementById("riskRecordModal")).show();
}

function updateSummaryCards() {
  const totalEl = document.getElementById("kpiTotalAssessed");
  const highRiskEl = document.getElementById("kpiHighRiskCount");

  const totalAssessed = savedAssessments.length;
  const highRiskCount = savedAssessments.filter((rec) => {
    const lvl = rec.riskLevel || "";
    const bpRaised = Boolean(rec.data && rec.data.checkboxes && rec.data.checkboxes["raisedBp::Yes"]);
    return lvl === "20% to <30%" || lvl === ">=30%" || bpRaised;
  }).length;

  if (totalEl) totalEl.textContent = totalAssessed.toLocaleString();
  if (highRiskEl) highRiskEl.textContent = highRiskCount.toLocaleString();
}

function renderAssessmentsTable() {
  updateSummaryCards();

  const tbody = document.getElementById("savedAssessmentsTableBody");
  const q = searchInput.value.toLowerCase().trim();
  const levelFilter = riskLevelFilter.value;

  const filtered = savedAssessments.filter((rec) => {
    const matchesText =
      !q ||
      rec.recordId.toLowerCase().includes(q) ||
      (rec.idNo || "").toLowerCase().includes(q) ||
      (rec.clientName || "").toLowerCase().includes(q) ||
      (rec.address || "").toLowerCase().includes(q);
    const matchesLevel = !levelFilter || rec.riskLevel === levelFilter;
    return matchesText && matchesLevel;
  });

  document.getElementById("savedCountBadge").textContent =
    `${filtered.length} ${filtered.length === 1 ? "Saved Assessment" : "Saved Assessments"}`;

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No risk assessment records for adults 20+ yet. Click "Risk Assessment Form" to add one.</td></tr>`;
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
      <td>${rec.idNo || "--"}</td>
      <td class="patient-firstname">${rec.clientName || "--"}</td>
      <td>${rec.age} yrs / ${rec.sex || "--"}</td>
      <td><span class="badge-soft-green">${rec.riskLevel || "--"}</span></td>
      <td>${dateTimeHtml}</td>
    `;

    tr.addEventListener("click", () => {
      openAssessmentRecordModal(rec.recordId);
    });

    tbody.appendChild(tr);
  });
}

document.getElementById("openRiskFormBtn").addEventListener("click", () => {
  prepareNewForm();
});

document.getElementById("resetModalFormBtn").addEventListener("click", () => {
  prepareNewForm();
});

document.getElementById("printFormBtn").addEventListener("click", () => window.print());

document.getElementById("riskAssessmentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  hideFormAlert();

  const data = collectFormData();
  const numericAge = Number(data.raAge);
  const clientName = (data.raClientName || "").trim();

  if (!clientName) {
    showFormAlert("Please enter the client's name.");
    return;
  }

  if (!Number.isFinite(numericAge) || numericAge < 20) {
    showFormAlert("This CVD/NCD Risk Assessment Form is only for adults aged 20 years old and above.");
    return;
  }

  const checkedSex = ["M", "F"].find((s) => data.checkboxes[`sex::${s}`]) || "";
  const checkedRisk = ["<10%", "10% to <20%", "20% to <30%", ">=30%"].find(
    (lvl) => data.checkboxes[`riskLevel::${lvl}`]
  ) || "Unspecified";

  const mgmtList = ["Lifestyle Modification", "Medications"].filter(
    (m) => data.checkboxes[`management::${m}`]
  );

  const sysAvg = data.bpSysAvg || "--";
  const diaAvg = data.bpDiaAvg || "--";
  const bpSummary = sysAvg !== "--" || diaAvg !== "--" ? `${sysAvg}/${diaAvg} mmHg` : "--";

  const recordId = editingRecordId || `RKA-${String(savedAssessments.length + 1).padStart(5, "0")}`;
  const { datePart, timePart } = formatDateTimeLines(new Date());
  const savedAt = `${datePart}\n${timePart}`;

  const recordPayload = {
    recordId,
    idNo: (data.raIdNo || "").trim(),
    clientName,
    age: numericAge,
    sex: checkedSex,
    address: (data.raAddress || "").trim(),
    riskLevel: checkedRisk,
    bmi: data.raBmiValue || "--",
    bpSummary,
    findings: (data.raFindings || "").trim(),
    managementSummary: mgmtList.join(", "),
    savedAt,
    data
  };

  const existingIndex = savedAssessments.findIndex((item) => item.recordId === recordId);
  if (existingIndex >= 0) {
    savedAssessments[existingIndex] = recordPayload;
  } else {
    savedAssessments.unshift(recordPayload);
  }

  persistSavedAssessments();
  bootstrap.Modal.getInstance(document.getElementById("riskFormModal")).hide();
  prepareNewForm();
});

function syncClearBtn(input, btn) {
  btn.classList.toggle("d-none", input.value.trim().length === 0);
}

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  syncClearBtn(searchInput, clearSearchBtn);
  searchInput.focus();
  renderAssessmentsTable();
});

searchInput.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderAssessmentsTable();
});

riskLevelFilter.addEventListener("change", () => {
  renderAssessmentsTable();
});

initSidebarIconStates();
initSidebarCollapse();
initPageLeaveAnimation();
buildFamilyHistoryTable();
enhanceSelectDropdowns();
initAutoCalculations();
loadSavedAssessments();
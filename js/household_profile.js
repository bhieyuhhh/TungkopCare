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

const MEMBER_ROW_COUNT = 10;
const HOUSEHOLD_API_URL = "../api/household_profiles.php";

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

function createBlankMemberRows(count) {
  return Array.from({ length: count }, () => ({
    memberName: "",
    relationship: "",
    sex: "",
    age: "",
    height: "",
    weight: "",
    bmi: "",
    birthday: "",
    birthplace: "",
    classQ1: "",
    classQ2: "",
    classQ3: "",
    classQ4: "",
    religion: "",
    civilStatus: "",
    education: "",
    nipStatus: "",
    covidStatus: "",
    remarks: ""
  }));
}

function createBlankP2Rows(count) {
  return Array.from({ length: count }, () => ({
    memberName: "",
    philhealthId: "",
    membershipType: "",
    nutritionStatus: "",
    e1Active: "",
    e2Lmp: "",
    e3FpMethod: "",
    cancer: "",
    mentalHealth: "",
    hypertension: "",
    diabetes: "",
    tbDots: "",
    smoker: "",
    alcoholic: "",
    exercise: "",
    remarks: ""
  }));
}

const DUMMY_HOUSEHOLD_PROFILES = [
  {
    recordId: "HHP-00001",
    householdNumber: "HH-0101",
    respondentName: "Juan Santos Dela Cruz",
    barangay: "Poblacion",
    purok: "ACACIA: Katambak",
    memberCount: 3,
    savedAt: "2026-10-24\n9:15 AM",
    data: {
      p1Barangay: "Poblacion",
      p1PurokSitio: "ACACIA: Katambak",
      respFirstName: "Juan",
      respMiddleName: "Santos",
      respLastName: "Dela Cruz",
      householdNumber: "HH-0101",
      familyMonthlyIncome: "C (Php15,781-31,560)",
      philhealthIdNo: "12-045891234-8",
      philhealthCategory: "Direct Contributor",
      p2InterviewBy: "Maria Flores Santos, BHW",
      p2ReviewedBy: "Elena Rivera, RHM",
      p2EncodedBy: "Maria Flores Santos",
      p2DateEncoded: "10-24-2026",
      p2SitioPurok: "ACACIA: Katambak",
      p2Barangay: "Poblacion",
      p2HouseholdNumber: "HH-0101",
      p2RenterMonths: "",
      p2IpTribe: "",
      p2RespLastName: "Dela Cruz",
      p2RespFirstName: "Juan",
      p2RespMiddleName: "Santos",
      p2RespRelHead: "1 - Head",
      p2VisitQ1: "01-14-2026",
      p2VisitQ2: "04-18-2026",
      p2VisitQ3: "07-22-2026",
      p2VisitQ4: "10-24-2026",
      p2WaterSource: "Level III",
      p2ToiletType: "A",
      p2WasteSeg: "A",
      digits: { q1m1: "0", q1m2: "1", q1d1: "1", q1d2: "4", q1y1: "2", q1y2: "6" },
      quarterChecks: { q4check: true },
      checkboxes: {
        "nhtsStatus::Non-NHTS": true,
        "indigenousStatus::Non-IP": true,
        "philhealthRegistered::Yes": true,
        "p2Renter::NO": true,
        "p2SocioOption::Non-NHTS": true,
        "p2IpOption::Non-IP": true,
        "p2BlindDrainage::NO": true,
        "p2HazardousArea::NO": true
      },
      p1Rows: (() => {
        const rows = createBlankMemberRows(MEMBER_ROW_COUNT);
        rows[0] = {
          memberName: "Dela Cruz, Juan Santos",
          relationship: "1",
          sex: "M",
          age: "42",
          height: "168",
          weight: "67",
          bmi: "23.7",
          birthday: "05-12-84",
          birthplace: "Cebu City, Cebu",
          classQ1: "AB",
          classQ2: "AB",
          classQ3: "AB",
          classQ4: "AB",
          religion: "1",
          civilStatus: "M",
          education: "CG",
          nipStatus: "N/A",
          covidStatus: "B1",
          remarks: "Active"
        };
        rows[1] = {
          memberName: "Dela Cruz, Elena Reyes",
          relationship: "2",
          sex: "F",
          age: "39",
          height: "157",
          weight: "55",
          bmi: "22.3",
          birthday: "09-03-87",
          birthplace: "Minglanilla, Cebu",
          classQ1: "WRA",
          classQ2: "WRA",
          classQ3: "WRA",
          classQ4: "WRA",
          religion: "1",
          civilStatus: "M",
          education: "CG",
          nipStatus: "N/A",
          covidStatus: "F",
          remarks: "Active"
        };
        rows[2] = {
          memberName: "Dela Cruz, Marco Reyes",
          relationship: "3",
          sex: "M",
          age: "11",
          height: "143",
          weight: "34",
          bmi: "16.6",
          birthday: "02-19-15",
          birthplace: "Cebu City, Cebu",
          classQ1: "A",
          classQ2: "A",
          classQ3: "A",
          classQ4: "A",
          religion: "1",
          civilStatus: "S",
          education: "EL",
          nipStatus: "FIC",
          covidStatus: "F",
          remarks: "Active"
        };
        return rows;
      })(),
      p2Rows: (() => {
        const rows = createBlankP2Rows(MEMBER_ROW_COUNT);
        rows[0] = {
          memberName: "Dela Cruz, Juan Santos",
          philhealthId: "12-045891234-8",
          membershipType: "V",
          nutritionStatus: "N/A",
          e1Active: "Y",
          e2Lmp: "N/A",
          e3FpMethod: "N",
          cancer: "N",
          mentalHealth: "N",
          hypertension: "N",
          diabetes: "N",
          tbDots: "N",
          smoker: "N",
          alcoholic: "N",
          exercise: "Y",
          remarks: "No comorbidities"
        };
        rows[1] = {
          memberName: "Dela Cruz, Elena Reyes",
          philhealthId: "12-045891235-7",
          membershipType: "D",
          nutritionStatus: "N/A",
          e1Active: "Y",
          e2Lmp: "10/08/2026",
          e3FpMethod: "P",
          cancer: "N",
          mentalHealth: "N",
          hypertension: "N",
          diabetes: "N",
          tbDots: "N",
          smoker: "N",
          alcoholic: "N",
          exercise: "Y",
          remarks: "On oral pills"
        };
        rows[2] = {
          memberName: "Dela Cruz, Marco Reyes",
          philhealthId: "12-045891236-6",
          membershipType: "D",
          nutritionStatus: "N/A",
          e1Active: "N",
          e2Lmp: "N/A",
          e3FpMethod: "N/A",
          cancer: "N",
          mentalHealth: "N",
          hypertension: "N",
          diabetes: "N",
          tbDots: "N",
          smoker: "N",
          alcoholic: "N",
          exercise: "Y",
          remarks: "School-aged"
        };
        return rows;
      })()
    }
  },
  {
    recordId: "HHP-00002",
    householdNumber: "HH-0102",
    respondentName: "Rosa Lopez Morales",
    barangay: "Poblacion",
    purok: "SOUTH: Tulingan",
    memberCount: 2,
    savedAt: "2026-10-23\n2:40 PM",
    data: {
      p1Barangay: "Poblacion",
      p1PurokSitio: "SOUTH: Tulingan",
      respFirstName: "Rosa",
      respMiddleName: "Lopez",
      respLastName: "Morales",
      householdNumber: "HH-0102",
      familyMonthlyIncome: "B (Php7,890-15,780)",
      philhealthIdNo: "19-082736451-2",
      philhealthCategory: "Senior Citizen",
      p2InterviewBy: "Carlos Garcia, BHW",
      p2ReviewedBy: "Elena Rivera, RHM",
      p2EncodedBy: "Maria Flores Santos",
      p2DateEncoded: "10-23-2026",
      p2SitioPurok: "SOUTH: Tulingan",
      p2Barangay: "Poblacion",
      p2HouseholdNumber: "HH-0102",
      p2RenterMonths: "",
      p2IpTribe: "",
      p2RespLastName: "Morales",
      p2RespFirstName: "Rosa",
      p2RespMiddleName: "Lopez",
      p2RespRelHead: "1 - Head",
      p2VisitQ1: "01-20-2026",
      p2VisitQ2: "04-25-2026",
      p2VisitQ3: "07-29-2026",
      p2VisitQ4: "10-23-2026",
      p2WaterSource: "Level II",
      p2ToiletType: "D",
      p2WasteSeg: "A",
      digits: { q4m1: "1", q4m2: "0", q4d1: "2", q4d2: "3", q4y1: "2", q4y2: "6" },
      quarterChecks: { q4check: true },
      checkboxes: {
        "nhtsStatus::NHTS": true,
        "indigenousStatus::Non-IP": true,
        "philhealthRegistered::Yes": true,
        "p2Renter::NO": true,
        "p2SocioOption::NHTS Non 4Ps": true,
        "p2IpOption::Non-IP": true,
        "p2BlindDrainage::NO": true,
        "p2HazardousArea::YES": true,
        "p2HazardType::Flood": true
      },
      p1Rows: (() => {
        const rows = createBlankMemberRows(MEMBER_ROW_COUNT);
        rows[0] = {
          memberName: "Morales, Rosa Lopez",
          relationship: "1",
          sex: "F",
          age: "54",
          height: "155",
          weight: "58",
          bmi: "24.1",
          birthday: "08-21-72",
          birthplace: "Talisay, Cebu",
          classQ1: "AB",
          classQ2: "AB",
          classQ3: "AB",
          classQ4: "AB",
          religion: "1",
          civilStatus: "W",
          education: "SHSG",
          nipStatus: "N/A",
          covidStatus: "B1",
          remarks: "Maintenance check"
        };
        rows[1] = {
          memberName: "Morales, Carlo Lopez",
          relationship: "3",
          sex: "M",
          age: "24",
          height: "171",
          weight: "64",
          bmi: "21.9",
          birthday: "03-15-02",
          birthplace: "Cebu City, Cebu",
          classQ1: "AB",
          classQ2: "AB",
          classQ3: "AB",
          classQ4: "AB",
          religion: "1",
          civilStatus: "S",
          education: "CG",
          nipStatus: "N/A",
          covidStatus: "F",
          remarks: "Active"
        };
        return rows;
      })(),
      p2Rows: (() => {
        const rows = createBlankP2Rows(MEMBER_ROW_COUNT);
        rows[0] = {
          memberName: "Morales, Rosa Lopez",
          philhealthId: "19-082736451-2",
          membershipType: "SS",
          nutritionStatus: "N/A",
          e1Active: "N",
          e2Lmp: "N/A",
          e3FpMethod: "N/A",
          cancer: "N",
          mentalHealth: "N",
          hypertension: "Y",
          diabetes: "N",
          tbDots: "N",
          smoker: "N",
          alcoholic: "N",
          exercise: "N",
          remarks: "BP monitored"
        };
        rows[1] = {
          memberName: "Morales, Carlo Lopez",
          philhealthId: "N/A",
          membershipType: "NR",
          nutritionStatus: "N/A",
          e1Active: "Y",
          e2Lmp: "N/A",
          e3FpMethod: "C",
          cancer: "N",
          mentalHealth: "N",
          hypertension: "N",
          diabetes: "N",
          tbDots: "N",
          smoker: "N",
          alcoholic: "N",
          exercise: "Y",
          remarks: "Active"
        };
        return rows;
      })()
    }
  }
];

let savedProfiles = [];
let editingRecordId = null;

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const purokFilter = document.getElementById("purokFilter");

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

function buildMemberRows() {
  const p1Body = document.getElementById("p1MembersBody");
  const p2Body = document.getElementById("p2MembersBody");
  if (!p1Body || !p2Body) return;
  p1Body.innerHTML = "";
  p2Body.innerHTML = "";

  for (let i = 1; i <= MEMBER_ROW_COUNT; i++) {
    const idx = i - 1;

    const tr1 = document.createElement("tr");
    tr1.innerHTML = `
      <td>
        <div class="hp-row-num-cell">
          <span class="hp-row-index">${i}.</span>
          <input type="text" class="hp-grid-input" data-p1-row="${idx}" data-field="memberName" placeholder="Last, First, Middle" />
        </div>
      </td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="relationship" /></td>
      <td><input type="text" maxlength="1" class="hp-grid-input centered" data-p1-row="${idx}" data-field="sex" /></td>
      <td>
        <div class="hp-split-cells">
          <input type="text" data-p1-row="${idx}" data-field="age" aria-label="Row ${i} Age" />
          <input type="text" data-p1-row="${idx}" data-field="height" aria-label="Row ${i} Height" />
          <input type="text" data-p1-row="${idx}" data-field="weight" aria-label="Row ${i} Weight" />
          <input type="text" data-p1-row="${idx}" data-field="bmi" aria-label="Row ${i} BMI" />
        </div>
      </td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="birthday" placeholder="mm-dd-yy" /></td>
      <td><input type="text" class="hp-grid-input" data-p1-row="${idx}" data-field="birthplace" /></td>
      <td>
        <div class="hp-split-cells">
          <input type="text" data-p1-row="${idx}" data-field="classQ1" aria-label="Row ${i} 1st Quarter classification" />
          <input type="text" data-p1-row="${idx}" data-field="classQ2" aria-label="Row ${i} 2nd Quarter classification" />
          <input type="text" data-p1-row="${idx}" data-field="classQ3" aria-label="Row ${i} 3rd Quarter classification" />
          <input type="text" data-p1-row="${idx}" data-field="classQ4" aria-label="Row ${i} 4th Quarter classification" />
        </div>
      </td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="religion" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="civilStatus" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="education" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="nipStatus" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p1-row="${idx}" data-field="covidStatus" /></td>
      <td><input type="text" class="hp-grid-input" data-p1-row="${idx}" data-field="remarks" /></td>
    `;
    p1Body.appendChild(tr1);

    const tr2 = document.createElement("tr");
    tr2.innerHTML = `
      <td>
        <div class="hp-row-num-cell">
          <span class="hp-row-index">${i}.</span>
          <input type="text" class="hp-grid-input" data-p2-row="${idx}" data-field="memberName" placeholder="Last Name, First Name, Middle Name" />
        </div>
      </td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="philhealthId" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="membershipType" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="nutritionStatus" /></td>
      <td>
        <div class="hp-split-cells">
          <input type="text" data-p2-row="${idx}" data-field="e1Active" aria-label="Row ${i} E1 Sexually Active" />
          <input type="text" data-p2-row="${idx}" data-field="e2Lmp" placeholder="mm/dd/yyyy" aria-label="Row ${i} E2 Last Menstrual Period" />
          <input type="text" data-p2-row="${idx}" data-field="e3FpMethod" aria-label="Row ${i} E3 Family planning method" />
        </div>
      </td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="cancer" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="mentalHealth" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="hypertension" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="diabetes" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="tbDots" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="smoker" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="alcoholic" /></td>
      <td><input type="text" class="hp-grid-input centered" data-p2-row="${idx}" data-field="exercise" /></td>
      <td><input type="text" class="hp-grid-input" data-p2-row="${idx}" data-field="remarks" /></td>
    `;
    p2Body.appendChild(tr2);
  }
}

function initSheetSwitcher() {
  const tabs = document.querySelectorAll(".hp-sheet-tab");
  const panels = document.querySelectorAll(".hp-sheet-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.dataset.sheet;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panels.forEach((p) => p.classList.toggle("active", p.id === targetId));
    });
  });
}

function initDigitAutoAdvance() {
  const boxes = Array.from(document.querySelectorAll(".hp-digit-box"));
  boxes.forEach((box, index) => {
    box.addEventListener("input", () => {
      if (box.value.length >= 1 && index < boxes.length - 1) {
        boxes[index + 1].focus();
      }
    });
  });
}

function syncMemberNamesBetweenSheets() {
  document.querySelectorAll("[data-p1-row][data-field='memberName']").forEach((p1Input) => {
    p1Input.addEventListener("input", () => {
      const rowIdx = p1Input.dataset.p1Row;
      const p2Input = document.querySelector(`[data-p2-row="${rowIdx}"][data-field="memberName"]`);
      if (p2Input && p2Input.value.trim() === "") {
        p2Input.value = p1Input.value;
      }
    });
  });
}

function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function collectFormData() {
  const digits = {};
  document.querySelectorAll(".hp-digit-box").forEach((box) => {
    digits[box.dataset.group] = box.value;
  });

  const quarterChecks = {};
  document.querySelectorAll('input[type="checkbox"][data-group]').forEach((chk) => {
    quarterChecks[chk.dataset.group] = chk.checked;
  });

  const checkboxes = {};
  document.querySelectorAll('input[type="checkbox"][name]').forEach((chk) => {
    const key = `${chk.name}::${chk.value}`;
    checkboxes[key] = chk.checked;
  });

  const p1Rows = [];
  for (let r = 0; r < MEMBER_ROW_COUNT; r++) {
    const rowObj = {};
    document.querySelectorAll(`[data-p1-row="${r}"]`).forEach((inp) => {
      rowObj[inp.dataset.field] = inp.value;
    });
    p1Rows.push(rowObj);
  }

  const p2Rows = [];
  for (let r = 0; r < MEMBER_ROW_COUNT; r++) {
    const rowObj = {};
    document.querySelectorAll(`[data-p2-row="${r}"]`).forEach((inp) => {
      rowObj[inp.dataset.field] = inp.value;
    });
    p2Rows.push(rowObj);
  }

  return {
    p1Barangay: getFieldValue("p1Barangay"),
    p1PurokSitio: getFieldValue("p1PurokSitio"),
    respFirstName: getFieldValue("respFirstName"),
    respMiddleName: getFieldValue("respMiddleName"),
    respLastName: getFieldValue("respLastName"),
    householdNumber: getFieldValue("householdNumber"),
    familyMonthlyIncome: getFieldValue("familyMonthlyIncome"),
    philhealthIdNo: getFieldValue("philhealthIdNo"),
    philhealthCategory: getFieldValue("philhealthCategory"),
    p2InterviewBy: getFieldValue("p2InterviewBy"),
    p2ReviewedBy: getFieldValue("p2ReviewedBy"),
    p2EncodedBy: getFieldValue("p2EncodedBy"),
    p2DateEncoded: getFieldValue("p2DateEncoded"),
    p2SitioPurok: getFieldValue("p2SitioPurok"),
    p2Barangay: getFieldValue("p2Barangay"),
    p2HouseholdNumber: getFieldValue("p2HouseholdNumber"),
    p2RenterMonths: getFieldValue("p2RenterMonths"),
    p2IpTribe: getFieldValue("p2IpTribe"),
    p2RespLastName: getFieldValue("p2RespLastName"),
    p2RespFirstName: getFieldValue("p2RespFirstName"),
    p2RespMiddleName: getFieldValue("p2RespMiddleName"),
    p2RespRelHead: getFieldValue("p2RespRelHead"),
    p2VisitQ1: getFieldValue("p2VisitQ1"),
    p2VisitQ2: getFieldValue("p2VisitQ2"),
    p2VisitQ3: getFieldValue("p2VisitQ3"),
    p2VisitQ4: getFieldValue("p2VisitQ4"),
    p2WaterSource: getFieldValue("p2WaterSource"),
    p2ToiletType: getFieldValue("p2ToiletType"),
    p2WasteSeg: getFieldValue("p2WasteSeg"),
    digits,
    quarterChecks,
    checkboxes,
    p1Rows,
    p2Rows
  };
}

function applyFormData(data = {}) {
  const textFields = [
    "p1Barangay", "p1PurokSitio", "respFirstName", "respMiddleName", "respLastName",
    "householdNumber", "familyMonthlyIncome", "philhealthIdNo", "philhealthCategory",
    "p2InterviewBy", "p2ReviewedBy", "p2EncodedBy", "p2DateEncoded",
    "p2SitioPurok", "p2Barangay", "p2HouseholdNumber", "p2RenterMonths", "p2IpTribe",
    "p2RespLastName", "p2RespFirstName", "p2RespMiddleName", "p2RespRelHead",
    "p2VisitQ1", "p2VisitQ2", "p2VisitQ3", "p2VisitQ4",
    "p2WaterSource", "p2ToiletType", "p2WasteSeg"
  ];

  textFields.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = data[id] || "";
  });

  document.querySelectorAll(".hp-digit-box").forEach((box) => {
    box.value = (data.digits && data.digits[box.dataset.group]) || "";
  });

  document.querySelectorAll('input[type="checkbox"][data-group]').forEach((chk) => {
    chk.checked = Boolean(data.quarterChecks && data.quarterChecks[chk.dataset.group]);
  });

  document.querySelectorAll('input[type="checkbox"][name]').forEach((chk) => {
    const key = `${chk.name}::${chk.value}`;
    chk.checked = Boolean(data.checkboxes && data.checkboxes[key]);
  });

  const p1Rows = Array.isArray(data.p1Rows) && data.p1Rows.length ? data.p1Rows : createBlankMemberRows(MEMBER_ROW_COUNT);
  for (let r = 0; r < MEMBER_ROW_COUNT; r++) {
    const rowObj = p1Rows[r] || {};
    document.querySelectorAll(`[data-p1-row="${r}"]`).forEach((inp) => {
      inp.value = rowObj[inp.dataset.field] || "";
    });
  }

  const p2Rows = Array.isArray(data.p2Rows) && data.p2Rows.length ? data.p2Rows : createBlankP2Rows(MEMBER_ROW_COUNT);
  for (let r = 0; r < MEMBER_ROW_COUNT; r++) {
    const rowObj = p2Rows[r] || {};
    document.querySelectorAll(`[data-p2-row="${r}"]`).forEach((inp) => {
      inp.value = rowObj[inp.dataset.field] || "";
    });
  }
}

function isFormReadOnly() {
  const form = document.getElementById("householdProfileForm");
  return Boolean(form && form.dataset.readonly === "true");
}

function preventReadOnlyMutation(e) {
  if (!isFormReadOnly()) return;
  if (e.target.matches('input[type="checkbox"], select, label')) {
    e.preventDefault();
  }
}

function setFormReadOnly(readOnly) {
  const form = document.getElementById("householdProfileForm");
  if (!form) return;

  form.dataset.readonly = readOnly ? "true" : "false";

  form.querySelectorAll(".hp-form-paper").forEach((paper) => {
    paper.classList.toggle("is-readonly", Boolean(readOnly));
  });

  form.querySelectorAll("input, select, textarea").forEach((el) => {
    if (el.type === "checkbox") {
      el.disabled = false;
    } else if (el.tagName === "SELECT") {
      el.disabled = Boolean(readOnly);
    } else {
      el.readOnly = Boolean(readOnly);
    }
    el.tabIndex = readOnly ? -1 : 0;
  });

  const editBtn = document.getElementById("formModalEditBtn");
  const resetBtn = document.getElementById("resetModalFormBtn");
  const saveBtn = document.getElementById("saveProfileBtn");

  if (editBtn) {
    editBtn.classList.toggle("d-none", !readOnly);
    editBtn.classList.toggle("d-inline-flex", Boolean(readOnly));
  }
  if (resetBtn) {
    resetBtn.classList.toggle("d-none", Boolean(readOnly));
    resetBtn.classList.toggle("d-inline-flex", !readOnly);
  }
  if (saveBtn) {
    saveBtn.classList.toggle("d-none", Boolean(readOnly));
    saveBtn.classList.toggle("d-inline-flex", !readOnly);
  }
}

function prepareNewForm() {
  editingRecordId = null;
  const pill = document.getElementById("activeHouseholdPill");
  const badge = document.getElementById("formModeBadge");
  if (pill) pill.textContent = "HH-NEW";
  if (badge) badge.textContent = "New Entry";
  applyFormData({});
  setFormReadOnly(false);
}

function formatHouseholdId(id) {
  return `HHP-${String(id).padStart(5, "0")}`;
}

function mapHouseholdProfile(row) {
  const profileData = row.profile_data || {};

  return {
    householdProfileId: Number(row.household_profile_id),
    recordId: formatHouseholdId(row.household_profile_id),
    householdNumber: row.household_number || profileData.householdNumber || profileData.p2HouseholdNumber || "",
    respondentName: row.respondent_name || "",
    barangay: row.barangay || "",
    purok: row.purok || "",
    memberCount: Number(row.member_count) || 0,
    savedAt: row.created_at || "",
    data: profileData
  };
}

async function loadSavedProfiles() {
  const tbody = document.getElementById("savedProfilesTableBody");

  try {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-4 text-muted">
            Loading household profiles...
          </td>
        </tr>
      `;
    }

    const response = await fetch(HOUSEHOLD_API_URL);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to retrieve household profiles.");
    }

    savedProfiles = Array.isArray(result.data)
      ? result.data.map(mapHouseholdProfile)
      : [];

    renderSavedProfilesTable();

  } catch (error) {
    console.error("Household profile loading error:", error);

    savedProfiles = [];
    renderSavedProfilesTable();

    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-4 text-danger">
            Failed to load household profiles. Please refresh the page.
          </td>
        </tr>
      `;
    }
  }
}

function countFilledMembers(data) {
  const p1Count = (data.p1Rows || []).filter((r) => (r.memberName || "").trim() !== "").length;
  const p2Count = (data.p2Rows || []).filter((r) => (r.memberName || "").trim() !== "").length;
  return Math.max(p1Count, p2Count);
}

async function deleteHouseholdRecord(recordId) {
  const rec = savedProfiles.find((item) => item.recordId === recordId);
  if (!rec) return;

  try {
    const response = await fetch(HOUSEHOLD_API_URL, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        household_profile_id: rec.householdProfileId
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete household profile.");
    }

    if (editingRecordId === recordId) {
      prepareNewForm();
    }

    await loadSavedProfiles();

    alert("Household profile deleted successfully.");

  } catch (error) {
    console.error("Household profile deletion error:", error);
    alert(error.message || "Unable to delete household profile.");
  }
}

function openFormForRecord(rec, readOnly = false) {
  editingRecordId = rec.recordId;
  const pill = document.getElementById("activeHouseholdPill");
  const badge = document.getElementById("formModeBadge");
  if (pill) pill.textContent = rec.householdNumber || rec.recordId;
  if (badge) badge.textContent = readOnly ? `Viewing ${rec.recordId}` : `Editing ${rec.recordId}`;
  applyFormData(rec.data);
  setFormReadOnly(readOnly);

  const editBtn = document.getElementById("formModalEditBtn");
  if (editBtn) {
    editBtn.onclick = () => {
      openFormForRecord(rec, false);
    };
  }

  const modalEl = document.getElementById("householdFormModal");
  if (modalEl && window.bootstrap) {
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }
}

function openHouseholdRecordModal(recordId) {
  const rec = savedProfiles.find((item) => item.recordId === recordId);
  if (!rec) return;

  const data = rec.data || {};
  const formattedSavedAt = formatDateTimeLines(rec.savedAt);
  document.getElementById("recModalId").textContent = rec.recordId;
  document.getElementById("recModalHhNo").textContent = rec.householdNumber || "No HH No.";
  document.getElementById("recModalRespondent").textContent = rec.respondentName || "Unnamed Respondent";
  document.getElementById("recModalBarangay").textContent = rec.barangay || "--";
  document.getElementById("recModalPurok").textContent = rec.purok || "--";
  document.getElementById("recModalIncome").textContent = data.familyMonthlyIncome || "--";
  document.getElementById("recModalPhilhealth").textContent = data.philhealthIdNo || "--";
  document.getElementById("recModalSavedAt").textContent = formattedSavedAt.timePart
    ? `${formattedSavedAt.datePart} • ${formattedSavedAt.timePart}`
    : formattedSavedAt.datePart;

  const membersBody = document.getElementById("recModalMembersBody");
  membersBody.innerHTML = "";

  const p1Rows = data.p1Rows || [];
  const p2Rows = data.p2Rows || [];
  let hasMember = false;

  for (let i = 0; i < MEMBER_ROW_COUNT; i++) {
    const r1 = p1Rows[i] || {};
    const r2 = p2Rows[i] || {};
    const name = (r1.memberName || r2.memberName || "").trim();
    if (!name) continue;
    hasMember = true;

    const ahtwt = [r1.age, r1.height, r1.weight].map((v) => v || "-").join(" / ");
    const memberTr = document.createElement("tr");
    memberTr.innerHTML = `
      <td class="fw-bold">${i + 1}</td>
      <td class="patient-firstname">${name}</td>
      <td>${r1.relationship || "--"}</td>
      <td>${r1.sex || "--"}</td>
      <td>${ahtwt}</td>
      <td>${r1.birthday || "--"}</td>
      <td>${r2.philhealthId || "--"}</td>
      <td>${r1.remarks || r2.remarks || "--"}</td>
    `;

    membersBody.appendChild(memberTr);
  }

  if (!hasMember) {
    membersBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No household member rows entered in this record.</td></tr>`;
  }

  const recordModalEl = document.getElementById("householdRecordModal");

  document.getElementById("recModalViewFormBtn").onclick = () => {
    const detailInst = bootstrap.Modal.getInstance(recordModalEl);
    if (detailInst) detailInst.hide();
    openFormForRecord(rec, true);
  };

  document.getElementById("recModalDeleteBtn").onclick = () => {
    const detailInst = bootstrap.Modal.getInstance(recordModalEl);
    if (detailInst) detailInst.hide();
    deleteHouseholdRecord(rec.recordId);
  };

  if (recordModalEl && window.bootstrap) {
    bootstrap.Modal.getOrCreateInstance(recordModalEl).show();
  }
}

function updateHouseholdSummaryCards() {
  const totalHouseholdsEl = document.getElementById("kpiTotalHouseholds");
  const totalMembersEl = document.getElementById("kpiTotalFamilyMembers");

  const totalHouseholds = savedProfiles.length;
  const totalMembers = savedProfiles.reduce((sum, rec) => sum + (Number(rec.memberCount) || 0), 0);

  if (totalHouseholdsEl) totalHouseholdsEl.textContent = totalHouseholds.toLocaleString();
  if (totalMembersEl) totalMembersEl.textContent = totalMembers.toLocaleString();
}

function renderSavedProfilesTable() {
  updateHouseholdSummaryCards();

  const tbody = document.getElementById("savedProfilesTableBody");
  if (!tbody) return;

  const q = (searchInput ? searchInput.value : "").toLowerCase().trim();
  const purok = purokFilter ? purokFilter.value : "";

  const filtered = savedProfiles.filter((rec) => {
    const fullAddress = [rec.purok, rec.barangay]
      .filter(Boolean)
      .join(", ");

    const matchesText =
      !q ||
      (rec.recordId || "").toLowerCase().includes(q) ||
      (rec.respondentName || "").toLowerCase().includes(q) ||
      fullAddress.toLowerCase().includes(q);

    const matchesPurok = !purok || rec.purok === purok;

    return matchesText && matchesPurok;
  });

  const countBadge = document.getElementById("savedCountBadge");

  if (countBadge) {
    countBadge.textContent =
      `${filtered.length} ${filtered.length === 1 ? "Saved Profile" : "Saved Profiles"}`;
  }

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          No saved household profiles yet. Click "Household Profile Form" to fill out and save one.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((rec) => {
    const addressText =
      [rec.purok, rec.barangay].filter(Boolean).join(", ") || "--";

    const { datePart, timePart } = formatDateTimeLines(rec.savedAt);

    const dateTimeHtml = timePart
      ? `<div class="dt-cell">
           <span class="dt-date">${datePart}</span>
           <span class="dt-time">${timePart}</span>
         </div>`
      : datePart;

    const tr = document.createElement("tr");
    tr.className = "clickable-row";

    tr.innerHTML = `
      <td class="patient-id">${rec.recordId}</td>
      <td class="patient-firstname">${rec.respondentName || "--"}</td>
      <td>${addressText}</td>
      <td>${rec.memberCount}</td>
      <td>${dateTimeHtml}</td>
    `;

    tr.addEventListener("click", () => {
      openHouseholdRecordModal(rec.recordId);
    });

    tbody.appendChild(tr);
  });
}

document.getElementById("openHouseholdFormBtn")?.addEventListener("click", () => {
  prepareNewForm();
});

document.getElementById("resetModalFormBtn")?.addEventListener("click", () => {
  prepareNewForm();
});

document.getElementById("printFormBtn")?.addEventListener("click", () => window.print());

const householdFormEl = document.getElementById("householdProfileForm");
householdFormEl?.addEventListener("click", preventReadOnlyMutation, true);
householdFormEl?.addEventListener("change", preventReadOnlyMutation, true);
householdFormEl?.addEventListener("keydown", (e) => {
  if (isFormReadOnly() && e.target.matches('input[type="checkbox"]')) {
    e.preventDefault();
  }
}, true);

householdFormEl?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = collectFormData();

  const respName = [
    data.respFirstName || data.p2RespFirstName,
    data.respMiddleName || data.p2RespMiddleName,
    data.respLastName || data.p2RespLastName
  ].filter(Boolean).join(" ");

  const hhNo = (
    data.householdNumber ||
    data.p2HouseholdNumber ||
    ""
  ).trim();

  const barangay = (
    data.p1Barangay ||
    data.p2Barangay ||
    ""
  ).trim();

  const purok = (
    data.p1PurokSitio ||
    data.p2SitioPurok ||
    ""
  ).trim();

  const memberCount = countFilledMembers(data);

  if (!respName.trim()) {
    alert("Please enter the household respondent's name.");
    return;
  }

  if (!barangay || !purok) {
    alert("Please complete the Barangay and Purok fields.");
    return;
  }

  const existingRecord = editingRecordId
    ? savedProfiles.find((item) => item.recordId === editingRecordId)
    : null;

  const recordPayload = {
    household_number: hhNo,
    respondent_name: respName,
    barangay: barangay,
    purok: purok,
    member_count: memberCount,
    profile_data: data
  };

  try {
    const isEditing = Boolean(existingRecord);

    const response = await fetch(HOUSEHOLD_API_URL, {
      method: isEditing ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(
        isEditing
          ? {
              household_profile_id: existingRecord.householdProfileId,
              ...recordPayload
            }
          : recordPayload
      )
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to save household profile.");
    }

    // Reload records from Supabase to get the actual generated ID.
    await loadSavedProfiles();

    let savedRecord;

    if (isEditing) {
      savedRecord = savedProfiles.find(
        (item) => item.householdProfileId === existingRecord.householdProfileId
      );
    } else {
      // The API returns the newest records first.
      savedRecord = savedProfiles[0];
    }

    if (!savedRecord) {
      throw new Error(
        "The profile was saved, but its generated ID could not be retrieved. Please refresh the page."
      );
    }

    editingRecordId = savedRecord.recordId;

    const pill = document.getElementById("activeHouseholdPill");
    const badge = document.getElementById("formModeBadge");

    if (pill) {
      pill.textContent = savedRecord.householdNumber || savedRecord.recordId;
    }

    if (badge) {
      badge.textContent = `Viewing ${savedRecord.recordId}`;
    }

    setFormReadOnly(true);

    const editBtn = document.getElementById("formModalEditBtn");

    if (editBtn) {
      editBtn.onclick = () => {
        openFormForRecord(savedRecord, false);
      };
    }

    alert(
      isEditing
        ? "Household profile updated successfully."
        : `Household profile saved successfully! Household ID: ${savedRecord.recordId}`
    );

  } catch (error) {
    console.error("Household profile save error:", error);
    alert(error.message || "Unable to save household profile.");
  }
});

function syncClearBtn(input, btn) {
  if (!input || !btn) return;
  btn.classList.toggle("d-none", input.value.trim().length === 0);
}

clearSearchBtn?.addEventListener("click", () => {
  if (!searchInput) return;
  searchInput.value = "";
  syncClearBtn(searchInput, clearSearchBtn);
  searchInput.focus();
  renderSavedProfilesTable();
});

searchInput?.addEventListener("input", () => {
  syncClearBtn(searchInput, clearSearchBtn);
  renderSavedProfilesTable();
});

purokFilter?.addEventListener("change", () => {
  renderSavedProfilesTable();
});

initSidebarIconStates();
initSidebarCollapse();
initPageLeaveAnimation();
populatePurokSelects();
enhanceSelectDropdowns();
buildMemberRows();
initSheetSwitcher();
initDigitAutoAdvance();
syncMemberNamesBetweenSheets();
loadSavedProfiles();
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

function readStorageArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function renderDashboardMetrics() {
  const households = readStorageArray("tungkopcare_household_profiles_v1");
  const patients = readStorageArray("tungkopcare_patients_v1");
  const medicines = readStorageArray("tungkopcare_medicines_v1");
  const transactions = readStorageArray("tungkopcare_transactions_v1");

  const hhEl = document.getElementById("totalHouseholdsCount");
  const ptEl = document.getElementById("totalPatientsCount");
  const medEl = document.getElementById("totalMedicinesCount");
  const txEl = document.getElementById("totalTransactionsCount");

  if (hhEl) hhEl.textContent = String(households.length);
  if (ptEl) ptEl.textContent = String(patients.length);
  if (medEl) medEl.textContent = String(medicines.length);
  if (txEl) txEl.textContent = String(transactions.length);
}

initSidebarIconStates();
initSidebarCollapse();
initPageLeaveAnimation();
renderDashboardMetrics();
import { state, dom } from "./state.js";
import { syncMenuFromDatabase } from "./data.js";
import { updateClock } from "./utils.js";
import {
  showAuthCard,
  handleTogglePasswordVisibility,
  syncProfileForCurrentUser,
  handleLoginSubmit,
  handleSignupSubmit,
  handleForgotSubmit,
  openLogoutConfirmation,
  closeLogoutConfirmation,
  confirmAndExecuteLogout
} from "./auth.js";
import {
  renderCategories,
  renderMenuCards,
  renderCart,
  setPaymentMethod,
  handleCompleteOrder
} from "./order.js";
import { setLogbookFilter, renderRecordsLogbook } from "./records.js";

export function switchTab(tabName) {
  if (!dom.tabPanels?.[tabName]) return;
  state.activeTab = tabName;

  Object.keys(dom.tabPanels).forEach((key) => {
    dom.tabPanels[key]?.classList.toggle("active", key === tabName);
  });

  dom.navButtons.forEach((btn) => {
    const isCurrent = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isCurrent);
    if (isCurrent) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (tabName === "order-entry") {
    if (dom.pageTitle) dom.pageTitle.textContent = "ORDER ENTRY";
    if (dom.pageSubtitle) dom.pageSubtitle.textContent = "OY, TAPSI! Menu & Live Customer Cart";
    refreshMenuView();
  } else if (tabName === "analytics-records") {
    if (dom.pageTitle) dom.pageTitle.textContent = "ANALYTICS & RECORDS";
    if (dom.pageSubtitle) dom.pageSubtitle.textContent = "Key Performance Metrics & Completed Order Logbook";
    renderRecordsLogbook();
  } else if (tabName === "admin-profile") {
    syncProfileForCurrentUser();
    if (dom.pageTitle) dom.pageTitle.textContent = "ADMIN PROFILE";
    if (dom.pageSubtitle) dom.pageSubtitle.textContent = "Operator Account & Session Status";
  }
}

async function refreshMenuView() {
  await syncMenuFromDatabase();
  renderCategories();
  renderMenuCards();
}

function bindAuthEvents() {
  dom.loginForm?.addEventListener("submit", (e) => handleLoginSubmit(e, switchTab));
  dom.toggleLoginPassword?.addEventListener("click", handleTogglePasswordVisibility);
  dom.openSignupBtn?.addEventListener("click", () => showAuthCard("signup-view"));
  dom.openForgotBtn?.addEventListener("click", () => showAuthCard("forgot-view"));
  dom.signupForm?.addEventListener("submit", handleSignupSubmit);
  dom.backToLoginFromSignup?.addEventListener("click", () => showAuthCard("login-view"));
  dom.forgotForm?.addEventListener("submit", handleForgotSubmit);
  dom.backToLoginFromForgot?.addEventListener("click", () => showAuthCard("login-view"));
}

function bindShellEvents() {
  dom.logoutBtn?.addEventListener("click", openLogoutConfirmation);
  dom.cancelLogoutBtn?.addEventListener("click", closeLogoutConfirmation);
  dom.confirmLogoutBtn?.addEventListener("click", confirmAndExecuteLogout);
  dom.logoutModal?.addEventListener("click", (e) => {
    if (e.target === dom.logoutModal) closeLogoutConfirmation();
  });

  dom.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  dom.backToPosBtn?.addEventListener("click", () => switchTab("order-entry"));

  dom.paymentButtons.forEach((btn) => {
    btn.addEventListener("click", () => setPaymentMethod(btn.dataset.payment));
  });

  dom.completeOrderBtn?.addEventListener("click", handleCompleteOrder);

  dom.logbookFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => setLogbookFilter(btn.dataset.filter));
  });
}

async function initApp() {
  updateClock();
  setInterval(updateClock, 30000);

  bindAuthEvents();
  bindShellEvents();

  await refreshMenuView();
  renderCart();
  renderRecordsLogbook();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
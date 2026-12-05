export const state = {
  currentUser: null,
  activeCategory: "ALL",
  activeTab: "order-entry",
  logbookFilter: "ALL",
  paymentMethod: "CASH",
  cart: [],
  orderCounter: 1,
  records: []
};

function byId(id) {
  return typeof document !== "undefined" ? document.getElementById(id) : null;
}

function bySelectorAll(selector) {
  return typeof document !== "undefined"
    ? Array.from(document.querySelectorAll(selector))
    : [];
}

export const dom = {
  authWrapper: byId("auth-wrapper"),
  loginView: byId("login-view"),
  signupView: byId("signup-view"),
  forgotView: byId("forgot-view"),
  loginForm: byId("login-form"),
  loginEmail: byId("login-email"),
  loginPassword: byId("login-password"),
  toggleLoginPassword: byId("toggle-login-password"),
  eyeOpenIcon: byId("eye-open-icon"),
  eyeClosedIcon: byId("eye-closed-icon"),
  loginFeedback: byId("login-feedback"),
  openForgotBtn: byId("open-forgot-btn"),
  openSignupBtn: byId("open-signup-btn"),
  signupForm: byId("signup-form"),
  signupName: byId("signup-name"),
  signupEmail: byId("signup-email"),
  signupPassword: byId("signup-password"),
  signupConfirm: byId("signup-confirm"),
  signupFeedback: byId("signup-feedback"),
  backToLoginFromSignup: byId("back-to-login-from-signup"),
  forgotForm: byId("forgot-form"),
  forgotEmail: byId("forgot-email"),
  forgotNewPassword: byId("forgot-new-password"),
  forgotFeedback: byId("forgot-feedback"),
  backToLoginFromForgot: byId("back-to-login-from-forgot"),
  appShell: byId("app-shell"),
  navButtons: bySelectorAll(".nav-item[data-tab]"),
  logoutBtn: byId("logout-btn"),
  sidebarAdminLabel: byId("sidebar-admin-label"),
  tabPanels: {
    "order-entry": byId("tab-order-entry"),
    "analytics-records": byId("tab-analytics-records"),
    "admin-profile": byId("tab-admin-profile")
  },
  pageTitle: byId("page-title"),
  pageSubtitle: byId("page-subtitle"),
  liveClock: byId("live-clock"),
  logoutModal: byId("logout-modal"),
  cancelLogoutBtn: byId("cancel-logout-btn"),
  confirmLogoutBtn: byId("confirm-logout-btn"),
  profileAvatar: byId("profile-avatar"),
  profileBadge: byId("profile-badge"),
  profileName: byId("profile-name"),
  profileEmail: byId("profile-email"),
  profileShift: byId("profile-shift"),
  backToPosBtn: byId("back-to-pos-btn"),
  categoryBar: byId("category-bar"),
  menuGrid: byId("menu-grid"),
  cartItemCount: byId("cart-item-count"),
  cartItemsList: byId("cart-items-list"),
  paymentButtons: bySelectorAll(".payment-btn"),
  cartSubtotal: byId("cart-subtotal"),
  cartTotal: byId("cart-total"),
  completeOrderBtn: byId("complete-order-btn"),
  orderToast: byId("order-toast"),
  statOrderCount: byId("stat-order-count"),
  statOrderSub: byId("stat-order-sub"),
  statGrossSales: byId("stat-gross-sales"),
  statAvgOrder: byId("stat-avg-order"),
  statTopPayment: byId("stat-top-payment"),
  statSyncSub: byId("stat-sync-sub"),
  logbookFilterButtons: bySelectorAll(".filter-pill[data-filter]"),
  recordsTbody: byId("records-tbody")
};
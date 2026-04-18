/**
 * Shared UI: nav, auth gate, chips
 */
import * as Store from "./storage.js";

export function initShell(options = {}) {
  const { requireAuth = false, requireOnboarding = false } = options;
  Store.seedDemoIfEmpty();

  const user = Store.getCurrentUser();
  if (requireAuth && !user) {
    window.location.href = "auth.html";
    return null;
  }
  if (requireAuth && requireOnboarding && user && !user.name) {
    window.location.href = "onboarding.html";
    return null;
  }

  highlightNav();
  bindLogout();
  return user;
}

function highlightNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });
}

function bindLogout() {
  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      Store.logout();
      window.location.href = "index.html";
    });
  });
}

export function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s == null ? "" : String(s);
  return div.innerHTML;
}

export function parseListInput(str) {
  return (str || "")
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export { Store };

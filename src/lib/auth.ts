export type AuthRole = "influencer" | "brand";

function getKeys(role: AuthRole) {
  return {
    token: `influencehub_${role}_token`,
    cookie: `influencehub_${role}_token`,
  };
}

const PENDING_EMAIL_KEY = "influencehub_pending_email";
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function writeAuthCookie(role: AuthRole, token: string) {
  if (typeof document === "undefined") {
    return;
  }
  const { cookie: cookieKey } = getKeys(role);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${cookieKey}=${encodeURIComponent(token)}; Path=/; Max-Age=${AUTH_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

function clearAuthCookie(role: AuthRole) {
  if (typeof document === "undefined") {
    return;
  }
  const { cookie: cookieKey } = getKeys(role);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${cookieKey}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

export function getAuthToken(role: AuthRole) {
  if (typeof window === "undefined") {
    return null;
  }
  const { token: tokenKey } = getKeys(role);
  return window.localStorage.getItem(tokenKey);
}

export function setAuthToken(role: AuthRole, token: string) {
  if (typeof window === "undefined") {
    return;
  }
  const { token: tokenKey } = getKeys(role);
  window.localStorage.setItem(tokenKey, token);
  writeAuthCookie(role, token);
}

export function clearAuthToken(role: AuthRole) {
  if (typeof window === "undefined") {
    return;
  }
  const { token: tokenKey } = getKeys(role);
  window.localStorage.removeItem(tokenKey);
  clearAuthCookie(role);
}

export function setPendingEmail(email: string) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(PENDING_EMAIL_KEY, email);
}

export function getPendingEmail() {
  if (typeof window === "undefined") {
    return "";
  }
  return window.localStorage.getItem(PENDING_EMAIL_KEY) ?? "";
}

export function clearPendingEmail() {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(PENDING_EMAIL_KEY);
}

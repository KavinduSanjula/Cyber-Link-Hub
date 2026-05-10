export const DEMO_USER_ID = 1;

export function getAuthUserId(): number | null {
  const raw = localStorage.getItem("clos_user_id");
  if (!raw) return null;
  const n = parseInt(raw, 10);
  return isNaN(n) ? null : n;
}

export function setAuthUserId(id: number) {
  localStorage.setItem("clos_user_id", String(id));
}

export function clearAuth() {
  localStorage.removeItem("clos_user_id");
}

export function isAuthenticated(): boolean {
  return getAuthUserId() !== null;
}

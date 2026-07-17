export function safeBase64UrlDecode(value) {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    return atob(padded);
  } catch {
    return "";
  }
}

export function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("auth_token") ||
    ""
  );
}

export function getRoleFromToken() {
  const token = getToken();
  if (!token) return "";

  try {
    const parts = token.split(".");
    if (parts.length < 2) return "";

    const payload = JSON.parse(safeBase64UrlDecode(parts[1]));

    return String(
      payload.role ||
        payload.user_role ||
        payload.account_type ||
        payload.user?.role ||
        ""
    )
      .toLowerCase()
      .trim();
  } catch {
    return "";
  }
}

export function getRoleFromStorage() {
  const raw =
    localStorage.getItem("user_role") ||
    localStorage.getItem("role") ||
    localStorage.getItem("account_type") ||
    "";

  return String(raw).toLowerCase().trim();
}

export function getCurrentRole() {
  const tokenRole = getRoleFromToken();
  if (tokenRole) return tokenRole;

  const storedRole = getRoleFromStorage();
  if (storedRole) return storedRole;

  return "customer";
}
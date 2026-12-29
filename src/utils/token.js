export const getTokenExpiry = (token) => {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const encodedPayload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      window.atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, "="))
    );
    return typeof payload?.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
};

export const isTokenExpired = (token) => {
  const expiresAt = getTokenExpiry(token);
  return expiresAt !== null && expiresAt * 1000 <= Date.now();
};

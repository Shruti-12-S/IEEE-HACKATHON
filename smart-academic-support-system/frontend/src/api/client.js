// Base API URL loaded from Vite env (falls back to local backend in development).
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

const getToken = () => localStorage.getItem("sass_token");

// Centralized fetch wrapper: attaches JWT Bearer token, parses JSON, and handles 401 auto-logout.
export const api = async (path, options = {}) => {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json().catch(() => ({}));

  // If the session expired or account was deactivated, clear stored auth and redirect to login.
  if (response.status === 401 && !path.startsWith("/auth/login")) {
    localStorage.removeItem("sass_token");
    localStorage.removeItem("sass_user");
    if (typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
};

// Download a protected binary file using the Bearer JWT token.
export const downloadApiFile = async (path, fallbackName = "download") => {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { headers });
  if (response.status === 401) {
    localStorage.removeItem("sass_token");
    localStorage.removeItem("sass_user");
    if (typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new Error("Authentication required");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Download failed");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fallbackName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

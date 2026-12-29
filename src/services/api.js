import axios from "axios";

export const API_CONFIGURED = Boolean(import.meta.env.VITE_API_BASE_URL?.trim());
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || "/api"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export const adminApiClient = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
});

const handleUnauthorized = (error) => {
  const requestUrl = error.config?.url || "";
  if (error.response?.status !== 401 || requestUrl.includes("/auth")) return;
  if (!localStorage.getItem("token")) return;

  window.dispatchEvent(new Event("admin:session-expired"));
};

const addAuthorizationHeader = (config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

const requireApiConfiguration = (config) => {
  if (!API_CONFIGURED) {
    const error = new Error(
      "API is not configured. Set VITE_API_BASE_URL to enable data requests."
    );
    error.code = "API_NOT_CONFIGURED";
    return Promise.reject(error);
  }
  return addAuthorizationHeader(config);
};

const rejectRequest = (error) => Promise.reject(error);

for (const client of [axios, apiClient, adminApiClient]) {
  client.interceptors.request.use(requireApiConfiguration, rejectRequest);
  client.interceptors.response.use((response) => response, (error) => {
    handleUnauthorized(error);
    return Promise.reject(error);
  });
}

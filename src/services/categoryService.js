import { adminApiClient, apiClient, API_BASE_URL } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const resolveMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const cleanUrl = url.trim().replace(/\\/g, "/");
  if (!cleanUrl) return "";
  if (
    cleanUrl.startsWith("http://") ||
    cleanUrl.startsWith("https://") ||
    cleanUrl.startsWith("data:") ||
    cleanUrl.startsWith("blob:")
  ) {
    return cleanUrl;
  }
  const base = API_BASE_URL.replace(/\/api\/admin\/?$/, "")
    .replace(/\/api\/?$/, "")
    .replace(/\/admin\/?$/, "");
  return `${base}${cleanUrl.startsWith("/") ? "" : "/"}${cleanUrl}`;
};

// ── Category Management ─────────────────────────────────────────────────────

export const getCategories = (params = {}, config = {}) =>
  adminApiClient
    .get("category/getAllCategories", { params, ...config })
    .then((response) => response.data);

export const getDropdownCategories = async (params = { limit: 1000 }) => {
  try {
    const response = await adminApiClient.get("category/getAllCategories", {
      params,
    });
    return response.data;
  } catch (error) {
    if (error.code === "API_NOT_CONFIGURED") throw error;
    const response = await apiClient.get("category/getAllCategories", {
      params,
    });
    return response.data;
  }
};

export const getCategoryById = (id, config = {}) =>
  adminApiClient
    .get(`category/getCategoryById/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createCategory = (formData, config = {}) =>
  adminApiClient
    .post("category/createCategory", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const updateCategory = (id, formData, config = {}) =>
  adminApiClient
    .put(`category/updateCategorybyId/${encodeId(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const deleteCategory = (id, config = {}) =>
  adminApiClient
    .delete(`category/deleteCategory/${encodeId(id)}`, config)
    .then((response) => response.data);

export const toggleCategoryStatus = (id, config = {}) =>
  adminApiClient
    .put(`category/toggleCategoryStatus/${encodeId(id)}`, {}, config)
    .then((response) => response.data);

export const reorderCategories = (orders, config = {}) =>
  adminApiClient
    .put("category/reorder", { orders }, config)
    .then((response) => response.data);

// ── Category / Subcategory Requests ─────────────────────────────────────────

export const getCategoryRequests = (
  params = { status: "pending", limit: 50 },
  config = {},
) =>
  adminApiClient
    .get("category-request", { params, ...config })
    .then((response) => response.data);

export const updateCategoryRequestStatus = (id, status, config = {}) =>
  adminApiClient
    .patch(`category-request/${encodeId(id)}/status`, { status }, config)
    .then((response) => response.data);

// ── Subcategory Management ──────────────────────────────────────────────────

export const getSubCategories = (params = {}, config = {}) =>
  adminApiClient
    .get("subCategory/getAllSubCategories", { params, ...config })
    .then((response) => response.data);

export const getDropdownSubCategories = async (params = { limit: 1000 }) => {
  try {
    const response = await adminApiClient.get(
      "subCategory/getAllSubCategories",
      { params },
    );
    return response.data;
  } catch (error) {
    if (error.code === "API_NOT_CONFIGURED") throw error;
    const response = await apiClient.get("subCategory/getAllSubCategories", {
      params,
    });
    return response.data;
  }
};

export const createSubCategory = (formData, config = {}) =>
  adminApiClient
    .post("subCategory/createSubCategory", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const updateSubCategory = (id, formData, config = {}) =>
  adminApiClient
    .put(`subCategory/updateSubCategorybyId/${encodeId(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const deleteSubCategory = (id, config = {}) =>
  adminApiClient
    .delete(`subCategory/deleteSubCategory/${encodeId(id)}`, config)
    .then((response) => response.data);

export const toggleSubCategoryStatus = (id, config = {}) =>
  adminApiClient
    .put(`subCategory/toggleSubCategoryStatus/${encodeId(id)}`, {}, config)
    .then((response) => response.data);

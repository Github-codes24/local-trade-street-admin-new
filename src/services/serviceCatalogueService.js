import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

// Global Service Catalogue endpoints (NOT individual Provider Services)
export const getCatalogueServices = (params = {}, config = {}) =>
  adminApiClient
    .get("service", { params, ...config })
    .then((response) => response.data);

export const getCatalogueServiceById = (id, config = {}) =>
  adminApiClient
    .get(`service/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createCatalogueService = (formData, config = {}) =>
  adminApiClient
    .post("service/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const updateCatalogueService = (id, formData, config = {}) =>
  adminApiClient
    .patch(`service/update/${encodeId(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const deleteCatalogueService = (id, config = {}) =>
  adminApiClient
    .delete(`service/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

// Verified contract from local-trade-street-admin/src/redux/slice/Servicemanagement/getService.js
export const toggleCatalogueServiceStatus = (id, isDeleted, config = {}) =>
  adminApiClient
    .patch(
      `service/toggle/${encodeId(id)}`,
      { isDeleted: !isDeleted },
      config,
    )
    .then((response) => response.data);

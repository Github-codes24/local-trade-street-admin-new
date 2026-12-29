import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getPlans = (config = {}) =>
  adminApiClient.get("plan/getall", config).then((response) => response.data);

export const getPlanById = (id, config = {}) =>
  adminApiClient
    .get(`plan/getbyid/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createPlan = (formData, config = {}) =>
  adminApiClient
    .post("plan/create", formData, config)
    .then((response) => response.data);

export const updatePlan = (id, formData, config = {}) =>
  adminApiClient
    .put(`plan/update/${encodeId(id)}`, formData, config)
    .then((response) => response.data);

export const deletePlan = (id, config = {}) =>
  adminApiClient
    .delete(`plan/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

export const togglePlanStatus = (id, status, config = {}) =>
  adminApiClient
    .patch(`plan/status/${encodeId(id)}`, { status }, config)
    .then((response) => response.data);

export const getPlanCategories = (config = {}) =>
  adminApiClient.get("plan/category", config).then((response) => response.data);

export const getPlanSubCategories = (config = {}) =>
  adminApiClient
    .get("plan/subcategory", config)
    .then((response) => response.data);

export const getPlanValidations = (config = {}) =>
  adminApiClient
    .get("plan/validation", config)
    .then((response) => response.data);

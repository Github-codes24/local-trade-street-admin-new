import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getRevenueDashboardStats = (config = {}) =>
  adminApiClient
    .get("revenue/dashboard", config)
    .then((response) => response.data);

export const getRevenueRecords = (params = {}, config = {}) =>
  adminApiClient
    .get("revenue/getall", { params, ...config })
    .then((response) => response.data);

export const getRevenueById = (id, config = {}) =>
  adminApiClient
    .get(`revenue/getbyid/${encodeId(id)}`, config)
    .then((response) => response.data);

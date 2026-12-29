import { adminApiClient, apiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getLocations = (params = {}, config = {}) =>
  adminApiClient
    .get("location/getall", { params, ...config })
    .then((response) => response.data);

export const createLocation = (payload, config = {}) =>
  adminApiClient
    .post("location/create", payload, config)
    .then((response) => response.data);

export const deleteLocation = (id, config = {}) =>
  adminApiClient
    .delete(`location/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

export const getCustomerCityDropdown = (config = {}) =>
  apiClient
    .get("customer/dropdown", config)
    .then((response) => response.data);

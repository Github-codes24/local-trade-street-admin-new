import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

// System Banner Management endpoints (distinct from Provider Banners & Promo Banners)
export const getSystemBanners = (params = {}, config = {}) =>
  adminApiClient
    .get("bannermanagement/getallview", { params, ...config })
    .then((response) => response.data);

export const getSystemBannerById = (id, config = {}) =>
  adminApiClient
    .get(`bannermanagement/getbyid/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createSystemBanner = (formData, config = {}) =>
  adminApiClient
    .post("bannermanagement/addbanner", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const updateSystemBanner = (id, formData, config = {}) =>
  adminApiClient
    .put(`bannermanagement/update/${encodeId(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const deleteSystemBanner = (id, config = {}) =>
  adminApiClient
    .delete(`bannermanagement/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

export const getBannerPageLocations = (config = {}) =>
  adminApiClient
    .get("bannermanagement/getallpage", config)
    .then((response) => response.data);

export const getBannerStates = (config = {}) =>
  adminApiClient
    .get("bannermanagement/getallstate", { timeout: 4000, ...config })
    .then((response) => response.data);

export const getBannerCities = (state, config = {}) =>
  adminApiClient
    .get("bannermanagement/getallcity", {
      params: { state },
      timeout: 4000,
      ...config,
    })
    .then((response) => response.data);

export const getBannerSubdistricts = (district, config = {}) =>
  adminApiClient
    .get("bannermanagement/getallsubdistrict", {
      params: { district },
      timeout: 4000,
      ...config,
    })
    .then((response) => response.data);

export const getBannerVillages = (params = {}, config = {}) =>
  adminApiClient
    .get("bannermanagement/getallvillage", {
      params,
      timeout: 4000,
      ...config,
    })
    .then((response) => response.data);

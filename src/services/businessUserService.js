import { adminApiClient, apiClient } from "./api";

export const getBusinessUserRecords = (params) =>
  adminApiClient
    .get("business-user", { params })
    .then((response) => response.data);

export const changeBusinessUserAccountStatus = (id) =>
  adminApiClient
    .patch(`business-user/${id}/toggle-status`)
    .then((response) => response.data);

export const getBusinessUserRecord = (id) =>
  adminApiClient
    .get(`business-user/${id}`)
    .then((response) => response.data);

export const getBusinessListingRecord = (id) =>
  adminApiClient
    .get(`business-user/listing/${id}`)
    .then((response) => response.data);

export const reviewBusinessListing = (id, status, rejectionReason = "") =>
  apiClient
    .patch(`admin/vendor/business-listing/${id}/verify`, {
      status,
      rejectionReason,
    })
    .then((response) => response.data);

export const toggleBusinessListingStatus = (id) =>
  adminApiClient
    .patch(`business-user/listing/${id}/toggle-status`)
    .then((response) => response.data);

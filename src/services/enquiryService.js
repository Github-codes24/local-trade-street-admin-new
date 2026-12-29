import { adminApiClient } from "./api";

export const getEnquiryRecords = (params) =>
  adminApiClient
    .get("customerenquiry/getallenquiry", { params })
    .then((response) => response.data);

export const deleteEnquiryRecord = (id) =>
  adminApiClient
    .delete(`customerenquiry/deletebyid/${id}`)
    .then((response) => response.data);

export const updateEnquiryRecordStatus = (id, status) =>
  adminApiClient
    .patch(`customerenquiry/status/${id}`, { status })
    .then((response) => response.data);

export const getEnquiryRecord = (id) =>
  adminApiClient
    .get(`customerenquiry/getbyidenquiry/${id}`)
    .then((response) => response.data);

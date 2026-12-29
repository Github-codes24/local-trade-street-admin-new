import { adminApiClient } from "./api";

export const getCustomerRecords = (params) =>
  adminApiClient
    .get("customermanagement/getallcustomer", { params })
    .then((response) => response.data);

export const deleteCustomerRecord = (id) =>
  adminApiClient
    .delete(`customermanagement/deletecustomer/${id}`)
    .then((response) => response.data);

export const toggleCustomerRecordStatus = (id) =>
  adminApiClient
    .patch(`customermanagement/togglestatus/${id}`, {})
    .then((response) => response.data);

export const getCustomerEnquiryRecords = (phone) =>
  adminApiClient
    .get("customermanagement/getallcustomerenquiry", { params: { phone } })
    .then((response) => response.data);

export const getCustomerEnquiryRecord = (id) =>
  adminApiClient
    .get(`customermanagement/getbyidcustomerenquiry/${id}`)
    .then((response) => response.data);

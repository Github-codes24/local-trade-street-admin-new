import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getVendorFaqs = (vendorId, params = {}) =>
  adminApiClient
    .get("faqs/getall", { params: { vendor: vendorId, limit: 100, ...params } })
    .then((response) => response.data);

export const createVendorFaq = (payload) =>
  adminApiClient
    .post("faqs/answer", payload)
    .then((response) => response.data);

export const updateVendorFaq = (faqId, payload) =>
  adminApiClient
    .put(`faqs/update/${encodeId(faqId)}`, payload)
    .then((response) => response.data);

export const toggleVendorFaqStatus = (faqId) =>
  adminApiClient
    .patch(`faqs/status/${encodeId(faqId)}`)
    .then((response) => response.data);

export const deleteVendorFaq = (faqId) =>
  adminApiClient
    .delete(`faqs/delete/${encodeId(faqId)}`)
    .then((response) => response.data);

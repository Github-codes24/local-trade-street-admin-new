import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

// Global FAQ Management endpoints (distinct from Provider FAQs in vendorFaqService.js)
export const getFaqs = (params = {}, config = {}) =>
  adminApiClient
    .get("faq/getall", { params, ...config })
    .then((response) => response.data);

export const getFaqById = (id, config = {}) =>
  adminApiClient
    .get(`faq/getbyId/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createFaq = (payload, config = {}) =>
  adminApiClient
    .post("faq/answer", payload, {
      headers: { "Content-Type": "application/json" },
      ...config,
    })
    .then((response) => response.data);

export const updateFaq = (id, payload, config = {}) =>
  adminApiClient
    .put(`faq/update/${encodeId(id)}`, payload, config)
    .then((response) => response.data);

export const deleteFaq = (id, config = {}) =>
  adminApiClient
    .delete(`faq/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

export const toggleFaqStatus = (id, config = {}) =>
  adminApiClient
    .patch(`faq/status/${encodeId(id)}`, {}, config)
    .then((response) => response.data);

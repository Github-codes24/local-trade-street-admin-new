import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getKeywords = (params = {}, config = {}) =>
  adminApiClient
    .get("keywordmanagement/get-all", { params, ...config })
    .then((response) => response.data);

export const getKeywordById = (id, config = {}) =>
  adminApiClient
    .get(`keywordmanagement/get/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createKeyword = (payload, config = {}) =>
  adminApiClient
    .post("keywordmanagement/create", payload, {
      headers: { "Content-Type": "application/json" },
      ...config,
    })
    .then((response) => response.data);

export const updateKeyword = (id, payload, config = {}) =>
  adminApiClient
    .put(`keywordmanagement/update/${encodeId(id)}`, payload, config)
    .then((response) => response.data);

export const deleteKeyword = (id, config = {}) =>
  adminApiClient
    .delete(`keywordmanagement/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

export const toggleKeywordStatus = (id, config = {}) =>
  adminApiClient
    .patch(`keywordmanagement/status/${encodeId(id)}`, {}, config)
    .then((response) => response.data);

import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getBlogs = (params = {}, config = {}) =>
  adminApiClient
    .get("blog/getallblog", { params, ...config })
    .then((response) => response.data);

export const getBlogById = (id, config = {}) =>
  adminApiClient
    .get(`blog/getbyId/${encodeId(id)}`, config)
    .then((response) => response.data);

export const createBlog = (formData, config = {}) =>
  adminApiClient
    .post("blog/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const updateBlog = (id, formData, config = {}) =>
  adminApiClient
    .put(`blog/update/${encodeId(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      ...config,
    })
    .then((response) => response.data);

export const deleteBlog = (id, config = {}) =>
  adminApiClient
    .delete(`blog/delete/${encodeId(id)}`, config)
    .then((response) => response.data);

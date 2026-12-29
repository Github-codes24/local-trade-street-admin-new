import { adminApiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id ?? "").trim());

export const getTelecallers = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
} = {}) => {
  const params = { page, limit, search };
  if (status) params.status = status;
  const response = await adminApiClient.get("telecaller/getall-telecaller", {
    params,
  });
  return response.data;
};

export const getTelecallerById = async (id) => {
  const response = await adminApiClient.get(
    `telecaller/gettelecallerbyid/${encodeId(id)}`
  );
  return response.data;
};

export const createTelecaller = async (telecallerData) => {
  const response = await adminApiClient.post(
    "telecaller/create-telecaller",
    telecallerData
  );
  return response.data;
};

export const updateTelecaller = async (id, payload) => {
  const response = await adminApiClient.put(
    `telecaller/update-telecaller/${encodeId(id)}`,
    payload
  );
  return response.data;
};

export const deleteTelecaller = async (id) => {
  const response = await adminApiClient.delete(
    `telecaller/delete-telecaller/${encodeId(id)}`
  );
  return response.data;
};

export const updateTelecallerStatus = async (id, status) => {
  const response = await adminApiClient.patch(
    `telecaller/telecaller-status/${encodeId(id)}`,
    { status }
  );
  return response.data;
};

export const getAssignedLeadsByTelecallerId = async (telecallerId) => {
  const cleanId = String(telecallerId ?? "").trim().replace(/\s+/g, "");
  if (!cleanId) return { data: [] };
  const response = await adminApiClient.get(
    `telecaller/${encodeId(cleanId)}/assigned-leads`
  );
  return response.data;
};

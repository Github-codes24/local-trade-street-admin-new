import { adminApiClient } from "./api";

export const getSiteSettings = async () => {
  const response = await adminApiClient.get("site-settings");
  return response.data;
};

export const updateSiteSettings = async (payload) => {
  const response = await adminApiClient.put("site-settings", payload);
  return response.data;
};

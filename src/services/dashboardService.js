import { adminApiClient } from "./api";

export const getDashboardOverview = async () => {
  const response = await adminApiClient.get("dashboard/overview");

  if (!response.data || response.data.success !== true) {
    throw new Error(
      response.data?.message || "The dashboard response was not successful."
    );
  }

  return response.data;
};

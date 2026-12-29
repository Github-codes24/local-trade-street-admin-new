import { adminApiClient } from "./api";

export const updateAdminProfileRequest = async (profileData) => {
  const response = await adminApiClient.put("auth/update-profile", profileData);

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Profile update failed.");
  }

  return response.data;
};

export const changeAdminPasswordRequest = async (passwordData) => {
  const response = await adminApiClient.put(
    "auth/change-password",
    passwordData
  );

  if (response.data?.success !== true) {
    throw new Error(
      response.data?.message || "The password change was not successful."
    );
  }

  return response.data;
};

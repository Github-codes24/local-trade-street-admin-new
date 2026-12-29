import { adminApiClient, apiClient } from "./api";

const encodeId = (id) => encodeURIComponent(String(id));

export const getVendorRecords = (params) =>
  adminApiClient.get("vendor/view", { params }).then((response) => response.data);

export const getVendorRecord = (id) =>
  adminApiClient
    .get(`vendor/viewbyid/${encodeId(id)}`)
    .then((response) => response.data);

export const getVendorBusinessTypes = () =>
  adminApiClient.get("vendor/dropdownbusiness").then((response) => response.data);

export const getVendorSuggestedServices = (categoryId, subCategoryIds = []) =>
  apiClient
    .get("vendor/dropdown/services", {
      params: {
        categoryId,
        ...(subCategoryIds.length > 0
          ? { subCategoryIds: subCategoryIds.filter(Boolean).join(",") }
          : {}),
      },
    })
    .then((response) => response.data);

export const createVendorRecord = (formData) =>
  adminApiClient.post("vendor/create", formData).then((response) => response.data);

export const updateVendorRecord = (id, formData) =>
  adminApiClient
    .put(`vendor/update/${encodeId(id)}`, formData)
    .then((response) => response.data);

export const updateVendorVerification = (id, status, rejectionReason = "") =>
  adminApiClient
    .patch(`vendor/toggleverification/${encodeId(id)}/${encodeURIComponent(status)}`, {
      rejectionReason,
    })
    .then((response) => response.data);

export const toggleVendorAccountStatus = (id) =>
  adminApiClient
    .patch(`vendor/togglestatus/${encodeId(id)}`, {})
    .then((response) => response.data);

export const toggleVendorListingStatus = (id) =>
  adminApiClient
    .patch(`vendor/toggle-listing-status/${encodeId(id)}`, {})
    .then((response) => response.data);

export const toggleVendorBusinessListingStatus = (id) =>
  adminApiClient
    .patch(`vendor/listing/${encodeId(id)}/toggle-status`, {})
    .then((response) => response.data);

export const deleteVendorRecord = (id) =>
  adminApiClient
    .delete(`vendor/delete/${encodeId(id)}`)
    .then((response) => response.data);

export const getVendorPlanHistory = (id) =>
  adminApiClient
    .get(`vendor/plan-history/${encodeId(id)}`)
    .then((response) => response.data);

export const toggleVendorTopRating = (id) =>
  adminApiClient
    .patch(`vendor/toprating/${encodeId(id)}`, {})
    .then((response) => response.data);

export const previewVendorImport = (formData) =>
  adminApiClient
    .post("vendor/import/preview", formData)
    .then((response) => response.data);

export const confirmVendorImport = (payload) =>
  adminApiClient
    .post("vendor/import/confirm", payload)
    .then((response) => response.data);

// ── Provider Banners (PDF Rows 104–109) ──
export const getVendorBanners = (vendorId) =>
  adminApiClient
    .get(`vendor/getVendorBanners/${encodeId(vendorId)}`)
    .then((response) => response.data);

export const createVendorBanner = (vendorId, formData) =>
  adminApiClient
    .post(`vendor/adminAddBannerforVendor/${encodeId(vendorId)}`, formData)
    .then((response) => response.data);

export const updateVendorBannerRecord = (bannerId, formData) =>
  adminApiClient
    .put(`vendor/updateVendorBanner/${encodeId(bannerId)}`, formData)
    .then((response) => response.data);

export const deleteVendorBannerRecord = (bannerId) =>
  adminApiClient
    .delete(`vendor/deleteVendorBanner/${encodeId(bannerId)}`)
    .then((response) => response.data);

export const getAdminVendorBanners = (params) =>
  adminApiClient
    .get("vendor-banners", { params })
    .then((response) => response.data);

export const updateAdminVendorBannerStatusRecord = (id, status, adminNote = "") =>
  adminApiClient
    .patch(`vendor-banners/${encodeId(id)}/status`, { status, adminNote })
    .then((response) => response.data);

export const getAdminVendorBannerCreditHistory = (params) =>
  adminApiClient
    .get("vendor-banners/credits-history", { params })
    .then((response) => response.data);

// ── Provider Services (PDF Rows 110–114) ──
export const getVendorServices = (vendorId) =>
  adminApiClient
    .get(`vendor/getVendorServices/${encodeId(vendorId)}`)
    .then((response) => response.data);

export const getVendorServiceById = (serviceId) =>
  adminApiClient
    .get(`vendor/getVendorServicebyId/${encodeId(serviceId)}`)
    .then((response) => response.data);

export const createVendorService = (vendorId, formData) =>
  adminApiClient
    .post(`vendor/addVendorService/${encodeId(vendorId)}`, formData)
    .then((response) => response.data);

export const updateVendorServiceRecord = (serviceId, formData) =>
  adminApiClient
    .put(`vendor/updateVendorService/${encodeId(serviceId)}`, formData)
    .then((response) => response.data);

export const deleteVendorServiceRecord = (serviceId) =>
  adminApiClient
    .delete(`vendor/deleteVendorService/${encodeId(serviceId)}`)
    .then((response) => response.data);

// ── Provider Gallery (PDF Rows 115–119) ──
export const getVendorGallery = (vendorId) =>
  adminApiClient
    .get(`vendor/getVendorGallery/${encodeId(vendorId)}`)
    .then((response) => response.data);

export const getVendorGalleryById = (photoId) =>
  adminApiClient
    .get(`vendor/getVendorGallerybyId/${encodeId(photoId)}`)
    .then((response) => response.data);

export const createVendorGalleryImage = (vendorId, formData) =>
  adminApiClient
    .post(`vendor/addVendorGallery/${encodeId(vendorId)}`, formData)
    .then((response) => response.data);

export const updateVendorGalleryImage = (photoId, formData) =>
  adminApiClient
    .put(`vendor/updateVendorGallery/${encodeId(photoId)}`, formData)
    .then((response) => response.data);

export const deleteVendorGalleryImage = (photoId) =>
  adminApiClient
    .delete(`vendor/deleteVendorGallery/${encodeId(photoId)}`)
    .then((response) => response.data);

export const deleteMultipleVendorGalleryImages = (ids) =>
  adminApiClient
    .post("vendor/delete-multiple-gallery", { ids })
    .then((response) => response.data);

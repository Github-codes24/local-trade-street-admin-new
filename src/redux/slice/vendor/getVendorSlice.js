import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteVendorRecord,
  getVendorPlanHistory,
  getVendorRecords,
  toggleVendorAccountStatus,
  toggleVendorListingStatus as requestVendorListingStatus,
  updateVendorVerification,
} from "../../../services/vendorService";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

// ── Fetch Vendors ──
export const fetchVendors = createAsyncThunk(
  "vendorList/fetchVendors",
  async ({ page = 1, limit = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await getVendorRecords({
        page,
        limit,
        ...(search ? { search } : {}),
      });
      const records =
        response?.data?.vendors ||
        response?.data ||
        response?.vendors ||
        response;
      if (response?.success === false || !Array.isArray(records)) {
        throw new Error(response?.message || "Invalid service-provider response");
      }
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to load service providers"));
    }
  },
);

// ── Toggle Vendor Verification Status ──
// status param: "verified" | "rejected"
export const toggleVendorStatus = createAsyncThunk(
  "vendorList/toggleVendorStatus",
  async ({ vendorId, status }, { rejectWithValue }) => {
    try {
      const data = await updateVendorVerification(vendorId, status);
      if (data?.success === false) {
        throw new Error(data.message || "Failed to update verification status");
      }
      return { vendorId, status, data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update verification status"));
    }
  },
);

// ── Toggle Vendor Active/Inactive Status (Account Status) ──
export const toggleVendorActiveStatus = createAsyncThunk(
  "vendorList/toggleVendorActiveStatus",
  async (vendorId, { rejectWithValue }) => {
    try {
      const data = await toggleVendorAccountStatus(vendorId);
      if (data?.success === false) {
        throw new Error(data.message || "Failed to update account status");
      }
      return {
        vendorId,
        status: data?.status || data?.data?.status,
        data,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update account status"));
    }
  },
);

// ── Toggle Vendor Listing Active/Inactive Status ──
export const toggleVendorListingStatus = createAsyncThunk(
  "vendorList/toggleVendorListingStatus",
  async (vendorId, { rejectWithValue }) => {
    try {
      const data = await requestVendorListingStatus(vendorId);
      if (data?.success === false) {
        throw new Error(data.message || "Failed to update listing status");
      }
      return {
        vendorId,
        listingStatus: data?.data?.listingStatus || data?.listingStatus,
        data,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update listing status"));
    }
  },
);

// ── Delete Vendor ──
export const deleteVendor = createAsyncThunk(
  "vendorList/deleteVendor",
  async (id, { rejectWithValue }) => {
    try {
      const cleanId = (id || "").toString().trim().replace(/\s+/g, "");
      const data = await deleteVendorRecord(cleanId);
      if (data?.success === false) {
        throw new Error(data.message || "Failed to delete service provider");
      }
      return {
        id: cleanId,
        message: data?.message,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to delete service provider"));
    }
  }
);

// ── Fetch Vendor Plan History ──
export const fetchVendorPlanHistory = createAsyncThunk(
  "vendorList/fetchVendorPlanHistory",
  async (vendorId, { rejectWithValue }) => {
    try {
      const cleanId = (vendorId || "").toString().trim().replace(/\s+/g, "");
      const response = await getVendorPlanHistory(cleanId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to load plan history");
      }
      const records = response?.data ?? response;
      if (!Array.isArray(records)) {
        throw new Error(response?.message || "Invalid plan-history response");
      }
      return records;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to load plan history"));
    }
  }
);

// ── Slice ──
const vendorListSlice = createSlice({
  name: "vendorList",
  initialState: {
    loading: false,
    vendors: [],
    pagination: null,
    error: null,
    currentRequestId: null,
    // per-vendor toggle loading: { [vendorId]: true/false }
    toggleLoading: {},
    toggleListingLoading: {},
    toggleError: null,
    planHistory: [],
    planHistoryLoading: false,
    planHistoryError: null,
  },
  reducers: {
    resetVendorListState: (state) => {
      state.loading = false;
      state.vendors = [];
      state.pagination = null;
      state.error = null;
      state.currentRequestId = null;
      state.toggleLoading = {};
      state.toggleError = null;
      state.planHistory = [];
      state.planHistoryLoading = false;
      state.planHistoryError = null;
    },
    clearToggleError: (state) => {
      state.toggleError = null;
    },
    clearPlanHistory: (state) => {
      state.planHistory = [];
      state.planHistoryError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── fetchVendors ──
      .addCase(fetchVendors.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchVendors.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.loading = false;
        const payload = action.payload;
        if (Array.isArray(payload?.data)) {
          state.vendors = payload.data;
        } else if (Array.isArray(payload?.data?.vendors)) {
          state.vendors = payload.data.vendors;
        } else if (Array.isArray(payload?.vendors)) {
          state.vendors = payload.vendors;
        } else if (Array.isArray(payload)) {
          state.vendors = payload;
        } else {
          state.vendors = [];
        }
        state.pagination = payload?.pagination || payload?.data?.pagination || null;
      })
      .addCase(fetchVendors.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      })

      // ── toggleVendorStatus (Verification) ──
      .addCase(toggleVendorStatus.pending, (state, action) => {
        const { vendorId } = action.meta.arg;
        state.toggleLoading[vendorId] = true;
        state.toggleError = null;
      })
      .addCase(toggleVendorStatus.fulfilled, (state, action) => {
        const { vendorId, status } = action.payload;
        state.toggleLoading[vendorId] = false;
        // Optimistically update the vendor in the list
        if (Array.isArray(state.vendors)) {
          const vendor = state.vendors.find((v) => v._id === vendorId);
          if (vendor) vendor.verificationStatus = status;
        }
      })
      .addCase(toggleVendorStatus.rejected, (state, action) => {
        const { vendorId } = action.meta.arg;
        state.toggleLoading[vendorId] = false;
        state.toggleError = action.payload;
      })

      // ── toggleVendorActiveStatus (Active/Inactive) ──
      .addCase(toggleVendorActiveStatus.pending, (state, action) => {
        const vendorId = action.meta.arg;
        state.toggleLoading = { ...state.toggleLoading, [vendorId]: true };
        state.toggleError = null;
      })
      .addCase(toggleVendorActiveStatus.fulfilled, (state, action) => {
        const { vendorId, status } = action.payload;
        if (state.toggleLoading) {
          state.toggleLoading[vendorId] = false;
        }
        if (Array.isArray(state.vendors)) {
          const vendor = state.vendors.find((v) => v._id === vendorId);
          if (vendor && (status === "active" || status === "inactive")) vendor.status = status;
        }
      })
      .addCase(toggleVendorActiveStatus.rejected, (state, action) => {
        const vendorId = action.meta.arg;
        if (state.toggleLoading) {
          state.toggleLoading[vendorId] = false;
        }
        state.toggleError = action.payload;
      })
      // ── toggleVendorListingStatus (Active/Inactive) ──
      .addCase(toggleVendorListingStatus.pending, (state, action) => {
        const vendorId = action.meta.arg;
        state.toggleListingLoading = {
          ...state.toggleListingLoading,
          [vendorId]: true,
        };
      })
      .addCase(toggleVendorListingStatus.fulfilled, (state, action) => {
        const { vendorId, listingStatus } = action.payload;
        if (state.toggleListingLoading) {
          state.toggleListingLoading[vendorId] = false;
        }
        if (Array.isArray(state.vendors)) {
          const vendor = state.vendors.find((v) => v._id === vendorId);
          if (vendor && (listingStatus === "active" || listingStatus === "inactive")) {
            vendor.listingStatus = listingStatus;
          }
        }
      })
      .addCase(toggleVendorListingStatus.rejected, (state, action) => {
        const vendorId = action.meta.arg;
        if (state.toggleListingLoading) {
          state.toggleListingLoading[vendorId] = false;
        }
      })
      // ── deleteVendor ──
      .addCase(deleteVendor.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteVendor.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload?.id || action.payload;
        if (Array.isArray(state.vendors)) {
          state.vendors = state.vendors.filter((v) => v._id !== deletedId);
        }
        if (state.pagination) {
          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      })
      .addCase(deleteVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ── fetchVendorPlanHistory ──
      .addCase(fetchVendorPlanHistory.pending, (state) => {
        state.planHistoryLoading = true;
        state.planHistory = [];
        state.planHistoryError = null;
      })
      .addCase(fetchVendorPlanHistory.fulfilled, (state, action) => {
        state.planHistoryLoading = false;
        state.planHistory = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchVendorPlanHistory.rejected, (state, action) => {
        state.planHistoryLoading = false;
        state.planHistoryError = action.payload;
      });
  },
});

export const { resetVendorListState, clearToggleError, clearPlanHistory } =
  vendorListSlice.actions;
export default vendorListSlice.reducer;

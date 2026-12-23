import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getBaseUrl = () => {
  let base =
    import.meta.env.VITE_API_BASE_URL ||
    "https://e-talash-backend.onrender.com/api";
  base = base.replace(/\/+$/, "");
  if (base.endsWith("/admin")) {
    base = base.slice(0, -6);
  }
  return base;
};

const getVendorUrl = (endpoint) => {
  const base = getBaseUrl();
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  return `${base}/admin/${cleanEndpoint}`;
};

// ── Fetch Vendors ──
export const fetchVendors = createAsyncThunk(
  "vendorList/fetchVendors",
  async ({ page = 1, limit = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const params = { page, limit };
      if (search) params.search = search;
      const response = await axios.get(getVendorUrl("vendor/view"), {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      return response.data;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      return rejectWithValue(message);
    }
  },
);

// ── Toggle Vendor Verification Status ──
// status param: "verified" | "rejected"
export const toggleVendorStatus = createAsyncThunk(
  "vendorList/toggleVendorStatus",
  async ({ vendorId, status }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${getVendorUrl("vendor/toggleverification")}/${vendorId}/${status}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return { vendorId, status, data: response.data };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update status";
      return rejectWithValue(message);
    }
  },
);

// ── Toggle Vendor Active/Inactive Status (Account Status) ──
export const toggleVendorActiveStatus = createAsyncThunk(
  "vendorList/toggleVendorActiveStatus",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        getVendorUrl(`vendor/togglestatus/${vendorId}`),
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const newStatus = response.data?.status || (response.data?.data?.status);
      return { vendorId, status: newStatus, data: response.data };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to toggle vendor status";
      return rejectWithValue(message);
    }
  },
);

// ── Toggle Vendor Listing Active/Inactive Status ──
export const toggleVendorListingStatus = createAsyncThunk(
  "vendorList/toggleVendorListingStatus",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        getVendorUrl(`vendor/toggle-listing-status/${vendorId}`),
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const newStatus =
        response.data?.data?.listingStatus || response.data?.listingStatus;
      return { vendorId, listingStatus: newStatus, data: response.data };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to toggle listing status";
      return rejectWithValue(message);
    }
  },
);

// ── Delete Vendor ──
export const deleteVendor = createAsyncThunk(
  "vendorList/deleteVendor",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const cleanId = (id || "").toString().trim().replace(/\s+/g, "");

      const response = await axios.delete(
        getVendorUrl(`vendor/delete/${cleanId}`),
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return {
        id: cleanId,
        message: response.data?.message || "Vendor deleted successfully",
      };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to delete vendor"
      );
    }
  }
);

// ── Fetch Vendor Plan History ──
export const fetchVendorPlanHistory = createAsyncThunk(
  "vendorList/fetchVendorPlanHistory",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const cleanId = (vendorId || "").toString().trim().replace(/\s+/g, "");
      const response = await axios.get(
        getVendorUrl(`vendor/plan-history/${cleanId}`),
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data?.data || response.data || [];
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch plan history";
      return rejectWithValue(message);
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
        state.vendors = [];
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
          if (vendor) {
            vendor.status = status || (vendor.status === "active" ? "inactive" : "active");
          }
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
          if (vendor) {
            vendor.listingStatus =
              listingStatus ||
              (vendor.listingStatus === "inactive" ? "active" : "inactive");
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

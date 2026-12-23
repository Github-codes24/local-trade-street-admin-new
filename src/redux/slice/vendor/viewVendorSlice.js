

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

// ── Fetch Vendor By ID ──
export const fetchVendorById = createAsyncThunk(
  "vendorDetail/fetchVendorById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getVendorUrl(`vendor/viewbyid/${id}`), {
        headers: { Authorization: `Bearer ${token}` },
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

// ── Toggle Vendor Active/Inactive Status ──
// ── Update Vendor KYC Status ──
export const updateVendorKycStatus = createAsyncThunk(
  "vendorDetail/updateVendorKycStatus",
  async ({ vendorId, status, rejectionReason }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        getVendorUrl(`vendor/toggleverification/${vendorId}/${status}`),
        { rejectionReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return { status, rejectionReason, data: response.data };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update KYC status";
      return rejectWithValue(message);
    }
  }
);

export const toggleVendorActiveStatus = createAsyncThunk(
  "vendorDetail/toggleVendorActiveStatus",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        getVendorUrl(`vendor/togglestatus/${vendorId}`),
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return response.data;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to toggle vendor status";
      return rejectWithValue(message);
    }
  },
);

// ── Slice ──
const vendorDetailSlice = createSlice({
  name: "vendorDetail",
  initialState: {
    loading: false,
    vendor: null,
    error: null,
    toggleLoading: false,
    toggleError: null,
    kycLoading: false,
    kycError: null,
  },
  reducers: {
    resetVendorDetail: (state) => {
      state.loading = false;
      state.vendor = null;
      state.error = null;
      state.toggleLoading = false;
      state.toggleError = null;
      state.kycLoading = false;
      state.kycError = null;
    },
    clearToggleError: (state) => {
      state.toggleError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── fetchVendorById ──
      .addCase(fetchVendorById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorById.fulfilled, (state, action) => {
        state.loading = false;
        // Store full vendor data including password (needed for view page display)
        state.vendor = action.payload.data;
      })
      .addCase(fetchVendorById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ── toggleVendorActiveStatus ──
      .addCase(toggleVendorActiveStatus.pending, (state) => {
        state.toggleLoading = true;
        state.toggleError = null;
      })
      .addCase(toggleVendorActiveStatus.fulfilled, (state) => {
        state.toggleLoading = false;
        if (state.vendor) {
          state.vendor.status =
            state.vendor.status === "active" ? "inactive" : "active";
        }
      })
            // ── updateVendorKycStatus ──
      .addCase(updateVendorKycStatus.pending, (state) => {
        state.kycLoading = true;
        state.kycError = null;
      })
      .addCase(updateVendorKycStatus.fulfilled, (state, action) => {
        state.kycLoading = false;
        if (state.vendor) {
          state.vendor.verificationStatus = action.payload.status;
          state.vendor.isAccountVerified = action.payload.status === "verified";
          state.vendor.kycRejectionReason = action.payload.rejectionReason || "";
        }
      })
      .addCase(updateVendorKycStatus.rejected, (state, action) => {
        state.kycLoading = false;
        state.kycError = action.payload;
      })

      .addCase(toggleVendorActiveStatus.rejected, (state, action) => {
        state.toggleLoading = false;
        state.toggleError = action.payload;
      });
  },
});

export const { resetVendorDetail, clearToggleError } =
  vendorDetailSlice.actions;
export default vendorDetailSlice.reducer;
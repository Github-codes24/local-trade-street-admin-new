import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const fetchAdminVendorBanners = createAsyncThunk(
  "adminVendorBanners/fetchAll",
  async ({ page = 1, limit = 10, status = "all", search = "", vendorId = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/vendor-banners`, {
        ...getAuthHeaders(),
        params: { page, limit, status, search, vendorId },
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch vendor banners";
      return rejectWithValue(message);
    }
  }
);

export const updateAdminVendorBannerStatus = createAsyncThunk(
  "adminVendorBanners/updateStatus",
  async ({ id, status, adminNote = "" }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/admin/vendor-banners/${id}/status`,
        { status, adminNote },
        getAuthHeaders()
      );
      toast.success(response.data?.message || `Banner status updated to ${status}`);
      return response.data?.data || { _id: id, status, adminNote };
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update banner status";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchAdminVendorBannerCreditHistory = createAsyncThunk(
  "adminVendorBanners/fetchCreditHistory",
  async ({ page = 1, limit = 10, search = "", action = "all", vendorId = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/admin/vendor-banners/credits-history`,
        {
          ...getAuthHeaders(),
          params: { page, limit, search, action, vendorId },
        }
      );
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch credit history";
      return rejectWithValue(message);
    }
  }
);

const adminVendorBannerSlice = createSlice({
  name: "adminVendorBanners",
  initialState: {
    vendorBanners: [],
    counts: {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    },
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
    loading: false,
    error: null,
    creditHistory: [],
    creditHistoryPagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
    creditHistoryLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Vendor Banners
      .addCase(fetchAdminVendorBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminVendorBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.vendorBanners = action.payload?.data || [];
        state.counts = action.payload?.counts || state.counts;
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(fetchAdminVendorBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Banner Status
      .addCase(updateAdminVendorBannerStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        if (updated && updated._id) {
          state.vendorBanners = state.vendorBanners.map((b) =>
            b._id === updated._id ? { ...b, ...updated } : b
          );
        }
      })
      // Credit History
      .addCase(fetchAdminVendorBannerCreditHistory.pending, (state) => {
        state.creditHistoryLoading = true;
      })
      .addCase(fetchAdminVendorBannerCreditHistory.fulfilled, (state, action) => {
        state.creditHistoryLoading = false;
        state.creditHistory = action.payload?.data || [];
        state.creditHistoryPagination = action.payload?.pagination || state.creditHistoryPagination;
      })
      .addCase(fetchAdminVendorBannerCreditHistory.rejected, (state) => {
        state.creditHistoryLoading = false;
      });
  },
});

export default adminVendorBannerSlice.reducer;

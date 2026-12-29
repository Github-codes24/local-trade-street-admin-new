import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getAdminVendorBannerCreditHistory,
  getAdminVendorBanners,
  updateAdminVendorBannerStatusRecord,
} from "../../../services/vendorService";

export const fetchAdminVendorBanners = createAsyncThunk(
  "adminVendorBanners/fetchAll",
  async (
    { page = 1, limit = 10, status = "all", search = "", vendorId = "" } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await getAdminVendorBanners({
        page,
        limit,
        status,
        search,
        vendorId,
      });
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch vendor banners");
      }
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch vendor banners";
      return rejectWithValue(message);
    }
  }
);

export const updateAdminVendorBannerStatus = createAsyncThunk(
  "adminVendorBanners/updateStatus",
  async ({ id, status, adminNote = "" }, { rejectWithValue }) => {
    try {
      const response = await updateAdminVendorBannerStatusRecord(
        id,
        status,
        adminNote
      );
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update banner status");
      }
      toast.success(
        response?.message || `Banner status updated to ${status}`
      );
      return response?.data || { _id: id, status, adminNote };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update banner status";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchAdminVendorBannerCreditHistory = createAsyncThunk(
  "adminVendorBanners/fetchCreditHistory",
  async (
    { page = 1, limit = 10, search = "", action = "all", vendorId = "" } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await getAdminVendorBannerCreditHistory({
        page,
        limit,
        search,
        action,
        vendorId,
      });
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch credit history");
      }
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch credit history";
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
    creditHistoryError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminVendorBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminVendorBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.vendorBanners = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.counts = action.payload?.counts || state.counts;
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(fetchAdminVendorBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateAdminVendorBannerStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        if (updated && updated._id) {
          state.vendorBanners = state.vendorBanners.map((b) =>
            b._id === updated._id ? { ...b, ...updated } : b
          );
        }
      })
      .addCase(fetchAdminVendorBannerCreditHistory.pending, (state) => {
        state.creditHistoryLoading = true;
        state.creditHistoryError = null;
      })
      .addCase(
        fetchAdminVendorBannerCreditHistory.fulfilled,
        (state, action) => {
          state.creditHistoryLoading = false;
          state.creditHistory = Array.isArray(action.payload?.data)
            ? action.payload.data
            : [];
          state.creditHistoryPagination =
            action.payload?.pagination || state.creditHistoryPagination;
        }
      )
      .addCase(
        fetchAdminVendorBannerCreditHistory.rejected,
        (state, action) => {
          state.creditHistoryLoading = false;
          state.creditHistoryError = action.payload;
        }
      );
  },
});

export default adminVendorBannerSlice.reducer;

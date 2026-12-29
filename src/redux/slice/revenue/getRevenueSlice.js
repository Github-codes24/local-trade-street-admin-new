import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getRevenueDashboardStats,
  getRevenueRecords,
} from "../../../services/revenueService";

export const fetchDashboardStats = createAsyncThunk(
  "revenue/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      return await getRevenueDashboardStats();
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: error.message || "Stats API Error",
        },
      );
    }
  },
);

// Supports verified local-trade-street-admin date range params (startDate, endDate)
export const fetchRevenue = createAsyncThunk(
  "revenue/fetchAll",
  async (
    params = { page: 1, limit: 10, paymentStatus: "", startDate: "", endDate: "" },
    { rejectWithValue },
  ) => {
    try {
      return await getRevenueRecords({
        page: params.page,
        limit: params.limit,
        ...(params.paymentStatus && { paymentStatus: params.paymentStatus }),
        ...(params.startDate && { startDate: params.startDate }),
        ...(params.endDate && { endDate: params.endDate }),
      });
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: error.message || "Failed to fetch revenue records",
        },
      );
    }
  },
);

const revenueSlice = createSlice({
  name: "revenue",
  initialState: {
    items: [],
    loading: false,
    error: null,
    statsError: null,
    stats: {
      totalRevenue: 0,
      totalTransactions: 0,
      failedPayments: 0,
    },
    pagination: {
      totalRecords: 0,
      currentPage: 1,
      totalPages: 1,
      limit: 10,
    },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.statsError = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        if (action.payload?.success && action.payload?.summary) {
          state.stats.totalRevenue = action.payload.summary.totalAmount;
          state.stats.totalTransactions = action.payload.summary.paymentPaid;
          state.stats.failedPayments = action.payload.summary.paymentFailed;
        }
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.statsError =
          action.payload?.message || "Failed to load revenue statistics";
      })
      .addCase(fetchRevenue.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRevenue.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        if (action.payload?.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchRevenue.rejected, (state, action) => {
        state.loading = false;
        state.items = [];
        state.error =
          action.payload?.message || "Error fetching revenue records";
      });
  },
});

export default revenueSlice.reducer;

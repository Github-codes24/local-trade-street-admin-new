import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api";

export const fetchDashboardStats = createAsyncThunk(
  "revenue/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(`${BASE_URL}/admin/revenue/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Stats API Error");
    }
  },
);

// ✅ Revenue Table Thunk
export const fetchRevenue = createAsyncThunk(
  "revenue/fetchAll",
  async (params = { page: 1, limit: 10, paymentStatus: "" }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/admin/revenue/getall`, {
        params: {
          page: params.page,
          limit: params.limit,
          ...(params.paymentStatus && { paymentStatus: params.paymentStatus }),
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "API Error");
    }
  },
);

const revenueSlice = createSlice({
  name: "revenue",
  initialState: {
    items: [],
    loading: false,
    error: null,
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
      // Dashboard Stats Handlers (Cards data fix)
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.stats.totalRevenue = action.payload.summary.totalAmount;
          state.stats.totalTransactions = action.payload.summary.paymentPaid;
          state.stats.failedPayments = action.payload.summary.paymentFailed;
        }
      })

      // Revenue Table Handlers
      .addCase(fetchRevenue.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRevenue.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data || [];
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchRevenue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Error fetching table data";
      });
  },
});

export default revenueSlice.reducer;

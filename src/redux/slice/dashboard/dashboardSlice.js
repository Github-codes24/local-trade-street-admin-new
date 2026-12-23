import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api";

export const fetchDashboardOverview = createAsyncThunk(
  "dashboard/fetchOverview",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/admin/dashboard/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch dashboard overview"
      );
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    loading: false,
    success: false,
    error: null,
    summary: {
      totalCustomers: 0,
      activeBusinesses: 0,
      totalRevenue: 0,
      paymentPaid: 0,
      paymentFailed: 0,
    },
    revenueOverview: {
      currentYear: new Date().getFullYear(),
      previousYear: new Date().getFullYear() - 1,
      months: [],
      thisYearData: [],
      lastYearData: [],
    },
    top5Categories: [],
    recentListings: [],
    topLocations: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.success = action.payload.success;
        if (action.payload.success) {
          state.summary = action.payload.summary || state.summary;
          state.revenueOverview = action.payload.revenueOverview || state.revenueOverview;
          state.top5Categories = action.payload.top5Categories || [];
          state.recentListings = action.payload.recentListings || [];
          state.topLocations = action.payload.topLocations || [];
        }
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;

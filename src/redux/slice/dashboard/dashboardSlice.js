import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getDashboardOverview } from "../../../services/dashboardService";

export const fetchDashboardOverview = createAsyncThunk(
  "dashboard/fetchOverview",
  async (_, { rejectWithValue }) => {
    try {
      return await getDashboardOverview();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch dashboard overview"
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
    summary: null,
    revenueOverview: null,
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
        state.success = true;
        state.summary = action.payload.summary || null;
        state.revenueOverview = action.payload.revenueOverview || null;
        state.top5Categories = Array.isArray(action.payload.top5Categories)
          ? action.payload.top5Categories
          : [];
        state.recentListings = Array.isArray(action.payload.recentListings)
          ? action.payload.recentListings
          : [];
        state.topLocations = Array.isArray(action.payload.topLocations)
          ? action.payload.topLocations
          : [];
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || action.error.message || "Dashboard request failed.";
      });
  },
});

export default dashboardSlice.reducer;

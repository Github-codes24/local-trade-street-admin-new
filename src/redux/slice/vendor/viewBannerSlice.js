import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Async Thunk to fetch banners
export const fetchVendorBanners = createAsyncThunk(
  "vendorBanner/fetchBanners",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/admin/vendor/getVendorBanners/${vendorId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return {
        banners: Array.isArray(response.data?.data) ? response.data.data : [],
        creditsSummary: response.data?.creditsSummary || null,
        creditHistory: Array.isArray(response.data?.creditHistory) ? response.data.creditHistory : [],
      };
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch banners";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const vendorBannerSlice = createSlice({
  name: "vendorBanner",
  initialState: {
    banners: [],
    creditsSummary: null,
    creditHistory: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload.banners;
        state.creditsSummary = action.payload.creditsSummary;
        state.creditHistory = action.payload.creditHistory;
      })
      .addCase(fetchVendorBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default vendorBannerSlice.reducer;
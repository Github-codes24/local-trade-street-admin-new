import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { getVendorBanners } from "../../../services/vendorService";

export const fetchVendorBanners = createAsyncThunk(
  "vendorBanner/fetchBanners",
  async (vendorId, { rejectWithValue }) => {
    try {
      const response = await getVendorBanners(vendorId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch banners");
      }
      return {
        banners: Array.isArray(response?.data) ? response.data : [],
        creditsSummary: response?.creditsSummary || null,
        creditHistory: Array.isArray(response?.creditHistory)
          ? response.creditHistory
          : [],
      };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch banners";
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

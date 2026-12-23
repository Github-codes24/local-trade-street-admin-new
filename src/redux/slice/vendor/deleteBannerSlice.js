import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const deleteVendorBanner = createAsyncThunk(
  "vendorBanner/delete",
  async (bannerId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${API_BASE_URL}/admin/vendor/deleteVendorBanner/${bannerId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success(response.data.message || "Banner Deleted Successfully");
      return bannerId; // Success par hum ID return kar rahe hain list filter karne ke liye
    } catch (error) {
      const message = error.response?.data?.message || "Failed to delete banner";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const deleteBannerSlice = createSlice({
  name: "deleteBanner",
  initialState: { loading: false, success: false },
  reducers: {
    resetDeleteState: (state) => {
      state.loading = false;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteVendorBanner.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteVendorBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteVendorBanner.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { resetDeleteState } = deleteBannerSlice.actions;
export default deleteBannerSlice.reducer;
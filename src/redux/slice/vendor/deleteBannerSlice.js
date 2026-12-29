import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { deleteVendorBannerRecord } from "../../../services/vendorService";

export const deleteVendorBanner = createAsyncThunk(
  "vendorBanner/delete",
  async (bannerId, { rejectWithValue }) => {
    try {
      const response = await deleteVendorBannerRecord(bannerId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to delete banner");
      }
      toast.success(response?.message || "Banner Deleted Successfully");
      return bannerId;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete banner";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const deleteBannerSlice = createSlice({
  name: "deleteBanner",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetDeleteState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteVendorBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteVendorBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteVendorBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = deleteBannerSlice.actions;
export default deleteBannerSlice.reducer;

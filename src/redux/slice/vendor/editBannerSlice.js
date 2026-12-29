import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateVendorBannerRecord } from "../../../services/vendorService";

export const updateVendorBanner = createAsyncThunk(
  "vendorBanner/updateBanner",
  async ({ bannerId, formData }, { rejectWithValue }) => {
    try {
      const response = await updateVendorBannerRecord(bannerId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update banner");
      }
      toast.success(response?.message || "Banner updated successfully!");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update banner";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const editBannerSlice = createSlice({
  name: "editBanner",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetEditState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateVendorBanner.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateVendorBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateVendorBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetEditState } = editBannerSlice.actions;
export default editBannerSlice.reducer;

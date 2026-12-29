import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createVendorBanner } from "../../../services/vendorService";

export const addVendorBanner = createAsyncThunk(
  "banner/addVendorBanner",
  async ({ vendorId, formData }, { rejectWithValue }) => {
    try {
      const response = await createVendorBanner(vendorId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to add banner");
      }
      toast.success(response?.message || "Banner added successfully!");
      return response;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

const bannerSlice = createSlice({
  name: "banner",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetBannerState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addVendorBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addVendorBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(addVendorBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetBannerState } = bannerSlice.actions;
export default bannerSlice.reducer;

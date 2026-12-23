import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const addVendorBanner = createAsyncThunk(
  "banner/addVendorBanner",
  async ({ vendorId, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/admin/vendor/adminAddBannerforVendor/${vendorId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      toast.success(response.data.message || "Banner added successfully!");
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  },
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

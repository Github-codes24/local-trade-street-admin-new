import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const updateVendorBanner = createAsyncThunk(
  "vendorBanner/updateBanner",
  async ({ bannerId, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${API_BASE_URL}/admin/vendor/updateVendorBanner/${bannerId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(response.data.message || "Banner updated successfully!");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update banner";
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
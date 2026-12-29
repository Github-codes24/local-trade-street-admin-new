import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getSystemBannerById,
  updateSystemBanner,
} from "../../../services/bannerService";

// 1. Thunk: Fetch Banner By ID
export const fetchBannerForEdit = createAsyncThunk(
  "banner/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getSystemBannerById(id);
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Fetch failed",
      );
    }
  },
);

// 2. Thunk: Update Banner
export const updateBanner = createAsyncThunk(
  "banner/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await updateSystemBanner(id, formData);
      toast.success(response?.message || "Banner updated successfully!");
      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Update failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const updateBannerSlice = createSlice({
  name: "updateBanner",
  initialState: {
    bannerData: null,
    loading: false,
    updateLoading: false,
    error: null,
  },
  reducers: {
    resetUpdateState: (state) => {
      state.loading = false;
      state.bannerData = null;
      state.error = null;
      state.updateLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBannerForEdit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBannerForEdit.fulfilled, (state, action) => {
        state.loading = false;
        state.bannerData = action.payload;
      })
      .addCase(fetchBannerForEdit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateBanner.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(updateBanner.fulfilled, (state) => {
        state.updateLoading = false;
      })
      .addCase(updateBanner.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload;
      });
  },
});

export const { resetUpdateState } = updateBannerSlice.actions;
export default updateBannerSlice.reducer;

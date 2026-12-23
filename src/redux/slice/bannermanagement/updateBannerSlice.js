import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const RAW_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "").replace(/\/+$/, "");

// 1. Thunk: Fetch Banner By ID
export const fetchBannerForEdit = createAsyncThunk(
  "banner/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${RAW_BASE}/admin/bannermanagement/getbyid/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Fetch failed");
    }
  }
);

// 2. Thunk: Update Banner
export const updateBanner = createAsyncThunk(
  "banner/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${RAW_BASE}/admin/bannermanagement/update/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success("Banner updated successfully!");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Update failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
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
      // Fetch Logic
      .addCase(fetchBannerForEdit.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBannerForEdit.fulfilled, (state, action) => {
        state.loading = false;
        state.bannerData = action.payload;
      })
      .addCase(fetchBannerForEdit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Logic
      .addCase(updateBanner.pending, (state) => {
        state.updateLoading = true;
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
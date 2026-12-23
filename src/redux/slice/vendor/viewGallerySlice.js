import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor/getVendorGallerybyId`;

// Thunk to fetch single gallery item
export const fetchGalleryDetail = createAsyncThunk(
  "galleryDetail/fetchDetail",
  async (photoId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/${photoId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch details");
    }
  }
);

const galleryDetailSlice = createSlice({
  name: "galleryDetail",
  initialState: {
    photo: null,
    loading: false,
    error: null,
  },
  reducers: {
    // Ye function export hona zaroori hai
    resetDetail: (state) => {
      state.photo = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGalleryDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGalleryDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.photo = action.payload;
      })
      .addCase(fetchGalleryDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Dono cheezein export karni hain
export const { resetDetail } = galleryDetailSlice.actions;
export default galleryDetailSlice.reducer;
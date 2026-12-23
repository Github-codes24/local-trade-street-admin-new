import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor/getVendorGallery`;

export const fetchVendorGallery = createAsyncThunk(
  "gallery/fetchGallery",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/${vendorId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.data; // Returning the array of images
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch gallery");
    }
  }
);

const viewGallerySlice = createSlice({
  name: "viewGallery",
  initialState: {
    gallery: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorGallery.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorGallery.fulfilled, (state, action) => {
        state.loading = false;
        state.gallery = action.payload;
      })
      .addCase(fetchVendorGallery.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default viewGallerySlice.reducer;
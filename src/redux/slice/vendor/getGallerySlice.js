import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVendorGallery } from "../../../services/vendorService";

export const fetchVendorGallery = createAsyncThunk(
  "gallery/fetchGallery",
  async (vendorId, { rejectWithValue }) => {
    try {
      const response = await getVendorGallery(vendorId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch gallery");
      }
      return Array.isArray(response?.data) ? response.data : [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch gallery"
      );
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

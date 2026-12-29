import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVendorGalleryById } from "../../../services/vendorService";

export const fetchGalleryDetail = createAsyncThunk(
  "galleryDetail/fetchDetail",
  async (photoId, { rejectWithValue }) => {
    try {
      const response = await getVendorGalleryById(photoId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch details");
      }
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch details"
      );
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

export const { resetDetail } = galleryDetailSlice.actions;
export default galleryDetailSlice.reducer;

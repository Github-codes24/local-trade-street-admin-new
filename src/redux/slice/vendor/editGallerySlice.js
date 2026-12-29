import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateVendorGalleryImage } from "../../../services/vendorService";

export const updateGalleryThunk = createAsyncThunk(
  "gallery/updateGallery",
  async ({ photoId, formData }, { rejectWithValue }) => {
    try {
      const response = await updateVendorGalleryImage(photoId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Update failed");
      }
      toast.success(response?.message || "Gallery updated successfully!");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Update Failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const gallerySlice = createSlice({
  name: "updateGallery",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetGalleryState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateGalleryThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateGalleryThunk.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateGalleryThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetGalleryState } = gallerySlice.actions;
export default gallerySlice.reducer;

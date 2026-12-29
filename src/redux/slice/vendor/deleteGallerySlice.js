import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  deleteMultipleVendorGalleryImages,
  deleteVendorGalleryImage,
} from "../../../services/vendorService";

export const deleteGalleryPhoto = createAsyncThunk(
  "gallery/deletePhoto",
  async (photoId, { rejectWithValue }) => {
    try {
      const response = await deleteVendorGalleryImage(photoId);
      if (response?.success === false) {
        throw new Error(response.message || "Delete failed");
      }
      toast.success(response?.message || "Gallery photo deleted successfully");
      return photoId;
    } catch (error) {
      const msg =
        error?.response?.data?.message || error?.message || "Delete failed";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

export const deleteMultipleGalleryPhotos = createAsyncThunk(
  "gallery/deleteMultiplePhotos",
  async (photoIds, { rejectWithValue }) => {
    try {
      const response = await deleteMultipleVendorGalleryImages(photoIds);
      if (response?.success === false) {
        throw new Error(
          response.message || "Failed to delete selected photos"
        );
      }
      toast.success(
        response?.message || "Selected gallery photos deleted successfully"
      );
      return photoIds;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete selected photos";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

const deleteGallerySlice = createSlice({
  name: "deleteGallery",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetDeleteState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteGalleryPhoto.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteGalleryPhoto.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteGalleryPhoto.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteMultipleGalleryPhotos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMultipleGalleryPhotos.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteMultipleGalleryPhotos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = deleteGallerySlice.actions;
export default deleteGallerySlice.reducer;

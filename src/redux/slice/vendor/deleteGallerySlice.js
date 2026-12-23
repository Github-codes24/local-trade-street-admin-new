import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor`;

// Delete Thunk
export const deleteGalleryPhoto = createAsyncThunk(
  "gallery/deletePhoto",
  async (photoId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${BASE_URL}/deleteVendorGallery/${photoId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success(response.data.message || "Gallery photo deleted successfully");
      return photoId;
    } catch (error) {
      const msg = error.response?.data?.message || "Delete failed";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

// Delete Multiple Thunk
export const deleteMultipleGalleryPhotos = createAsyncThunk(
  "gallery/deleteMultiplePhotos",
  async (photoIds, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${BASE_URL}/delete-multiple-gallery`,
        { ids: photoIds },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success(response.data.message || "Selected gallery photos deleted successfully");
      return photoIds;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to delete selected photos";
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
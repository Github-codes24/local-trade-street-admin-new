import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor`;

export const updateGalleryThunk = createAsyncThunk(
  "gallery/updateGallery",
  async ({ photoId, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${BASE_URL}/updateVendorGallery/${photoId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      // Success Toast yahan bhi dikha sakte hain ya component mein
      toast.success("Gallery updated successfully!");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Update Failed";
      toast.error(message); // Error Toast
      return rejectWithValue(message);
    }
  },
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
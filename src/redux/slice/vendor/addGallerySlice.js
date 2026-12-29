import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createVendorGalleryImage } from "../../../services/vendorService";

export const addGalleryImage = createAsyncThunk(
  "gallery/addImage",
  async ({ vendorId, formData }, { rejectWithValue }) => {
    try {
      const response = await createVendorGalleryImage(vendorId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to add gallery image");
      }
      toast.success(response?.message || "Gallery image added successfully");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const addGallerySlice = createSlice({
  name: "addGallery",
  initialState: {
    loading: false,
    success: false,
    error: null,
    data: null,
  },
  reducers: {
    resetGalleryState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addGalleryImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addGalleryImage.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(addGalleryImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetGalleryState } = addGallerySlice.actions;
export default addGallerySlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { deleteSystemBanner } from "../../../services/bannerService";

export const removeBanner = createAsyncThunk(
  "banner/removeBanner",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteSystemBanner(id);
      toast.success(response?.message || "Banner deleted successfully!");
      return { id, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  },
);

const deleteBannerSlice = createSlice({
  name: "deleteBanner",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetDeleteState: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(removeBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(removeBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = deleteBannerSlice.actions;
export default deleteBannerSlice.reducer;

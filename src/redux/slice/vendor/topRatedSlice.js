
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { toggleVendorTopRating } from "../../../services/vendorService";

// ── Thunk ──
export const toggleTopRated = createAsyncThunk(
  "topRated/toggleTopRated",
  async (vendorId, { rejectWithValue }) => {
    try {
      const response = await toggleVendorTopRating(vendorId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update top-rated status");
      }
      toast.success(response?.message || "Top-rated status updated");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Something went wrong";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// ── Slice ──
const topRatedSlice = createSlice({
  name: "topRated",
  initialState: {
    loading: false,
    error: null,
    data: null,
  },
  reducers: {
    clearTopRatedError(state) {
      state.error = null;
    },
    resetTopRated(state) {
      state.loading = false;
      state.error = null;
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(toggleTopRated.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleTopRated.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(toggleTopRated.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTopRatedError, resetTopRated } = topRatedSlice.actions;
export default topRatedSlice.reducer;
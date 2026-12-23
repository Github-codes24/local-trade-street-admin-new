
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Thunk ──
export const toggleTopRated = createAsyncThunk(
  "topRated/toggleTopRated",
  async (vendorId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${BASE_URL}/admin/vendor/toprating/${vendorId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      toast.success(response.data?.message || "Top rated status updated!");
      return response.data;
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
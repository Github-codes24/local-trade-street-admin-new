import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getRevenueById } from "../../../services/revenueService";

export const fetchRevenueById = createAsyncThunk(
  "revenueDetails/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      return await getRevenueById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: error.message || "Error fetching details",
        },
      );
    }
  },
);

const revenueDetailsSlice = createSlice({
  name: "revenueDetails",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearDetails: (state) => {
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRevenueById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRevenueById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload?.data || null;
      })
      .addCase(fetchRevenueById.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message || "Failed to load revenue details";
      });
  },
});

export const { clearDetails } = revenueDetailsSlice.actions;
export default revenueDetailsSlice.reducer;

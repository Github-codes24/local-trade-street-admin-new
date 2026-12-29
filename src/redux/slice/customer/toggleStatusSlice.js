import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toggleCustomerRecordStatus } from "../../../services/customerService";

export const toggleCustomerStatus = createAsyncThunk(
  "customerStatus/toggle",
  async (id, { rejectWithValue }) => {
    try {
      const data = await toggleCustomerRecordStatus(id);
      if (data?.success === false) {
        return rejectWithValue(data.message || "Failed to toggle status");
      }
      return data?.data ?? data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to toggle status",
      );
    }
  },
);

const toggleCustomerStatusSlice = createSlice({
  name: "customerStatus",
  initialState: {
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(toggleCustomerStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleCustomerStatus.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(toggleCustomerStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default toggleCustomerStatusSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const toggleCustomerStatus = createAsyncThunk(
  "customerStatus/toggle",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");
      const response = await axios.patch(
        `${RAW_BASE}/admin/customermanagement/togglestatus/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = response.data;
      if (data?.success || response.status === 200) {
        return data?.data ?? { id, status: data?.status || data?.data?.status || "toggled", message: data?.message || "Customer status updated successfully" };
      }
      return rejectWithValue(data?.message || "Failed to toggle status");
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

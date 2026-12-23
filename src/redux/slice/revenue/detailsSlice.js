import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api";

export const fetchRevenueById = createAsyncThunk(
  "revenueDetails/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}/admin/revenue/getbyid/${id}`, // Env variable use kiya
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Error fetching details");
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
        state.data = action.payload.data;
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

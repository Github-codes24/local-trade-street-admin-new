import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Thunk to fetch single service details
export const fetchServiceById = createAsyncThunk(
  "serviceDetails/fetchById",
  async (serviceId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${API_BASE_URL}/admin/vendor/getVendorServicebyId/${serviceId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch details");
    }
  }
);

const serviceDetailsSlice = createSlice({
  name: "serviceDetails",
  initialState: {
    service: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearServiceDetails: (state) => {
      state.service = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServiceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServiceById.fulfilled, (state, action) => {
        state.loading = false;
        state.service = action.payload;
      })
      .addCase(fetchServiceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearServiceDetails } = serviceDetailsSlice.actions;
export default serviceDetailsSlice.reducer;
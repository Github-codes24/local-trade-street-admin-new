import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Environment variable se Base URL lena
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Async Thunk
export const fetchBannerById = createAsyncThunk(
  "bannerDetails/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/admin/bannermanagement/getbyid/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch"
      );
    }
  }
);

const bannerDetailsSlice = createSlice({
  name: "bannerDetails",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetBannerDetails: (state) => {
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBannerById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBannerById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchBannerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetBannerDetails } = bannerDetailsSlice.actions;
export default bannerDetailsSlice.reducer;
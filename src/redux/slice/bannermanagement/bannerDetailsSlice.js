import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSystemBannerById } from "../../../services/bannerService";

export const fetchBannerById = createAsyncThunk(
  "bannerDetails/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getSystemBannerById(id);
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch",
      );
    }
  },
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
        state.error = null;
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

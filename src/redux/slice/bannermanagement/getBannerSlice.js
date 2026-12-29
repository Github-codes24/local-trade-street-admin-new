import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getSystemBanners } from "../../../services/bannerService";

export const fetchAllBanners = createAsyncThunk(
  "banners/fetchAll",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      return await getSystemBanners({ page, limit });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch banners",
      );
    }
  },
);

const bannerListSlice = createSlice({
  name: "bannerList",
  initialState: {
    banners: [],
    loading: false,
    error: null,
    pagination: {
      total: 0,
      totalPages: 1,
      currentPage: 1,
    },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllBanners.fulfilled, (state, action) => {
        state.loading = false;
        const list = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.banners = list;
        state.pagination.total = action.payload?.total ?? list.length;
        state.pagination.totalPages = action.payload?.totalPages || 1;
        state.pagination.currentPage = action.payload?.page || 1;
      })
      .addCase(fetchAllBanners.rejected, (state, action) => {
        state.loading = false;
        state.banners = [];
        state.error = action.payload;
      });
  },
});

export default bannerListSlice.reducer;

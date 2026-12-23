import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const fetchAllBanners = createAsyncThunk(
  "banners/fetchAll",
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/admin/bannermanagement/getallview?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch",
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
      })
      .addCase(fetchAllBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload.data;
        state.pagination.total =
          action.payload.total || action.payload.data.length;
        state.pagination.totalPages = action.payload.totalPages || 1;
        state.pagination.currentPage = action.payload.page || 1;
      })
      .addCase(fetchAllBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bannerListSlice.reducer;

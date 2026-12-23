import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/telecaller`;

export const gettelecaller = createAsyncThunk(
  "telecaller/gettelecaller",
  async ({ page = 1, limit = 10, search = "", status = "" } = {}, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const params = { page, limit, search };
      if (status) params.status = status;
      const response = await axios.get(
        `${BASE_URL}/getall-telecaller`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params,
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch");
    }
  }
);

const getCallerSlice = createSlice({
  name: "gettelecaller",
  initialState: {
    telecallers: [],
    loading: false,
    error: null,
    pagination: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(gettelecaller.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(gettelecaller.fulfilled, (state, action) => {
        state.loading = false;
        state.telecallers = action.payload.data || [];
        const total = action.payload.total ?? action.payload.totalCount ?? action.payload.count ?? action.payload.totalCallers;
        const totalPages = action.payload.totalPages ?? action.payload.pages ?? action.payload.totalpages;
        state.pagination = action.payload.pagination || (total !== undefined ? {
          total,
          totalPages,
          currentPage: action.payload.page,
          limit: action.payload.limit
        } : null);
      })
      .addCase(gettelecaller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default getCallerSlice.reducer;
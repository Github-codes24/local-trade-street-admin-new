import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/keywordmanagement`;

// ── Fetch Keyword By ID Thunk ─────────────────────────────────────────────────
export const fetchKeywordById = createAsyncThunk(
  "keywordDetail/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/get/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data?.data || response.data?.keyword || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch keyword"
      );
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────
const getKeywordByIdSlice = createSlice({
  name: "keywordDetail",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetKeywordDetail: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchKeywordById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.data = null;
      })
      .addCase(fetchKeywordById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchKeywordById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetKeywordDetail } = getKeywordByIdSlice.actions;
export default getKeywordByIdSlice.reducer;
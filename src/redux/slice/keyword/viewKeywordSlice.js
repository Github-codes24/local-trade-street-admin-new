import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getKeywordById } from "../../../services/keywordService";

// ── Fetch Keyword By ID Thunk ─────────────────────────────────────────────────
export const fetchKeywordById = createAsyncThunk(
  "keywordDetail/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getKeywordById(id);
      return response?.data || response?.keyword || response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch keyword",
      );
    }
  },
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

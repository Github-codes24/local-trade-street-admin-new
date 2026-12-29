import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getTelecallers } from "../../../services/telecallerService";

export const gettelecaller = createAsyncThunk(
  "telecaller/gettelecaller",
  async ({ page = 1, limit = 10, search = "", status = "" } = {}, { rejectWithValue }) => {
    try {
      return await getTelecallers({ page, limit, search, status });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch telecallers"
      );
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
        const payload = action.payload || {};
        state.telecallers = Array.isArray(payload.data) ? payload.data : [];
        const total =
          payload.total ??
          payload.totalCount ??
          payload.count ??
          payload.totalCallers;
        const totalPages =
          payload.totalPages ?? payload.pages ?? payload.totalpages;
        state.pagination =
          payload.pagination ||
          (total !== undefined
            ? {
                total,
                totalPages,
                currentPage: payload.page,
                limit: payload.limit,
              }
            : null);
      })
      .addCase(gettelecaller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch telecallers";
      });
  },
});

export default getCallerSlice.reducer;

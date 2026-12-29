import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateKeyword as updateKeywordRequest } from "../../../services/keywordService";

// ── Update Keyword Thunk ───────────────────────────────────────────────────────
export const updateKeyword = createAsyncThunk(
  "editKeyword/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await updateKeywordRequest(id, payload);
      toast.success(response?.message || "Keyword updated successfully");
      return response;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update keyword";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// ── Slice ─────────────────────────────────────────────────────────────────────
const editKeywordSlice = createSlice({
  name: "editKeyword",
  initialState: {
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    resetEditKeyword: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateKeyword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateKeyword.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateKeyword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetEditKeyword } = editKeywordSlice.actions;
export default editKeywordSlice.reducer;

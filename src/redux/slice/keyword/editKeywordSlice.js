import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/keywordmanagement`;

// ── Update Keyword Thunk ───────────────────────────────────────────────────────
export const updateKeyword = createAsyncThunk(
  "editKeyword/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${BASE_URL}/update/${id}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Keyword updated successfully");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update keyword";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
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
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createKeyword } from "../../../services/keywordService";

export const createServiceKeyword = createAsyncThunk(
  "keywords/createServiceKeyword",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await createKeyword(payload);
      toast.success(response?.message || "Keyword created successfully!");
      return response;
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        error.message ||
        "Failed to create keyword";
      toast.error(errorMsg);
      return rejectWithValue(errorMsg);
    }
  },
);

const keywordSlice = createSlice({
  name: "keywords",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetStatus: (state) => {
      state.success = false;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createServiceKeyword.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createServiceKeyword.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createServiceKeyword.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetStatus } = keywordSlice.actions;
export default keywordSlice.reducer;

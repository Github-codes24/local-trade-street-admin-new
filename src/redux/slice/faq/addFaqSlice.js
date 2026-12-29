import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createFaq as createFaqRequest } from "../../../services/faqService";

export const createFaq = createAsyncThunk(
  "faq/createFaq",
  async (faqData, { rejectWithValue }) => {
    try {
      return await createFaqRequest(faqData);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || "Failed to add FAQ";
      return rejectWithValue(errorMessage);
    }
  },
);

const faqSlice = createSlice({
  name: "faq",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetFaqState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createFaq.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createFaq.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createFaq.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { resetFaqState } = faqSlice.actions;
export default faqSlice.reducer;

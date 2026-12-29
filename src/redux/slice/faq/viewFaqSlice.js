import {
  createAction,
  createReducer,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import { getFaqById } from "../../../services/faqService";

export const fetchFaqById = createAsyncThunk(
  "faq/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      return await getFaqById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch FAQ details",
      );
    }
  },
);

export const clearViewFaq = createAction("faq/clearView");

const initialState = {
  faqData: null,
  loading: false,
  error: null,
};

const viewFaqReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchFaqById.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchFaqById.fulfilled, (state, action) => {
      state.loading = false;
      state.faqData = action.payload?.data || null;
    })
    .addCase(fetchFaqById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })
    .addCase(clearViewFaq, (state) => {
      state.faqData = null;
      state.error = null;
    });
});

export default viewFaqReducer;

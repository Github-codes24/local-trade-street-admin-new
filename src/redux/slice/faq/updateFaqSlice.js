import {
  createAction,
  createReducer,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import {
  getFaqById,
  updateFaq as updateFaqRequest,
} from "../../../services/faqService";

export const fetchFaqDetails = createAsyncThunk(
  "faq/fetchDetails",
  async (id, { rejectWithValue }) => {
    try {
      return await getFaqById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch details",
      );
    }
  },
);

export const updateFaq = createAsyncThunk(
  "faq/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      return await updateFaqRequest(id, formData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Update failed",
      );
    }
  },
);

export const clearUpdateState = createAction("faq/clearUpdateState");

const initialState = {
  faq: null,
  fetchLoading: false,
  updateLoading: false,
  error: null,
};

const updateFaqReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchFaqDetails.pending, (state) => {
      state.fetchLoading = true;
      state.error = null;
    })
    .addCase(fetchFaqDetails.fulfilled, (state, action) => {
      state.fetchLoading = false;
      state.faq = action.payload?.data || null;
    })
    .addCase(fetchFaqDetails.rejected, (state, action) => {
      state.fetchLoading = false;
      state.error = action.payload;
    })
    .addCase(updateFaq.pending, (state) => {
      state.updateLoading = true;
      state.error = null;
    })
    .addCase(updateFaq.fulfilled, (state) => {
      state.updateLoading = false;
    })
    .addCase(updateFaq.rejected, (state, action) => {
      state.updateLoading = false;
      state.error = action.payload;
    })
    .addCase(clearUpdateState, (state) => {
      state.faq = null;
      state.error = null;
    });
});

export default updateFaqReducer;

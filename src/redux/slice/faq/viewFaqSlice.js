import {
  createAction,
  createReducer,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/admin/faq`;

// Token setup from localStorage
const getAuthConfig = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

// --- Async Thunk to Get FAQ by ID ---
export const fetchFaqById = createAsyncThunk(
  "faq/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_URL}/getbyId/${id}`,
        getAuthConfig(),
      );
      return response.data; // Expected: { success: true, data: { ... } }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch FAQ details",
      );
    }
  },
);

// --- Action to Clear State (Cleanup) ---
export const clearViewFaq = createAction("faq/clearView");

const initialState = {
  faqData: null,
  loading: false,
  error: null,
};

// --- The Reducer ---
const viewFaqReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchFaqById.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchFaqById.fulfilled, (state, action) => {
      state.loading = false;
      state.faqData = action.payload.data;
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

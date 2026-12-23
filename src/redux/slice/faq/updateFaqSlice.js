import {
  createAction,
  createReducer,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/admin/faq`;

const getAuthConfig = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

// --- Thunks ---

// 1. Fetch data for Edit Form
export const fetchFaqDetails = createAsyncThunk(
  "faq/fetchDetails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_URL}/getbyId/${id}`,
        getAuthConfig(),
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch details",
      );
    }
  },
);

// 2. Update FAQ
export const updateFaq = createAsyncThunk(
  "faq/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_URL}/update/${id}`,
        formData,
        getAuthConfig(),
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Update failed");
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
    // Fetch Cases
    .addCase(fetchFaqDetails.pending, (state) => {
      state.fetchLoading = true;
      state.error = null;
    })
    .addCase(fetchFaqDetails.fulfilled, (state, action) => {
      state.fetchLoading = false;
      state.faq = action.payload.data;
    })
    .addCase(fetchFaqDetails.rejected, (state, action) => {
      state.fetchLoading = false;
      state.error = action.payload;
    })
    // Update Cases
    .addCase(updateFaq.pending, (state) => {
      state.updateLoading = true;
      state.error = null; // Purana error clear karne ke liye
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

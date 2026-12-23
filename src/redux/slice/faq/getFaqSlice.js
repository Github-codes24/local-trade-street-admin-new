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

export const fetchAllFaqs = createAsyncThunk(
  "faq/fetchAll",
  async (params = 1, { rejectWithValue }) => {
    try {
      let queryParams = "";
      if (typeof params === "object" && params !== null) {
        const {
          page = 1,
          limit = 10,
          status = "",
          audience = "",
          category = "",
          search = "",
        } = params;
        const q = new URLSearchParams();
        q.append("page", page);
        q.append("limit", limit);
        if (status && status !== "all") q.append("status", status);
        if (audience && audience !== "all") q.append("audience", audience);
        if (category && category !== "all" && category !== "All Categories") q.append("category", category);
        if (search && search.trim()) q.append("search", search.trim());
        queryParams = q.toString();
      } else {
        queryParams = `page=${params}&limit=10`;
      }

      const response = await axios.get(
        `${API_URL}/getall?${queryParams}`,
        getAuthConfig(),
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Fetch failed");
    }
  },
);

export const deleteFaq = createAsyncThunk(
  "faq/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/delete/${id}`, getAuthConfig());
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Delete failed");
    }
  },
);

export const toggleFaqStatus = createAsyncThunk(
  "faq/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${API_URL}/status/${id}`,
        {},
        getAuthConfig(),
      );
      // Backend se "active"/"inactive" status aa raha hai
      return { id, status: response.data.data.status };
    } catch (error) {
      return rejectWithValue({
        id,
        error: error.response?.data?.message || "Status update failed",
      });
    }
  },
);

export const resetFaqState = createAction("faq/resetState");

const initialState = {
  data: [],
  pagination: { currentPage: 1, totalPages: 1, totalRecords: 0 },
  loading: false,
  deleteLoading: false,
  error: null,
};

const getFaqReducer = createReducer(initialState, (builder) => {
  builder
    // Fetch All
    .addCase(fetchAllFaqs.pending, (state) => {
      state.loading = true;
    })
    .addCase(fetchAllFaqs.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload.data;
      state.pagination = action.payload.pagination;
    })
    .addCase(fetchAllFaqs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })

    // Delete
    .addCase(deleteFaq.pending, (state) => {
      state.deleteLoading = true;
    })
    .addCase(deleteFaq.fulfilled, (state, action) => {
      state.deleteLoading = false;
      state.data = state.data.filter((faq) => faq._id !== action.payload);
    })
    .addCase(deleteFaq.rejected, (state) => {
      state.deleteLoading = false;
    })

    // ✅ Toggle Status - Optimistic UI Update (Pehle hi change kar dena)
    .addCase(toggleFaqStatus.pending, (state, action) => {
      const index = state.data.findIndex((faq) => faq._id === action.meta.arg);
      if (index !== -1) {
        state.data[index].status =
          state.data[index].status === "active" ? "inactive" : "active";
      }
    })
    .addCase(toggleFaqStatus.fulfilled, (state, action) => {
      const index = state.data.findIndex(
        (faq) => faq._id === action.payload.id,
      );
      if (index !== -1) {
        state.data[index].status = action.payload.status;
      }
    })
    .addCase(toggleFaqStatus.rejected, (state, action) => {
      // Agar error aaye toh wapas purane state par le jao
      const index = state.data.findIndex(
        (faq) => faq._id === action.payload?.id,
      );
      if (index !== -1) {
        state.data[index].status =
          state.data[index].status === "active" ? "inactive" : "active";
      }
    })

    // Reset
    .addCase(resetFaqState, () => initialState);
});

export default getFaqReducer;

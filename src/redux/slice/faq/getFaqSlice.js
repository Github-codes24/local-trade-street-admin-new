import {
  createAction,
  createReducer,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import {
  getFaqs,
  deleteFaq as deleteFaqRequest,
  toggleFaqStatus as toggleFaqStatusRequest,
} from "../../../services/faqService";

export const fetchAllFaqs = createAsyncThunk(
  "faq/fetchAll",
  async (params = 1, { rejectWithValue }) => {
    try {
      let query = { page: 1, limit: 10 };
      if (typeof params === "object" && params !== null) {
        const {
          page = 1,
          limit = 10,
          status = "",
          audience = "",
          category = "",
          search = "",
        } = params;
        query = { page, limit };
        if (status && status !== "all") query.status = status;
        if (audience && audience !== "all") query.audience = audience;
        if (category && category !== "all" && category !== "All Categories") {
          query.category = category;
        }
        if (search && search.trim()) query.search = search.trim();
      } else {
        query = { page: params, limit: 10 };
      }

      return await getFaqs(query);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Fetch failed",
      );
    }
  },
);

export const deleteFaq = createAsyncThunk(
  "faq/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteFaqRequest(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Delete failed",
      );
    }
  },
);

export const toggleFaqStatus = createAsyncThunk(
  "faq/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const response = await toggleFaqStatusRequest(id);
      return { id, status: response?.data?.status };
    } catch (error) {
      return rejectWithValue({
        id,
        error:
          error.response?.data?.message ||
          error.message ||
          "Status update failed",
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
    .addCase(fetchAllFaqs.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchAllFaqs.fulfilled, (state, action) => {
      state.loading = false;
      state.data = Array.isArray(action.payload?.data)
        ? action.payload.data
        : [];
      state.pagination = action.payload?.pagination || state.pagination;
    })
    .addCase(fetchAllFaqs.rejected, (state, action) => {
      state.loading = false;
      state.data = [];
      state.error = action.payload;
    })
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
    // Confirmed status update only (preserves previous status on failure)
    .addCase(toggleFaqStatus.fulfilled, (state, action) => {
      if (!action.payload?.status) return;
      const index = state.data.findIndex(
        (faq) => faq._id === action.payload.id,
      );
      if (index !== -1) {
        state.data[index].status = action.payload.status;
      }
    })
    .addCase(resetFaqState, () => initialState);
});

export default getFaqReducer;

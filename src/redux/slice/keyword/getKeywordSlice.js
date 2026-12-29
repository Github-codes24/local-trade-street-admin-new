import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getKeywords,
  deleteKeyword as deleteKeywordRequest,
  toggleKeywordStatus as toggleKeywordStatusRequest,
} from "../../../services/keywordService";

// 1. Fetch Keywords with Pagination & Search
export const fetchKeywords = createAsyncThunk(
  "keywords/fetchAll",
  async ({ page = 1, limit = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      return await getKeywords({ page, limit, search });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch",
      );
    }
  },
);

export const deleteKeyword = createAsyncThunk(
  "keywords/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteKeywordRequest(id);
      toast.success("Keyword deleted successfully");
      return id;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete keyword";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

export const toggleKeywordStatus = createAsyncThunk(
  "keywords/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const response = await toggleKeywordStatusRequest(id);
      toast.success(response?.message || "Status updated");
      return response?.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update status";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const keywordManagementSlice = createSlice({
  name: "keywordManagement",
  initialState: {
    data: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalRecords: 0,
      limit: 10,
    },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchKeywords.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchKeywords.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload?.data || [];
        state.pagination = {
          currentPage: action.payload?.page || 1,
          totalPages: action.payload?.totalPages || 1,
          totalRecords: action.payload?.totalRecords || 0,
          limit: action.payload?.limit || 10,
        };
      })
      .addCase(fetchKeywords.rejected, (state, action) => {
        state.loading = false;
        state.data = [];
        state.error = action.payload;
      })
      .addCase(deleteKeyword.fulfilled, (state, action) => {
        state.data = state.data.filter((item) => item._id !== action.payload);
        state.pagination.totalRecords = Math.max(
          0,
          (state.pagination.totalRecords || 0) - 1,
        );
      })
      .addCase(toggleKeywordStatus.fulfilled, (state, action) => {
        if (!action.payload?._id) return;
        const index = state.data.findIndex(
          (item) => item._id === action.payload._id,
        );
        if (index !== -1) state.data[index].status = action.payload.status;
      });
  },
});

export default keywordManagementSlice.reducer;

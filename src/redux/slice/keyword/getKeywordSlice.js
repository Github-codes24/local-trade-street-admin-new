import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/keywordmanagement`;

// 1. Fetch Keywords with Pagination & Search
export const fetchKeywords = createAsyncThunk(
  "keywords/fetchAll",
  async ({ page = 1, limit = 10, search = "" }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      // Adjusting URL to include query params for server-side handling
      const response = await axios.get(`${BASE_URL}/get-all`, {
        params: { page, limit, search },
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data; // Expected: { data: [], totalPages: 5, totalRecords: 43, ... }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch",
      );
    }
  },
);

export const deleteKeyword = createAsyncThunk(
  "keywords/delete",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${BASE_URL}/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Keyword deleted successfully");
      return id;
    } catch (error) {
      toast.error("Failed to delete keyword");
      return rejectWithValue(error.response?.data?.message);
    }
  },
);

export const toggleKeywordStatus = createAsyncThunk(
  "keywords/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${BASE_URL}/status/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success(response.data?.message || "Status updated");
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
      return rejectWithValue(error.response?.data?.message);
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
      })
      .addCase(fetchKeywords.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data || [];
        state.pagination = {
          currentPage: action.payload.page || 1,
          totalPages: action.payload.totalPages || 1,
          totalRecords: action.payload.totalRecords || 0,
          limit: action.payload.limit || 10,
        };
      })
      .addCase(fetchKeywords.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteKeyword.fulfilled, (state, action) => {
        state.data = state.data.filter((item) => item._id !== action.payload);
        state.pagination.totalRecords -= 1;
      })
      .addCase(toggleKeywordStatus.fulfilled, (state, action) => {
        const index = state.data.findIndex(
          (item) => item._id === action.payload._id,
        );
        if (index !== -1) state.data[index].status = action.payload.status;
      });
  },
});

export default keywordManagementSlice.reducer;

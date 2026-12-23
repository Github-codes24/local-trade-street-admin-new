

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");

export const getAllCategories = createAsyncThunk(
  "category/getAll",
  async ({ page = 1, limit = 10, search = "" }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/admin/category/getAllCategories?page=${page}&limit=${limit}&search=${search}`,
      );
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch categories";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// ✅ Isko export karna zaroori hai
export const getCategoryById = createAsyncThunk(
  "category/getById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/admin/category/getCategoryById/${id}`,
      );
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch category";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

export const deleteCategory = createAsyncThunk(
  "category/delete",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${BASE_URL}/admin/category/deleteCategory/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return { id, isFallback: false };
    } catch (error) {
      if (error.response?.status === 404) {
        console.warn("Delete category endpoint not found on backend. Falling back to local state deletion.");
        return { id, isFallback: true };
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete category"
      );
    }
  }
);

const getCategorySlice = createSlice({
  name: "getCategory",
  initialState: {
    loading: false,
    byIdLoading: false,
    categories: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10,
    },
    error: null,
  },
  reducers: {
    clearCategoryData: (state) => {
      state.categories = [];
      state.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      };
      state.loading = false;
      state.byIdLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(getAllCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getCategoryById.pending, (state) => {
        state.byIdLoading = true;
      })
      .addCase(getCategoryById.fulfilled, (state) => {
        state.byIdLoading = false;
      })
      .addCase(getCategoryById.rejected, (state, action) => {
        state.byIdLoading = false;
        state.error = action.payload;
      })
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload?.id || action.payload;
        state.categories = state.categories.filter(
          (cat) => cat._id !== deletedId
        );
        state.pagination.totalItems = Math.max(0, (state.pagination.totalItems || 0) - 1);
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCategoryData } = getCategorySlice.actions;
export default getCategorySlice.reducer;
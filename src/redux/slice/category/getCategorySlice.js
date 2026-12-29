import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getCategories,
  getCategoryById as getCategoryByIdRequest,
  deleteCategory as deleteCategoryRequest,
} from "../../../services/categoryService";

export const getAllCategories = createAsyncThunk(
  "category/getAll",
  async ({ page = 1, limit = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      return await getCategories({ page, limit, search });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch categories";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

export const getCategoryById = createAsyncThunk(
  "category/getById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getCategoryByIdRequest(id);
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch category";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

export const deleteCategory = createAsyncThunk(
  "category/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteCategoryRequest(id);
      return { id };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete category",
      );
    }
  },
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
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(getAllCategories.rejected, (state, action) => {
        state.loading = false;
        state.categories = [];
        state.error = action.payload;
      })
      .addCase(getCategoryById.pending, (state) => {
        state.byIdLoading = true;
        state.error = null;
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
          (cat) => cat._id !== deletedId,
        );
        state.pagination.totalItems = Math.max(
          0,
          (state.pagination.totalItems || 0) - 1,
        );
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCategoryData } = getCategorySlice.actions;
export default getCategorySlice.reducer;

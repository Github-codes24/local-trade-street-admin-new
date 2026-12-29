import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getSubCategories,
  deleteSubCategory as deleteSubCategoryRequest,
} from "../../../services/categoryService";

const isCanceledError = (error, signal) =>
  error?.code === "ERR_CANCELED" ||
  error?.name === "CanceledError" ||
  signal?.aborted;

export const getAllSubCategories = createAsyncThunk(
  "getSubCategory/getAll",
  async (
    { page = 1, limit = 10, search = "", categoryName = "" } = {},
    { signal, rejectWithValue },
  ) => {
    try {
      const params = { page, limit };
      if (search) params.search = search;
      if (categoryName) params.categoryName = categoryName;

      const data = await getSubCategories(params, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return data;
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch sub-categories";
      return rejectWithValue(message);
    }
  },
);

export const deleteSubCategory = createAsyncThunk(
  "getSubCategory/delete",
  async (id, { signal, rejectWithValue }) => {
    try {
      await deleteSubCategoryRequest(id, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return { id };
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete sub-category",
      );
    }
  },
);

const getSubCategorySlice = createSlice({
  name: "getSubCategory",
  initialState: {
    subCategories: [],
    loading: false,
    error: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllSubCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllSubCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.subCategories = action.payload?.data || [];
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(getAllSubCategories.rejected, (state, action) => {
        state.loading = false;
        if (action.payload !== "canceled") {
          state.error = action.payload;
          state.subCategories = [];
        }
      })
      .addCase(deleteSubCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteSubCategory.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload?.id || action.payload;
        state.subCategories = state.subCategories.filter(
          (sub) => sub._id !== deletedId,
        );
        state.pagination.totalItems = Math.max(
          0,
          (state.pagination.totalItems || 0) - 1,
        );
      })
      .addCase(deleteSubCategory.rejected, (state, action) => {
        state.loading = false;
        if (action.payload !== "canceled") {
          state.error = action.payload;
        }
      });
  },
});

export const { clearError } = getSubCategorySlice.actions;
export default getSubCategorySlice.reducer;

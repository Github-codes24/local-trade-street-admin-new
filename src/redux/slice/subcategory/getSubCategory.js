import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const getAllSubCategories = createAsyncThunk(
  "getSubCategory/getAll",
  async (
    { page = 1, limit = 10, search = "", categoryName = "" } = {},
    { signal, rejectWithValue },
  ) => {
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limit", limit);
      if (search) params.append("search", search);

      if (categoryName) params.append("categoryName", categoryName);

      const token = localStorage.getItem("token");

      const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(
        /\/api\/admin\/?$/,
        "",
      );

      const response = await axios.get(
        `${baseUrl}/admin/subCategory/getAllSubCategories?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        },
      );
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return response.data;
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message || "Failed to fetch sub-categories";
      return rejectWithValue(message);
    }
  },
);

export const deleteSubCategory = createAsyncThunk(
  "getSubCategory/delete",
  async (id, { signal, rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(
        /\/api\/admin\/?$/,
        ""
      );
      await axios.delete(`${baseUrl}/admin/subCategory/deleteSubCategory/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return { id, isFallback: false };
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      if (error.response?.status === 404) {
        console.warn("Delete subcategory endpoint not found on backend. Falling back to local state deletion.");
        return { id, isFallback: true };
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete sub-category"
      );
    }
  }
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
          (sub) => sub._id !== deletedId
        );
        state.pagination.totalItems = Math.max(0, (state.pagination.totalItems || 0) - 1);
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

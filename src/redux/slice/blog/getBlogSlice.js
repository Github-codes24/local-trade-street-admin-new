import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getBlogs,
  deleteBlog as deleteBlogRequest,
} from "../../../services/blogService";

export const fetchBlogs = createAsyncThunk(
  "getblog/fetchBlogs",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      return await getBlogs({ page, limit });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch blogs",
      );
    }
  },
);

export const deleteBlog = createAsyncThunk(
  "getblog/deleteBlog",
  async (id, { rejectWithValue }) => {
    try {
      await deleteBlogRequest(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete blog",
      );
    }
  },
);

const getBlogSlice = createSlice({
  name: "getblog",
  initialState: {
    blogs: [],
    loading: false,
    deleteLoading: false,
    error: null,
    total: 0,
    page: 1,
    limit: 10,
  },
  reducers: {
    setPage(state, action) {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.total = action.payload?.total ?? state.blogs.length;
        state.page = action.payload?.page || state.page;
        state.limit = action.payload?.limit || state.limit;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.blogs = [];
        state.error = action.payload;
      })
      .addCase(deleteBlog.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.blogs = state.blogs.filter((b) => b._id !== action.payload);
        state.total = Math.max(0, state.total - 1);
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setPage } = getBlogSlice.actions;
export default getBlogSlice.reducer;

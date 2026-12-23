import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Environment variable ka use karte hue BASE_URL set kiya gaya hai
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getToken = () => localStorage.getItem("token");

export const fetchBlogs = createAsyncThunk(
  "getblog/fetchBlogs",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      // BASE_URL (/api/admin) + /blog/getallblog
      const response = await axios.get(`${BASE_URL}/admin/blog/getallblog`, {
        params: { page, limit },
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch blogs",
      );
    }
  },
);

export const deleteBlog = createAsyncThunk(
  "getblog/deleteBlog",
  async (id, { rejectWithValue }) => {
    try {
      // BASE_URL (/api/admin) + /blog/delete/:id
      await axios.delete(`${BASE_URL}/admin/blog/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete blog",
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
        state.blogs = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteBlog.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.blogs = state.blogs.filter((b) => b._id !== action.payload);
        state.total = state.total - 1;
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setPage } = getBlogSlice.actions;
export default getBlogSlice.reducer;
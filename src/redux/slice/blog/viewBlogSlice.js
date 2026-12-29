import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBlogById } from "../../../services/blogService";

export const fetchBlogById = createAsyncThunk(
  "blogDetail/fetchBlogById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getBlogById(id);
      const resData = response?.data;
      if (Array.isArray(resData)) {
        return resData.find((b) => b._id === id) || resData[0] || null;
      }
      return resData || null;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch blog",
      );
    }
  },
);

const blogDetailSlice = createSlice({
  name: "blogDetail",
  initialState: {
    selectedBlog: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetBlogDetail: (state) => {
      state.selectedBlog = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedBlog = null;
      })
      .addCase(fetchBlogById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBlog = action.payload;
      })
      .addCase(fetchBlogById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetBlogDetail } = blogDetailSlice.actions;
export default blogDetailSlice.reducer;

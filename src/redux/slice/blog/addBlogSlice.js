import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createBlog as createBlogRequest } from "../../../services/blogService";

export const createBlog = createAsyncThunk(
  "blog/createBlog",
  async (formData, { rejectWithValue }) => {
    try {
      return await createBlogRequest(formData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Blog creation failed",
      );
    }
  },
);

const blogSlice = createSlice({
  name: "blog",
  initialState: {
    blogs: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearBlogState: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.data) {
          state.blogs.push(action.payload.data);
        }
        state.successMessage =
          action.payload?.message || "Blog created successfully";
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearBlogState } = blogSlice.actions;
export default blogSlice.reducer;

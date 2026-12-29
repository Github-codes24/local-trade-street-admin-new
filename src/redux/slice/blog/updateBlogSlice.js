import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { updateBlog as updateBlogRequest } from "../../../services/blogService";

export const updateBlog = createAsyncThunk(
  "editBlog/updateBlog",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      return await updateBlogRequest(id, formData);
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update blog.",
      );
    }
  },
);

const editBlogSlice = createSlice({
  name: "editBlog",
  initialState: {
    updateLoading: false,
    updateError: null,
    updateSuccess: false,
  },
  reducers: {
    resetEditBlog: (state) => {
      state.updateLoading = false;
      state.updateError = null;
      state.updateSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateBlog.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
        state.updateSuccess = false;
      })
      .addCase(updateBlog.fulfilled, (state) => {
        state.updateLoading = false;
        state.updateSuccess = true;
      })
      .addCase(updateBlog.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload;
        state.updateSuccess = false;
      });
  },
});

export const { resetEditBlog } = editBlogSlice.actions;
export default editBlogSlice.reducer;

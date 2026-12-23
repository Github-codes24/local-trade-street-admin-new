// redux/slice/blog/editBlogSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Environment variable ka use karte hue BASE_URL set kiya gaya hai
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const updateBlog = createAsyncThunk(
  "editBlog/updateBlog",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      // BASE_URL (/api/admin) + /blog/update/${id}
      const response = await axios.put(`${BASE_URL}/admin/blog/update/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update blog."
      );
    }
  }
);

// ── Slice ──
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
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const fetchBlogById = createAsyncThunk(
  "blogDetail/fetchBlogById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      // BASE_URL (/api/admin) + /blog/getbyId/${id}
      const response = await axios.get(`${BASE_URL}/admin/blog/getbyId/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // API ek object deta hai ya array — dono handle karo
      const resData = response.data?.data;

      if (Array.isArray(resData)) {
        // Agar array hai to id se match karo
        return resData.find((b) => b._id === id) || resData[0] || null;
      } else {
        // Directly object hai
        return resData || null;
      }

    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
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
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "");

export const createCategory = createAsyncThunk(
  "category/createCategory",
  async (formData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const response = await axios.post(
        `${BASE_URL}/admin/category/createCategory`,
        formData,
        { headers }
      );
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to create category. Please try again.";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const addCategorySlice = createSlice({
  name: "addCategory",
  initialState: {
    loading: false,
    success: false,
    error: null,
    categoryData: null,
  },
  reducers: {
    resetCategoryState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.categoryData = action.payload.data;
        toast.success(action.payload.message || "Category added successfully!");
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetCategoryState } = addCategorySlice.actions;
export default addCategorySlice.reducer;
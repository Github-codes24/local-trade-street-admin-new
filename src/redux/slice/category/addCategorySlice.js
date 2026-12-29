import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createCategory as createCategoryRequest } from "../../../services/categoryService";

export const createCategory = createAsyncThunk(
  "category/createCategory",
  async (formData, { rejectWithValue }) => {
    try {
      return await createCategoryRequest(formData);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to create category. Please try again.";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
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
        state.categoryData = action.payload?.data || null;
        toast.success(
          action.payload?.message || "Category added successfully!",
        );
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetCategoryState } = addCategorySlice.actions;
export default addCategorySlice.reducer;

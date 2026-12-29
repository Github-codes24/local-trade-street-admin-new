import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createSubCategory as createSubCategoryRequest } from "../../../services/categoryService";

const isCanceledError = (error, signal) =>
  error?.code === "ERR_CANCELED" ||
  error?.name === "CanceledError" ||
  signal?.aborted;

export const createSubCategory = createAsyncThunk(
  "createSubCategory/create",
  async (formData, { signal, rejectWithValue }) => {
    try {
      const data = await createSubCategoryRequest(formData, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      toast.success(data?.message || "Sub-category created successfully!");
      return data;
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create sub-category";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const createSubCategorySlice = createSlice({
  name: "createSubCategory",
  initialState: {
    creating: false,
    createSuccess: false,
    createError: null,
    createdSubCategory: null,
  },
  reducers: {
    resetCreateState: (state) => {
      state.creating = false;
      state.createSuccess = false;
      state.createError = null;
      state.createdSubCategory = null;
    },
    clearError: (state) => {
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createSubCategory.pending, (state) => {
        state.creating = true;
        state.createSuccess = false;
        state.createError = null;
      })
      .addCase(createSubCategory.fulfilled, (state, action) => {
        state.creating = false;
        state.createSuccess = true;
        state.createdSubCategory = action.payload?.data || null;
      })
      .addCase(createSubCategory.rejected, (state, action) => {
        state.creating = false;
        if (action.payload !== "canceled") {
          state.createError = action.payload;
        }
      });
  },
});

export const { resetCreateState, clearError } = createSubCategorySlice.actions;
export default createSubCategorySlice.reducer;

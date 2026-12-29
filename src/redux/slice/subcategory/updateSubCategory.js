import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateSubCategory as updateSubCategoryRequest } from "../../../services/categoryService";

const isCanceledError = (error, signal) =>
  error?.code === "ERR_CANCELED" ||
  error?.name === "CanceledError" ||
  signal?.aborted;

export const updateSubCategory = createAsyncThunk(
  "updateSubCategory/update",
  async ({ id, formData }, { signal, rejectWithValue }) => {
    try {
      const data = await updateSubCategoryRequest(id, formData, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      toast.success(data?.message || "Sub-category updated successfully!");
      return data;
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update sub-category";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const updateSubCategorySlice = createSlice({
  name: "updateSubCategory",
  initialState: {
    updating: false,
    updateSuccess: false,
    updateError: null,
    updatedSubCategory: null,
  },
  reducers: {
    resetUpdateState: (state) => {
      state.updating = false;
      state.updateSuccess = false;
      state.updateError = null;
      state.updatedSubCategory = null;
    },
    clearError: (state) => {
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateSubCategory.pending, (state) => {
        state.updating = true;
        state.updateSuccess = false;
        state.updateError = null;
      })
      .addCase(updateSubCategory.fulfilled, (state, action) => {
        state.updating = false;
        state.updateSuccess = true;
        state.updatedSubCategory = action.payload?.data || null;
      })
      .addCase(updateSubCategory.rejected, (state, action) => {
        state.updating = false;
        if (action.payload !== "canceled") {
          state.updateError = action.payload;
        }
      });
  },
});

export const { resetUpdateState, clearError } = updateSubCategorySlice.actions;
export default updateSubCategorySlice.reducer;

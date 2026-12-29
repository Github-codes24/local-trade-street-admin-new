import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { toggleCategoryStatus as toggleCategoryStatusRequest } from "../../../services/categoryService";

export const toggleCategoryStatus = createAsyncThunk(
  "category/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      return await toggleCategoryStatusRequest(id);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update status";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const updateStatusSlice = createSlice({
  name: "updateStatus",
  initialState: {
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(toggleCategoryStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleCategoryStatus.fulfilled, (state) => {
        state.loading = false;
        toast.success("Status updated successfully!", {
          autoClose: 1500,
          toastId: "category-status-toast",
        });
      })
      .addCase(toggleCategoryStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default updateStatusSlice.reducer;

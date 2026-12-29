import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { toggleSubCategoryStatus as toggleSubCategoryStatusRequest } from "../../../services/categoryService";

const isCanceledError = (error, signal) =>
  error?.code === "ERR_CANCELED" ||
  error?.name === "CanceledError" ||
  signal?.aborted;

export const toggleSubCategoryStatus = createAsyncThunk(
  "toggleSubCategoryStatus/toggle",
  async ({ id, name, isActive }, { signal, rejectWithValue }) => {
    try {
      const data = await toggleSubCategoryStatusRequest(id, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      const newStatusText = !isActive ? "Active" : "Inactive";
      const successMessage =
        data?.message || `"${name || "Sub-category"}" is now ${newStatusText}.`;
      toast.success(successMessage, { toastId: `subcat-status-${id}` });
      return {
        id,
        isActive: data?.data?.isActive ?? !isActive,
        message: successMessage,
      };
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update status";
      toast.error(message, { toastId: `subcat-status-${id}` });
      return rejectWithValue(message);
    }
  },
);

const toggleSubCategoryStatusSlice = createSlice({
  name: "toggleSubCategoryStatus",
  initialState: {
    toggling: false,
    toggleError: null,
  },
  reducers: {
    resetToggleState: (state) => {
      state.toggling = false;
      state.toggleError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(toggleSubCategoryStatus.pending, (state) => {
        state.toggling = true;
        state.toggleError = null;
      })
      .addCase(toggleSubCategoryStatus.fulfilled, (state) => {
        state.toggling = false;
      })
      .addCase(toggleSubCategoryStatus.rejected, (state, action) => {
        state.toggling = false;
        if (action.payload !== "canceled") {
          state.toggleError = action.payload;
        }
      });
  },
});

export const { resetToggleState } = toggleSubCategoryStatusSlice.actions;
export default toggleSubCategoryStatusSlice.reducer;

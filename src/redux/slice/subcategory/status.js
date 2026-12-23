import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "");

export const toggleSubCategoryStatus = createAsyncThunk(
  "toggleSubCategoryStatus/toggle",
  async ({ id, name, isActive }, { signal, rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${BASE_URL}/admin/subCategory/toggleSubCategoryStatus/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          signal,
        }
      );
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      const newStatusText = !isActive ? "Active" : "Inactive";
      const successMessage =
        response.data?.message || `"${name || "Sub-category"}" is now ${newStatusText}.`;
      toast.success(successMessage, { toastId: `subcat-status-${id}` });
      return { id, isActive: response.data?.data?.isActive ?? !isActive, message: successMessage };
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      const message = error?.response?.data?.message || "Failed to update status";
      toast.error(message, { toastId: `subcat-status-${id}` });
      return rejectWithValue(message);
    }
  }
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
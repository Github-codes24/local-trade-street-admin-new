import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "");

// ─── Thunk ────────────────────────────────────────────────────────────────────
export const createSubCategory = createAsyncThunk(
  "createSubCategory/create",
  async (formData, { signal, rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${BASE_URL}/admin/subCategory/createSubCategory`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
          signal,
        },
      );
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      toast.success(
        response.data?.message || "Sub-category created successfully!",
      );
      return response.data;
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message || "Failed to create sub-category";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────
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

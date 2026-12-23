import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "");

export const updateSubCategory = createAsyncThunk(
  "updateSubCategory/update",
  async ({ id, formData }, { signal, rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${BASE_URL}/admin/subCategory/updateSubCategorybyId/${id}`,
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
        response.data?.message || "Sub-category updated successfully!",
      );
      return response.data;
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message || "Failed to update sub-category";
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

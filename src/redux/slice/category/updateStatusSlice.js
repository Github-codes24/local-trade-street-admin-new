import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const toggleCategoryStatus = createAsyncThunk(
  "category/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${BASE_URL}/admin/category/toggleCategoryStatus/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update status";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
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
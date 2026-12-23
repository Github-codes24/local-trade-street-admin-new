import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor/updateVendorService`;

// Async thunk to update service
export const updateVendorService = createAsyncThunk(
  "service/update",
  async ({ serviceId, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_URL}/${serviceId}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Sirf Success hone par toast dikhega
      toast.success("Service updated successfully!", {
        position: "top-right",
        autoClose: 3000,
      });

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Something went wrong";

      // Error hone par toast dikhega
      toast.error(message, {
        position: "top-right",
        autoClose: 3000,
      });

      return rejectWithValue(message);
    }
  },
);

const updateServiceSlice = createSlice({
  name: "updateService",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetUpdateState: (state) => {
      state.success = false;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateVendorService.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateVendorService.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateVendorService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { resetUpdateState } = updateServiceSlice.actions;
export default updateServiceSlice.reducer;
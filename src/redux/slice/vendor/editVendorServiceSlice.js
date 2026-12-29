import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateVendorServiceRecord } from "../../../services/vendorService";

export const updateVendorService = createAsyncThunk(
  "service/update",
  async ({ serviceId, formData }, { rejectWithValue }) => {
    try {
      const response = await updateVendorServiceRecord(serviceId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update service");
      }
      toast.success(response?.message || "Service updated successfully!");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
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

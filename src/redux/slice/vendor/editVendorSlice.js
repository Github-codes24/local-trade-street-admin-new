// updateVendorSlice.js — Redux Toolkit slice for updating a vendor
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateVendorRecord } from "../../../services/vendorService";

// ── Async Thunk ──
export const updateVendor = createAsyncThunk(
  "updateVendor/updateVendor",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await updateVendorRecord(id, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update service provider");
      }
      toast.success(response?.message || "Service provider updated successfully");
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

// ── Slice ──
const updateVendorSlice = createSlice({
  name: "updateVendor",
  initialState: {
    loading: false,
    success: false,
    error: null,
    updatedVendor: null,
  },
  reducers: {
    resetUpdateVendorState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.updatedVendor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateVendor.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.updatedVendor = action.payload.data;
      })
      .addCase(updateVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetUpdateVendorState } = updateVendorSlice.actions;
export default updateVendorSlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createVendorRecord } from "../../../services/vendorService";
// ── Async Thunk ──
export const createVendor = createAsyncThunk(
  "vendor/createVendor",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await createVendorRecord(formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to create service provider");
      }
      toast.success(response?.message || "Service provider created successfully");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// ── Slice ──
const vendorSlice = createSlice({
  name: "vendor",
  initialState: {
    loading: false,
    success: false,
    error: null,
    createdVendor: null,
  },
  reducers: {
    resetVendorState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.createdVendor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createVendor.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.createdVendor = action.payload.data;
      })
      .addCase(createVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetVendorState } = vendorSlice.actions;

export default vendorSlice.reducer;

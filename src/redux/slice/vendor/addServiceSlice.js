import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createVendorService } from "../../../services/vendorService";

export const addVendorService = createAsyncThunk(
  "vendorService/add",
  async ({ vendorId, formData }, { rejectWithValue }) => {
    try {
      const response = await createVendorService(vendorId, formData);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to add service");
      }
      toast.success(response?.message || "Service added successfully");
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to add service";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const addServiceSlice = createSlice({
  name: "addService",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetAddServiceState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addVendorService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addVendorService.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(addVendorService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetAddServiceState } = addServiceSlice.actions;
export default addServiceSlice.reducer;

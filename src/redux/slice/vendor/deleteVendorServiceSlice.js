import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { deleteVendorServiceRecord } from "../../../services/vendorService";

export const deleteService = createAsyncThunk(
  "service/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteVendorServiceRecord(id);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to delete service");
      }
      toast.success(response?.message || "Service Deleted Successfully");
      return id;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

const deleteSlice = createSlice({
  name: "deleteService",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetDeleteState: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteService.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = deleteSlice.actions;
export default deleteSlice.reducer;

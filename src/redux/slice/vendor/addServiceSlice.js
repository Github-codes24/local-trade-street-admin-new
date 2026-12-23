import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const addVendorService = createAsyncThunk(
  "vendorService/add",
  async ({ vendorId, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/admin/vendor/addVendorService/${vendorId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      toast.success(response.data.message || "Service added successfully");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to add service";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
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
      })
      .addCase(addVendorService.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(addVendorService.rejected, (state) => {
        state.loading = false;
        state.error = true;
      });
  },
});

export const { resetAddServiceState } = addServiceSlice.actions;
export default addServiceSlice.reducer;

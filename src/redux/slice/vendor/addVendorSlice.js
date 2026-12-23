import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api";

const getApiUrl = () => `${BASE_URL.replace(/\/admin$/, "")}/admin/vendor/create`;
// ── Async Thunk ──
export const createVendor = createAsyncThunk(
  "vendor/createVendor",
  async (formData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(getApiUrl(), formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type manually — axios sets multipart/form-data boundary automatically
        },
      });
      toast.success(response.data?.message || "Vendor created successfully!");
      return response.data;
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

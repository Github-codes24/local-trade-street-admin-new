// updateVendorSlice.js — Redux Toolkit slice for updating a vendor
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const getBaseUrl = () => {
  let base =
    import.meta.env.VITE_API_BASE_URL ||
    "https://e-talash-backend.onrender.com/api";
  base = base.replace(/\/+$/, "");
  if (base.endsWith("/admin")) {
    base = base.slice(0, -6);
  }
  return base;
};

const getVendorUrl = (endpoint) => {
  const base = getBaseUrl();
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  return `${base}/admin/${cleanEndpoint}`;
};

// ── Async Thunk ──
export const updateVendor = createAsyncThunk(
  "updateVendor/updateVendor",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(getVendorUrl(`vendor/update/${id}`), formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type manually — axios sets multipart/form-data boundary automatically
        },
      });
      toast.success(response.data?.message || "Vendor updated successfully!");
      return response.data;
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
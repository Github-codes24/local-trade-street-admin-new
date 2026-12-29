import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVendorServices } from "../../../services/vendorService";

export const fetchVendorServices = createAsyncThunk(
  "vendorServices/fetch",
  async (vendorId, { rejectWithValue }) => {
    try {
      const response = await getVendorServices(vendorId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to load services");
      }
      return Array.isArray(response?.data) ? response.data : [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong"
      );
    }
  }
);

const vendorServicesSlice = createSlice({
  name: "vendorServices",
  initialState: {
    services: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorServices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorServices.fulfilled, (state, action) => {
        state.loading = false;
        state.services = action.payload;
      })
      .addCase(fetchVendorServices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default vendorServicesSlice.reducer;

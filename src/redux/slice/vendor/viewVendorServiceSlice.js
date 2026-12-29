import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVendorServiceById } from "../../../services/vendorService";

export const fetchServiceById = createAsyncThunk(
  "serviceDetails/fetchById",
  async (serviceId, { rejectWithValue }) => {
    try {
      const response = await getVendorServiceById(serviceId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to fetch details");
      }
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch details"
      );
    }
  }
);

const serviceDetailsSlice = createSlice({
  name: "serviceDetails",
  initialState: {
    service: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearServiceDetails: (state) => {
      state.service = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServiceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServiceById.fulfilled, (state, action) => {
        state.loading = false;
        state.service = action.payload;
      })
      .addCase(fetchServiceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearServiceDetails } = serviceDetailsSlice.actions;
export default serviceDetailsSlice.reducer;

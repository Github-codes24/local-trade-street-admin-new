import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVendorBusinessTypes } from "../../../services/vendorService";

export const fetchBusinessTypes = createAsyncThunk(
  "businessType/fetchBusinessTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getVendorBusinessTypes();
      if (response?.success === false || !Array.isArray(response?.data)) {
        throw new Error(response?.message || "Invalid business-type response");
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to load business types"
      );
    }
  }
);

const businessTypeSlice = createSlice({
  name: "businessType",
  initialState: {
    businessTypes: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBusinessTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBusinessTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.businessTypes = action.payload;
      })
      .addCase(fetchBusinessTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default businessTypeSlice.reducer;
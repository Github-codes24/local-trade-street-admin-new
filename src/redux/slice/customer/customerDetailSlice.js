import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCustomerEnquiryRecord } from "../../../services/customerService";

export const fetchCustomerEnquiryById = createAsyncThunk(
  "customerEnquiry/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getCustomerEnquiryRecord(id);
      return response?.data || response?.enquiry || response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch enquiry"
      );
    }
  }
);

const viewCustomerEnquirySlice = createSlice({
  name: "customerEnquiry",
  initialState: {
    enquiry: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetEnquiry: (state) => {
      state.enquiry = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerEnquiryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerEnquiryById.fulfilled, (state, action) => {
        state.loading = false;
        state.enquiry = action.payload;
      })
      .addCase(fetchCustomerEnquiryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetEnquiry } = viewCustomerEnquirySlice.actions;
export default viewCustomerEnquirySlice.reducer;
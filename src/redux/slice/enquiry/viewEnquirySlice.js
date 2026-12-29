import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { updateEnquiryStatus } from "./getEnquirySlice";
import { getEnquiryRecord } from "../../../services/enquiryService";

export const fetchEnquiryById = createAsyncThunk(
  "enquiry/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getEnquiryRecord(id);
      if (response?.success === false) {
        return rejectWithValue(response.message || "Failed to load enquiry");
      }
      return response?.data ?? response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Something went wrong",
      );
    }
  },
);

const viewEnquirySlice = createSlice({
  name: "viewEnquiry",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearEnquiryDetails: (state) => {
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEnquiryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEnquiryById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchEnquiryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateEnquiryStatus.fulfilled, (state, action) => {
        if (state.data && (state.data._id === action.payload.id || state.data.id === action.payload.id)) {
          state.data.status = action.payload.status;
        }
      });
  },
});

export const { clearEnquiryDetails } = viewEnquirySlice.actions;
export default viewEnquirySlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  deleteEnquiryRecord,
  getEnquiryRecords,
  updateEnquiryRecordStatus,
} from "../../../services/enquiryService";

// Fetch All Enquiries
export const fetchEnquiries = createAsyncThunk(
  "enquiry/fetchAll",
  async ({ startDate, endDate, page, limit, search } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (page) params.page = page;
      if (limit) params.limit = limit;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (search) params.search = search;

      const response = await getEnquiryRecords(params);
      if (response?.success === false || !Array.isArray(response?.data)) {
        return rejectWithValue(response?.message || "Invalid enquiry response");
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch enquiries"
      );
    }
  }
);

// DELETE Enquiry API
export const deleteEnquiry = createAsyncThunk(
  "enquiry/delete",
  async (enquiryId, { rejectWithValue }) => {
    try {
      const response = await deleteEnquiryRecord(enquiryId);
      if (response?.success === false) {
        return rejectWithValue(response.message || "Failed to delete enquiry");
      }
      return { id: enquiryId, message: response?.message || "Enquiry deleted successfully" };
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to delete enquiry";
      return rejectWithValue(errorMsg);
    }
  }
);

// UPDATE Enquiry Status API
export const updateEnquiryStatus = createAsyncThunk(
  "enquiry/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await updateEnquiryRecordStatus(id, status);
      if (response?.success === false) {
        return rejectWithValue(response.message || "Failed to update status");
      }
      toast.success(`Enquiry status updated to ${status}`);
      return { id, status, data: response?.data };
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update status";
      toast.error(errorMsg);
      return rejectWithValue(errorMsg);
    }
  }
);

const enquirySlice = createSlice({
  name: "enquiry",
  initialState: {
    enquiries: [],
    loading: false,
    total: 0,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch logic
      .addCase(fetchEnquiries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEnquiries.fulfilled, (state, action) => {
        state.loading = false;
        state.enquiries = action.payload.data || [];
        state.total = action.payload.total ?? (action.payload.data ? action.payload.data.length : 0);
      })
      .addCase(fetchEnquiries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete logic
      .addCase(deleteEnquiry.fulfilled, (state, action) => {
        const deletedId = action.payload?.id || action.meta?.arg;
        state.enquiries = state.enquiries.filter(
          (item) => item._id !== deletedId
        );
        state.total = Math.max(0, state.total - 1);
      })

      // Update status logic
      .addCase(updateEnquiryStatus.fulfilled, (state, action) => {
        const { id, status } = action.payload;
        if (state.enquiries) {
          const item = state.enquiries.find((e) => (e._id || e.id) === id);
          if (item) {
            item.status = status;
          }
        }
      });
  },
});

export default enquirySlice.reducer;
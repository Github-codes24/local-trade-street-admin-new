import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");
const BASE_URL = `${RAW_BASE}/admin/customermanagement`;

export const fetchCustomerEnquiryById = createAsyncThunk(
  "customerEnquiry/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/getbyidcustomerenquiry/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data?.data || response.data?.enquiry || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch enquiry"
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
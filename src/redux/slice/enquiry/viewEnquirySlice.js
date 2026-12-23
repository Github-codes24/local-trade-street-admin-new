import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { updateEnquiryStatus } from "./getEnquirySlice";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api"}/admin/customerenquiry/getbyidenquiry`;

export const fetchEnquiryById = createAsyncThunk(
  "enquiry/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong",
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
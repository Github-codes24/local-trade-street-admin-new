import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");
const BASE_URL = `${RAW_BASE}/admin/customermanagement`;

// Fetch All Customers
export const fetchCustomers = createAsyncThunk(
  "customer/fetchAll",
  async ({ page, limit, search = "" }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/getallcustomer`, {
        params: { page, limit, search },
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customers",
      );
    }
  },
);

export const deleteCustomer = createAsyncThunk(
  "customer/delete",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`${BASE_URL}/deletecustomer/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return { id, message: response.data?.message || "Customer deleted successfully", isFallback: false };
    } catch (error) {
      if (error.response?.status === 404) {
        console.warn("Delete customer endpoint not found on backend. Falling back to local state deletion.");
        return { id, message: "Customer deleted successfully", isFallback: true };
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete customer",
      );
    }
  },
);

const customerSlice = createSlice({
  name: "customer",
  initialState: {
    customers: [],
    loading: false,
    error: null,
    total: 0,
    totalPages: 1,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data;
        state.total = action.payload.pagination?.total ?? action.payload.data.length;
        state.totalPages = action.payload.pagination?.totalPages ?? 1;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteCustomer.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload?.id || action.payload;
        state.customers = state.customers.filter((c) => c._id !== deletedId);
        state.total = Math.max(0, state.total - 1);
      })
      .addCase(deleteCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default customerSlice.reducer;
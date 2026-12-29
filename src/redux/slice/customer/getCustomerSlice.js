import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteCustomerRecord,
  getCustomerRecords,
} from "../../../services/customerService";

// Fetch All Customers
export const fetchCustomers = createAsyncThunk(
  "customer/fetchAll",
  async ({ page, limit, search = "" }, { rejectWithValue }) => {
    try {
      const response = await getCustomerRecords({ page, limit, search });
      if (response?.success === false || !Array.isArray(response?.data)) {
        return rejectWithValue(response?.message || "Invalid customer response");
      }
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to fetch customers",
      );
    }
  },
);

export const deleteCustomer = createAsyncThunk(
  "customer/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteCustomerRecord(id);
      if (response?.success === false) {
        return rejectWithValue(response.message || "Failed to delete customer");
      }
      return { id, message: response?.message || "Customer deleted successfully" };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to delete customer",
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
      .addCase(deleteCustomer.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default customerSlice.reducer;
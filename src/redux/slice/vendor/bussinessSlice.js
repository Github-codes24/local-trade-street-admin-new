import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001/api"
).replace(/\/$/, "");

export const fetchBusinessTypes = createAsyncThunk(
  "businessType/fetchBusinessTypes",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/admin/vendor/dropdownbusiness`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data.data; // [{ label, value }, ...]
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch business types"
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
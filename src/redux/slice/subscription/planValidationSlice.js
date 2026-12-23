import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getAdminApiUrl = (endpoint) => {
  let base =
    import.meta.env.VITE_API_BASE_URL ||
    "https://e-talash-backend.onrender.com/api/admin";
  base = base.replace(/\/+$/, "");
  if (!base.endsWith("/admin")) {
    base = `${base}/admin`;
  }
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  return `${base}/${cleanEndpoint}`;
};

export const fetchPlanValidations = createAsyncThunk(
  "planValidation/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getAdminApiUrl("plan/validation"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch plan validations"
      );
    }
  }
);

const planValidationSlice = createSlice({
  name: "planValidation",
  initialState: {
    validations: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlanValidations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPlanValidations.fulfilled, (state, action) => {
        state.loading = false;
        state.validations = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.data || [];
      })
      .addCase(fetchPlanValidations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default planValidationSlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPlanValidations } from "../../../services/subscriptionService";

export const fetchPlanValidations = createAsyncThunk(
  "planValidation/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getPlanValidations();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch plan validations",
      );
    }
  },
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

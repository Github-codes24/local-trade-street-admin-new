import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPlanCategories } from "../../../services/subscriptionService";

export const fetchPlanCategories = createAsyncThunk(
  "planCategory/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getPlanCategories();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch plan categories",
      );
    }
  },
);

const planCategorySlice = createSlice({
  name: "planCategory",
  initialState: {
    categories: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlanCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPlanCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.data || [];
      })
      .addCase(fetchPlanCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default planCategorySlice.reducer;

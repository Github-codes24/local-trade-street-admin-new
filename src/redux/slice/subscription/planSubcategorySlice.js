import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPlanSubCategories } from "../../../services/subscriptionService";

export const fetchPlanSubCategories = createAsyncThunk(
  "planSubCategory/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPlanSubCategories();
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch subcategories",
      );
    }
  },
);

const planSubCategorySlice = createSlice({
  name: "planSubCategory",
  initialState: {
    subCategories: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlanSubCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPlanSubCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.subCategories = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.data || [];
      })
      .addCase(fetchPlanSubCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default planSubCategorySlice.reducer;

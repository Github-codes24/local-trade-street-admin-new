import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCustomerCityDropdown } from "../../../services/locationService";

export const fetchCities = createAsyncThunk(
  "city/fetchCities",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCustomerCityDropdown();
      const list = Array.isArray(response?.data) ? response.data : [];
      return list.map((city) => ({
        value: city.name,
        label: city.name,
      }));
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch cities",
      );
    }
  },
);

const citySlice = createSlice({
  name: "city",
  initialState: {
    cities: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.loading = false;
        state.cities = action.payload;
      })
      .addCase(fetchCities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default citySlice.reducer;

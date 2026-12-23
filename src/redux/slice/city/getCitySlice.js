import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const fetchCities = createAsyncThunk(
  "city/fetchCities",
  async (_, { rejectWithValue }) => {
    try {
      const cleanBaseUrl = BASE_URL ? BASE_URL.replace(/\/admin\/?$/, "") : "";
      const cityApiUrl = `${cleanBaseUrl}/customer/dropdown`;

      const response = await axios.get(cityApiUrl);

      // API response mapping
      return response.data.data.map((city) => ({
        value: city.name,
        label: city.name,
      }));
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch cities",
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

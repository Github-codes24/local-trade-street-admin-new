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

export const fetchPlanCategories = createAsyncThunk(
  "planCategory/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getAdminApiUrl("plan/category"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch plan categories"
      );
    }
  }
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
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

export const fetchPlanSubCategories = createAsyncThunk(
  "planSubCategory/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getAdminApiUrl("plan/subcategory"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.data; // ["Prime", "Dynamic", "Gold", "Diamond"]
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch subcategories"
      );
    }
  }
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
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin\/?$/, "");

export const getAllCategories = createAsyncThunk(
  "getAllCategories/fetch",
  async (_, { signal, rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}/admin/category/getAllCategories?limit=1000`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        },
      );
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return response.data;
    } catch (error) {
      if (axios.isCancel(error) || signal.aborted) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message || "Failed to fetch categories";
      return rejectWithValue(message);
    }
  },
);

const getAllCategoriesSlice = createSlice({
  name: "getAllCategories",
  initialState: {
    categories: [],
    categoriesLoading: false,
    categoriesError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllCategories.pending, (state) => {
        state.categoriesLoading = true;
        state.categoriesError = null;
      })
      .addCase(getAllCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;

        const payload = action.payload;
        const rawCats = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];
        state.categories = rawCats.filter(
          (cat) => cat && cat.isActive !== false && cat.isActive !== "inactive" && cat.status !== "inactive"
        );
      })
      .addCase(getAllCategories.rejected, (state, action) => {
        state.categoriesLoading = false;
        if (action.payload !== "canceled") {
          state.categoriesError = action.payload;
        }
      });
  },
});

export default getAllCategoriesSlice.reducer;

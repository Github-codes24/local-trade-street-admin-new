import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// 1. Fetch Categories
export const fetchCategories = createAsyncThunk(
  "categoryboth/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      let res;
      try {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/admin/category/getAllCategories?limit=1000`,
          { headers: getAuthHeaders() }
        );
      } catch (e1) {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/category/getAllCategories?limit=1000`,
          { headers: getAuthHeaders() }
        );
      }
      return res.data?.data || res.data || [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch categories",
      );
    }
  },
);

// 2. Fetch ALL Sub-Categories
export const fetchSubCategories = createAsyncThunk(
  "categoryboth/fetchSubCategories",
  async (catId, { rejectWithValue }) => {
    try {
      let res;
      try {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/admin/subCategory/getAllSubCategories?limit=1000`,
          { headers: getAuthHeaders() }
        );
      } catch (e1) {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/subCategory/getAllSubCategories?limit=1000`,
          { headers: getAuthHeaders() }
        );
      }
      const rawData = res.data?.data || res.data || [];
      const allSubs = Array.isArray(rawData) ? rawData : [];
      if (catId) {
        const catStr = String(catId).toLowerCase().trim();
        const filtered = allSubs.filter((sub) => {
          const subCatId =
            (typeof sub.categoryId === "object" && sub.categoryId !== null ? sub.categoryId._id || sub.categoryId.id || sub.categoryId.name : sub.categoryId) ||
            (typeof sub.category === "object" && sub.category !== null ? sub.category._id || sub.category.id || sub.category.name : sub.category) ||
            (typeof sub.categoryName === "object" && sub.categoryName !== null ? sub.categoryName._id || sub.categoryName.id : sub.categoryName);
          return (
            String(subCatId) === String(catId) ||
            String(subCatId).toLowerCase().trim() === catStr ||
            String(sub.category) === String(catId) ||
            String(sub.categoryName)?.toLowerCase().trim() === catStr
          );
        });
        return filtered;
      }
      return allSubs;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch sub-categories",
      );
    }
  },
);

const getBothSlice = createSlice({
  name: "categoryboth",
  initialState: {
    categories: [],
    subCategories: [],
    loading: false,
    catLoading: false,
    subLoading: false,
    error: null,
  },
  reducers: {
    clearSubCategories: (state) => {
      state.subCategories = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Categories
      .addCase(fetchCategories.pending, (state) => {
        state.catLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.catLoading = false;
        const rawCats = Array.isArray(action.payload)
          ? action.payload
          : Array.isArray(action.payload?.categories)
            ? action.payload.categories
            : [];
        state.categories = rawCats.filter(
          (cat) =>
            cat &&
            cat.isActive !== false &&
            cat.isActive !== "inactive" &&
            cat.status !== "inactive" &&
            cat.status !== false
        );
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.catLoading = false;
        state.error = action.payload;
      })
      // Sub-categories
      .addCase(fetchSubCategories.pending, (state) => {
        state.subLoading = true;
        state.error = null;
      })
      .addCase(fetchSubCategories.fulfilled, (state, action) => {
        state.subLoading = false;
        const rawSubs = Array.isArray(action.payload) ? action.payload : [];
        state.subCategories = rawSubs.filter(
          (sub) =>
            sub &&
            sub.isActive !== false &&
            sub.isActive !== "inactive" &&
            sub.status !== "inactive" &&
            sub.status !== false
        );
      })
      .addCase(fetchSubCategories.rejected, (state, action) => {
        state.subLoading = false;
        state.subCategories = [];
        state.error = action.payload;
      });
  },
});

export const { clearSubCategories } = getBothSlice.actions;
export default getBothSlice.reducer;

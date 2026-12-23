import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/bannermanagement`;

const getToken = () => localStorage.getItem('token');

// ---- THUNKS ----

export const fetchPageLocations = createAsyncThunk(
  'bannerPageCategory/fetchPageLocations',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE_URL}/getallpage`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const vals = res.data?.data?.values || res.data?.data || res.data?.values || res.data;
      if (Array.isArray(vals) && vals.length > 0) {
        return vals;
      }
      return ["home", "category", "subcategory"];
    } catch (err) {
      return ["home", "category", "subcategory"];
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'bannerPageCategory/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      let res;
      try {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/admin/category/getAllCategories?limit=1000`,
          {
            headers: { Authorization: `Bearer ${getToken()}` },
          }
        );
      } catch (e1) {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/category/getAllCategories?limit=1000`,
          {
            headers: { Authorization: `Bearer ${getToken()}` },
          }
        );
      }
      const raw = res.data?.data || res.data || [];
      return Array.isArray(raw) ? raw : [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const fetchSubcategories = createAsyncThunk(
  'bannerPageCategory/fetchSubcategories',
  async (categoryId, { rejectWithValue }) => {
    try {
      let res;
      try {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/admin/subCategory/getAllSubCategories?limit=1000`,
          {
            headers: { Authorization: `Bearer ${getToken()}` },
          }
        );
      } catch (e1) {
        res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/subCategory/getAllSubCategories?limit=1000`,
          {
            headers: { Authorization: `Bearer ${getToken()}` },
          }
        );
      }
      const rawData = res.data?.data || res.data || [];
      const allSubs = Array.isArray(rawData) ? rawData : [];
      return allSubs
        .filter((sub) => {
          if (!categoryId) return true;
          const subCatId =
            (typeof sub.categoryId === "object" && sub.categoryId !== null ? sub.categoryId._id || sub.categoryId.id : sub.categoryId) ||
            (typeof sub.category === "object" && sub.category !== null ? sub.category._id || sub.category.id : sub.category) ||
            (typeof sub.categoryName === "object" && sub.categoryName !== null ? sub.categoryName._id || sub.categoryName.id : sub.categoryName) ||
            sub.categoryId || sub.category;
          return (
            String(subCatId) === String(categoryId) ||
            String(subCatId).toLowerCase().trim() === String(categoryId).toLowerCase().trim() ||
            String(sub.category) === String(categoryId)
          );
        })
        .map((sub) => {
          const id = sub._id || sub.id || sub.subCateId;
          const label = sub.name || sub.subCategoryName || sub.title || "Unnamed Subcategory";
          return {
            ...sub,
            _id: id,
            id: id,
            value: id,
            name: label,
            subCategoryName: label,
            label: label,
            isActive: sub.isActive !== false && sub.isActive !== "inactive" && sub.status !== "inactive",
          };
        });
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch subcategories');
    }
  }
);

// ---- SLICE ----

const bannerCategoryPagesSlice = createSlice({
  name: 'bannerPageCategory',
  initialState: {
    pageLocations: [],
    pageLocationsLoading: false,
    pageLocationsError: null,

    categories: [],
    categoriesLoading: false,
    categoriesError: null,

    subcategories: [],
    subcategoriesLoading: false,
    subcategoriesError: null,
  },
  reducers: {
    clearSubcategories(state) {
      state.subcategories = [];
      state.subcategoriesError = null;
    },
  },
  extraReducers: (builder) => {
    // fetchPageLocations
    builder
      .addCase(fetchPageLocations.pending, (state) => {
        state.pageLocationsLoading = true;
        state.pageLocationsError = null;
      })
      .addCase(fetchPageLocations.fulfilled, (state, action) => {
        state.pageLocationsLoading = false;
        state.pageLocations = action.payload;
      })
      .addCase(fetchPageLocations.rejected, (state, action) => {
        state.pageLocationsLoading = false;
        state.pageLocationsError = action.payload;
      });

    // fetchCategories
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesLoading = true;
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        const rawCats = Array.isArray(action.payload) ? action.payload : [];
        state.categories = rawCats.filter(
          (cat) => cat && cat.isActive !== false && cat.isActive !== "inactive" && cat.status !== "inactive"
        );
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoriesLoading = false;
        state.categoriesError = action.payload;
      });

    // fetchSubcategories
    builder
      .addCase(fetchSubcategories.pending, (state) => {
        state.subcategoriesLoading = true;
        state.subcategoriesError = null;
        state.subcategories = [];
      })
      .addCase(fetchSubcategories.fulfilled, (state, action) => {
        state.subcategoriesLoading = false;
        state.subcategories = action.payload;
      })
      .addCase(fetchSubcategories.rejected, (state, action) => {
        state.subcategoriesLoading = false;
        state.subcategoriesError = action.payload;
      });
  },
});

export const { clearSubcategories } = bannerCategoryPagesSlice.actions;
export default bannerCategoryPagesSlice.reducer;
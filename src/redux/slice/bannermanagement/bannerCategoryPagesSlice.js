import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBannerPageLocations } from "../../../services/bannerService";
import {
  getDropdownCategories,
  getDropdownSubCategories,
} from "../../../services/categoryService";

const DEFAULT_PAGE_LOCATIONS = ["home", "category", "subcategory"];

export const fetchPageLocations = createAsyncThunk(
  "bannerPageCategory/fetchPageLocations",
  async () => {
    try {
      const res = await getBannerPageLocations();
      const vals = res?.data?.values || res?.data || res?.values || res;
      if (Array.isArray(vals) && vals.length > 0) {
        return vals;
      }
      return DEFAULT_PAGE_LOCATIONS;
    } catch {
      return DEFAULT_PAGE_LOCATIONS;
    }
  },
);

export const fetchCategories = createAsyncThunk(
  "bannerPageCategory/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getDropdownCategories({ limit: 1000 });
      const raw = res?.data || res || [];
      return Array.isArray(raw) ? raw : [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch categories",
      );
    }
  },
);

export const fetchSubcategories = createAsyncThunk(
  "bannerPageCategory/fetchSubcategories",
  async (categoryId, { rejectWithValue }) => {
    try {
      const res = await getDropdownSubCategories({ limit: 1000 });
      const rawData = res?.data || res || [];
      const allSubs = Array.isArray(rawData) ? rawData : [];
      return allSubs
        .filter((sub) => {
          if (!categoryId) return true;
          const subCatId =
            (typeof sub.categoryId === "object" && sub.categoryId !== null
              ? sub.categoryId._id || sub.categoryId.id
              : sub.categoryId) ||
            (typeof sub.category === "object" && sub.category !== null
              ? sub.category._id || sub.category.id
              : sub.category) ||
            (typeof sub.categoryName === "object" && sub.categoryName !== null
              ? sub.categoryName._id || sub.categoryName.id
              : sub.categoryName) ||
            sub.categoryId ||
            sub.category;
          return (
            String(subCatId) === String(categoryId) ||
            String(subCatId).toLowerCase().trim() ===
              String(categoryId).toLowerCase().trim() ||
            String(sub.category) === String(categoryId)
          );
        })
        .map((sub) => {
          const id = sub._id || sub.id || sub.subCateId;
          const label =
            sub.name || sub.subCategoryName || sub.title || "Unnamed Subcategory";
          return {
            ...sub,
            _id: id,
            id,
            value: id,
            name: label,
            subCategoryName: label,
            label,
            isActive:
              sub.isActive !== false &&
              sub.isActive !== "inactive" &&
              sub.status !== "inactive",
          };
        });
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch subcategories",
      );
    }
  },
);

const bannerCategoryPagesSlice = createSlice({
  name: "bannerPageCategory",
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
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesLoading = true;
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        const rawCats = Array.isArray(action.payload) ? action.payload : [];
        state.categories = rawCats.filter(
          (cat) =>
            cat &&
            cat.isActive !== false &&
            cat.isActive !== "inactive" &&
            cat.status !== "inactive",
        );
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoriesLoading = false;
        state.categoriesError = action.payload;
      })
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

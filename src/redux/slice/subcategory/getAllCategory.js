import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCategories } from "../../../services/categoryService";

const isCanceledError = (error, signal) =>
  error?.code === "ERR_CANCELED" ||
  error?.name === "CanceledError" ||
  signal?.aborted;

export const getAllCategories = createAsyncThunk(
  "getAllCategories/fetch",
  async (_, { signal, rejectWithValue }) => {
    try {
      const data = await getCategories({ limit: 1000 }, { signal });
      if (signal.aborted) {
        return rejectWithValue("canceled");
      }
      return data;
    } catch (error) {
      if (isCanceledError(error, signal)) {
        return rejectWithValue("canceled");
      }
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch categories";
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
          (cat) =>
            cat &&
            cat.isActive !== false &&
            cat.isActive !== "inactive" &&
            cat.status !== "inactive",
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

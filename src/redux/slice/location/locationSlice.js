import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getLocations,
  createLocation as createLocationRequest,
  deleteLocation as deleteLocationRequest,
} from "../../../services/locationService";

// 1. Get All Locations (with server-side pagination)
export const getAllLocations = createAsyncThunk(
  "location/getAll",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      return await getLocations({ page, limit });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch locations",
      );
    }
  },
);

// 2. Create Location
export const createLocation = createAsyncThunk(
  "location/create",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await createLocationRequest(formData);
      toast.success("Location added successfully!");
      return data;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to add location";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  },
);

// 3. Delete Location
export const deleteLocation = createAsyncThunk(
  "location/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteLocationRequest(id);
      toast.success("Location deleted successfully");
      return id;
    } catch (error) {
      const msg =
        error.response?.data?.message || error.message || "Delete failed";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  },
);

const locationSlice = createSlice({
  name: "getalllocation",
  initialState: {
    locations: [],
    loading: false,
    isSuccess: false,
    error: null,
    totalPages: 1,
    totalRecords: 0,
  },
  reducers: {
    resetLocationState: (state) => {
      state.loading = false;
      state.isSuccess = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllLocations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllLocations.fulfilled, (state, action) => {
        state.loading = false;
        state.locations = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.totalPages = action.payload?.pagination?.totalPages ?? 1;
        state.totalRecords = action.payload?.pagination?.total ?? 0;
      })
      .addCase(getAllLocations.rejected, (state, action) => {
        state.loading = false;
        state.locations = [];
        state.error = action.payload;
      })
      .addCase(createLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createLocation.fulfilled, (state) => {
        state.loading = false;
        state.isSuccess = true;
      })
      .addCase(createLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteLocation.fulfilled, (state, action) => {
        state.locations = state.locations.filter(
          (loc) => loc._id !== action.payload,
        );
        state.totalRecords = Math.max(0, state.totalRecords - 1);
      })
      .addCase(deleteLocation.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { resetLocationState } = locationSlice.actions;
export default locationSlice.reducer;

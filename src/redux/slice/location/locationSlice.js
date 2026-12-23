import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/location`;

// 1. Get All Locations (with server-side pagination)
export const getAllLocations = createAsyncThunk(
  "location/getAll",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/getall`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch",
      );
    }
  },
);

// 2. Create Location
export const createLocation = createAsyncThunk(
  "location/create",
  async (formData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_URL}/create`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Location added successfully!");
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to add location";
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
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Location deleted successfully");
      return id;
    } catch (error) {
      toast.error("Delete failed");
      return rejectWithValue(error.response?.data?.message);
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
      })
      .addCase(getAllLocations.fulfilled, (state, action) => {
        state.loading = false;
        state.locations = Array.isArray(action.payload.data)
          ? action.payload.data
          : [];
        state.totalPages = action.payload.pagination?.totalPages ?? 1;
        state.totalRecords = action.payload.pagination?.total ?? 0;
      })
      .addCase(getAllLocations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createLocation.pending, (state) => {
        state.loading = true;
      })
      .addCase(createLocation.fulfilled, (state) => {
        state.loading = false;
        state.isSuccess = true;
      })
      .addCase(deleteLocation.fulfilled, (state, action) => {
        state.locations = state.locations.filter(
          (loc) => loc._id !== action.payload,
        );
        if (state.totalRecords > 0) state.totalRecords -= 1;
      });
  },
});

export const { resetLocationState } = locationSlice.actions;
export default locationSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getCatalogueServices,
  getCatalogueServiceById,
  updateCatalogueService,
  deleteCatalogueService,
  toggleCatalogueServiceStatus,
} from "../../../services/serviceCatalogueService";

// ─── Thunks ──────────────────────────────────────────────────

export const fetchServices = createAsyncThunk(
  "service/fetchAll",
  async (
    { page = 1, limit = 10, search = "", category = "", subCategory = "" } = {},
    { rejectWithValue },
  ) => {
    try {
      const params = { page, limit, title: search, search };
      if (category) params.category = category;
      if (subCategory) params.subCategory = subCategory;
      return await getCatalogueServices(params);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to fetch services";
      return rejectWithValue(message);
    }
  },
);

export const deleteService = createAsyncThunk(
  "service/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteCatalogueService(id);
      return id;
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to delete service";
      return rejectWithValue(message);
    }
  },
);

export const getServiceById = createAsyncThunk(
  "service/getById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getCatalogueServiceById(id);
      return response.data;
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to fetch service";
      return rejectWithValue(message);
    }
  },
);

export const updateService = createAsyncThunk(
  "service/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await updateCatalogueService(id, formData);
      return response.data;
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to update service";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// Uses verified local-trade-street-admin endpoint: PATCH /admin/service/toggle/:id
export const toggleServiceStatus = createAsyncThunk(
  "service/toggle",
  async ({ id, isDeleted }, { rejectWithValue }) => {
    try {
      const response = await toggleCatalogueServiceStatus(id, isDeleted);
      const nextIsDeleted =
        typeof response?.data?.isDeleted === "boolean"
          ? response.data.isDeleted
          : !isDeleted;
      return { id, isDeleted: nextIsDeleted };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to update status";
      return rejectWithValue(message);
    }
  },
);

// ─── Slice ───────────────────────────────────────────────────

const serviceSlice = createSlice({
  name: "service",
  initialState: {
    services: [],
    singleService: null,
    loading: false,
    singleLoading: false,
    deleteLoading: false,
    toggleLoading: false,
    updateLoading: false,
    error: null,
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  reducers: {
    setPage(state, action) {
      state.page = action.payload;
    },
    clearServiceError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Get Single ──
    builder
      .addCase(getServiceById.pending, (state) => {
        state.singleLoading = true;
        state.singleService = null;
        state.error = null;
      })
      .addCase(getServiceById.fulfilled, (state, action) => {
        state.singleLoading = false;
        state.singleService = action.payload;
      })
      .addCase(getServiceById.rejected, (state, action) => {
        state.singleLoading = false;
        state.error = action.payload;
      });

    // ── Fetch ──
    builder
      .addCase(fetchServices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        if (Array.isArray(payload?.data)) {
          state.services = payload.data;
        } else if (Array.isArray(payload?.data?.services)) {
          state.services = payload.data.services;
        } else if (Array.isArray(payload?.services)) {
          state.services = payload.services;
        } else if (Array.isArray(payload)) {
          state.services = payload;
        } else {
          state.services = [];
        }
        state.page = payload?.page || payload?.currentPage || state.page;
        state.total =
          payload?.total || payload?.totalServices || state.services.length;
        state.totalPages =
          payload?.totalPages || Math.max(1, Math.ceil(state.total / state.limit));
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.loading = false;
        state.services = [];
        state.error = action.payload;
      });

    // ── Delete ──
    builder
      .addCase(deleteService.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteService.fulfilled, (state, action) => {
        state.deleteLoading = false;
        if (Array.isArray(state.services)) {
          state.services = state.services.filter((s) => s._id !== action.payload);
        }
        state.total = Math.max(0, state.total - 1);
        state.totalPages = Math.max(1, Math.ceil(state.total / state.limit));
      })
      .addCase(deleteService.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload;
      });

    // ── Update ──
    builder
      .addCase(updateService.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(updateService.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.singleService = action.payload;
        if (Array.isArray(state.services)) {
          const idx = state.services.findIndex(
            (s) => s._id === action.payload?._id,
          );
          if (idx !== -1) state.services[idx] = action.payload;
        }
      })
      .addCase(updateService.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload;
      });

    // ── Toggle Status ──
    builder
      .addCase(toggleServiceStatus.pending, (state) => {
        state.toggleLoading = true;
      })
      .addCase(toggleServiceStatus.fulfilled, (state, action) => {
        state.toggleLoading = false;
        if (Array.isArray(state.services)) {
          const found = state.services.find((s) => s._id === action.payload.id);
          if (found) found.isDeleted = action.payload.isDeleted;
        }
      })
      .addCase(toggleServiceStatus.rejected, (state, action) => {
        state.toggleLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setPage, clearServiceError } = serviceSlice.actions;
export default serviceSlice.reducer;

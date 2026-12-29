import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createCatalogueService } from "../../../services/serviceCatalogueService";

// ─── Async Thunk ────────────────────────────────────────────────────────────

export const createService = createAsyncThunk(
  "service/createService",
  async (formData, { rejectWithValue }) => {
    try {
      return await createCatalogueService(formData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Something went wrong",
      );
    }
  },
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const serviceSlice = createSlice({
  name: "service",
  initialState: {
    services: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearServiceState: (state) => {
      state.loading = false;
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createService.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createService.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload?.message || "Service created";
        if (action.payload?.data) {
          state.services.push(action.payload.data);
        }
      })
      .addCase(createService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;

        toast.error(action.payload || "Failed to create service", {
          position: "top-right",
          autoClose: 3000,
        });
      });
  },
});

export const { clearServiceState } = serviceSlice.actions;
export default serviceSlice.reducer;

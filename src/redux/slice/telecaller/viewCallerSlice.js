import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getTelecallerById,
  deleteTelecaller as deleteTelecallerRequest,
  updateTelecallerStatus as updateTelecallerStatusRequest,
} from "../../../services/telecallerService";

// ─── Fetch Single Telecaller by ID ───────────────────────────────────────────
export const fetchTelecallerById = createAsyncThunk(
  "telecaller/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      return await getTelecallerById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Something went wrong"
      );
    }
  }
);

// ─── Delete Telecaller by ID ──────────────────────────────────────────────────
export const deleteTelecaller = createAsyncThunk(
  "telecaller/deleteById",
  async (id, { rejectWithValue }) => {
    try {
      const data = await deleteTelecallerRequest(id);
      toast.success(data?.message || "Telecaller deleted successfully");
      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete telecaller";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// ─── Update Telecaller Status ─────────────────────────────────────────────────
export const updateTelecallerStatus = createAsyncThunk(
  "telecaller/updateStatus",
  async ({ id, newStatus }, { rejectWithValue }) => {
    try {
      const data = await updateTelecallerStatusRequest(id, newStatus);
      toast.success(data?.message || "Status updated successfully");
      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update status";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const viewTelecallerSlice = createSlice({
  name: "viewTelecaller",
  initialState: {
    data: null,
    loading: false,
    error: null,
    deleteLoading: false,
    deleteError: null,
    deleteSuccess: null,
    statusLoading: false,
    statusError: null,
  },
  reducers: {
    clearDetails: (state) => {
      state.data = null;
      state.error = null;
    },
    clearDeleteState: (state) => {
      state.deleteLoading = false;
      state.deleteError = null;
      state.deleteSuccess = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Fetch ──
      .addCase(fetchTelecallerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTelecallerById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload?.data ?? null;
      })
      .addCase(fetchTelecallerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load telecaller details";
      })

      // ── Delete ──
      .addCase(deleteTelecaller.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
        state.deleteSuccess = null;
      })
      .addCase(deleteTelecaller.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.deleteSuccess =
          action.payload?.message || "Telecaller deleted successfully";
        state.data = null;
      })
      .addCase(deleteTelecaller.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload;
      })

      // ── Status Toggle ──
      .addCase(updateTelecallerStatus.pending, (state) => {
        state.statusLoading = true;
        state.statusError = null;
      })
      .addCase(updateTelecallerStatus.fulfilled, (state) => {
        state.statusLoading = false;
      })
      .addCase(updateTelecallerStatus.rejected, (state, action) => {
        state.statusLoading = false;
        state.statusError = action.payload;
      });
  },
});

export const { clearDetails, clearDeleteState } = viewTelecallerSlice.actions;
export default viewTelecallerSlice.reducer;

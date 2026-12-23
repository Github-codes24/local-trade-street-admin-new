import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/telecaller`;

// ─── Fetch Single Telecaller by ID ───────────────────────────────────────────
export const fetchTelecallerById = createAsyncThunk(
  "telecaller/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/gettelecallerbyid/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong",
      );
    }
  },
);

// ─── Delete Telecaller by ID ──────────────────────────────────────────────────
export const deleteTelecaller = createAsyncThunk(
  "telecaller/deleteById",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${BASE_URL}/delete-telecaller/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success(response.data.message || "Telecaller deleted successfully");
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to delete telecaller";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

// ─── Update Telecaller Status ─────────────────────────────────────────────────
export const updateTelecallerStatus = createAsyncThunk(
  "telecaller/updateStatus",
  async ({ id, newStatus }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${BASE_URL}/telecaller-status/${id}`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      toast.success(response.data.message || "Status updated successfully");
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update status";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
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
        state.data = action.payload.data;
      })
      .addCase(fetchTelecallerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ── Delete ──
      .addCase(deleteTelecaller.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
        state.deleteSuccess = null;
      })
      .addCase(deleteTelecaller.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.deleteSuccess = action.payload.message;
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
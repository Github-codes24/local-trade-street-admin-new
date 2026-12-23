import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api/admin";

// ─── Fetch Assigned Business Leads by Telecaller ID ────────────────────────────
export const fetchAssignedLeadsByTelecallerId = createAsyncThunk(
  "telecallerAssignedLeads/fetchByTelecallerId",
  async (telecallerId, { rejectWithValue }) => {
    try {
      const cleanId = (telecallerId || "").toString().trim().replace(/\s+/g, "");
      if (!cleanId) return [];

      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BASE_URL}/admin/telecaller/${cleanId}/assigned-leads`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const resData = response.data;
      if (Array.isArray(resData?.data?.leads)) {
        return resData.data.leads;
      }
      if (Array.isArray(resData?.leads)) {
        return resData.leads;
      }
      if (Array.isArray(resData?.data)) {
        return resData.data;
      }
      if (Array.isArray(resData)) {
        return resData;
      }
      return [];
    } catch (error) {
      if (error.response?.status === 404) {
        return [];
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch assigned business leads."
      );
    }
  }
);

const telecallerAssignedLeadsSlice = createSlice({
  name: "telecallerAssignedLeads",
  initialState: {
    assignedLeads: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearAssignedLeads: (state) => {
      state.assignedLeads = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignedLeadsByTelecallerId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssignedLeadsByTelecallerId.fulfilled, (state, action) => {
        state.loading = false;
        state.assignedLeads = action.payload || [];
        state.error = null;
      })
      .addCase(fetchAssignedLeadsByTelecallerId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load assigned leads";
      });
  },
});

export const { clearAssignedLeads } = telecallerAssignedLeadsSlice.actions;
export default telecallerAssignedLeadsSlice.reducer;

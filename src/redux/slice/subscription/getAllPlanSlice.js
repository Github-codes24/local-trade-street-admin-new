import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const getAdminApiUrl = (endpoint) => {
  let base =
    import.meta.env.VITE_API_BASE_URL ||
    "https://e-talash-backend.onrender.com/api/admin";
  base = base.replace(/\/+$/, "");
  if (!base.endsWith("/admin")) {
    base = `${base}/admin`;
  }
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  return `${base}/${cleanEndpoint}`;
};

export const getAllPlans = createAsyncThunk(
  "getPlans/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getAdminApiUrl("plan/getall"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch plans",
      );
    }
  },
);

export const togglePlanStatus = createAsyncThunk(
  "getPlans/toggleStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        getAdminApiUrl(`plan/status/${id}`),
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(response.data.message || "Status updated", { toastId: "status-toast" });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to toggle status";
      toast.error(message, { toastId: "status-toast" });
      return rejectWithValue(message);
    }
  }
);

export const deletePlan = createAsyncThunk(
  "getPlans/delete",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(getAdminApiUrl(`plan/delete/${id}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(response.data.message || "Plan deleted successfully", {
        toastId: "delete-plan-toast",
      });
      return id;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to delete plan";
      toast.error(message, { toastId: "delete-plan-toast" });
      return rejectWithValue(message);
    }
  },
);

const getPlanSlice = createSlice({
  name: "getPlans",
  initialState: {
    plans: [],
    loading: false,
    error: null,
    deleteLoading: false,
    statusLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllPlans.pending, (state) => {
        state.loading = true;
      })
      .addCase(getAllPlans.fulfilled, (state, action) => {
        state.loading = false;
        state.plans = action.payload.data || [];
      })
      .addCase(getAllPlans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(togglePlanStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        if (updated && updated._id) {
          const index = state.plans.findIndex((p) => p._id === updated._id);
          if (index !== -1) {
            state.plans[index] = { ...state.plans[index], ...updated };
          }
        }
      })
      .addCase(deletePlan.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deletePlan.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.plans = state.plans.filter((p) => p._id !== action.payload);
      })
      .addCase(deletePlan.rejected, (state) => {
        state.deleteLoading = false;
      });
  },
});

export default getPlanSlice.reducer;

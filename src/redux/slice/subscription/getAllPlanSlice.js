import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  getPlans,
  togglePlanStatus as togglePlanStatusRequest,
  deletePlan as deletePlanRequest,
} from "../../../services/subscriptionService";

export const getAllPlans = createAsyncThunk(
  "getPlans/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getPlans();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch plans",
      );
    }
  },
);

export const togglePlanStatus = createAsyncThunk(
  "getPlans/toggleStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await togglePlanStatusRequest(id, status);
      toast.success(response?.message || "Status updated", {
        toastId: "status-toast",
      });
      return response?.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to toggle status";
      toast.error(message, { toastId: "status-toast" });
      return rejectWithValue(message);
    }
  },
);

export const deletePlan = createAsyncThunk(
  "getPlans/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deletePlanRequest(id);
      toast.success(response?.message || "Plan deleted successfully", {
        toastId: "delete-plan-toast",
      });
      return id;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete plan";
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
        state.error = null;
      })
      .addCase(getAllPlans.fulfilled, (state, action) => {
        state.loading = false;
        state.plans = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
      })
      .addCase(getAllPlans.rejected, (state, action) => {
        state.loading = false;
        state.plans = [];
        state.error = action.payload;
      })
      .addCase(togglePlanStatus.pending, (state) => {
        state.statusLoading = true;
      })
      .addCase(togglePlanStatus.fulfilled, (state, action) => {
        state.statusLoading = false;
        const updated = action.payload;
        if (updated && updated._id) {
          const index = state.plans.findIndex((p) => p._id === updated._id);
          if (index !== -1) {
            state.plans[index] = { ...state.plans[index], ...updated };
          }
        }
      })
      .addCase(togglePlanStatus.rejected, (state) => {
        state.statusLoading = false;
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

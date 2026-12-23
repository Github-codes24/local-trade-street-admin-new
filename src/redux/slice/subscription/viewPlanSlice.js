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

// ─── Fetch Plan By ID ─────────────────────────────────────────────────────────
export const getPlanById = createAsyncThunk(
  "getPlanById/fetch",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(getAdminApiUrl(`plan/getbyid/${id}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch plan",
      );
    }
  },
);

// ─── Update Plan ─────────────────────────────────────────────────────────────
export const updatePlan = createAsyncThunk(
  "getPlanById/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      let payloadToSend;
      if (payload instanceof FormData) {
        payloadToSend = payload;
      } else {
        const formData = new FormData();
        formData.append("name", payload.name || payload.subCategory || "");
        formData.append("title", payload.name || payload.subCategory || "");
        formData.append("tagline", payload.tagline || "");
        formData.append("badge", payload.badge || "");
        formData.append("colorTheme", payload.colorTheme || "emerald");
        formData.append("status", payload.status || "active");
        formData.append("isTrial", String(Boolean(payload.isTrial)));
        formData.append("trialDays", String(payload.trialDays || 7));
        formData.append("category", payload.category || "PLAN");
        formData.append("subCategory", payload.subCategory || payload.name || "Custom");
        formData.append("description", payload.description || "");

        if (payload.limits) {
          formData.append("limits", JSON.stringify(payload.limits));
        }
        if (payload.featuresToggles) {
          formData.append("featuresToggles", JSON.stringify(payload.featuresToggles));
        }
        if (Array.isArray(payload.durations)) {
          formData.append("durations", JSON.stringify(payload.durations));
        }
        if (Array.isArray(payload.features)) {
          formData.append("features", JSON.stringify(payload.features));
        }
        if (payload.image) {
          formData.append("image", payload.image);
        }
        payloadToSend = formData;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.put(
        getAdminApiUrl(`plan/update/${id}`),
        payloadToSend,
        { headers },
      );

      toast.success(response.data.message || "Plan updated successfully", {
        toastId: "update-plan-toast",
      });
      return response.data;
    } catch (error) {
      let message = error.response?.data?.message || "Failed to update plan";
      toast.error(message, { toastId: "update-plan-toast" });
      return rejectWithValue(message);
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const getPlanByIdSlice = createSlice({
  name: "getPlanById",
  initialState: {
    plan: null,
    loading: false,
    error: null,
    updateLoading: false,
    updateSuccess: false,
    updateError: null,
  },
  reducers: {
    clearPlanById: (state) => {
      state.plan = null;
      state.error = null;
    },
    resetUpdateState: (state) => {
      state.updateLoading = false;
      state.updateSuccess = false;
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPlanById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPlanById.fulfilled, (state, action) => {
        state.loading = false;
        state.plan = action.payload.data;
      })
      .addCase(getPlanById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updatePlan.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
        state.updateSuccess = false;
      })
      .addCase(updatePlan.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.updateSuccess = true;
        state.plan = action.payload.data || state.plan;
      })
      .addCase(updatePlan.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload;
        state.updateSuccess = false;
      });
  },
});

export const { clearPlanById, resetUpdateState } = getPlanByIdSlice.actions;
export default getPlanByIdSlice.reducer;

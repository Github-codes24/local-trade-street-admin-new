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

export const createPlan = createAsyncThunk(
  "createPlan/create",
  async (planData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      let payloadToSend;
      if (planData instanceof FormData) {
        payloadToSend = planData;
      } else {
        const formData = new FormData();
        formData.append("name", planData.name || planData.subCategory || "New Plan");
        formData.append("title", planData.name || planData.subCategory || "New Plan");
        formData.append("tagline", planData.tagline || "");
        formData.append("badge", planData.badge || "");
        formData.append("colorTheme", planData.colorTheme || "emerald");
        formData.append("status", planData.status || "active");
        formData.append("isTrial", String(Boolean(planData.isTrial)));
        formData.append("trialDays", String(planData.trialDays || 7));
        formData.append("category", planData.category || "PLAN");
        formData.append("subCategory", planData.subCategory || planData.name || "Custom");
        formData.append("description", planData.description || "");

        if (planData.limits) {
          formData.append("limits", JSON.stringify(planData.limits));
        }
        if (planData.featuresToggles) {
          formData.append("featuresToggles", JSON.stringify(planData.featuresToggles));
        }
        if (Array.isArray(planData.durations)) {
          formData.append("durations", JSON.stringify(planData.durations));
        }
        if (Array.isArray(planData.features)) {
          formData.append("features", JSON.stringify(planData.features));
        }
        if (planData.image) {
          formData.append("image", planData.image);
        }
        payloadToSend = formData;
      }

      const response = await axios.post(getAdminApiUrl("plan/create"), payloadToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success(response.data.message || "Plan created successfully", {
        toastId: "create-plan-toast",
      });
      return response.data;
    } catch (error) {
      let message = error.response?.data?.message || "Failed to create plan";
      toast.error(message, { toastId: "create-plan-toast" });
      return rejectWithValue(message);
    }
  },
);

const createPlanSlice = createSlice({
  name: "createPlan",
  initialState: {
    loading: false,
    success: false,
    error: null,
    data: null,
  },
  reducers: {
    resetCreatePlanState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPlan.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createPlan.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload.data;
      })
      .addCase(createPlan.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetCreatePlanState } = createPlanSlice.actions;
export default createPlanSlice.reducer;

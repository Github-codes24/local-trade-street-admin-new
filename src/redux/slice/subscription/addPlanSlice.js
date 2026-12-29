import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createPlan as createPlanRequest } from "../../../services/subscriptionService";

export const createPlan = createAsyncThunk(
  "createPlan/create",
  async (planData, { rejectWithValue }) => {
    try {
      let payloadToSend;
      if (planData instanceof FormData) {
        payloadToSend = planData;
      } else {
        const formData = new FormData();
        formData.append(
          "name",
          planData.name || planData.subCategory || "New Plan",
        );
        formData.append(
          "title",
          planData.name || planData.subCategory || "New Plan",
        );
        formData.append("tagline", planData.tagline || "");
        formData.append("badge", planData.badge || "");
        formData.append("colorTheme", planData.colorTheme || "emerald");
        formData.append("status", planData.status || "active");
        formData.append("isTrial", String(Boolean(planData.isTrial)));
        formData.append("trialDays", String(planData.trialDays || 7));
        formData.append("category", planData.category || "PLAN");
        formData.append(
          "subCategory",
          planData.subCategory || planData.name || "Custom",
        );
        formData.append("description", planData.description || "");

        if (planData.limits) {
          formData.append("limits", JSON.stringify(planData.limits));
        }
        if (planData.featuresToggles) {
          formData.append(
            "featuresToggles",
            JSON.stringify(planData.featuresToggles),
          );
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

      const response = await createPlanRequest(payloadToSend);
      toast.success(response?.message || "Plan created successfully", {
        toastId: "create-plan-toast",
      });
      return response;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to create plan";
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
        state.data = action.payload?.data || null;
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

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { updateTelecaller as updateTelecallerRequest } from "../../../services/telecallerService";

export const updateTelecaller = createAsyncThunk(
  "telecaller/updateTelecaller",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const data = await updateTelecallerRequest(id, payload);
      toast.success(data?.message || "Telecaller updated successfully");
      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update telecaller";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const telecallerSlice = createSlice({
  name: "telecaller",
  initialState: {
    telecaller: null,
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearTelecallerState: (state) => {
      state.error = null;
      state.successMessage = null;
      state.telecaller = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateTelecaller.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateTelecaller.fulfilled, (state, action) => {
        state.loading = false;
        state.telecaller = action.payload?.data ?? null;
        state.successMessage =
          action.payload?.message || "Telecaller updated successfully";
      })
      .addCase(updateTelecaller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTelecallerState } = telecallerSlice.actions;
export default telecallerSlice.reducer;

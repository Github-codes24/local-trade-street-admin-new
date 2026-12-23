import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/telecaller`;

export const updateTelecaller = createAsyncThunk(
  "telecaller/updateTelecaller",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${BASE_URL}/update-telecaller/${id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      toast.success(response.data.message || "Telecaller updated successfully");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update telecaller";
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
        state.telecaller = action.payload.data;
        state.successMessage = action.payload.message;
      })
      .addCase(updateTelecaller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTelecallerState } = telecallerSlice.actions;
export default telecallerSlice.reducer;
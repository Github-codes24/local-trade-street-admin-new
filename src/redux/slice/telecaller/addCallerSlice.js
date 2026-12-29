import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createTelecaller as createTelecallerRequest } from "../../../services/telecallerService";

export const createTelecaller = createAsyncThunk(
  "telecaller/create",
  async (telecallerData, { rejectWithValue }) => {
    try {
      const data = await createTelecallerRequest(telecallerData);
      toast.success(data?.message || "Telecaller created successfully!");
      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || "Something went wrong";
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

const telecallerSlice = createSlice({
  name: "telecaller",
  initialState: {
    loading: false,
    success: false,
    error: null,
    data: null,
  },
  reducers: {
    resetState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createTelecaller.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createTelecaller.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(createTelecaller.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetState } = telecallerSlice.actions;
export default telecallerSlice.reducer;

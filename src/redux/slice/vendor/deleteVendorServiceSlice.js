import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/admin/vendor/deleteVendorService`;

export const deleteService = createAsyncThunk(
  "service/delete",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE}/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Service Deleted Successfully");
      return id;
    } catch (error) {
      const msg = error.response?.data?.message || "Something went wrong";
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

const deleteSlice = createSlice({
  name: "deleteService",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetDeleteState: (state) => {
      state.success = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteService.pending, (state) => { state.loading = true; })
      .addCase(deleteService.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { resetDeleteState } = deleteSlice.actions;
export default deleteSlice.reducer;
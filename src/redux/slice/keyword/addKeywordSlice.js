import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/keywordmanagement/create`;

export const createServiceKeyword = createAsyncThunk(
  "keywords/createServiceKeyword",
  async (payload, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(API_URL, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      toast.success(response.data.message || "Keyword created successfully!");
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to create keyword";
      toast.error(errorMsg);
      return rejectWithValue(errorMsg);
    }
  }
);

const keywordSlice = createSlice({
  name: "keywords",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetStatus: (state) => {
      state.success = false;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createServiceKeyword.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createServiceKeyword.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createServiceKeyword.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetStatus } = keywordSlice.actions;
export default keywordSlice.reducer;

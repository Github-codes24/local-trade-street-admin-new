import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

// Environment variable se Base URL lena
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Async Thunk for deleting banner
export const removeBanner = createAsyncThunk(
  "banner/removeBanner",
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${BASE_URL}/admin/bannermanagement/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Success Toast
      toast.success(response.data.message || "Banner deleted successfully!");
      return { id, data: response.data };

    } catch (error) {
      const errorMessage = error.response?.data?.message || "Something went wrong";

      // Error Toast
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

const deleteBannerSlice = createSlice({
  name: "deleteBanner",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetDeleteState: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(removeBanner.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(removeBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = deleteBannerSlice.actions;
export default deleteBannerSlice.reducer;
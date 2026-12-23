import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const addBanner = createAsyncThunk(
  "banner/addBanner",
  async (formData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${BASE_URL}/admin/bannermanagement/addbanner`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success(response.data.message || "Banner added successfully!");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Upload failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const addBannerSlice = createSlice({
  name: "addBanner",
  initialState: { loading: false, success: false, error: null },
  reducers: {
    resetBannerState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addBanner.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addBanner.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(addBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetBannerState } = addBannerSlice.actions;
export default addBannerSlice.reducer;
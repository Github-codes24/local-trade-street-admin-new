import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { createSystemBanner } from "../../../services/bannerService";

export const addBanner = createAsyncThunk(
  "banner/addBanner",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await createSystemBanner(formData);
      toast.success(response?.message || "Banner added successfully!");
      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Upload failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  },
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
      .addCase(addBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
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

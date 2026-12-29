import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCustomerEnquiryRecords } from "../../../services/customerService";

export const fetchCustomerProfileData = createAsyncThunk(
  "customerprofile/fetchData",
  async (phone, { rejectWithValue }) => {
    try {
      return await getCustomerEnquiryRecords(phone);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Error fetching profile",
      );
    }
  },
);

const customerProfileSlice = createSlice({
  name: "customerprofile",
  initialState: {
    profileList: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetProfile: (state) => {
      state.profileList = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerProfileData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCustomerProfileData.fulfilled, (state, action) => {
        state.loading = false;
        state.profileList = Array.isArray(action.payload?.data)
          ? action.payload.data
          : Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(fetchCustomerProfileData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetProfile } = customerProfileSlice.actions;
export default customerProfileSlice.reducer;
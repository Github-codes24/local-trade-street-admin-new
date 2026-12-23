import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchCustomerProfileData = createAsyncThunk(
  "customerprofile/fetchData",
  async (phone, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");
      const response = await axios.get(
        `${RAW_BASE}/admin/customermanagement/getallcustomerenquiry?phone=${phone}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Error fetching profile",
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
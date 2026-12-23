import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api/admin";

// 1. Preview Excel Thunk
export const previewVendorExcel = createAsyncThunk(
  "uploadVendor/preview",
  async ({ file, serviceCategory, serviceSubcategories, state, city }, thunkAPI) => {
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("serviceCategory", serviceCategory);
      if (Array.isArray(serviceSubcategories)) {
        serviceSubcategories.forEach((sub) => {
          formData.append("serviceSubcategories[]", sub);
        });
      } else if (serviceSubcategories) {
        formData.append("serviceSubcategories[]", serviceSubcategories);
      }
      if (state) formData.append("state", state);
      if (city) formData.append("city", city);

      const response = await axios.post(
        `${API_BASE_URL}/admin/vendor/import/preview`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to generate preview. Please try again.";
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
);

export const confirmVendorImport = createAsyncThunk(
  "uploadVendor/confirm",
  async ({ category, serviceSubcategories, state, city, records }, thunkAPI) => {
    try {
      const token = localStorage.getItem("token");

      // Guarantee proper key mapping for nested addressInfo, serviceSubcategories and serviceRadius
      const mappedRecords = records.map((r) => {
        const name = r.name || r.Name || "";
        const phone = r.phone || r.phoneNumber || r.mobile || r["Phone Number"] || "";
        const password = r.password || r.Password || "";
        const email = r.email || r.Email || "";
        const companyName = r.businessName || r.companyName || r.company_name || r["Business Name"] || "";

        const officeAddress = r.address || r.officeAddress || r["Office Address"] || r.location || "";
        const recordCity = city || r.city || r.City || "";
        const recordState = state || r.state || r.State || "";
        const pinCode = r.pinCode || r.pincode || r["PIN Code"] || r["Pin Code"] || "";
        const serviceRadius = r.serviceRadius || r["Service Radius"] || "";

        const rawStatus = r.accountStatus || r.status || r.vendorStatus || "";
        const cleanStatus = String(rawStatus).toLowerCase().trim();
        const isInactive =
          cleanStatus === "inactive" ||
          cleanStatus === "deactive" ||
          cleanStatus === "deactivated" ||
          cleanStatus === "blocked" ||
          cleanStatus === "0" ||
          cleanStatus === "false" ||
          cleanStatus === "disabled";
        const finalStatus = isInactive ? "inactive" : "active";
        const finalAccountStatus = isInactive ? "Inactive" : "Active";

        return {
          ...r,
          name,
          phone,
          password,
          email,
          companyName,
          serviceCategory: category,
          serviceSubcategories: Array.isArray(serviceSubcategories) ? serviceSubcategories : [serviceSubcategories],
          verificationStatus: r.verificationStatus || "pending",
          status: finalStatus,
          accountStatus: finalAccountStatus,
          importStatus: r.importStatus || "NEW",
          addressInfo: {
            officeAddress,
            city: recordCity,
            state: recordState,
            pinCode,
            serviceRadius,
          },
          address: officeAddress,
          officeAddress,
          city: recordCity,
          state: recordState,
          pinCode,
          pincode: pinCode,
          serviceRadius,
        };
      });

      const response = await axios.post(
        `${API_BASE_URL}/admin/vendor/import/confirm`,
        {
          category,
          serviceCategory: category,
          subCategory: serviceSubcategories,
          serviceSubcategories: Array.isArray(serviceSubcategories) ? serviceSubcategories : [serviceSubcategories],
          state,
          city,
          records: mappedRecords,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      toast.success(response.data?.message || "Import completed successfully!");
      return response.data;
    } catch (err) {
      const msg = err?.response?.data?.message || "Confirm import failed. Please try again.";
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
);

const uploadVendorSlice = createSlice({
  name: "uploadVendor",
  initialState: {
    loading: false,          // for preview action
    confirmLoading: false,   // for final insertion action
    success: false,          // true if import confirmed successfully
    previewData: null,       // stores preview response from backend
    confirmResult: null,     // stores confirm response from backend
    error: null,
  },
  reducers: {
    resetUploadState: (state) => {
      state.loading = false;
      state.confirmLoading = false;
      state.success = false;
      state.previewData = null;
      state.confirmResult = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Preview API Handlers
      .addCase(previewVendorExcel.pending, (state) => {
        state.loading = true;
        state.previewData = null;
        state.error = null;
      })
      .addCase(previewVendorExcel.fulfilled, (state, action) => {
        state.loading = false;
        state.previewData = action.payload;
      })
      .addCase(previewVendorExcel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Confirm API Handlers
      .addCase(confirmVendorImport.pending, (state) => {
        state.confirmLoading = true;
        state.error = null;
      })
      .addCase(confirmVendorImport.fulfilled, (state, action) => {
        state.confirmLoading = false;
        state.success = true;
        state.confirmResult = action.payload;
      })
      .addCase(confirmVendorImport.rejected, (state, action) => {
        state.confirmLoading = false;
        state.error = action.payload;
      });
  },
});

export const { resetUploadState } = uploadVendorSlice.actions;
export default uploadVendorSlice.reducer;
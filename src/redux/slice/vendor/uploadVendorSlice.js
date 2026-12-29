import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import {
  confirmVendorImport as submitVendorImport,
  previewVendorImport,
} from "../../../services/vendorService";

// 1. Preview Excel Thunk
export const previewVendorExcel = createAsyncThunk(
  "uploadVendor/preview",
  async ({ file, serviceCategory, serviceSubcategories, state, city }, thunkAPI) => {
    try {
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

      const response = await previewVendorImport(formData);
      if (response?.success === false || !Array.isArray(response?.records)) {
        throw new Error(response?.message || "Invalid service-provider import preview");
      }
      return response;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to generate preview.";
      toast.error(msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
);

export const confirmVendorImport = createAsyncThunk(
  "uploadVendor/confirm",
  async ({ category, serviceSubcategories, state, city, records, emailRequirementSource }, thunkAPI) => {
    try {
      if (!Array.isArray(records)) {
        throw new Error("The import preview did not contain valid records.");
      }
      if (!["e-talash", "local-trade-street"].includes(emailRequirementSource)) {
        throw new Error("Select a source system before confirming the import.");
      }
      if (
        emailRequirementSource === "local-trade-street" &&
        records.some((record) => !String(record.email || record.Email || "").trim())
      ) {
        throw new Error("Email is required for Local Trade Street service providers.");
      }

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

      const response = await submitVendorImport({
        category,
        serviceCategory: category,
        subCategory: serviceSubcategories,
        serviceSubcategories: Array.isArray(serviceSubcategories) ? serviceSubcategories : [serviceSubcategories],
        state,
        city,
        records: mappedRecords,
      });
      if (response?.success === false) {
        throw new Error(response.message || "Service-provider import failed");
      }
      toast.success(response?.message || "Service-provider import completed");
      return response;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Confirm import failed.";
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
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "axios";
// import { toast } from "react-toastify";

// const BASE_URL = "https://e-talash-backend.onrender.com/api/admin";

// // ─── Async Thunk ────────────────────────────────────────────────────────────

// export const createService = createAsyncThunk(
//   "service/createService",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const response = await axios.post(
//         `${BASE_URL}/service/create`,
//         formData,
//         {
//           headers: { "Content-Type": "multipart/form-data" },
//         },
//       );
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || "Something went wrong",
//       );
//     }
//   },
// );

// // ─── Slice ───────────────────────────────────────────────────────────────────

// const serviceSlice = createSlice({
//   name: "service",
//   initialState: {
//     services: [],
//     loading: false,
//     error: null,
//     successMessage: null,
//   },
//   reducers: {
//     clearServiceState: (state) => {
//       state.loading = false;
//       state.error = null;
//       state.successMessage = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(createService.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//         state.successMessage = null;
//       })
//       .addCase(createService.fulfilled, (state, action) => {
//         state.loading = false;
//         state.successMessage = action.payload.message;
//         state.services.push(action.payload.data);

//         // Success Toast Notification
//         toast.success(
//           action.payload.message || "Service created successfully!",
//           {
//             position: "top-right",
//             autoClose: 3000,
//           },
//         );
//       })
//       .addCase(createService.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;

//         // Error Toast Notification
//         toast.error(action.payload || "Failed to create service", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       });
//   },
// });

// export const { clearServiceState } = serviceSlice.actions;

// // ─── FIX: Exporting the Reducer ──────────────────────────────────────────────
// // Yeh line missing thi jiski wajah se 'store.js' mein error aa raha tha
// export default serviceSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

// Vite mein env variables ko access karne ka sahi tarika
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api";

// ─── Async Thunk ────────────────────────────────────────────────────────────

export const createService = createAsyncThunk(
  "service/createService",
  async (formData, { rejectWithValue }) => {
    try {
      const cleanBase = BASE_URL.replace(/\/admin$/, "");
      const response = await axios.post(
        `${cleanBase}/admin/service/create`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong",
      );
    }
  },
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const serviceSlice = createSlice({
  name: "service",
  initialState: {
    services: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearServiceState: (state) => {
      state.loading = false;
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createService.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createService.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
        state.services.push(action.payload.data);
      })
      .addCase(createService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;

        // Error Toast Notification
        toast.error(action.payload || "Failed to create service", {
          position: "top-right",
          autoClose: 3000,
        });
      });
  },
});

export const { clearServiceState } = serviceSlice.actions;

// Exporting the Reducer
export default serviceSlice.reducer;
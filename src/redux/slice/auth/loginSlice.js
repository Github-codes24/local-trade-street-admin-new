import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { API_CONFIGURED, adminApiClient } from "../../../services/api";
import { updateAdminProfileRequest } from "../../../services/adminProfileService";

const API_CONFIGURATION_ERROR =
  "Authentication service is not configured. Set VITE_API_BASE_URL to request an OTP.";

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "undefined" || raw === "null") return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse stored user", e);
    return null;
  }
};

// ── Send OTP Async Thunk ──
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (mobile, { rejectWithValue }) => {
    if (!API_CONFIGURED) {
      toast.error(API_CONFIGURATION_ERROR, { toastId: "auth-api-not-configured" });
      return rejectWithValue(API_CONFIGURATION_ERROR);
    }

    try {
      const response = await adminApiClient.post("auth/send-otp", {
        mobile,
      });
      if (response.data?.success === false) {
        const message = response.data.message || "Failed to send OTP.";
        toast.error(message, { toastId: "otp-send-error" });
        return rejectWithValue(message);
      }

      const respData = response.data;
      const extractedOtp =
        respData?.otp ||
        respData?.OTP ||
        respData?.code ||
        respData?.tempOtp ||
        respData?.data?.otp ||
        respData?.data?.OTP ||
        respData?.data?.code ||
        respData?.data?.tempOtp ||
        (typeof respData?.data === "string" && /^\d{4,6}$/.test(respData.data) ? respData.data : null) ||
        (typeof respData?.data === "number" ? String(respData.data) : null) ||
        (typeof respData?.message === "string" ? respData.message.match(/\b\d{4,6}\b/)?.[0] : null);

      toast.success(response.data?.message || "OTP sent successfully!", {
        toastId: "otp-send-success",
      });
      return { mobile, data: response.data, otp: extractedOtp ? String(extractedOtp) : null };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message ||
        "Failed to send OTP. Please try again.";
      toast.error(message, { toastId: "otp-send-failed" });
      return rejectWithValue(message);
    }
  }
);

// ── Verify OTP Async Thunk ──
export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async ({ mobile, otp }, { rejectWithValue }) => {
    if (!API_CONFIGURED) {
      toast.error(API_CONFIGURATION_ERROR, { toastId: "auth-api-not-configured" });
      return rejectWithValue(API_CONFIGURATION_ERROR);
    }

    try {
      const response = await adminApiClient.post("auth/verify-otp", {
        mobile,
        otp,
      });

      const token = response.data?.token;
      if (token && response.data?.success !== false) {
        const user = response.data.user || response.data.data || { mobile };
        try {
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(user));
        } catch {
          const message = "Unable to save the admin session in this browser.";
          toast.error(message, { toastId: "login-storage-error" });
          return rejectWithValue(message);
        }

        toast.success(response.data.message || "Login successful!", {
          toastId: "login-success",
        });
        return { token, user, data: response.data };
      }

      const msg =
        response.data?.message ||
        "The sign-in response did not include a session token.";
      toast.error(msg, { toastId: "otp-verify-error" });
      return rejectWithValue(msg);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message ||
        "Invalid or expired OTP. Please try again.";
      toast.error(message, { toastId: "otp-verify-failed" });
      return rejectWithValue(message);
    }
  }
);

// ── Password Login Async Thunk ──
export const loginWithPassword = createAsyncThunk(
  "auth/loginWithPassword",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await adminApiClient.post("auth/login", {
        email,
        password,
      });

      if (response.data && (response.data.success === true || response.data.token)) {
        const token = response.data.token;
        const user = response.data.user || response.data.data || { email };

        try {
          if (!token) {
            return rejectWithValue("The sign-in response did not include a session token.");
          }
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(user));
        } catch {
          const message = "Unable to save the admin session in this browser.";
          toast.error(message, { toastId: "login-storage-error" });
          return rejectWithValue(message);
        }

        toast.success(response.data.message || "Login successful!", {
          toastId: "login-success",
        });

        return { token, user, data: response.data };
      }

      const msg = response.data?.message || "Invalid email or password.";
      toast.error(msg, { toastId: "login-pwd-error" });
      return rejectWithValue(msg);
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed. Please check your credentials.";
      toast.error(message, { toastId: "login-pwd-failed" });
      return rejectWithValue(message);
    }
  }
);

// ── Update Admin Profile Async Thunk ──
export const updateAdminProfile = createAsyncThunk(
  "auth/updateAdminProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      return await updateAdminProfileRequest(profileData);
    } catch (error) {
      const message =
        error.response?.data?.message || "Profile update failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Compatibility exports
export const verifyOtpLogin = verifyOtp;
export const adminLogin = sendOtp;

const storedToken = localStorage.getItem("token");
const storedUser = getStoredUser();

const initialState = {
  mobile: "",
  email: "",
  otp: "",
  receivedOtp: null,
  otpSent: false,
  emailOtpSent: false,
  loading: false,
  error: null,
  timer: 30,
  isAuthenticated: !!storedToken,
  user: storedUser,
  token: storedToken || null,
  tokenExpired: false,
};

const loginSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setMobile: (state, action) => {
      state.mobile = action.payload;
    },
    setEmail: (state, action) => {
      state.email = action.payload;
    },
    setOtp: (state, action) => {
      state.otp = action.payload;
    },
    resetOtpSent: (state) => {
      state.otpSent = false;
      state.emailOtpSent = false;
      state.otp = "";
      state.receivedOtp = null;
    },
    logout: (state) => {
      const hadToken = !!localStorage.getItem("token");
      state.mobile = "";
      state.email = "";
      state.otp = "";
      state.receivedOtp = null;
      state.otpSent = false;
      state.emailOtpSent = false;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.tokenExpired = false;
      state.loading = false;
      state.error = null;

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (hadToken) {
        toast.success("Logged out successfully");
      }
    },
    setTokenExpired: (state, action) => {
      state.tokenExpired = action.payload;
    },
    clearTokenExpired: (state) => {
      state.tokenExpired = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── sendOtp ──
      .addCase(sendOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSent = true;
        state.mobile = action.payload.mobile;
        state.receivedOtp = action.payload.otp || null;
        state.error = null;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ── verifyOtp ──
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.tokenExpired = false;
        state.error = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ── loginWithPassword ──
      .addCase(loginWithPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.tokenExpired = false;
        state.error = null;
      })
      .addCase(loginWithPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ── updateAdminProfile ──
      .addCase(updateAdminProfile.fulfilled, (state, action) => {
        const payloadData = action.payload?.data || action.payload || {};
        const userData = payloadData.user || payloadData.data || payloadData;
        const updatedUser = {
          ...(state.user || {}),
          name: typeof userData.name === "string" ? userData.name : state.user?.name,
          email: typeof userData.email === "string" ? userData.email : state.user?.email,
          mobile:
            typeof userData.mobile === "string" || typeof userData.mobile === "number"
              ? String(userData.mobile)
              : typeof userData.phone === "string" || typeof userData.phone === "number"
              ? String(userData.phone)
              : state.user?.mobile,
          phone:
            typeof userData.mobile === "string" || typeof userData.mobile === "number"
              ? String(userData.mobile)
              : typeof userData.phone === "string" || typeof userData.phone === "number"
              ? String(userData.phone)
              : state.user?.phone,
          picture:
            typeof userData.picture === "string"
              ? userData.picture
              : typeof userData.profile_image === "string"
              ? userData.profile_image
              : state.user?.picture,
          role: typeof userData.role === "string" ? userData.role : state.user?.role || "superadmin",
        };

        state.user = updatedUser;
        try {
          localStorage.setItem("user", JSON.stringify(updatedUser));
        } catch (e) {
          console.error("Failed to update user in localStorage", e);
        }
        toast.success("Profile updated successfully");
      })
      .addCase(updateAdminProfile.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  setMobile,
  setEmail,
  setOtp,
  resetOtpSent,
  logout,
  setTokenExpired,
  clearTokenExpired,
} = loginSlice.actions;

export default loginSlice.reducer;
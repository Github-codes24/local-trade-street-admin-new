import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Loader2,
  RefreshCw,
  AlertCircle,
  KeyRound,
  Copy,
  Check,
} from "lucide-react";
import loginIllustration from "../../assets/auth/login.svg";
import logo from "../../assets/LOGO (jpg) (1).png";
import {
  sendOtp,
  verifyOtp,
  resetOtpSent,
} from "../../redux/slice/auth/loginSlice";

const OTP_LENGTH = 6;

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, otpSent, isAuthenticated, receivedOtp, error: authError } = useSelector(
    (state) => state.auth
  );

  // Mobile & OTP States
  const [mobile, setMobileLocal] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [serverOtp, setServerOtp] = useState("");
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [otpGeneratedAt, setOtpGeneratedAt] = useState(null);
  const [mobileError, setMobileError] = useState("");
  const [otpError, setOtpError] = useState("");

  const otpInputsRef = useRef([]);

  // Redirect to dashboard ONLY if user is already authenticated with a valid token
  // and is not in the middle of sending/verifying an OTP
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && isAuthenticated && !otpSent) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate, otpSent]);

  // Reset OTP state on initial mount
  useEffect(() => {
    dispatch(resetOtpSent());
  }, [dispatch]);

  // Sync redux error with local state
  useEffect(() => {
    if (authError) {
      const err =
        typeof authError === "string"
          ? authError
          : authError?.message || "An error occurred. Please try again.";
      if (otpSent) {
        setOtpError(err);
      } else {
        setMobileError(err);
      }
    }
  }, [authError, otpSent]);

  // Auto-focus 1st OTP input when OTP section is revealed
  useEffect(() => {
    if (otpSent && otpInputsRef.current[0]) {
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    }
  }, [otpSent]);

  // 60-Second Countdown timer logic for OTP
  useEffect(() => {
    let timerId;
    if (otpSent && countdown > 0) {
      timerId = setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [otpSent, countdown]);

  // Mobile number cleaning & validation helper
  const formatAndCleanMobile = (rawInput) => {
    let val = rawInput.replace(/\D/g, "");
    if (val.length === 12 && val.startsWith("91")) {
      val = val.slice(2);
    } else if (val.length === 11 && val.startsWith("0")) {
      val = val.slice(1);
    } else if (val.length > 10) {
      val = val.slice(-10);
    }
    return val.slice(0, 10);
  };

  const handleMobileChange = (e) => {
    const cleaned = formatAndCleanMobile(e.target.value);
    setMobileLocal(cleaned);
    if (mobileError) setMobileError("");
  };

  const handleMobilePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const cleaned = formatAndCleanMobile(pastedText);
    setMobileLocal(cleaned);
    if (mobileError) setMobileError("");
  };

  // Step 1: Send Mobile OTP
  const handleSendOtpSubmit = async (e) => {
    e.preventDefault();
    if (mobile.length !== 10) {
      setMobileError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setMobileError("");
    setOtpError("");

    const resultAction = await dispatch(sendOtp(mobile));
    if (sendOtp.fulfilled.match(resultAction)) {
      setOtp(Array(OTP_LENGTH).fill(""));
      setOtpError("");
      setCountdown(60); // Initialize 60s expiry countdown
      setOtpGeneratedAt(Date.now());

      const extracted =
        resultAction.payload?.otp ||
        resultAction.payload?.data?.otp ||
        resultAction.payload?.data?.OTP ||
        resultAction.payload?.data?.data?.otp ||
        resultAction.payload?.data?.data?.OTP ||
        "";
      if (extracted) {
        setServerOtp(String(extracted));
      }
    } else if (sendOtp.rejected.match(resultAction)) {
      const err =
        resultAction.payload ||
        resultAction.error?.message ||
        "Failed to send OTP. Please try again.";
      setMobileError(typeof err === "string" ? err : err?.message || "Failed to send OTP.");
    }
  };

  // Step 2: Resend Mobile OTP
  const handleResendOtp = async () => {
    if (loading || countdown > 0) return;
    setOtp(Array(OTP_LENGTH).fill(""));
    setOtpError("");

    const resultAction = await dispatch(sendOtp(mobile));
    if (sendOtp.fulfilled.match(resultAction)) {
      setCountdown(60); // Restart 60s countdown timer
      setOtpGeneratedAt(Date.now());
      const extracted =
        resultAction.payload?.otp ||
        resultAction.payload?.data?.otp ||
        resultAction.payload?.data?.OTP ||
        resultAction.payload?.data?.data?.otp ||
        resultAction.payload?.data?.data?.OTP ||
        "";
      if (extracted) {
        setServerOtp(String(extracted));
      }
      if (otpInputsRef.current[0]) {
        otpInputsRef.current[0].focus();
      }
    } else if (sendOtp.rejected.match(resultAction)) {
      const err =
        resultAction.payload ||
        resultAction.error?.message ||
        "Failed to resend OTP. Please try again.";
      setOtpError(typeof err === "string" ? err : err?.message || "Failed to resend OTP.");
    }
  };

  // OTP Input Handling
  const handleOtpChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    if (otpError) setOtpError("");
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);

    // Auto advance focus
    if (val && idx < OTP_LENGTH - 1) {
      otpInputsRef.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      if (otpError) setOtpError("");
      otpInputsRef.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    if (otpError) setOtpError("");
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pastedData) return;

    const newOtp = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);

    const focusIdx = Math.min(pastedData.length, OTP_LENGTH - 1);
    otpInputsRef.current[focusIdx]?.focus();
  };

  // Auto-fill OTP helper
  const handleAutoFillOtp = (codeToFill) => {
    const val = String(codeToFill || displayOtp).trim();
    if (!val) return;
    const newOtp = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < Math.min(val.length, OTP_LENGTH); i++) {
      newOtp[i] = val[i];
    }
    setOtp(newOtp);
    if (otpError) setOtpError("");
    const nextIdx = Math.min(val.length, OTP_LENGTH) - 1;
    if (otpInputsRef.current[nextIdx]) {
      otpInputsRef.current[nextIdx]?.focus();
    }
  };

  // Copy OTP helper
  const handleCopyOtp = (code) => {
    const val = String(code || displayOtp).trim();
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Step 2: Verify Mobile OTP Submit
  const handleVerifyOtpSubmit = async (e) => {
    if (e) e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length !== OTP_LENGTH) {
      setOtpError("Please enter the complete 6-digit OTP code.");
      return;
    }

    // Security Check: Enforce 60-second OTP expiration
    const isExpired = countdown === 0 || (otpGeneratedAt && Date.now() - otpGeneratedAt > 60000);
    if (isExpired) {
      setOtpError("This OTP has expired after 60 seconds. Please click 'Resend OTP' to request a new code.");
      return;
    }

    setOtpError("");

    const resultAction = await dispatch(verifyOtp({ mobile, otp: fullOtp }));
    if (verifyOtp.fulfilled.match(resultAction)) {
      setOtpError("");
      navigate("/", { replace: true });
    } else {
      const err =
        resultAction.payload ||
        resultAction.error?.message ||
        "Invalid or expired OTP. Please try again.";
      setOtpError(
        typeof err === "string"
          ? err
          : err?.message || "Invalid or expired OTP. Please try again."
      );
    }
  };

  const handleEditInput = () => {
    dispatch(resetOtpSent());
    setOtp(Array(OTP_LENGTH).fill(""));
    setServerOtp("");
    setOtpError("");
    setMobileError("");
    setCountdown(60);
    setOtpGeneratedAt(null);
  };

  const maskedMobile = mobile ? `******${mobile.slice(-4)}` : "";
  const displayOtp = serverOtp || receivedOtp;

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="flex flex-1 items-center justify-center gap-8 max-w-7xl w-full">
        
        {/* Left Column: Logo + Login Card */}
        <div className="flex flex-col items-center w-full max-w-md">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <img
              src={logo}
              alt="eTalash Logo"
              className="h-12 w-12 object-contain flex-shrink-0"
            />
            <div className="flex flex-col text-left">
              <span className="text-2xl font-bold text-gray-900 leading-tight tracking-tight">
                eTalash
              </span>
              <span className="text-xs font-semibold text-[#166534] leading-none tracking-wide">
                Admin Panel
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-[#16A34A]/10 border border-green-200/80 p-8 w-full flex-shrink-0 relative overflow-hidden">
            
            {/* Header Text */}
            <h1 className="text-3xl sm:text-4xl font-bold text-[#166534] text-center mb-2">
              Log In
            </h1>
            <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
              Access your Super Admin dashboard using Mobile OTP.
            </p>

            {/* ════════ OTP LOGIN FLOW ════════ */}
            <div>
              {!otpSent ? (
                /* ══ STEP 1: Enter Mobile Number ══ */
                <form onSubmit={handleSendOtpSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 font-medium">
                      Enter Mobile Number
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-sm font-semibold text-gray-400 select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        placeholder="Enter 10-digit mobile number"
                        value={mobile}
                        onChange={handleMobileChange}
                        onPaste={handleMobilePaste}
                        maxLength={10}
                        disabled={loading}
                        required
                        className={`w-full pl-11 pr-3 py-2.5 border rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:border-[#166534] focus:ring-[#166534]/30 transition-colors disabled:opacity-60 font-medium ${
                          mobileError ? "border-red-500 bg-red-50/30" : "border-gray-300"
                        }`}
                      />
                    </div>
                    {mobileError && (
                      <div className="mt-1 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                        <span>{mobileError}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || mobile.length !== 10}
                    className="w-full bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white font-semibold py-3 rounded-lg transition-all text-sm flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-green-600/10"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Requesting OTP...
                      </>
                    ) : (
                      "Request OTP"
                    )}
                  </button>
                </form>
              ) : (
                /* ══ STEP 2: Enter & Verify OTP ══ */
                <div>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 flex justify-between items-center">
                    <div className="text-xs text-gray-700 font-medium text-left">
                      OTP sent to <span className="font-bold text-gray-900">{maskedMobile}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleEditInput}
                      className="text-xs text-[#166534] hover:underline font-semibold cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  {/* ── ON-SCREEN OTP DISPLAY BANNER ── */}
                  {displayOtp && (
                    <div className="bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 border border-emerald-300/80 rounded-xl p-3 mb-5 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-[#166534] flex-shrink-0">
                            <KeyRound className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 block">
                              Your OTP Code
                            </span>
                            <span className="text-xl font-mono font-extrabold text-[#166534] tracking-widest block truncate">
                              {displayOtp}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyOtp(displayOtp)}
                            className="px-2.5 py-1.5 text-xs bg-white hover:bg-emerald-50/60 border border-emerald-200 text-gray-700 rounded-lg font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs"
                            title="Copy OTP"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-600 font-semibold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-gray-500" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAutoFillOtp(displayOtp)}
                            className="px-3 py-1.5 text-xs bg-[#16A34A] hover:bg-[#15803D] active:scale-95 text-white rounded-lg font-semibold transition cursor-pointer shadow-xs"
                            title="Fill OTP into input fields"
                          >
                            Auto Fill
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleVerifyOtpSubmit} className="flex flex-col gap-5">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs text-gray-600 font-medium">
                          Enter 6-Digit OTP Code
                        </label>
                        <span
                          className={`text-xs font-semibold ${
                            countdown > 0 ? "text-gray-500" : "text-red-500 font-bold"
                          }`}
                        >
                          {countdown > 0 ? `Valid for ${countdown}s` : "OTP Expired"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-1.5" onPaste={handleOtpPaste}>
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => (otpInputsRef.current[idx] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(e.target.value, idx)}
                            onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                            disabled={loading}
                            className={`w-10 h-11 text-center text-lg font-bold text-gray-900 border rounded-lg focus:outline-none focus:border-[#166534] focus:ring-[#166534]/30 transition-all disabled:opacity-60 ${
                              otpError
                                ? "border-red-500 bg-red-50/50"
                                : "border-gray-300 bg-gray-50"
                            }`}
                          />
                        ))}
                      </div>

                      {/* On-Screen Validation Error Message */}
                      {otpError && (
                        <div className="mt-2.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                          <span>{otpError}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading || otp.join("").length !== OTP_LENGTH}
                      className="w-full bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white font-semibold py-3 rounded-lg transition-all text-sm flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Verifying OTP...
                        </>
                      ) : (
                        "Verify & Login"
                      )}
                    </button>
                  </form>

                  {/* Resend OTP Footer */}
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-400">
                      {countdown > 0 ? "Didn't receive code?" : "Code expired?"}
                    </span>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading || countdown > 0}
                      className="text-[#166534] hover:underline font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                      <span>
                        {countdown > 0 ? `Resend OTP in ${countdown}s` : "Resend OTP"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Illustration Image */}
        <div className="hidden lg:flex items-center justify-center">
          <img
            src={loginIllustration}
            alt="Login Illustration"
            className="max-w-lg object-contain"
          />
        </div>

      </div>
    </div>
  );
};

export default Login;
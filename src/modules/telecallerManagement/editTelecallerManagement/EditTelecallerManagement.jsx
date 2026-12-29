import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  updateTelecaller,
  clearTelecallerState,
} from "../../../redux/slice/telecaller/editCallerSlice";
import {
  fetchTelecallerById,
  clearDetails,
} from "../../../redux/slice/telecaller/viewCallerSlice";
import LoaderSpinner from "../../../components/common/LoaderSpinner";

const TARGET_OPTIONS = ["50-100", "100-150", "150-200"];

function EditTelecallerManagement() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const redirectTimerRef = useRef(null);

  const {
    data: telecaller,
    loading: fetchLoading,
    error: fetchError,
  } = useSelector((state) => state.viewTelecaller || {});

  const {
    loading,
    successMessage,
    error: updateError,
  } = useSelector((state) => state.updatetelecaller || {});

  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [targetError, setTargetError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    mobileNumber: "",
    email: "",
    password: "",
    target: "50-100",
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchTelecallerById(id));
    }
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      dispatch(clearDetails());
      dispatch(clearTelecallerState());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (telecaller) {
      setFormData({
        name: telecaller.name || "",
        mobileNumber: telecaller.mobileNumber || "",
        email: telecaller.email || "",
        password: "",
        target: telecaller.target || "50-100",
      });
    }
  }, [telecaller]);

  useEffect(() => {
    if (successMessage) {
      setFormData((prev) => ({ ...prev, password: "" }));
      redirectTimerRef.current = setTimeout(() => {
        navigate("/telecaller");
      }, 1500);
    }
  }, [successMessage, navigate]);

  useEffect(() => {
    if (updateError) {
      const msg = updateError.toLowerCase();
      if (msg.includes("password") || msg.includes("same")) {
        setPasswordError(updateError);
      }
    }
  }, [updateError]);

  const validateMobileNumber = (val) => {
    if (!val) return "Mobile number is required";
    if (!/^\d+$/.test(val)) return "Mobile number must contain digits only";
    if (val.length !== 10) return "Mobile number must be exactly 10 digits";
    if (!/^[6-9]/.test(val))
      return "Mobile number must start with 6, 7, 8, or 9";
    if (/^(.)\1{9}$/.test(val))
      return "Mobile number cannot consist of repeating digits";
    return "";
  };

  const validateEmail = (val) => {
    if (!val) return "Email address is required";
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(val)) return "Please enter a valid email address";
    return "";
  };

  const validatePassword = (val) => {
    if (!val) return "";
    if (val.length < 8) return "Password must be at least 8 characters";
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(val)) {
      return "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "name") {
      if (value.length > 50) return;
      if (value.trim() && !/^[a-zA-Z\s]+$/.test(value)) {
        setNameError("Please enter a valid name (alphabets only)");
      } else {
        setNameError("");
      }
    }

    if (name === "mobileNumber") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 10) return;
      if (value.length > 0) {
        if (!/^[6-9]/.test(value)) {
          setMobileError("Mobile number must start with 6, 7, 8, or 9");
        } else if (value.length < 10) {
          setMobileError("Mobile number must be 10 digits");
        } else if (/^(.)\1{9}$/.test(value)) {
          setMobileError("Mobile number cannot consist of repeating digits");
        } else {
          setMobileError("");
        }
      } else {
        setMobileError("");
      }
    }

    if (name === "email") {
      setEmailError(value.trim() ? validateEmail(value) : "");
    }

    if (name === "password") {
      setPasswordError(value ? validatePassword(value) : "");
      if (updateError) {
        dispatch(clearTelecallerState());
      }
    }

    if (name === "target") {
      setTargetError(
        TARGET_OPTIONS.includes(value)
          ? ""
          : "Please select a valid target range"
      );
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (loading || !id) return;

    let hasError = false;
    if (!formData.name.trim()) {
      setNameError("Telecaller name is required");
      hasError = true;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      setNameError("Please enter a valid name (alphabets only)");
      hasError = true;
    } else if (formData.name.length > 50) {
      setNameError("Name cannot exceed 50 characters");
      hasError = true;
    }

    const mobErr = validateMobileNumber(formData.mobileNumber);
    if (mobErr) {
      setMobileError(mobErr);
      hasError = true;
    }

    const mailErr = validateEmail(formData.email);
    if (mailErr) {
      setEmailError(mailErr);
      hasError = true;
    }

    const passErr = validatePassword(formData.password);
    if (passErr) {
      setPasswordError(passErr);
      hasError = true;
    }

    if (!TARGET_OPTIONS.includes(formData.target)) {
      setTargetError("Please select a valid target range");
      hasError = true;
    }

    if (hasError) return;

    const payload = {
      name: formData.name,
      mobileNumber: formData.mobileNumber,
      email: formData.email,
      target: formData.target,
      ...(formData.password && { password: formData.password }),
    };
    dispatch(updateTelecaller({ id, payload }));
  };

  return (
    <div className="bg-white p-6 rounded-lg min-h-[60vh] flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Edit Telecaller
        </h1>
      </div>

      <hr className="border-gray-300 mb-6" />

      {fetchLoading ? (
        <div className="flex-1 flex justify-center items-center py-20">
          <LoaderSpinner />
        </div>
      ) : fetchError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700"
        >
          <p className="font-semibold mb-3">{fetchError}</p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => dispatch(fetchTelecallerById(id))}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => navigate("/telecaller")}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Back to List
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleUpdate} noValidate>
          {updateError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {updateError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mt-2">
            {/* Telecaller Name */}
            <div>
              <label className="text-sm font-semibold text-gray-600">
                Telecaller Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                maxLength={50}
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter Telecaller Name"
                className={`w-full mt-1 border bg-[#F7F8F9] rounded-md p-2.5 outline-none text-sm ${
                  nameError ? "border-red-500" : "border-[#D9D9D9]"
                }`}
              />
              {nameError && (
                <p className="text-red-500 text-xs mt-1">{nameError}</p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="text-sm font-semibold text-gray-600">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <div
                className={`flex mt-1 border bg-[#F7F8F9] rounded-md outline-none ${
                  mobileError ? "border-red-500" : "border-[#D9D9D9]"
                }`}
              >
                <span className="px-3 py-2.5 text-sm text-gray-500 border-r border-gray-200">
                  +91
                </span>
                <input
                  type="text"
                  name="mobileNumber"
                  maxLength={10}
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  placeholder="Enter Telecaller Number"
                  className="w-full p-2.5 outline-none bg-transparent text-sm"
                />
              </div>
              {mobileError && (
                <p className="text-red-500 text-xs mt-1">{mobileError}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-semibold text-gray-600">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@gmail.com"
                className={`w-full mt-1 border bg-[#F7F8F9] rounded-md p-2.5 outline-none text-sm ${
                  emailError ? "border-red-500" : "border-[#D9D9D9]"
                }`}
              />
              {emailError && (
                <p className="text-red-500 text-xs mt-1">{emailError}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-semibold text-gray-600">
                Password
              </label>
              <div
                className={`flex items-center mt-1 border bg-[#F7F8F9] rounded-md outline-none ${
                  passwordError ? "border-red-500" : "border-[#D9D9D9]"
                }`}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password (optional)"
                  className="w-full p-2.5 outline-none bg-transparent text-sm"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="px-3 text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {passwordError && (
                <p className="text-red-500 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            {/* Target */}
            <div>
              <label className="text-sm font-semibold text-gray-600">
                Target <span className="text-red-500">*</span>
              </label>
              <select
                name="target"
                value={formData.target}
                onChange={handleChange}
                className={`w-full mt-1 border bg-[#F7F8F9] rounded-md p-2.5 outline-none text-sm ${
                  targetError ? "border-red-500" : "border-[#D9D9D9]"
                }`}
              >
                {TARGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {targetError && (
                <p className="text-red-500 text-xs mt-1">{targetError}</p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-center gap-6 mt-12">
            <button
              type="button"
              onClick={() => navigate("/telecaller")}
              disabled={loading}
              className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl py-2.5 px-8 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-10 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer"
            >
              {loading ? "Updating..." : "Update Telecaller"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default EditTelecallerManagement;

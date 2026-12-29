import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createTelecaller,
  resetState,
} from "../../../redux/slice/telecaller/addCallerSlice";

const TARGET_OPTIONS = ["50-100", "100-150", "150-200"];

function AddTelecallerManagemet() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, success, error } = useSelector(
    (state) => state.telecaller || {}
  );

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

  const validateMobileNumber = (val) => {
    if (!val) {
      return "Mobile number is required";
    }
    if (!/^\d+$/.test(val)) {
      return "Mobile number must contain digits only";
    }
    if (val.length !== 10) {
      return "Mobile number must be exactly 10 digits";
    }
    if (!/^[6-9]/.test(val)) {
      return "Mobile number must start with 6, 7, 8, or 9";
    }
    if (/^(.)\1{9}$/.test(val)) {
      return "Mobile number cannot consist of repeating digits";
    }
    return "";
  };

  const validateEmail = (val) => {
    if (!val) {
      return "Email address is required";
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(val)) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const validatePassword = (val) => {
    if (!val) {
      return "Password is required";
    }
    if (val.length < 8) {
      return "Password must be at least 8 characters";
    }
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
    }

    if (name === "target") {
      setTargetError(
        TARGET_OPTIONS.includes(value) ? "" : "Please select a valid target range"
      );
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;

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

    dispatch(createTelecaller(formData));
  };

  useEffect(() => {
    if (success) {
      dispatch(resetState());
      navigate("/telecaller");
    }
  }, [success, dispatch, navigate]);

  useEffect(() => {
    return () => {
      dispatch(resetState());
    };
  }, [dispatch]);

  return (
    <div className="bg-white p-6 rounded-lg">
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
          Add Telecaller
        </h1>
      </div>
      <hr className="border-gray-300 mb-6" />

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Name */}
          <div>
            <label className="text-sm font-semibold text-gray-600">
              Telecaller Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              required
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

          {/* Mobile */}
          <div>
            <label className="text-sm font-semibold text-gray-600">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <div
              className={`flex mt-1 border rounded-md bg-[#F7F8F9] outline-none ${
                mobileError ? "border-red-500" : "border-[#D9D9D9]"
              }`}
            >
              <span className="px-3 py-2.5 text-sm text-gray-500 border-r border-gray-200">
                +91
              </span>
              <input
                type="text"
                name="mobileNumber"
                required
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter 10 digit number"
                maxLength={10}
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
              required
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
              Password <span className="text-red-500">*</span>
            </label>
            <div
              className={`flex items-center mt-1 border bg-[#F7F8F9] rounded-md outline-none ${
                passwordError ? "border-red-500" : "border-[#D9D9D9]"
              }`}
            >
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter Password"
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
            disabled={loading}
            onClick={() => navigate("/telecaller")}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl py-2.5 px-8 text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-10 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer"
          >
            {loading ? "Adding..." : "Add Telecaller"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddTelecallerManagemet;

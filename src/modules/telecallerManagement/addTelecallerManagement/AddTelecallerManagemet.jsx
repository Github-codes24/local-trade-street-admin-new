import { ArrowLeft, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  createTelecaller,
  resetState,
} from "../../../redux/slice/telecaller/addCallerSlice";

function AddTelecallerManagemet() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, success, error } = useSelector((state) => state.telecaller);

  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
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
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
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
      if (!/^\d*$/.test(value)) return; // sirf digits allow
      if (value.length > 10) return; // max 10 digits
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
      if (value.trim()) {
        const err = validateEmail(value);
        setEmailError(err);
      } else {
        setEmailError("");
      }
    }

    if (name === "password") {
      if (value) {
        const err = validatePassword(value);
        setPasswordError(err);
      } else {
        setPasswordError("");
      }
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setNameError("Telecaller name is required");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      setNameError("Please enter a valid name (alphabets only)");
      return;
    }
    if (formData.name.length > 50) {
      setNameError("Name cannot exceed 50 characters");
      return;
    }
    const mobErr = validateMobileNumber(formData.mobileNumber);
    if (mobErr) {
      setMobileError(mobErr);
      return;
    }
    const mailErr = validateEmail(formData.email);
    if (mailErr) {
      setEmailError(mailErr);
      return;
    }
    const passErr = validatePassword(formData.password);
    if (passErr) {
      setPasswordError(passErr);
      return;
    }
    dispatch(createTelecaller(formData));
  };

  useEffect(() => {
    if (success) {
      dispatch(resetState());
      navigate("/telecaller");
    }
    if (error) {
      toast.error(error);
      dispatch(resetState());
    }
  }, [success, error, dispatch, navigate]);

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] hover:border-green-200 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Add TeleCaller
        </h1>
      </div>
      <hr className="border-gray-300 py-2" />

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-6 items-centre">
          {/* Name */}
          <div>
            <label className="text-sm font-semibold text-gray-600">Telecaller Name <span className="text-red-500">*</span> </label>
            <input
              type="text"
              name="name"
              required
              maxLength={50}
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter Telecaller Name"
              className={`w-full mt-1 border bg-[#F7F8F9] rounded-md p-2 outline-none ${
                nameError ? "border-red-500" : "border-[#D9D9D9]"
              }`}
            />
            {nameError && (
              <p className="text-red-500 text-xs mt-1">{nameError}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label className="text-sm  font-semibold text-gray-600">Mobile Number <span className="text-red-500">*</span></label>
            <div
              className={`flex border rounded-md bg-[#F7F8F9] outline-none ${
                mobileError ? "border-red-500" : "border-[#D9D9D9]"
              }`}
            >
              <span className="px-3 py-2 text-gray-500">+91</span>
              <input
                type="text"
                name="mobileNumber"
                required
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter 10 digit number"
                maxLength={10}
                className="w-full p-2 outline-none bg-transparent"
              />
            </div>
            {mobileError && (
              <p className="text-red-500 text-xs mt-1">{mobileError}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-semibold text-gray-600">Email Address <span className="text-red-500">*</span> </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="example@gmail.com"
              className={`w-full mt-1 border bg-[#F7F8F9] rounded-md p-2 outline-none ${
                emailError ? "border-red-500" : "border-[#D9D9D9]"
              }`}
            />
            {emailError && (
              <p className="text-red-500 text-xs mt-1">{emailError}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-semibold text-gray-600">Password <span className="text-red-500">*</span> </label>
            <div className={`flex items-center border bg-[#F7F8F9] rounded-md outline-none ${
              passwordError ? "border-red-500" : "border-[#D9D9D9]"
            }`}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter Password"
                className="w-full p-2 outline-none bg-transparent"
              />
              <Eye
                size={18}
                className="mr-3 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>
            {passwordError && (
              <p className="text-red-500 text-xs mt-1">{passwordError}</p>
            )}
          </div>

          {/* Target */}
          <div>
            <label className="text-sm font-semibold text-gray-600">Target <span className="text-red-500">*</span> </label>
            <select
              name="target"
              value={formData.target}
              onChange={handleChange}
              className="w-full mt-1 border border-[#D9D9D9] bg-[#F7F8F9] rounded-md p-2 outline-none"
            >
              <option value="50-100">50-100</option>
              <option value="100-150">100-150</option>
              <option value="150-200">150-200</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-6 mt-16">
          <button
            type="button"
            onClick={() => navigate("/telecaller")}
            className="border border-black rounded-lg py-1 px-[35px] cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-10 py-3 rounded-xl text-sm font-bold text-white bg-[#16A34A] hover:bg-green-600 active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {loading ? "Adding..." : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddTelecallerManagemet;

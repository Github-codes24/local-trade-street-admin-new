import { ArrowLeft, Eye } from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  updateTelecaller,
  clearTelecallerState,
} from "../../../redux/slice/telecaller/editCallerSlice";
import {
  fetchTelecallerById,
  clearDetails,
} from "../../../redux/slice/telecaller/viewCallerSlice";
import LoaderSpinner from "../../../components/common/LoaderSpinner"; // update path as needed

function EditTelecallerManagement() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { id } = useParams();

  const { data: telecaller, loading: fetchLoading } = useSelector(
    (state) => state.viewTelecaller,
  );

  const { loading, successMessage, error: updateError } = useSelector(
    (state) => state.updatetelecaller,
  );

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

  useEffect(() => {
    if (id) {
      dispatch(fetchTelecallerById(id));
    }
    return () => {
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
      setTimeout(() => {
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
      return "";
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
      if (updateError) {
        dispatch(clearTelecallerState());
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = () => {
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
    <div className="bg-white p-6 rounded-lg min-h-screen flex flex-col">

      {/* Header — always visible, never hides behind loader */}
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] hover:border-green-200 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Edit TeleCaller
        </h1>
      </div>

      <hr className="border-gray-300 py-2" />

      {/* Body — loader or form */}
      {fetchLoading ? (
        <div className="flex-1 flex justify-center items-center">
          <LoaderSpinner />
        </div>
      ) : (
        <>
          {/* Form */}
          <div className="grid grid-cols-2 gap-6 items-centre mt-2">
            {/* Telecaller Name */}
            <div>
              <label className="text-sm text-gray-600">Telecaller Name</label>
              <input
                type="text"
                name="name"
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

            {/* Mobile Number */}
            <div>
              <label className="text-sm text-gray-600">Mobile Number</label>
              <div className={`flex border bg-[#F7F8F9] rounded-md outline-none ${
                mobileError ? "border-red-500" : "border-[#D9D9D9]"
              }`}>
                <span className="px-3 py-2 text-gray-500">+91</span>
                <input
                  type="text"
                  name="mobileNumber"
                  maxLength={10}
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  placeholder="Enter Telecaller Number"
                  className="w-full p-2 outline-none bg-transparent"
                />
              </div>
              {mobileError && (
                <p className="text-red-500 text-xs mt-1">{mobileError}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-gray-600">Email Address</label>
              <input
                type="email"
                name="email"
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
              <label className="text-sm text-gray-600">Password</label>
              <div className={`flex items-center border bg-[#F7F8F9] rounded-md outline-none ${
                passwordError || (updateError && formData.password && (updateError.toLowerCase().includes("password") || updateError.toLowerCase().includes("same"))) ? "border-red-500" : "border-[#D9D9D9]"
              }`}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password (optional)"
                  className="w-full p-2 outline-none bg-transparent"
                />
                <Eye
                  size={18}
                  className="mr-3 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                />
              </div>
              {passwordError ? (
                <p className="text-red-500 text-xs mt-1">{passwordError}</p>
              ) : (updateError && formData.password && (updateError.toLowerCase().includes("password") || updateError.toLowerCase().includes("same"))) ? (
                <p className="text-red-500 text-xs mt-1">{updateError}</p>
              ) : null}
            </div>

            {/* Target */}
            <div>
              <label className="text-sm text-gray-600">Target</label>
              <select
                name="target"
                value={formData.target}
                onChange={handleChange}
                className="w-full mt-1 border border-[#D9D9D9] bg-[#F7F8F9] rounded-md p-2 outline-none"
              >
                <option>50-100</option>
                <option>100-150</option>
                <option>150-200</option>
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-center gap-6 mt-16">
            <button
              onClick={() => navigate("/telecaller")}
              disabled={loading}
              className="border border-black rounded-lg py-1 px-[35px] cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleUpdate}
              disabled={loading}
              className="px-10 py-3 rounded-xl text-sm font-bold text-white bg-[#16A34A] hover:bg-green-600 active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {loading ? "Updating..." : "Update"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default EditTelecallerManagement;

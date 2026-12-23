import React, { useState, useRef } from "react";
import profile from "../../assets/profile.svg";
import { useDispatch, useSelector } from "react-redux";
import { updateAdminProfile } from "../../redux/slice/auth/loginSlice";
import { toast } from "react-toastify";
import axios from "axios";
import {
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  KeyRound,
  SquarePen,
  Eye,
  EyeOff,
  Pencil,
  AlertCircle
} from "lucide-react";

const AdminProfile = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
  });

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [mobileError, setMobileError] = useState("");

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingProfileRef = useRef(false);
  const isChangingPasswordRef = useRef(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const validateName = (name) => {
    if (!name || !name.trim()) return "Full Name is required";
    const trimmed = name.trim();
    if (trimmed.length < 2) return "Full Name must be at least 2 characters long";
    if (trimmed.length > 50) return "Full Name cannot exceed 50 characters";
    const nameRegex = /^[a-zA-Z\s.'-]+$/;
    if (!nameRegex.test(trimmed)) {
      return "Full Name can only contain letters, spaces, dots, hyphens, and apostrophes";
    }
    return "";
  };

  const validateEmail = (email) => {
    if (!email || !email.trim()) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address";
    return "";
  };

  const validateMobile = (mobile) => {
    if (!mobile || !String(mobile).trim()) return "Mobile number is required";
    if (!/^\d{10}$/.test(String(mobile).trim())) return "Mobile number must be exactly 10 digits";
    return "";
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // reset password modal states
  const openPasswordModal = () => {
    setShowPasswordModal(true);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const closePasswordModal = () => {
    setShowPasswordModal(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSaveProfile = async () => {
    if (isSaving || isSavingProfileRef.current) return;

    const nErr = validateName(formData.name);
    const eErr = validateEmail(formData.email);
    const mErr = validateMobile(formData.mobile);

    setNameError(nErr);
    setEmailError(eErr);
    setMobileError(mErr);

    if (nErr || eErr || mErr) {
      toast.error(nErr || eErr || mErr, { toastId: "profile-validation-error" });
      return;
    }

    isSavingProfileRef.current = true;
    setIsSaving(true);
    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("email", formData.email.trim());
      payload.append("mobile", String(formData.mobile).trim());
      if (selectedFile) {
        payload.append("picture", selectedFile);
      }

      await dispatch(updateAdminProfile(payload)).unwrap();
      setShowEditModal(false);
    } catch (err) {
      const errMsg = err?.message || (typeof err === "string" ? err : "Profile update failed");
      console.error("Profile update error:", err);
      toast.error(errMsg, { toastId: "profile-update-error" });
    } finally {
      isSavingProfileRef.current = false;
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordLoading || isChangingPasswordRef.current) return;

    isChangingPasswordRef.current = true;
    let lockTimeout = setTimeout(() => {
      isChangingPasswordRef.current = false;
    }, 1000);

    if (!oldPassword) {
      toast.error("Old password is required", { toastId: "old-password-required" });
      return;
    }
    if (!newPassword) {
      toast.error("New password is required", { toastId: "new-password-required" });
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters", { toastId: "new-password-length" });
      return;
    }
    if (newPassword === oldPassword) {
      toast.error("New password cannot be the same as the previous password.", { toastId: "new-password-same" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match", { toastId: "passwords-dont-match" });
      return;
    }

    clearTimeout(lockTimeout);
    setPasswordLoading(true);
    try {
      const activeToken = token || localStorage.getItem("token");
      let base =
        import.meta.env.VITE_API_BASE_URL ||
        "https://e-talash-backend.onrender.com/api";
      base = base.replace(/\/+$/, "");
      if (!base.endsWith("/admin")) {
        base = `${base}/admin`;
      }
      
      const response = await axios.put(
        `${base}/auth/change-password`,
        {
          oldPassword,
          newPassword,
          confirmPassword
        },
        {
          headers: {
            Authorization: `Bearer ${activeToken}`
          }
        }
      );

      if (response.data && response.data.success === true) {
        toast.success(response.data.message || "Password changed successfully", { toastId: "change-password-success" });
        closePasswordModal();
      } else {
        toast.error(response.data?.message || "Failed to change password", { toastId: "change-password-fail" });
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to change password";
      toast.error(msg, { toastId: "change-password-error" });
    } finally {
      isChangingPasswordRef.current = false;
      setPasswordLoading(false);
    }
  };

  return (
    <div className="bg-[#F3F4F6] -m-6 min-h-screen p-6 flex flex-col">
      <div className="bg-white rounded shadow min-h-[calc(100vh-80px)] p-6 flex flex-col">

        {/* Page Title */}
        <h2 className="text-xl font-semibold mb-3">Admin Profile</h2>
        <hr className="mb-6" />

        {/* Profile Container */}
        <div className="bg-white rounded-lg shadow-sm p-4">

          {/* Top Section */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-7">

            <div className="flex items-center gap-5 min-w-0">
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                <img
                  src={user?.picture || user?.profile_image || profile}
                  alt="profile"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              </div>

              <div className="min-w-0">
                <h3
                  className="text-lg font-semibold truncate max-w-[200px] sm:max-w-xs md:max-w-md"
                  title={user?.name || "Admin"}
                >
                  {user?.name || "N/A"}
                </h3>
                <span className="flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full w-fit mt-1 font-medium">
                  <ShieldCheck size={16} /> Super Admin
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={openPasswordModal}
                className="flex items-center gap-2 px-3 py-2 border border-green-600 text-[#15803D] hover:bg-green-50 rounded-lg bg-white text-sm font-medium cursor-pointer transition-colors"
              >
                <KeyRound size={16} />
                Change Password
              </button>

              <button
                onClick={() => {
                  setFormData({
                    name: user?.name || "",
                    email: user?.email || "",
                    mobile: String(user?.mobile || user?.phone || ""),
                  });
                  setNameError("");
                  setEmailError("");
                  setMobileError("");
                  setPreviewUrl(user?.picture || user?.profile_image || profile);
                  setSelectedFile(null);
                  setShowEditModal(true);
                }}
                className="flex items-center gap-2 px-3 py-2 text-white rounded-lg text-sm font-medium bg-[#16A34A] hover:bg-[#15803D] shadow-sm cursor-pointer transition-colors"
              >
                <SquarePen size={16} />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">

            <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-6 flex items-center gap-5">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="text-[#15803D] w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  Mobile Number
                </p>
                <p className="text-base font-semibold text-gray-900 mt-1 truncate">
                  {user?.mobile || user?.phone || "N/A"}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-6 flex items-center gap-5">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mail className="text-[#15803D] w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  EMAIL ADDRESS
                </p>
                <p className="text-base font-semibold text-gray-900 mt-1 truncate" title={user?.email}>
                  {user?.email || "N/A"}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-6 flex items-center gap-5 col-span-1">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lock className="text-[#15803D] w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  Password
                </p>
                <p className="text-base font-semibold text-gray-900 mt-1">
                  ••••••••••••
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Change Password Popup */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-gray-100">

            <h2 className="text-xl font-bold text-gray-900 mb-5">Change Password</h2>

            {/* Old Password */}
            <div className="mb-4">
              <label className="text-xs font-semibold text-gray-600 block mb-1">Old Password *</label>
              <div className="relative">
                <input
                  type={showOldPassword ? "text" : "password"}
                  placeholder="Enter old password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#F9FAFB] border border-gray-300 rounded-lg px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-green-100"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="mb-4">
              <label className="text-xs font-semibold text-gray-600 block mb-1">Create New Password *</label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password (min 6 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#F9FAFB] border border-gray-300 rounded-lg px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-green-100"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-6">
              <label className="text-xs font-semibold text-gray-600 block mb-1">Confirm New Password *</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#F9FAFB] border border-gray-300 rounded-lg px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-green-100"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closePasswordModal}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleChangePassword}
                disabled={passwordLoading}
                className="px-6 py-2.5 text-white font-semibold text-sm rounded-lg bg-[#16A34A] hover:bg-[#15803D] shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {passwordLoading ? "Changing..." : "Change Password"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Edit Profile Popup */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-gray-100">

            <h2 className="text-xl font-bold text-gray-900 mb-5">Edit Profile Info</h2>

            <div className="flex justify-center mb-5 relative">
              <img
                src={previewUrl || user?.picture || user?.profile_image || profile}
                alt="profile"
                className="w-24 h-24 rounded-full object-cover border-2 border-green-500/20"
              />

              <label
                htmlFor="profile-upload"
                className="absolute bottom-0 right-[35%] bg-green-600 p-2 rounded-full cursor-pointer hover:bg-green-700 transition-colors shadow-md"
              >
                <Pencil className="text-white w-4 h-4" />
              </label>

              <input
                id="profile-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Full Name */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-600">Full Name *</label>
                <span className="text-[11px] text-gray-400">{formData.name.length}/50</span>
              </div>
              <input
                type="text"
                maxLength={50}
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    name: val,
                  }));
                  setNameError(validateName(val));
                }}
                className={`w-full bg-[#F9FAFB] border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none transition-colors ${
                  nameError
                    ? "border-red-500 bg-red-50/30 focus:ring-2 focus:ring-red-100"
                    : "border-gray-300 focus:border-[#15803D] focus:ring-2 focus:ring-green-100"
                }`}
              />
              {nameError && (
                <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" />
                  {nameError}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div className="mb-4">
              <label className="text-xs font-semibold text-gray-600 block mb-1">Email Address *</label>
              <input
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    email: val,
                  }));
                  setEmailError(validateEmail(val));
                }}
                className={`w-full bg-[#F9FAFB] border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none transition-colors ${
                  emailError
                    ? "border-red-500 bg-red-50/30 focus:ring-2 focus:ring-red-100"
                    : "border-gray-300 focus:border-[#15803D] focus:ring-2 focus:ring-green-100"
                }`}
              />
              {emailError && (
                <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" />
                  {emailError}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div className="mb-6">
              <label className="text-xs font-semibold text-gray-600 block mb-1">Mobile Number *</label>

              <div className="flex border rounded-lg overflow-hidden bg-gray-50 border-gray-300">
                <span className="bg-gray-100 px-3 py-2.5 border-r border-gray-300 text-sm font-semibold text-gray-500 select-none">
                  +91
                </span>

                <input
                  type="text"
                  value={formData.mobile}
                  maxLength={10}
                  placeholder="10-digit number"
                  onKeyDown={(e) => {
                    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
                    if (!allowedKeys.includes(e.key) && !/^\d$/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pastedText = e.clipboardData.getData('text');
                    const filteredText = pastedText.replace(/\D/g, "").slice(0, 10);
                    setFormData(prev => ({
                      ...prev,
                      mobile: filteredText
                    }));
                    setMobileError(validateMobile(filteredText));
                  }}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setFormData((prev) => ({
                      ...prev,
                      mobile: cleaned,
                    }));
                    setMobileError(validateMobile(cleaned));
                  }}
                  className="w-full bg-[#F9FAFB] px-3.5 py-2.5 outline-none text-sm font-medium"
                />
              </div>
              {mobileError && (
                <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" />
                  {mobileError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="px-6 py-2.5 text-white font-semibold text-sm rounded-lg bg-[#16A34A] hover:bg-[#15803D] shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminProfile;
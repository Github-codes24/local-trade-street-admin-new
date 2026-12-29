import React, { useRef, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import {
  createVendor,
  resetVendorState,
} from "../../redux/slice/vendor/addVendorSlice";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import { fetchBusinessTypes } from "../../redux/slice/vendor/bussinessSlice";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Building2,
  Clock,
  MapPin,
  Briefcase,
  FileText,
  ChevronDown,
  X,
  ImageIcon,
} from "lucide-react";
import { toast } from "react-toastify";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import Select from "react-select";
import LgdLocationSelector from "../../components/common/LgdLocationSelector";
import EmailRequirementSourceField from "./EmailRequirementSourceField";
import { getVendorSuggestedServices } from "../../services/vendorService";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const AM_TIMES = Array.from({ length: 12 }, (_, i) => {
  const hour = i + 1;
  return { label: `${hour}:00 AM`, value: `${hour}:00 AM` };
});

const BUSINESS_TYPE_MAP = {
  RETAIL_SHOP: "retail_shop",
  retail_shop: "retail_shop",
  INDIVIDUAL_SHOP: "individual_shop",
  individual_shop: "individual_shop",
  PROFESSIONAL: "professional",
  professional: "professional",
  HOME_BASED_BUSINESS: "home_based_business",
  home_based_business: "home_based_business",
  WHOLESALER: "wholesaler",
  wholesaler: "wholesaler",
  DISTRIBUTOR: "distributor",
  distributor: "distributor",
  LABOUR: "labour",
  labour: "labour",
  OTHERS: "others",
  others: "others",
  // Legacy mappings
  INDIVIDUAL: "individual",
  individual: "individual",
  PROPRIETOR: "proprietor",
  proprietor: "proprietor",
  PARTNERSHIP: "partnership",
  partnership: "partnership",
  PRIVATE_LIMITED: "pvt_ltd",
  private_limited: "pvt_ltd",
  pvt_ltd: "pvt_ltd",
  LLP: "llp",
  llp: "llp",
  OTHER: "other",
  other: "other",
};

const PM_TIMES = Array.from({ length: 12 }, (_, i) => {
  const hour = i + 1;
  return { label: `${hour}:00 PM`, value: `${hour}:00 PM` };
});

const getSelectStyles = (hasError) => ({
  control: (base, state) => ({
    ...base,
    minHeight: "42px",
    borderRadius: "8px",
    border: hasError
      ? "1px solid #f87171"
      : state.isFocused
        ? "1px solid #E8431A"
        : "1px solid #e2e8f0",
    backgroundColor: state.isFocused ? "#ffffff" : "#f8fafc",
    boxShadow: state.isFocused
      ? hasError
        ? "0 0 0 2px #fee2e2"
        : "0 0 0 2px #fff7ed"
      : "none",
    "&:hover": { borderColor: hasError ? "#f87171" : "#E8431A" },
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.15s",
  }),
  placeholder: (base) => ({ ...base, color: "#94a3b8", fontSize: "14px" }),
  singleValue: (base) => ({ ...base, color: "#334155", fontSize: "14px" }),
  input: (base) => ({ ...base, color: "#334155", fontSize: "14px" }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#E8431A"
      : state.isFocused
        ? "#fff7ed"
        : "#ffffff",
    color: state.isSelected ? "#ffffff" : "#334155",
    fontSize: "14px",
    cursor: "pointer",
    "&:active": { backgroundColor: "#f97316" },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 16px rgba(15,23,42,0.10)",
    zIndex: 100,
  }),
  menuList: (base) => ({ ...base, maxHeight: "200px", padding: "4px" }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    padding: "0 8px",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  clearIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    cursor: "pointer",
    padding: "0 4px",
    "&:hover": { color: "#E8431A" },
  }),
});

const SectionHeader = ({ icon: Icon, title }) => (
  <div className="flex items-center gap-3 mb-5">
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ background: "#F0FDF4", border: "1.5px solid #fcd5c4" }}
    >
      <Icon size={15} className="text-[#E8431A]" />
    </div>
    <h3 className="text-sm font-bold text-slate-800 tracking-widest uppercase">
      {title}
    </h3>
  </div>
);

const InputField = ({
  label,
  required,
  optional,
  placeholder,
  type = "text",
  field,
  form,
  autoComplete,
  ...rest
}) => {
  const hasError = form?.touched[field?.name] && form?.errors[field?.name];
  return (
    <div>
      {label && (
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
          {optional && <span className="ml-1 text-xs font-normal text-slate-400">(optional)</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        {...field}
        autoComplete={autoComplete}
        {...rest}
        className={`w-full px-3.5 py-2.5 rounded-lg border bg-slate-50 text-sm text-slate-700 placeholder-slate-400 outline-none focus:bg-white focus:ring-2 transition-all ${
          hasError
            ? "border-red-400 focus:border-red-400 focus:ring-red-50"
            : "border-slate-200 focus:border-[#E8431A] focus:ring-green-50"
        }`}
      />
      {hasError && (
        <p className="text-xs text-red-500 mt-1">{form.errors[field.name]}</p>
      )}
    </div>
  );
};

const AMTimeDropdown = ({ label, value, onChange, onBlur, error, touched }) => {
  const hasError = touched && error;
  const selectedOption = AM_TIMES.find((t) => t.value === value) || null;
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
        {label}
      </label>
      <Select
        options={AM_TIMES}
        value={selectedOption}
        onChange={(opt) => onChange(opt ? opt.value : "")}
        onBlur={onBlur}
        placeholder="Select opening time (AM)..."
        isClearable
        isSearchable={false}
        styles={getSelectStyles(hasError)}
        classNamePrefix="rs"
      />
      {hasError && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

const PMTimeDropdown = ({ label, value, onChange, onBlur, error, touched }) => {
  const hasError = touched && error;
  const selectedOption = PM_TIMES.find((t) => t.value === value) || null;
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
        {label}
      </label>
      <Select
        options={PM_TIMES}
        value={selectedOption}
        onChange={(opt) => onChange(opt ? opt.value : "")}
        onBlur={onBlur}
        placeholder="Select closing time (PM)..."
        isClearable
        isSearchable={false}
        styles={getSelectStyles(hasError)}
        classNamePrefix="rs"
      />
      {hasError && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

const CompanyImageUpload = ({ file, onFileChange }) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const inputId = "company-image-input";

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = useCallback(
    (e) => {
      const picked = e.target.files?.[0];
      if (!picked) return;
      if (!picked.type.startsWith("image/")) {
        toast.error("Please select a valid image file (JPG, PNG, or WEBP).");
        e.target.value = "";
        return;
      }
      onFileChange(picked);
      e.target.value = "";
    },
    [onFileChange],
  );

  const handleRemove = useCallback(() => {
    onFileChange(null);
  }, [onFileChange]);

  return (
    <div style={{ position: "relative" }}>
      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
        Company Image
      </label>
      <div className="flex items-start gap-4">
        <div
          className="w-20 h-20 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 bg-slate-50 transition-all"
          style={{
            border: previewUrl ? "2px solid #E8431A" : "2px dashed #cbd5e1",
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Company preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon size={24} className="text-slate-300" />
          )}
        </div>
        <div className="flex-1">
          <div className="w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            <label
              htmlFor={inputId}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
            >
              Choose File
            </label>
            <span className="px-3 text-sm text-slate-400 truncate flex-1">
              {file ? file.name : "No file chosen"}
            </span>
            {file && (
              <button
                type="button"
                onClick={handleRemove}
                className="px-2 text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
                title="Remove image"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            Accepted: JPG, PNG, WEBP
          </p>
        </div>
      </div>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handleChange}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          borderWidth: 0,
        }}
      />
    </div>
  );
};

let fileUploadCounter = 0;
const FileUploadField = ({
  label,
  file,
  onFileChange,
  accept,
  optional,
  required,
  error,
  touched,
}) => {
  const [inputId] = useState(() => `file-upload-${++fileUploadCounter}`);

  const handleChange = useCallback(
    (e) => {
      const picked = e.target.files?.[0];
      if (!picked) return;
      const isAllowed =
        picked.type.startsWith("image/") || picked.type === "application/pdf";
      if (!isAllowed) {
        toast.error("Please select a valid image or PDF document.");
        e.target.value = "";
        return;
      }
      onFileChange(picked);
      e.target.value = "";
    },
    [onFileChange],
  );

  const handleRemove = useCallback(() => {
    onFileChange(null);
  }, [onFileChange]);

  return (
    <div style={{ position: "relative" }}>
      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
        {label}
        {required && <span className="text-red-500"> *</span>}
        {optional && <span className="ml-1 text-xs font-normal text-slate-400">(optional)</span>}
      </label>
      <div className={`w-full flex items-center border rounded-lg overflow-hidden bg-slate-50 transition-all ${
        touched && error ? "border-red-400" : "border-slate-200"
      }`}>
        <label
          htmlFor={inputId}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
        >
          Choose File
        </label>
        <span className="px-3 text-sm text-slate-400 truncate flex-1">
          {file ? file.name : "No file chosen"}
        </span>
        {file && (
          <button
            type="button"
            onClick={handleRemove}
            className="px-2 text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
            title="Remove file"
          >
            <X size={14} />
          </button>
        )}
      </div>
      <input
        id={inputId}
        type="file"
        accept={accept || "*"}
        onChange={handleChange}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          borderWidth: 0,
        }}
      />
      {touched && error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

const validationSchema = Yup.object({
  vendorName: Yup.string()
    .matches(/^[a-zA-Z\s\-']+$/, "Please enter a valid name")
    .max(50, "Owner/Contact Person name cannot exceed 50 characters")
    .required("Owner/Contact Person name is required"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^[0-9]{10}$/, "Phone must be exactly 10 digits")
    .test("valid-phone", "Please enter a valid mobile number", (value) => {
      if (!value) return false;
      if (/^(\d)\1{9}$/.test(value)) return false;
      let isAscending = true;
      let isDescending = true;
      for (let i = 0; i < value.length - 1; i++) {
        const current = parseInt(value[i]);
        const next = parseInt(value[i + 1]);
        if (next !== (current + 1) % 10) {
          isAscending = false;
        }
        if (next !== (current - 1 + 10) % 10) {
          isDescending = false;
        }
      }
      if (isAscending || isDescending) return false;
      return true;
    }),
  emailRequirementSource: Yup.string()
    .oneOf(["e-talash", "local-trade-street"], "Select a source system")
    .required("Select a source system"),
  email: Yup.string().when("emailRequirementSource", {
    is: "local-trade-street",
    then: (schema) => schema.trim().email("Invalid email address").required("Email is required"),
    otherwise: (schema) =>
      schema.test("is-valid-email", "Invalid email address", (value) => {
        if (!value || value.trim() === "") return true;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
      }),
  }),
  companyName: Yup.string()
    .matches(/^(?![0-9]+$)[a-zA-Z0-9\s&,.\-'/]+$/, "Please enter a valid company name")
    .max(100, "Company name cannot exceed 100 characters")
    .required("Company name is required"),
  serviceCategory: Yup.string().required("Service category is required"),
  serviceSubcategories: Yup.array()
    .min(1, "At least one subcategory is required")
    .required("Service subcategories is required"),
  startedIn: Yup.string().matches(/^[0-9]{4}$/, "Enter a valid 4-digit year"),
  aboutUs: Yup.string().max(500, "Max 500 characters"),
  password: Yup.string()
    .transform((value) => (value === "" ? undefined : value))
    .nullable()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ),
  openingFrom: Yup.string(),
  openingTo: Yup.string(),
  openingDays: Yup.array(),
  officeAddress: Yup.string(),
  city: Yup.string(),
  state: Yup.string(),
  pinCode: Yup.string().matches(/^[0-9]{6}$/, "PIN code must be 6 digits"),
  serviceRadius: Yup.number()
    .typeError("Must be a number")
    .positive("Must be positive"),
  serviceCities: Yup.string(),
  businessType: Yup.string(),
  experience: Yup.string(),
  aadhaarNo: Yup.string()
    .transform((value) => (value === "" ? undefined : value))
    .nullable()
    .matches(/^[0-9]{12}$/, "Aadhaar must be 12 digits"),
  aadhaarFile: Yup.mixed().nullable(),
  panNo: Yup.string()
    .transform((value) => (value === "" ? undefined : value))
    .nullable()
    .matches(
      /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      "Invalid PAN format (e.g. ABCDE1234F)",
    ),
  panFile: Yup.mixed().nullable(),
  gstin: Yup.string().matches(/^[0-9A-Z]{15}$/, "GSTIN must be 15 characters"),
  selectBank: Yup.string(),
  accountNumber: Yup.string(),
  accountHolderName: Yup.string(),
  ifscCode: Yup.string().matches(
    /^[A-Z]{4}0[A-Z0-9]{6}$/,
    "Invalid IFSC code (e.g. HDFC0001234)",
  ),
  accountType: Yup.string(),
  upiId: Yup.string(),
});

const SubCategoryMultiSelect = ({
  options,
  value,
  onChange,
  error,
  touched,
  loading,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const safeOptions = Array.isArray(options) ? options : [];
  const safeValue = Array.isArray(value) ? value : [];

  const toggle = (id) => {
    if (disabled) return;
    const updated = safeValue.includes(id)
      ? safeValue.filter((v) => v !== id)
      : [...safeValue, id];
    onChange(updated);
  };

  const remove = (id, e) => {
    e.stopPropagation();
    if (disabled) return;
    onChange(safeValue.filter((v) => v !== id));
  };

  const selectedLabels = safeOptions.filter((o) => {
    const optionId = o.id || o._id || o.value;
    return safeValue.includes(optionId);
  });

  return (
    <div ref={ref} className="relative">
      <div
        onClick={() => {
          if (!disabled) setOpen(!open);
        }}
        className={`min-h-[42px] w-full px-3 py-2 rounded-lg border bg-slate-50 text-sm text-slate-700 outline-none flex flex-wrap gap-1.5 items-center transition-all ${
          disabled
            ? "opacity-50 cursor-not-allowed bg-slate-100"
            : "cursor-pointer"
        } ${
          touched && error
            ? "border-red-400"
            : open
              ? "border-[#E8431A] ring-2 ring-green-50 bg-white"
              : "border-slate-200"
        }`}
      >
        {loading ? (
          <span className="text-slate-400 text-sm">
            Loading subcategories...
          </span>
        ) : disabled ? (
          <span className="text-slate-400 text-sm">
            Select a category first
          </span>
        ) : selectedLabels.length === 0 ? (
          <span className="text-slate-400 text-sm">Select subcategories</span>
        ) : (
          selectedLabels.map((opt) => {
            const optionId = opt.id || opt._id || opt.value;
            return (
              <span
                key={optionId}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-[#E8431A]"
              >
                {opt.name || opt.label}
                <button
                  type="button"
                  onClick={(e) => remove(optionId, e)}
                  className="hover:text-red-600"
                >
                  <X size={10} />
                </button>
              </span>
            );
          })
        )}
        <ChevronDown
          size={14}
          className={`ml-auto text-slate-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {safeOptions.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-400">
              No subcategories found
            </p>
          ) : (
            safeOptions.map((opt) => {
              const optionId = opt.id || opt._id || opt.value;
              return (
                <div
                  key={optionId}
                  onClick={() => toggle(optionId)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                    safeValue.includes(optionId)
                      ? "bg-green-50 text-[#E8431A] font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${safeValue.includes(optionId) ? "bg-[#E8431A] border-[#E8431A]" : "border-slate-300"}`}
                  >
                    {safeValue.includes(optionId) && (
                      <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                        <path
                          d="M1 3L3.5 5.5L8 1"
                          stroke="white"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  {opt.name || opt.label}
                </div>
              );
            })
          )}
        </div>
      )}
      {touched && error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

const AddVendor = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, success, error } = useSelector((state) => state.vendor);

  const categoryboth = useSelector((state) => state.categoryboth);
  const categories = Array.isArray(categoryboth?.categories)
    ? categoryboth.categories.filter((cat) => cat && cat.isActive !== false && cat.isActive !== "inactive" && cat.status !== "inactive" && cat.status !== false)
    : [];
  const subCategories = Array.isArray(categoryboth?.subCategories)
    ? categoryboth.subCategories.filter((sub) => sub && sub.isActive !== false && sub.isActive !== "inactive" && sub.status !== "inactive" && sub.status !== false)
    : [];
  const catLoading = categoryboth?.catLoading || categoryboth?.loading || false;
  const subLoading = categoryboth?.subLoading || false;

  const { businessTypes, loading: btLoading } = useSelector(
    (state) => state.businessType,
  );

  const [showPassword, setShowPassword] = useState(false);
  const [companyImage, setCompanyImage] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [gstFile, setGstFile] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  const companyImageRef = useRef(null);
  const aadhaarFileRef = useRef(null);
  const panFileRef = useRef(null);
  const gstFileRef = useRef(null);



  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBusinessTypes());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(resetVendorState());
      navigate("/vendor");
    }
  }, [success, navigate, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(resetVendorState());
    };
  }, [dispatch]);

  const formik = useFormik({
    initialValues: {
      vendorName: "",
      phone: "",
      email: "",
      emailRequirementSource: "",
      companyName: "",
      serviceCategory: "",
      serviceSubcategories: [],
      startedIn: "",
      aboutUs: "",
      password: "",
      openingFrom: "",
      openingTo: "",
      openingDays: [],
      officeAddress: "",
      city: "",
      state: "",
      pinCode: "",
      stateLgdCode: "",
      district: "",
      districtLgdCode: "",
      subdistrict: "",
      subdistrictLgdCode: "",
      village: "",
      villageLgdCode: "",
      serviceRadius: "",
      serviceCities: "",
      businessType: "",
      experience: "",
      servicesOffered: "",
      aadhaarNo: "",
      aadhaarFile: null,
      panNo: "",
      panFile: null,
      gstin: "",
      selectBank: "",
      accountNumber: "",
      accountHolderName: "",
      ifscCode: "",
      accountType: "",
      upiId: "",
    },
    validationSchema,
    onSubmit: (values) => {
      const formData = new FormData();

      // ── Basic Info ──
      formData.append("name", values.vendorName);
      formData.append("phone", values.phone);
      formData.append("email", values.email ? values.email.trim() : "");
      formData.append("companyName", values.companyName);
      formData.append("serviceCategory", values.serviceCategory);
      formData.append("verificationStatus", "pending");
      values.serviceSubcategories.forEach((sub) =>
        formData.append("serviceSubcategories[]", sub),
      );
      if (values.password) formData.append("password", values.password);
      if (values.startedIn) formData.append("startedIn", values.startedIn);
      if (values.aboutUs) formData.append("aboutUs", values.aboutUs);

      // ── Opening Hours ──
      if (values.openingFrom)
        formData.append("openingTime[from]", values.openingFrom);
      if (values.openingTo)
        formData.append("openingTime[to]", values.openingTo);
      values.openingDays.forEach((day) =>
        formData.append("openingDays[]", day),
      );

      // ── Address Info — always send (fix: addressInfo is required) ──
      formData.append("addressInfo[officeAddress]", values.officeAddress || "");
      formData.append("addressInfo[city]", values.city || "");
      formData.append("addressInfo[state]", values.state || "");
      formData.append("addressInfo[pinCode]", values.pinCode || "");
      if (values.stateLgdCode) formData.append("addressInfo[stateLgdCode]", values.stateLgdCode);
      if (values.district) formData.append("addressInfo[district]", values.district);
      if (values.districtLgdCode) formData.append("addressInfo[districtLgdCode]", values.districtLgdCode);
      if (values.subdistrict) formData.append("addressInfo[subdistrict]", values.subdistrict);
      if (values.subdistrictLgdCode) formData.append("addressInfo[subdistrictLgdCode]", values.subdistrictLgdCode);
      if (values.village) formData.append("addressInfo[village]", values.village);
      if (values.villageLgdCode) formData.append("addressInfo[villageLgdCode]", values.villageLgdCode);
      if (values.serviceRadius)
        formData.append("addressInfo[serviceRadius]", values.serviceRadius);
      if (values.serviceCities) {
        values.serviceCities
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
          .forEach((city) =>
            formData.append("addressInfo[serviceCities][]", city),
          );
      }

      // ── Business Info — lowercase fix ──
      if (values.businessType) {
        const mappedType = BUSINESS_TYPE_MAP[values.businessType];

        if (mappedType) {
          formData.append("businessInfo[businessType]", mappedType);
        }
      }
      if (values.experience)
        formData.append("businessInfo[experience]", values.experience);
      if (values.servicesOffered) {
        values.servicesOffered
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((s) =>
            formData.append("businessInfo[servicesOffered][]", s),
          );
      }

      // ── Documents ──
      if (values.aadhaarNo)
        formData.append("businessDocuments[aadhaarNo]", values.aadhaarNo);
      if (values.panNo) formData.append("businessDocuments[panNo]", values.panNo);
      if (values.gstin) formData.append("businessDocuments[gstin]", values.gstin);

      // ── Bank Details ──
      if (values.selectBank)
        formData.append("bankDetails[bankName]", values.selectBank);
      if (values.accountNumber)
        formData.append("bankDetails[accountNumber]", values.accountNumber);
      if (values.accountHolderName)
        formData.append(
          "bankDetails[accountHolderName]",
          values.accountHolderName,
        );
      if (values.ifscCode)
        formData.append("bankDetails[ifscCode]", values.ifscCode);
      if (values.accountType)
        formData.append("bankDetails[accountType]", values.accountType);
      if (values.upiId) formData.append("bankDetails[upiId]", values.upiId);

      // ── Files ──
      const imgFile = companyImageRef.current;
      const aadFile = aadhaarFileRef.current;
      const pFile = panFileRef.current;
      const gFile = gstFileRef.current;
      if (imgFile) formData.append("companyImage", imgFile);
      if (aadFile) formData.append("aadhaarFile", aadFile);
      if (pFile) formData.append("panCard", pFile);
      if (gFile) formData.append("gstCertificate", gFile);

      dispatch(createVendor(formData));
    },
  });

  const handleCompanyImageChange = useCallback((file) => {
    setCompanyImage(file);
    companyImageRef.current = file;
  }, []);

  const handleAadhaarFileChange = useCallback((file) => {
    setAadhaarFile(file);
    aadhaarFileRef.current = file;
    formik.setFieldValue("aadhaarFile", file);
  }, [formik]);

  const handlePanFileChange = useCallback((file) => {
    setPanFile(file);
    panFileRef.current = file;
    formik.setFieldValue("panFile", file);
  }, [formik]);

  const handleGstFileChange = useCallback((file) => {
    setGstFile(file);
    gstFileRef.current = file;
  }, []);

  const toggleDay = (day) => {
    const current = formik.values.openingDays;
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    formik.setFieldValue("openingDays", updated);
  };

  const [suggestedServices, setSuggestedServices] = useState([]);
  const [suggestedServicesError, setSuggestedServicesError] = useState("");

  useEffect(() => {
    const catId = formik.values.serviceCategory;
    const subIds = formik.values.serviceSubcategories;
    if (!catId) {
      setSuggestedServices([]);
      setSuggestedServicesError("");
      return;
    }
    let cancelled = false;
    setSuggestedServicesError("");
    getVendorSuggestedServices(catId, subIds)
      .then((response) => {
        if (response?.success === false || !Array.isArray(response?.data)) {
          throw new Error(response?.message || "Invalid services response");
        }
        if (!cancelled) setSuggestedServices(response.data);
      })
      .catch((error) => {
        if (!cancelled) {
          setSuggestedServices([]);
          setSuggestedServicesError(error.response?.data?.message || error.message || "Failed to load services.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [formik.values.serviceCategory, formik.values.serviceSubcategories]);

  const field = (name) => ({ field: formik.getFieldProps(name), form: formik });

  const selectStyle = (name) =>
    `w-full px-3.5 py-2.5 rounded-lg border bg-slate-50 text-sm text-slate-600 outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
      formik.touched[name] && formik.errors[name]
        ? "border-red-400 focus:border-red-400 focus:ring-red-50"
        : "border-slate-200 focus:border-[#E8431A] focus:ring-green-50"
    }`;

  return (
    <div className="min-h-screen bg-white font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .vcard {
          background: #ffffff;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(15,23,42,0.06);
        }
        select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 36px;
        }
      `}</style>

      <form onSubmit={formik.handleSubmit} noValidate autoComplete="off">
        <div className="w-full px-6 py-6">
          {/* ── Page Title ── */}
          <div className="flex items-center gap-3 mb-1">
            <button
              type="button"
              aria-label="Back"
              onClick={() => navigate("/vendor")}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
            >
              <ArrowLeft size={17} />
            </button>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">
              Add Service Provider
            </h1>
          </div>
          <hr className="border-t border-slate-200 mt-3 mb-6" />

          {pageLoading || loading ? (
            <div className="flex justify-center items-center py-32">
              <LoaderSpinner />
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600 font-medium">
                  {error}
                </div>
              )}

              {/* ══ SECTION 1 — Basic Information ══ */}
              <div className="vcard p-6 mb-4">
                <SectionHeader icon={Building2} title="Basic Information" />
                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  <InputField
                    label="Owner/Contact Person Name"
                    required
                    placeholder="Enter Owner/Contact Person Name"
                    maxLength={50}
                    {...field("vendorName")}
                  />

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="10-digit phone"
                      value={formik.values.phone}
                      onChange={(e) => {
                        const onlyDigits = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);
                        formik.setFieldValue("phone", onlyDigits);
                      }}
                      onBlur={formik.handleBlur("phone")}
                      maxLength={10}
                      inputMode="numeric"
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-slate-50 text-sm text-slate-700 placeholder-slate-400 outline-none focus:bg-white focus:ring-2 transition-all ${
                        formik.touched.phone && formik.errors.phone
                          ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                          : "border-slate-200 focus:border-[#E8431A] focus:ring-green-50"
                      }`}
                    />
                    {formik.touched.phone && formik.errors.phone ? (
                      <p className="text-xs text-red-500 mt-1">
                        {formik.errors.phone}
                      </p>
                    ) : (
                      <p
                        className={`text-xs mt-1 text-right ${formik.values.phone.length === 10 ? "text-green-500" : "text-slate-400"}`}
                      >
                        {formik.values.phone.length}/10
                      </p>
                    )}
                  </div>

                  <EmailRequirementSourceField
                    value={formik.values.emailRequirementSource}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.errors.emailRequirementSource}
                    touched={formik.touched.emailRequirementSource}
                  />
                  <InputField
                    label="Email"
                    required={formik.values.emailRequirementSource === "local-trade-street"}
                    optional={formik.values.emailRequirementSource === "e-talash"}
                    placeholder={formik.values.emailRequirementSource === "local-trade-street" ? "Enter Email" : "Enter Email (optional)"}
                    type="email"
                    autoComplete="new-email"
                    {...field("email")}
                  />
                  <InputField
                    label="Company Name"
                    required
                    placeholder="Enter Company Name"
                    maxLength={100}
                    {...field("companyName")}
                  />

                  {/* Service Category */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Service Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      className={selectStyle("serviceCategory")}
                      name="serviceCategory"
                      value={formik.values.serviceCategory}
                      onChange={(e) => {
                        const selectedCatId = e.target.value;
                        formik.setFieldValue("serviceCategory", selectedCatId);
                        if (selectedCatId) {
                          dispatch(fetchSubCategories(selectedCatId));
                        } else {
                          dispatch(clearSubCategories());
                        }
                        formik.setFieldValue("serviceSubcategories", []);
                      }}
                      onBlur={formik.handleBlur("serviceCategory")}
                      disabled={catLoading}
                    >
                      <option value="">
                        {catLoading ? "Loading..." : "Select Category"}
                      </option>
                      {categories.map((cat) => (
                        <option key={cat._id || cat.id} value={cat._id || cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {formik.touched.serviceCategory &&
                      formik.errors.serviceCategory && (
                        <p className="text-xs text-red-500 mt-1">
                          {formik.errors.serviceCategory}
                        </p>
                      )}
                  </div>

                  {/* Service Subcategories */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Service Subcategories{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <SubCategoryMultiSelect
                      options={subCategories}
                      value={formik.values.serviceSubcategories}
                      onChange={(val) =>
                        formik.setFieldValue("serviceSubcategories", val)
                      }
                      error={formik.errors.serviceSubcategories}
                      touched={formik.touched.serviceSubcategories}
                      loading={subLoading}
                      disabled={!formik.values.serviceCategory}
                    />
                  </div>

                  {/* Services (Multiple) */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Services (Select Multiple)
                    </label>
                    <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70 min-h-[46px]">
                      {!formik.values.serviceCategory ? (
                        <span className="text-xs text-slate-400 self-center">
                          Select Service Category &amp; Subcategory first to load services.
                        </span>
                      ) : suggestedServices.length === 0 ? (
                        <span className="text-xs text-slate-400 self-center">
                          No services configured for this category/subcategory yet. You can type custom services in Services Offered below.
                        </span>
                      ) : (
                        suggestedServices.map((srv) => {
                          const currentList = (formik.values.servicesOffered || "")
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          const isAdded = currentList.some(
                            (s) => s.toLowerCase() === srv.label.toLowerCase()
                          );
                          return (
                            <button
                              key={srv.value}
                              type="button"
                              onClick={() => {
                                const updated = isAdded
                                  ? currentList
                                      .filter((s) => s.toLowerCase() !== srv.label.toLowerCase())
                                      .join(", ")
                                  : [...currentList, srv.label].join(", ");
                                formik.setFieldValue("servicesOffered", updated);
                              }}
                              className={`text-xs font-semibold px-3 py-1 rounded-full border transition cursor-pointer ${
                                isAdded
                                  ? "bg-[#E8431A] text-white border-[#E8431A]"
                                  : "bg-white text-slate-700 border-slate-200 hover:border-[#E8431A]"
                              }`}
                            >
                              {isAdded ? `✓ ${srv.label}` : `+ ${srv.label}`}
                            </button>
                          );
                        })
                      )}
                    </div>
                    {suggestedServicesError && (
                      <p role="alert" className="mt-1 text-xs text-red-600">
                        {suggestedServicesError}
                      </p>
                    )}
                  </div>

                  <InputField
                    label="Started In (Year)"
                    placeholder="Enter The Year"
                    {...field("startedIn")}
                  />

                  {/* Password (optional — Local Trade Street creation field, PDF Row 96) */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Password{" "}
                      <span className="text-xs font-normal text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        {...formik.getFieldProps("password")}
                        className={`w-full px-3.5 py-2.5 pr-10 rounded-lg border bg-slate-50 text-sm text-slate-700 outline-none focus:bg-white focus:ring-2 transition-all ${
                          formik.touched.password && formik.errors.password
                            ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                            : "border-slate-200 focus:border-[#E8431A] focus:ring-green-50"
                        }`}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {formik.touched.password && formik.errors.password && (
                      <p className="text-xs text-red-500 mt-1">
                        {formik.errors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-sm font-semibold text-slate-600">
                        About
                      </label>
                      <span className="text-xs text-slate-400">
                        {(formik.values.aboutUs || "").length}/500
                      </span>
                    </div>
                    <textarea
                      placeholder="Write about service provider business (max 500 characters)..."
                      maxLength={500}
                      rows={3}
                      {...formik.getFieldProps("aboutUs")}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-[#E8431A] focus:bg-white focus:ring-2 focus:ring-green-50 transition-all resize-none"
                    />
                    {formik.touched.aboutUs && formik.errors.aboutUs && (
                      <p className="text-xs text-red-500 mt-1">
                        {formik.errors.aboutUs}
                      </p>
                    )}
                  </div>

                  {/* Company Image */}
                  <div className="col-span-2">
                    <CompanyImageUpload
                      file={companyImage}
                      onFileChange={handleCompanyImageChange}
                    />
                  </div>
                </div>
              </div>

              {/* ══ SECTION 2 — Opening Hours ══ */}
              <div className="vcard p-6 mb-4">
                <SectionHeader icon={Clock} title="Opening Hours" />
                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  <AMTimeDropdown
                    label="Opening Time From"
                    value={formik.values.openingFrom}
                    onChange={(val) => formik.setFieldValue("openingFrom", val)}
                    onBlur={() => formik.setFieldTouched("openingFrom", true)}
                    error={formik.errors.openingFrom}
                    touched={formik.touched.openingFrom}
                  />
                  <PMTimeDropdown
                    label="Opening Time To"
                    value={formik.values.openingTo}
                    onChange={(val) => formik.setFieldValue("openingTo", val)}
                    onBlur={() => formik.setFieldTouched("openingTo", true)}
                    error={formik.errors.openingTo}
                    touched={formik.touched.openingTo}
                  />
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-slate-600 mb-2.5">
                      Opening Days
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {DAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                            formik.values.openingDays.includes(day)
                              ? "bg-[#E8431A] text-white border-[#E8431A]"
                              : "bg-white text-slate-500 border-slate-300 hover:border-[#E8431A] hover:text-[#E8431A]"
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ══ SECTION 3 — Address Information ══ */}
              <div className="vcard p-6 mb-4">
                <SectionHeader icon={MapPin} title="Address Information" />
                <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                  <InputField
                    label="Office Address"
                    placeholder="Enter office address"
                    {...field("officeAddress")}
                  />

                  <InputField
                    label="PIN Code"
                    placeholder="6-digit PIN"
                    {...field("pinCode")}
                  />

                  <InputField
                    label="Service Radius (km)"
                    placeholder="e.g. 25"
                    {...field("serviceRadius")}
                  />

                  {/* 🏛️ Official Administrative Location Directory (LGD) */}
                  <div className="col-span-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Official Administrative Hierarchy (LGD)
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        State ➔ District ➔ Taluka ➔ Village
                      </span>
                    </div>
                    <LgdLocationSelector
                      value={{
                        state: formik.values.state,
                        stateCode: formik.values.stateLgdCode,
                        district: formik.values.district || formik.values.city,
                        districtCode: formik.values.districtLgdCode,
                        subdistrict: formik.values.subdistrict,
                        subdistrictCode: formik.values.subdistrictLgdCode,
                        village: formik.values.village,
                        villageCode: formik.values.villageLgdCode,
                      }}
                      onChange={(loc) => {
                        formik.setFieldValue("state", loc.state || "");
                        formik.setFieldValue("stateLgdCode", loc.stateCode || "");
                        formik.setFieldValue("city", loc.district || loc.city || "");
                        formik.setFieldValue("district", loc.district || "");
                        formik.setFieldValue("districtLgdCode", loc.districtCode || "");
                        formik.setFieldValue("subdistrict", loc.subdistrict || "");
                        formik.setFieldValue("subdistrictCode", loc.subdistrictCode || "");
                        formik.setFieldValue("village", loc.village || "");
                        formik.setFieldValue("villageLgdCode", loc.villageCode || "");
                      }}
                    />
                  </div>
                  <InputField
                    label="Service Cities"
                    placeholder="Comma-separated cities"
                    {...field("serviceCities")}
                  />
                </div>
              </div>

              {/* ══ SECTION 4 — Business Information ══ */}
              <div className="vcard p-6 mb-4">
                <SectionHeader icon={Briefcase} title="Business Information" />
                <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Business Type
                    </label>
                    <select
                      className={selectStyle("businessType")}
                      name="businessType"
                      value={formik.values.businessType}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      disabled={btLoading}
                    >
                      <option value="">
                        {btLoading ? "Loading..." : "Select Type"}
                      </option>

                      {businessTypes
                        .filter((t) => BUSINESS_TYPE_MAP[t.value])
                        .map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                    </select>
                  </div>
                  <InputField
                    label="Experience (Years)"
                    placeholder="Years of experience"
                    {...field("experience")}
                  />
                  <div className="space-y-2">
                    <InputField
                      label="Services Offered"
                      placeholder="Comma-separated services"
                      {...field("servicesOffered")}
                    />
                    {suggestedServices.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {suggestedServices.map((srv) => {
                          const currentList = (formik.values.servicesOffered || "")
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          const isAdded = currentList.some(
                            (s) => s.toLowerCase() === srv.label.toLowerCase()
                          );
                          return (
                            <button
                              key={srv.value}
                              type="button"
                              disabled={isAdded}
                              onClick={() => {
                                if (isAdded) return;
                                const updated = [...currentList, srv.label].join(", ");
                                formik.setFieldValue("servicesOffered", updated);
                              }}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition ${
                                isAdded
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300 cursor-not-allowed opacity-75"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-orange-50 hover:text-[#E23E08] hover:border-orange-300 cursor-pointer"
                              }`}
                            >
                              {isAdded ? `✓ ${srv.label}` : `+ ${srv.label}`}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ══ SECTION 5 — Business Documents ══ */}
              <div className="vcard p-6 mb-4">
                <SectionHeader icon={FileText} title="Business Documents" />
                <div className="grid grid-cols-3 gap-x-6 gap-y-5 mb-6">
                  <InputField
                    label="Aadhaar No."
                    placeholder="12-digit Aadhaar"
                    {...field("aadhaarNo")}
                  />
                  <InputField
                    label="PAN No."
                    placeholder="ABCDE1234F"
                    {...field("panNo")}
                  />
                  <InputField
                    label="GSTIN"
                    placeholder="15-digit GSTIN"
                    {...field("gstin")}
                  />
                </div>
                <div
                  className="border border-dashed border-slate-300 rounded-xl p-5"
                  style={{ background: "#f8fafc" }}
                >
                  <p className="text-sm font-bold text-slate-600 mb-4">
                    Upload Documents
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <FileUploadField
                      label="Aadhaar Card"
                      optional
                      file={aadhaarFile}
                      onFileChange={handleAadhaarFileChange}
                      accept="image/*,application/pdf"
                      error={formik.errors.aadhaarFile}
                      touched={formik.touched.aadhaarFile}
                    />
                    <FileUploadField
                      label="PAN Card"
                      optional
                      file={panFile}
                      onFileChange={handlePanFileChange}
                      accept="image/*,application/pdf"
                      error={formik.errors.panFile}
                      touched={formik.touched.panFile}
                    />
                    <div className="col-span-2">
                      <FileUploadField
                        label="GST / Shop Certificate"
                        optional
                        file={gstFile}
                        onFileChange={handleGstFileChange}
                        accept="image/*,application/pdf"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Submit ── */}
              <div className="flex justify-center pb-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-10 py-3 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  Add Service Provider
                </button>
              </div>
            </>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddVendor;

import React, { useRef, useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import {
  updateVendor,
  resetUpdateVendorState,
} from "../../redux/slice/vendor/editVendorSlice";
import {
  fetchVendorById,
  resetVendorDetail,
} from "../../redux/slice/vendor/viewVendorSlice";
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

const PM_TIMES = Array.from({ length: 12 }, (_, i) => {
  const hour = i + 1;
  return { label: `${hour}:00 PM`, value: `${hour}:00 PM` };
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

const REVERSE_BUSINESS_TYPE_MAP = {
  retail_shop: "RETAIL_SHOP",
  individual_shop: "INDIVIDUAL_SHOP",
  professional: "PROFESSIONAL",
  home_based_business: "HOME_BASED_BUSINESS",
  wholesaler: "WHOLESALER",
  distributor: "DISTRIBUTOR",
  labour: "LABOUR",
  others: "OTHERS",
  // Legacy reverse mappings
  individual: "INDIVIDUAL",
  proprietor: "PROPRIETOR",
  partnership: "PARTNERSHIP",
  pvt_ltd: "PRIVATE_LIMITED",
  private_limited: "PRIVATE_LIMITED",
  llp: "LLP",
  other: "OTHER",
};

const resolveMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) return url;
  const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/api\/?$/, "");
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
};

const parseSubcategories = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((s) => {
        if (typeof s === "object" && s !== null) return s._id || s.id || "";
        return typeof s === "string" ? s.trim() : String(s);
      })
      .filter((s) => s.length > 0 && s !== ",");
  }
  if (typeof raw === "string") {
    if (raw.trim().startsWith("[")) {
      try {
        const jsonReady = raw.replace(/'/g, '"').replace(/\s+/g, " ").trim();
        const parsed = JSON.parse(jsonReady);
        if (Array.isArray(parsed)) {
          return parsed.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch {
        // fall through
      }
    }
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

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
  autoComplete,
  field,
  form,
  ...rest
}) => {
  const hasError = form?.touched[field?.name] && form?.errors[field?.name];
  return (
    <div>
      {label && (
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
          {optional && (
            <span className="text-slate-400 font-normal text-xs">
              {" "}
              (optional)
            </span>
          )}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        {...field}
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

const SubCategoryMultiSelect = ({
  options,
  value,
  onChange,
  error,
  touched,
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

  const selectedLabels = safeValue.map((val) => {
    const optionId = typeof val === "object" && val !== null ? val._id || val.id || val.value : val;
    const found = safeOptions.find(
      (o) =>
        (o.id && o.id === optionId) ||
        (o._id && o._id === optionId) ||
        (o.value && o.value === optionId) ||
        (o.name && o.name.toLowerCase() === String(optionId).toLowerCase())
    );
    if (found) return found;
    if (typeof val === "object" && val !== null && (val.name || val.label)) return val;
    return { _id: optionId, id: optionId, name: String(optionId) };
  });

  return (
    <div ref={ref} className="relative">
      <div
        onClick={() => !disabled && setOpen(!open)}
        className={`min-h-[42px] w-full px-3 py-2 rounded-lg border bg-slate-50 text-sm text-slate-700 outline-none flex flex-wrap gap-1.5 items-center transition-all ${
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
        } ${
          touched && error
            ? "border-red-400"
            : open
              ? "border-[#E8431A] ring-2 ring-green-50 bg-white"
              : "border-slate-200"
        }`}
      >
        {selectedLabels.length === 0 ? (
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
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${
                      safeValue.includes(optionId)
                        ? "bg-[#E8431A] border-[#E8431A]"
                        : "border-slate-300"
                    }`}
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

const validationSchema = Yup.object({
  vendorName: Yup.string()
    .max(50, "Service Provider name cannot exceed 50 characters")
    .required("Service Provider name is required"),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, "Phone must be exactly 10 digits")
    .required("Phone number is required"),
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
    .max(100, "Company name cannot exceed 100 characters")
    .required("Company name is required"),
  serviceCategory: Yup.string().required("Service category is required"),
  serviceSubcategories: Yup.array()
    .min(1, "At least one subcategory is required")
    .required("Service subcategories is required"),
  startedIn: Yup.string().matches(/^[0-9]{4}$/, "Enter a valid 4-digit year"),
  aboutUs: Yup.string().max(500, "Max 500 characters"),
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
  servicesOffered: Yup.string(),
  aadhaarNo: Yup.string().matches(/^[0-9]{12}$/, "Aadhaar must be 12 digits"),
  panNo: Yup.string().matches(
    /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    "Invalid PAN format (e.g. ABCDE1234F)",
  ),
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

const EditVendor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { vendor, loading: fetchLoading } = useSelector(
    (state) => state.vendorDetail,
  );
  const {
    loading: updateLoading,
    success,
    error,
  } = useSelector((state) => state.updateVendor);

  const categoryboth = useSelector((state) => state.categoryboth);
  const categories = useMemo(() => {
    const currentCatId = typeof vendor?.serviceCategory === "object"
      ? vendor.serviceCategory?._id || vendor.serviceCategory?.id
      : vendor?.serviceCategory;
    return Array.isArray(categoryboth?.categories)
      ? categoryboth.categories.filter((cat) => cat && (cat.isActive !== false && cat.isActive !== "inactive" && cat.status !== "inactive" && cat.status !== false || cat._id === currentCatId || cat.id === currentCatId))
      : [];
  }, [categoryboth, vendor]);

  const subCategories = useMemo(() => {
    const currentSubs = Array.isArray(vendor?.serviceSubcategories)
      ? vendor.serviceSubcategories.map((sub) => (typeof sub === "object" && sub !== null ? sub._id || sub.id : sub))
      : [];
    return Array.isArray(categoryboth?.subCategories)
      ? categoryboth.subCategories.filter((sub) => sub && (sub.isActive !== false && sub.isActive !== "inactive" && sub.status !== "inactive" && sub.status !== false || currentSubs.includes(sub._id) || currentSubs.includes(sub.id)))
      : [];
  }, [categoryboth, vendor]);
  const catLoading = categoryboth?.catLoading || categoryboth?.loading || false;
  const subLoading = categoryboth?.subLoading || false;

  const { businessTypes, loading: btLoading } = useSelector(
    (state) => state.businessType,
  );

  const [companyImage, setCompanyImage] = useState(null);
  const [companyImagePreviewUrl, setCompanyImagePreviewUrl] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [gstFile, setGstFile] = useState(null);
  const [basicFilled, setBasicFilled] = useState(false);
  const [fetchedCatId, setFetchedCatId] = useState("");

  useEffect(() => {
    if (!companyImage) {
      setCompanyImagePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(companyImage);
    setCompanyImagePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [companyImage]);

  const companyImageRef = useRef(null);
  const aadhaarRef = useRef(null);
  const panRef = useRef(null);
  const gstRef = useRef(null);

  // ── Step 1: Fetch everything on mount ──
  useEffect(() => {
    if (id) dispatch(fetchVendorById(id));
    dispatch(fetchCategories());
    dispatch(fetchBusinessTypes());
    return () => {
      dispatch(resetVendorDetail());
      dispatch(resetUpdateVendorState());
      dispatch(clearSubCategories());
    };
  }, [dispatch, id]);

  // ── Step 2: Fetch subcategories once vendor + categories load ──
  useEffect(() => {
    if (!vendor || categories.length === 0) return;

    let resolvedCatId = "";
    const rawCat =
      vendor.serviceCategory ||
      vendor.serviceCategoryId ||
      vendor.category ||
      vendor.categoryId;

    if (typeof rawCat === "object" && rawCat !== null) {
      resolvedCatId = rawCat._id || rawCat.id || "";
    } else if (typeof rawCat === "string" && rawCat.trim()) {
      const trimmed = rawCat.trim();
      const isObjectId = /^[a-fA-F0-9]{24}$/.test(trimmed);
      if (isObjectId) {
        resolvedCatId = trimmed;
      } else {
        const matched = categories.find(
          (c) =>
            c.name?.toLowerCase() === trimmed.toLowerCase() ||
            c._id === trimmed ||
            c.id === trimmed,
        );
        resolvedCatId = matched?._id || matched?.id || trimmed;
      }
    }

    if (resolvedCatId && resolvedCatId !== fetchedCatId) {
      setFetchedCatId(resolvedCatId);
      dispatch(clearSubCategories());
      dispatch(fetchSubCategories(resolvedCatId));
    }
  }, [vendor, categories, dispatch, fetchedCatId]);

  // ── Navigate away on success ──
  useEffect(() => {
    if (success) {
      dispatch(resetUpdateVendorState());
      navigate("/vendor");
    }
  }, [success, navigate, dispatch]);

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
      panNo: "",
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

      const cleanSubs = values.serviceSubcategories.filter(
        (s) => typeof s === "string" && /^[a-fA-F0-9]{24}$/.test(s),
      );
      cleanSubs.forEach((sub) =>
        formData.append("serviceSubcategories[]", sub),
      );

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

      // ── Address Info — always send ──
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

      // ── Business Info ──
      if (values.businessType) {
        const mappedType = BUSINESS_TYPE_MAP[values.businessType] || values.businessType.toLowerCase();
        formData.append("businessInfo[businessType]", mappedType);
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
      if (companyImage) formData.append("companyImage", companyImage);
      if (aadhaarFile) formData.append("aadhaarFile", aadhaarFile);
      if (panFile) formData.append("panCard", panFile);
      if (gstFile) formData.append("gstCertificate", gstFile);

      dispatch(updateVendor({ id, formData }));
    },
  });
  const { resetForm, setFieldValue } = formik;
  const formValues = formik.values;

  // ── Step 3a: Prefill basic fields ──
  useEffect(() => {
    if (!basicFilled && vendor && categories.length > 0) {
      let resolvedCatId = "";
      const rawCat =
        vendor.serviceCategory ||
        vendor.serviceCategoryId ||
        vendor.category ||
        vendor.categoryId;

      if (typeof rawCat === "object" && rawCat !== null) {
        resolvedCatId = rawCat._id || rawCat.id || "";
      } else if (typeof rawCat === "string" && rawCat.trim()) {
        const trimmed = rawCat.trim();
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(trimmed);
        if (isObjectId) {
          resolvedCatId = trimmed;
        } else {
          const matched = categories.find(
            (c) =>
              c.name?.toLowerCase() === trimmed.toLowerCase() ||
              c._id === trimmed ||
              c.id === trimmed,
          );
          resolvedCatId = matched?._id || matched?.id || trimmed;
        }
      }

      const rawBT =
        vendor.businessInfo?.businessType || vendor.businessType || "";
      const resolvedBT = REVERSE_BUSINESS_TYPE_MAP[rawBT] || rawBT;

      const getDocVal = (...keys) => {
        for (const k of keys) {
          if (vendor.businessDocuments && vendor.businessDocuments[k]) return vendor.businessDocuments[k];
          if (vendor.documents && vendor.documents[k]) return vendor.documents[k];
          if (vendor.businessInfo && vendor.businessInfo[k]) return vendor.businessInfo[k];
          if (vendor[k]) return vendor[k];
        }
        return "";
      };

      resetForm({
        values: {
          vendorName: vendor.name || "",
          phone: vendor.phone || "",
          email: vendor.email || "",
          emailRequirementSource: "",
          companyName: vendor.companyName || "",
          serviceCategory: resolvedCatId,
          serviceSubcategories: formValues.serviceSubcategories || [],
          startedIn: vendor.startedIn || "",
          aboutUs: vendor.aboutUs || "",
          openingFrom: vendor.openingTime?.from || "",
          openingTo: vendor.openingTime?.to || "",
          openingDays: vendor.openingDays || [],
          officeAddress: vendor.addressInfo?.officeAddress || "",
          city: vendor.addressInfo?.city || "",
          state: vendor.addressInfo?.state || "",
          pinCode: vendor.addressInfo?.pinCode || "",
          stateLgdCode: vendor.addressInfo?.stateLgdCode || "",
          district: vendor.addressInfo?.district || "",
          districtLgdCode: vendor.addressInfo?.districtLgdCode || "",
          subdistrict: vendor.addressInfo?.subdistrict || "",
          subdistrictLgdCode: vendor.addressInfo?.subdistrictLgdCode || "",
          village: vendor.addressInfo?.village || "",
          villageLgdCode: vendor.addressInfo?.villageLgdCode || "",
          serviceRadius: vendor.addressInfo?.serviceRadius || "",
          serviceCities: vendor.addressInfo?.serviceCities?.join(", ") || "",
          businessType: resolvedBT,
          experience:
            vendor.businessInfo?.experience || vendor.experience || "",
          servicesOffered: Array.isArray(vendor.businessInfo?.servicesOffered)
            ? vendor.businessInfo.servicesOffered.join(", ")
            : vendor.businessInfo?.servicesOffered || "",
          aadhaarNo: getDocVal("aadhaarNo", "aadhaarNumber", "aadhaar", "aadharNo", "aadharNumber", "aadhaarCardNo", "aadhaarCard", "aadharCard", "aadhaar_no", "aadhar_no"),
          panNo: getDocVal("panNo", "panNumber", "panCard", "pan", "panCardNo", "pan_no", "pan_number"),
          gstin: getDocVal("gstin", "gstNumber", "gstNo", "gstCertificate", "gstinNo", "gst_no", "gst_number"),
          selectBank: vendor.bankDetails?.bankName || "",
          accountNumber: vendor.bankDetails?.accountNumber || "",
          accountHolderName: vendor.bankDetails?.accountHolderName || "",
          ifscCode: vendor.bankDetails?.ifscCode || "",
          accountType: vendor.bankDetails?.accountType || "",
          upiId: vendor.bankDetails?.upiId || "",
        },
      });

      setBasicFilled(true);
    }
  }, [vendor, categories, basicFilled, formValues.serviceSubcategories, resetForm]);

  // ── Step 3b: Prefill subcategories once subCategories load ──
  useEffect(() => {
    if (vendor && subCategories.length > 0) {
      const rawSubs = parseSubcategories(
        vendor.serviceSubcategories ||
        vendor.serviceSubCategories ||
        vendor.subcategories ||
        vendor.subCategories
      );
      const resolvedIds = rawSubs
        .map((rawId) => {
          const directMatch = subCategories.find(
            (sc) => (sc.id && sc.id === rawId) || (sc._id && sc._id === rawId),
          );
          if (directMatch) return directMatch._id || directMatch.id;
          const nameMatch = subCategories.find(
            (sc) => sc.name?.toLowerCase() === String(rawId)?.toLowerCase(),
          );
          if (nameMatch) return nameMatch._id || nameMatch.id;
          return /^[a-fA-F0-9]{24}$/.test(rawId) ? rawId : null;
        })
        .filter(Boolean);

      if (resolvedIds.length > 0) {
        setFieldValue("serviceSubcategories", resolvedIds);
      }
    }
  }, [subCategories, vendor, setFieldValue]);

  // ── Step 3c: Re-resolve businessType once API types load ──
  useEffect(() => {
    if (businessTypes.length > 0 && vendor && basicFilled) {
      const rawBT =
        vendor.businessInfo?.businessType || vendor.businessType || "";
      if (!rawBT) return;

      const mappedBT = REVERSE_BUSINESS_TYPE_MAP[rawBT] || rawBT;
      const directMatch = businessTypes.find((bt) => bt.value === mappedBT || bt.value === rawBT);
      if (directMatch) {
        setFieldValue("businessType", directMatch.value);
        return;
      }

      const labelMatch = businessTypes.find(
        (bt) => bt.label?.toLowerCase() === rawBT?.toLowerCase() || bt.label?.toLowerCase() === mappedBT?.toLowerCase(),
      );
      if (labelMatch) {
        setFieldValue("businessType", labelMatch.value);
      }
    }
  }, [businessTypes, vendor, basicFilled, setFieldValue]);

  const toggleDay = (day) => {
    const current = formValues.openingDays;
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    setFieldValue("openingDays", updated);
  };

  const [suggestedServices, setSuggestedServices] = useState([]);
  const [suggestedServicesError, setSuggestedServicesError] = useState("");

  useEffect(() => {
    const catId = formValues.serviceCategory;
    const subIds = formValues.serviceSubcategories;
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
          setSuggestedServicesError(error?.response?.data?.message || error?.message || "Failed to load services.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [formValues.serviceCategory, formValues.serviceSubcategories]);

  const field = (name) => ({ field: formik.getFieldProps(name), form: formik });

  const selectStyle = (name) =>
    `w-full px-3.5 py-2.5 rounded-lg border bg-slate-50 text-sm text-slate-600 outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
      formik.touched[name] && formik.errors[name]
        ? "border-red-400 focus:border-red-400 focus:ring-red-50"
        : "border-slate-200 focus:border-[#E8431A] focus:ring-green-50"
    }`;

  const isLoading = fetchLoading || updateLoading;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 font-sans">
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

      <form onSubmit={formik.handleSubmit} noValidate>
        <div className="w-full">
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
              Edit Service Provider
            </h1>
          </div>
          <hr className="border-t border-slate-200 mt-3 mb-6" />

          {isLoading ? (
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
                    label="Service Provider Name"
                    required
                    placeholder="Enter Service Provider Name"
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
                    autoComplete="email"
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
                    placeholder="Enter the Year"
                    {...field("startedIn")}
                  />

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-sm font-semibold text-slate-600">
                        About Us
                      </label>
                      <span className="text-xs text-slate-400">
                        {(formik.values.aboutUs || "").length}/500
                      </span>
                    </div>
                    <textarea
                      placeholder="Short description (max 500 chars)"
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
                    <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                      Company Image{" "}
                      <span className="text-slate-400 font-normal text-xs">
                        (upload new to replace)
                      </span>
                    </label>
                    <div className="flex items-center gap-4">
                      {vendor && (vendor.companyImage || vendor.image) && !companyImage && (
                        <img
                          src={resolveMediaUrl(vendor.companyImage || vendor.image)}
                          alt="Current company"
                          className="w-16 h-16 rounded-xl object-cover border-2 border-green-200 flex-shrink-0"
                        />
                      )}
                      {companyImage && companyImagePreviewUrl && (
                        <img
                          src={companyImagePreviewUrl}
                          alt="New company"
                          className="w-16 h-16 rounded-xl object-cover border-2 border-[#E8431A] flex-shrink-0"
                        />
                      )}
                      <div className="flex-1">
                        <div className="w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                          <label
                            htmlFor="edit-company-image"
                            className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
                          >
                            Choose File
                          </label>
                          <span className="px-3 text-sm text-slate-400 truncate flex-1">
                            {companyImage
                              ? companyImage.name
                              : (vendor?.companyImage || vendor?.image)
                                ? "Current image attached"
                                : "No file chosen"}
                          </span>
                          {companyImage && (
                            <button
                              type="button"
                              onClick={() => {
                                setCompanyImage(null);
                                companyImageRef.current = null;
                              }}
                              className="px-2 text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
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
                      id="edit-company-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          if (!f.type.startsWith("image/")) {
                            toast.error("Please select a valid image file (JPG, PNG, or WEBP).");
                          } else {
                            setCompanyImage(f);
                            companyImageRef.current = f;
                          }
                        }
                        e.target.value = "";
                      }}
                      style={{
                        position: "absolute",
                        width: "1px",
                        height: "1px",
                        overflow: "hidden",
                        clip: "rect(0,0,0,0)",
                      }}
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
                    placeholder="e.g. 20"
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
                      {...formik.getFieldProps("businessType")}
                      disabled={btLoading}
                    >
                      <option value="">
                        {btLoading ? "Loading..." : "Select Type"}
                      </option>
                      {businessTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                      {formik.values.businessType &&
                        !businessTypes.some((t) => t.value === formik.values.businessType) && (
                          <option value={formik.values.businessType}>
                            {formik.values.businessType} (Legacy)
                          </option>
                        )}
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
                    Upload Documents{" "}
                    <span className="text-slate-400 font-normal text-xs">
                      (upload new to replace existing)
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    {/* Aadhaar */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                        Aadhaar Card
                      </label>
                      {(() => {
                        const existingUrl =
                          resolveMediaUrl(
                            vendor?.businessDocuments?.aadhaarCardUrl ||
                            vendor?.businessDocuments?.aadhaarFile ||
                            vendor?.businessDocuments?.aadhaarCard ||
                            vendor?.documents?.aadhaarCardUrl ||
                            vendor?.documents?.aadhaarFile ||
                            vendor?.documents?.aadhaarCard ||
                            vendor?.aadhaarCardUrl ||
                            vendor?.aadhaarFile ||
                            vendor?.aadhaarCard
                          );
                        return (
                          <>
                            {existingUrl && !aadhaarFile && (
                              <div className="mb-2">
                                <a
                                  href={existingUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#E8431A] hover:underline font-semibold bg-green-50 px-2.5 py-1 rounded border border-green-200"
                                >
                                  📄 View Existing Aadhaar
                                </a>
                              </div>
                            )}
                            <div className="w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <label
                                htmlFor="edit-aadhaar"
                                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
                              >
                                Choose File
                              </label>
                              <span className="px-3 text-sm text-slate-400 truncate flex-1">
                                {aadhaarFile
                                  ? aadhaarFile.name
                                  : existingUrl
                                    ? "Current file attached"
                                    : "No file chosen"}
                              </span>
                              {aadhaarFile && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAadhaarFile(null);
                                    aadhaarRef.current = null;
                                  }}
                                  className="px-2 text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          </>
                        );
                      })()}
                      <input
                        id="edit-aadhaar"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            if (!f.type.startsWith("image/") && f.type !== "application/pdf") {
                              toast.error("Please select a valid image or PDF document.");
                            } else {
                              setAadhaarFile(f);
                              aadhaarRef.current = f;
                            }
                          }
                          e.target.value = "";
                        }}
                        style={{
                          position: "absolute",
                          width: "1px",
                          height: "1px",
                          overflow: "hidden",
                          clip: "rect(0,0,0,0)",
                        }}
                      />
                    </div>

                    {/* PAN */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                        PAN Card
                      </label>
                      {(() => {
                        const existingUrl =
                          resolveMediaUrl(
                            vendor?.businessDocuments?.panCardUrl ||
                            vendor?.businessDocuments?.panFile ||
                            vendor?.businessDocuments?.panCard ||
                            vendor?.documents?.panCardUrl ||
                            vendor?.documents?.panFile ||
                            vendor?.documents?.panCard ||
                            vendor?.panCardUrl ||
                            vendor?.panFile ||
                            vendor?.panCard
                          );
                        return (
                          <>
                            {existingUrl && !panFile && (
                              <div className="mb-2">
                                <a
                                  href={existingUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#E8431A] hover:underline font-semibold bg-green-50 px-2.5 py-1 rounded border border-green-200"
                                >
                                  📄 View Existing PAN
                                </a>
                              </div>
                            )}
                            <div className="w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <label
                                htmlFor="edit-pan"
                                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
                              >
                                Choose File
                              </label>
                              <span className="px-3 text-sm text-slate-400 truncate flex-1">
                                {panFile
                                  ? panFile.name
                                  : existingUrl
                                    ? "Current file attached"
                                    : "No file chosen"}
                              </span>
                              {panFile && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPanFile(null);
                                    panRef.current = null;
                                  }}
                                  className="px-2 text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          </>
                        );
                      })()}
                      <input
                        id="edit-pan"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            if (!f.type.startsWith("image/") && f.type !== "application/pdf") {
                              toast.error("Please select a valid image or PDF document.");
                            } else {
                              setPanFile(f);
                              panRef.current = f;
                            }
                          }
                          e.target.value = "";
                        }}
                        style={{
                          position: "absolute",
                          width: "1px",
                          height: "1px",
                          overflow: "hidden",
                          clip: "rect(0,0,0,0)",
                        }}
                      />
                    </div>

                    {/* GST */}
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                        GST / Shop Certificate{" "}
                        <span className="text-slate-400 font-normal text-xs">
                          (Optional)
                        </span>
                      </label>
                      {(() => {
                        const existingUrl =
                          resolveMediaUrl(
                            vendor?.businessDocuments?.gstCertificateUrl ||
                            vendor?.businessDocuments?.gstFile ||
                            vendor?.businessDocuments?.gstCertificate ||
                            vendor?.documents?.gstCertificateUrl ||
                            vendor?.documents?.gstFile ||
                            vendor?.documents?.gstCertificate ||
                            vendor?.gstCertificateUrl ||
                            vendor?.gstFile ||
                            vendor?.gstCertificate
                          );
                        return (
                          <>
                            {existingUrl && !gstFile && (
                              <div className="mb-2">
                                <a
                                  href={existingUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#E8431A] hover:underline font-semibold bg-green-50 px-2.5 py-1 rounded border border-green-200"
                                >
                                  📄 View Existing GST / Certificate
                                </a>
                              </div>
                            )}
                            <div className="w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <label
                                htmlFor="edit-gst"
                                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors cursor-pointer flex-shrink-0 select-none"
                              >
                                Choose File
                              </label>
                              <span className="px-3 text-sm text-slate-400 truncate flex-1">
                                {gstFile
                                  ? gstFile.name
                                  : existingUrl
                                    ? "Current file attached"
                                    : "No file chosen"}
                              </span>
                              {gstFile && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGstFile(null);
                                    gstRef.current = null;
                                  }}
                                  className="px-2 text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          </>
                        );
                      })()}
                      <input
                        id="edit-gst"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            if (!f.type.startsWith("image/") && f.type !== "application/pdf") {
                              toast.error("Please select a valid image or PDF document.");
                            } else {
                              setGstFile(f);
                              gstRef.current = f;
                            }
                          }
                          e.target.value = "";
                        }}
                        style={{
                          position: "absolute",
                          width: "1px",
                          height: "1px",
                          overflow: "hidden",
                          clip: "rect(0,0,0,0)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Submit ── */}
              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="px-10 py-3 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] active:scale-95 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  {updateLoading ? "Updating..." : "Update Service Provider"}
                </button>
              </div>
            </>
          )}
        </div>
      </form>
    </div>
  );
};

export default EditVendor;

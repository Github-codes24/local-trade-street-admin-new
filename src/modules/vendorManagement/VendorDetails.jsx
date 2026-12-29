import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchVendorById,
  resetVendorDetail,
  toggleVendorActiveStatus,
  updateVendorKycStatus,
  clearToggleError,
} from "../../redux/slice/vendor/viewVendorSlice";
import {
  fetchCategories,
  fetchSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import {
  toggleTopRated,
  clearTopRatedError,
  resetTopRated,
} from "../../redux/slice/vendor/topRatedSlice";
import {
  fetchVendorPlanHistory,
  clearPlanHistory,
} from "../../redux/slice/vendor/getVendorSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import VendorPlanHistoryModal from "./VendorPlanHistoryModal";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Clock,
  MapPin,
  Tag,
  Briefcase,
  Image as ImageIcon,
  LayoutGrid,
  Calendar,
  Hash,
  Star,
  ZoomIn,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  FileText,
  ExternalLink,
  ShieldCheck,
  Edit,
  FileCheck2,
  IndianRupee,
  CreditCard,
  Landmark,
  Activity,
  Power,
  HelpCircle,
  History,
} from "lucide-react";
import { toast } from "react-toastify";
import { reviewBusinessListing } from "../../services/businessUserService";
import {
  toggleVendorBusinessListingStatus,
  toggleVendorListingStatus,
} from "../../services/vendorService";

const TABS = [
  { label: "Banners", icon: <ImageIcon size={13} />, route: "banners" },
  { label: "Services", icon: <LayoutGrid size={13} />, route: "items" },
  { label: "Gallery", icon: <ImageIcon size={13} />, route: "gallery" },
  { label: "FAQs", icon: <HelpCircle size={13} />, route: "faqs" },
];

const InfoRow = ({ label, value, accent = false, icon: Icon }) => (
  <div>
    <div className="flex items-center gap-1.5 mb-1">
      {Icon && <Icon size={12} className="text-slate-400" />}
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        {label}
      </p>
    </div>
    <p
      className={`text-sm font-semibold mt-0.5 ${accent ? "text-[#E8431A]" : "text-slate-700"}`}
    >
      {value || "—"}
    </p>
  </div>
);

const SectionHeader = ({ icon: Icon, title }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center flex-shrink-0">
      <Icon size={15} className="text-[#E8431A]" />
    </div>
    <h3 className="text-sm font-bold text-slate-800 tracking-widest uppercase">
      {title}
    </h3>
  </div>
);

const Skeleton = ({ className }) => (
  <div className={`bg-slate-100 animate-pulse rounded-lg ${className}`} />
);

// ── KYC Document Card Component ──
const DocumentCard = ({ title, fileUrl, subtitle, onPreview }) => {
  const hasFile = Boolean(fileUrl);
  return (
    <div
      className={`rounded-xl border transition-all duration-200 overflow-hidden flex flex-col justify-between ${
        hasFile
          ? "bg-white border-slate-200 hover:border-emerald-500 hover:shadow-md"
          : "bg-slate-50/70 border-dashed border-slate-300"
      }`}
    >
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                hasFile
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              <FileText size={14} />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-800 leading-tight truncate">
                {title}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">{subtitle}</p>
            </div>
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
              hasFile
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {hasFile ? "Uploaded ✓" : "Not Uploaded"}
          </span>
        </div>

        {hasFile ? (
          <div
            onClick={() => onPreview(fileUrl, title, subtitle)}
            className="group relative w-full h-32 rounded-lg bg-slate-900/5 overflow-hidden flex items-center justify-center cursor-pointer border border-slate-100 hover:border-emerald-300 transition-all"
          >
            <img
              src={fileUrl}
              alt={title}
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const fallback = e.currentTarget.parentElement?.querySelector(".doc-fallback");
                if (fallback) fallback.style.display = "flex";
              }}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="doc-fallback hidden flex-col items-center justify-center text-slate-500 p-2 text-center">
              <FileCheck2 size={28} className="text-emerald-600 mb-1" />
              <span className="text-[11px] font-medium text-slate-600">
                Uploaded Document
              </span>
            </div>
            <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white gap-1 backdrop-blur-[1px]">
              <ZoomIn size={20} className="drop-shadow" />
              <span className="text-[11px] font-bold tracking-tight">
                Click to Preview
              </span>
            </div>
          </div>
        ) : (
          <div className="w-full h-32 rounded-lg border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-3 text-center">
            <AlertCircle size={22} className="text-slate-300 mb-1" />
            <p className="text-xs font-medium text-slate-400">
              No document uploaded
            </p>
            <span className="text-[10px] text-slate-300 mt-0.5">
              Provider skipped this during KYC
            </span>
          </div>
        )}
      </div>

      {hasFile && (
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onPreview(fileUrl, title, subtitle)}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
          >
            <ZoomIn size={13} />
            Preview
          </button>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ExternalLink size={12} />
            Open Link
          </a>
        </div>
      )}
    </div>
  );
};

export default function VendorDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { vendor, loading, error, toggleLoading, toggleError, kycLoading } = useSelector(
    (state) => state.vendorDetail,
  );
  const {
    planHistory = [],
    planHistoryLoading = false,
    planHistoryError = null,
  } = useSelector((state) => state.vendorList || {});

  const {
    loading: topRatedLoading,
    error: topRatedError,
    data: topRatedData,
  } = useSelector((state) => state.topRated);

  const isTopRated =
    topRatedData !== null
      ? topRatedData.topRated
      : typeof vendor?.topRated === "boolean"
        ? vendor.topRated
        : null;
  const showTopRatedToggle = vendor?.verificationStatus !== "rejected";

  const categoryboth = useSelector((state) => state.categoryboth);
  const categories = useMemo(
    () => (Array.isArray(categoryboth?.categories) ? categoryboth.categories : []),
    [categoryboth?.categories]
  );
  const subCategories = useMemo(
    () => (Array.isArray(categoryboth?.subCategories) ? categoryboth.subCategories : []),
    [categoryboth?.subCategories]
  );

  const isActive = vendor?.status === "active";
  const hasAccountStatus = ["active", "inactive"].includes(
    String(vendor?.status || "").toLowerCase()
  );

  const [vendorListingStatus, setVendorListingStatus] = useState(null);
  const [listingToggleLoading, setListingToggleLoading] = useState(false);
  const [localBusinessListings, setLocalBusinessListings] = useState([]);
  const [togglingListingId, setTogglingListingId] = useState(null);

  useEffect(() => {
    if (vendor) {
      setVendorListingStatus(vendor.listingStatus || null);
      setLocalBusinessListings(vendor.businessListings || []);
    }
  }, [vendor]);

  const currentListingStatus = vendorListingStatus ?? vendor?.listingStatus ?? null;
  const isListingActive = String(currentListingStatus || "").toLowerCase() === "active";
  const hasListingStatus = ["active", "inactive"].includes(
    String(currentListingStatus || "").toLowerCase()
  );

  const handleToggleListingStatus = async () => {
    if (!vendor?._id || listingToggleLoading) return;
    setListingToggleLoading(true);
    try {
      const response = await toggleVendorListingStatus(vendor._id);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update listing status");
      }
      const nextStatus = response?.data?.listingStatus || response?.listingStatus;
      if (nextStatus === "active" || nextStatus === "inactive") {
        setVendorListingStatus(nextStatus);
        setLocalBusinessListings((prev) =>
          prev.map((listing) => ({ ...listing, status: nextStatus }))
        );
      } else {
        await dispatch(fetchVendorById(vendor._id)).unwrap();
      }
      toast.success(response?.message || "Listing status updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update listing status");
    } finally {
      setListingToggleLoading(false);
    }
  };

  const handleToggleSingleListing = async (listingId) => {
    if (!listingId || togglingListingId) return;
    setTogglingListingId(listingId);
    try {
      const response = await toggleVendorBusinessListingStatus(listingId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update listing status");
      }
      const newStatus = response?.data?.status || response?.status;
      if (newStatus === "active" || newStatus === "inactive") {
        setLocalBusinessListings((prev) =>
          prev.map((listing) =>
            (listing._id === listingId || listing.listingId === listingId)
              ? { ...listing, status: newStatus }
              : listing
          )
        );
      } else {
        await dispatch(fetchVendorById(vendor._id)).unwrap();
      }
      toast.success(response?.message || "Business listing status updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update listing status");
    } finally {
      setTogglingListingId(null);
    }
  };

  const [verifyingListingId, setVerifyingListingId] = useState(null);
  const [listingRejectModal, setListingRejectModal] = useState({
    open: false,
    listingId: null,
    name: "",
  });
  const [listingRejectionReason, setListingRejectionReason] = useState("");

  const handleVerifyBusinessListing = async (listingId, status, reason = "") => {
    if (!listingId || verifyingListingId) return;
    setVerifyingListingId(listingId);
    try {
      const response = await reviewBusinessListing(listingId, status, reason);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update business verification");
      }
      setLocalBusinessListings((prev) =>
        prev.map((l) =>
          l._id === listingId || l.listingId === listingId
            ? {
                ...l,
                verificationStatus: status,
                rejectionReason: status === "rejected" ? reason : "",
              }
            : l
        )
      );
      toast.success(
        response?.message ||
          `Business listing ${status === "verified" ? "approved" : "rejected"}`
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to update business verification"
      );
    } finally {
      setVerifyingListingId(null);
    }
  };

  // Lightbox preview state
  const [previewData, setPreviewData] = useState({
    isOpen: false,
    url: null,
    title: "",
    subtitle: "",
  });

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionError, setRejectionError] = useState("");
  const [kycConfirmOpen, setKycConfirmOpen] = useState(false);
  const [showPlanHistoryModal, setShowPlanHistoryModal] = useState(false);

  const handleOpenPlanHistory = () => {
    setShowPlanHistoryModal(true);
    if (vendor?._id) {
      dispatch(fetchVendorPlanHistory(vendor._id));
    }
  };

  const handleClosePlanHistory = () => {
    setShowPlanHistoryModal(false);
    dispatch(clearPlanHistory());
  };

  const handleApproveKyc = () => {
    if (!vendor?._id || kycLoading) return;
    dispatch(updateVendorKycStatus({ vendorId: vendor._id, status: "verified" }));
    setKycConfirmOpen(false);
  };

  const handleRejectKyc = () => {
    if (!vendor?._id || kycLoading) return;
    const trimmedReason = rejectionReason.trim();
    if (!trimmedReason) {
      setRejectionError("Please provide a reason for rejecting KYC.");
      return;
    }
    dispatch(updateVendorKycStatus({
      vendorId: vendor._id,
      status: "rejected",
      rejectionReason: trimmedReason,
    }));
    setRejectModalOpen(false);
    setRejectionReason("");
    setRejectionError("");
  };

  const handleResetKyc = () => {
    if (!vendor?._id || kycLoading) return;
    dispatch(updateVendorKycStatus({ vendorId: vendor._id, status: "pending" }));
  };

  const [pageLoading, setPageLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (id) dispatch(fetchVendorById(id));
    dispatch(fetchCategories());
    return () => {
      dispatch(resetVendorDetail());
      dispatch(resetTopRated());
      dispatch(clearPlanHistory());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (!vendor?.serviceCategory || categories.length === 0) return;
    const raw = vendor.serviceCategory;
    let matched = categories.find((c) => c._id === raw || c.id === raw);
    if (!matched) {
      matched = categories.find(
        (c) => c.name?.toLowerCase() === raw?.toLowerCase(),
      );
    }
    if (matched) {
      const catId = matched._id || matched.id;
      dispatch(fetchSubCategories(catId));
    }
  }, [dispatch, vendor?.serviceCategory, categories]);

  useEffect(() => {
    if (!toggleError) return;
    const t = setTimeout(() => dispatch(clearToggleError()), 4000);
    return () => clearTimeout(t);
  }, [toggleError, dispatch]);

  useEffect(() => {
    if (!topRatedError) return;
    const t = setTimeout(() => dispatch(clearTopRatedError()), 4000);
    return () => clearTimeout(t);
  }, [topRatedError, dispatch]);

  const handleToggleStatus = () => {
    if (!vendor?._id || toggleLoading) return;
    dispatch(toggleVendorActiveStatus(vendor._id));
  };

  const handleToggleTopRated = () => {
    if (!vendor?._id || topRatedLoading) return;
    dispatch(toggleTopRated(vendor._id));
  };

  const handleTabClick = (route) => navigate(`/vendor/${id}/${route}`);

  const openPreview = (url, title, subtitle) => {
    if (!url) return;
    setPreviewData({
      isOpen: true,
      url,
      title: title || vendor?.name || "Document Preview",
      subtitle: subtitle || "Service Provider Document",
    });
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getCategoryName = (idOrName) => {
    if (!idOrName) return "—";
    if (typeof idOrName === "object") {
      return idOrName.name || idOrName._id || idOrName.id || "—";
    }
    const found = categories.find(
      (c) =>
        c._id === idOrName ||
        c.id === idOrName ||
        c.name?.toLowerCase() === String(idOrName).toLowerCase(),
    );
    return found ? found.name : idOrName;
  };

  const getSubCategoryName = (idOrName) => {
    if (!idOrName) return "—";
    if (typeof idOrName === "object") {
      return idOrName.name || idOrName._id || idOrName.id || "—";
    }
    const found = subCategories.find(
      (s) =>
        s._id === idOrName ||
        s.id === idOrName ||
        s.name?.toLowerCase() === String(idOrName).toLowerCase(),
    );
    return found ? found.name : idOrName;
  };

  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Resolve address fields safely
  const officeAddress =
    vendor?.addressInfo?.officeAddress ||
    vendor?.addressInfo?.nearestArea ||
    vendor?.nearestArea ||
    "";
  const city = vendor?.addressInfo?.city || vendor?.city || "";
  const state = vendor?.addressInfo?.state || vendor?.state || "";
  const pinCode = vendor?.addressInfo?.pinCode || vendor?.pinCode || "";
  const serviceRadius = vendor?.addressInfo?.serviceRadius;
  const serviceCities = Array.isArray(vendor?.addressInfo?.serviceCities)
    ? vendor.addressInfo.serviceCities
    : [];
  const hasAddress = Boolean(officeAddress || city || state || pinCode || serviceCities.length > 0);

  const profileImageUrl =
    vendor?.companyImage ||
    vendor?.profileImage ||
    vendor?.vendorImage ||
    vendor?.image ||
    vendor?.avatar ||
    null;

  return (
    <div className="min-h-screen bg-white font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .vcard { background:#ffffff; border-radius:14px; border:1.5px solid #e2e8f0; box-shadow:0 2px 8px rgba(15,23,42,0.06); }
        .inner-divide { border-top:1.5px solid #e2e8f0; margin-top:18px; padding-top:18px; }
        .toggle-track { transition:background 0.25s; }
        .toggle-thumb { transition:transform 0.25s; }
        .tab-btn { transition:all 0.18s; }
        .day-pill { font-size:12px; font-weight:600; padding:5px 11px; border-radius:20px; display:inline-block; }
        .info-tile { background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:10px; padding:12px 14px; }
        .section-divider { border-top:1.5px solid #e2e8f0; margin:16px 0; }
      `}</style>

      <div className="w-full mx-auto px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to service providers"
              onClick={() => navigate("/vendor")}
              className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all cursor-pointer"
              style={{
                border: "1.5px solid #e2e8f0",
                boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
              }}
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                  Service Provider Details
                </h1>
                {vendor?.venId && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <Hash size={11} className="text-emerald-600" />
                    {vendor.venId}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage service provider profile, KYC documents &amp; settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="flex items-center gap-1"
              style={{
                background: "#fff",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                padding: "4px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
              }}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => handleTabClick(tab.route)}
                  className="tab-btn cursor-pointer flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:bg-slate-50"
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => navigate(`/vendor/${id}/edit`)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] shadow-sm transition-all"
            >
              <Edit size={14} />
              Edit Provider
            </button>
          </div>
        </div>

        {pageLoading ? (
          <div className="flex justify-center items-center py-40">
            <LoaderSpinner />
          </div>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600 font-medium"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => id && dispatch(fetchVendorById(id))}
                  className="rounded-lg bg-[#E8431A] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
            {toggleError && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600 font-medium flex items-center justify-between">
                <span>Status update failed: {toggleError}</span>
                <button
                  onClick={() => dispatch(clearToggleError())}
                  className="ml-4 text-red-400 hover:text-red-600 font-bold text-base leading-none cursor-pointer"
                >
                  ×
                </button>
              </div>
            )}
            {topRatedError && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-700 font-medium flex items-center justify-between">
                <span>Top Rated update failed: {topRatedError}</span>
                <button
                  onClick={() => dispatch(clearTopRatedError())}
                  className="ml-4 text-amber-400 hover:text-amber-600 font-bold text-base leading-none cursor-pointer"
                >
                  ×
                </button>
              </div>
            )}

            {/* Profile Card */}
            <div className="vcard p-6 mb-4">
              {loading ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-[72px] h-[72px] rounded-2xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-56" />
                    </div>
                  </div>
                  <Skeleton className="h-16 w-full" />
                  <div className="grid grid-cols-3 gap-4">
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                  </div>
                </div>
              ) : vendor ? (
                <>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <div
                        role={profileImageUrl ? "button" : undefined}
                        tabIndex={profileImageUrl ? 0 : undefined}
                        onClick={() => {
                          if (profileImageUrl) {
                            openPreview(
                              profileImageUrl,
                              vendor.name || "Service Provider",
                              `Profile Photo • ${vendor.companyName || "Local Trade Street"}`
                            );
                          }
                        }}
                        onKeyDown={(e) => {
                          if (profileImageUrl && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            openPreview(
                              profileImageUrl,
                              vendor.name || "Service Provider",
                              `Profile Photo • ${vendor.companyName || "Local Trade Street"}`
                            );
                          }
                        }}
                        title={
                          profileImageUrl
                            ? "Click to view full size profile image"
                            : "No image uploaded"
                        }
                        className={`w-[76px] h-[76px] rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden relative group transition-all duration-200 select-none ${
                          profileImageUrl
                            ? "cursor-pointer hover:shadow-lg hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#E8431A] focus:ring-offset-2"
                            : ""
                        }`}
                        style={{
                          background: "linear-gradient(135deg,#fff7f5,#ffe4d8)",
                          border: "2px solid #fcd5c4",
                        }}
                      >
                        {profileImageUrl ? (
                          <>
                            <img
                              src={profileImageUrl}
                              alt={vendor.name || "service provider"}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white">
                              <ZoomIn size={18} className="drop-shadow" />
                              <span className="text-[9px] font-bold tracking-tight mt-0.5">
                                View
                              </span>
                            </div>
                          </>
                        ) : (
                          <Building2
                            size={32}
                            className="text-[#E8431A]"
                            style={{ opacity: 0.55 }}
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h2 className="text-xl font-bold text-slate-900 leading-tight">
                            {vendor.name}
                          </h2>
                          {/* Vendor ID Badge */}
                          {vendor.venId && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                              <Hash size={11} className="text-slate-500" />
                              {vendor.venId}
                            </span>
                          )}
                          {/* KYC Verification Status Badge */}
                          {vendor.verificationStatus === "verified" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 size={12} className="text-emerald-600" />
                              KYC Verified
                            </span>
                          ) : vendor.verificationStatus === "rejected" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                              <XCircle size={12} className="text-rose-600" />
                              KYC Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              <Clock size={12} className="text-amber-600" />
                              KYC Pending
                            </span>
                          )}
                          {/* OTP Verified Badge */}
                          {vendor.otpVerified && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                              <ShieldCheck size={11} className="text-blue-600" />
                              OTP Verified
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-slate-500 capitalize flex items-center gap-2">
                          <Building2 size={13} className="text-slate-400" />
                          {vendor.companyName || "Individual Business"}
                          {vendor.startedIn && (
                            <span className="text-xs text-slate-400 font-normal">
                              • Est. {vendor.startedIn}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Toggles */}
                    <div className="flex items-end gap-3 flex-shrink-0">
                      {showTopRatedToggle && typeof isTopRated === "boolean" && (
                        <div className="flex flex-col items-end gap-1.5">
                          <div
                            className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                            style={{
                              background: "#fffbeb",
                              border: "1.5px solid #fde68a",
                            }}
                          >
                            <Star
                              size={14}
                              className={
                                isTopRated ? "text-amber-500" : "text-slate-300"
                              }
                              fill={isTopRated ? "#f59e0b" : "none"}
                            />
                            <span
                              className={`text-sm font-bold ${isTopRated ? "text-amber-600" : "text-slate-400"}`}
                            >
                              {topRatedLoading
                                ? "Updating..."
                                : isTopRated
                                  ? "Top Rated"
                                  : "Not Rated"}
                            </span>
                            <button
                              onClick={handleToggleTopRated}
                              disabled={topRatedLoading}
                              className="toggle-track relative rounded-full focus:outline-none flex-shrink-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                              style={{
                                width: 44,
                                height: 24,
                                background: topRatedLoading
                                  ? "#94a3b8"
                                  : isTopRated
                                    ? "#f59e0b"
                                    : "#cbd5e1",
                              }}
                            >
                              {topRatedLoading ? (
                                <span className="absolute inset-0 flex items-center justify-center">
                                  <svg
                                    className="animate-spin h-3 w-3 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                  >
                                    <circle
                                      className="opacity-25"
                                      cx="12"
                                      cy="12"
                                      r="10"
                                      stroke="currentColor"
                                      strokeWidth="4"
                                    />
                                    <path
                                      className="opacity-75"
                                      fill="currentColor"
                                      d="M4 12a8 8 0 018-8v8z"
                                    />
                                  </svg>
                                </span>
                              ) : (
                                <span
                                  className="toggle-thumb absolute bg-white rounded-full shadow"
                                  style={{
                                    top: 3,
                                    width: 18,
                                    height: 18,
                                    transform: isTopRated
                                      ? "translateX(23px)"
                                      : "translateX(3px)",
                                  }}
                                />
                              )}
                            </button>
                          </div>
                          <span className="text-xs text-slate-400">
                            {topRatedLoading
                              ? "Please wait..."
                              : isTopRated
                                ? "Click to remove top rated"
                                : "Click to mark top rated"}
                          </span>
                        </div>
                      )}
                      {showTopRatedToggle && typeof isTopRated !== "boolean" && (
                        <span className="text-xs text-slate-500">Top Rated status unavailable</span>
                      )}

                      <div className="flex flex-col items-end gap-1.5">
                        <div
                          className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                          style={{
                            background: "#f8fafc",
                            border: "1.5px solid #e2e8f0",
                          }}
                        >
                          <span
                            className={`text-sm font-bold ${
                              !hasAccountStatus
                                ? "text-slate-500"
                                : isActive
                                  ? "text-emerald-600"
                                  : "text-rose-600"
                            }`}
                          >
                            {toggleLoading
                              ? "Updating..."
                              : hasAccountStatus
                                ? isActive
                                  ? "Account: Active"
                                  : "Account: Blocked"
                                : "Account status unavailable"}
                          </span>
                          {hasAccountStatus && <button
                            onClick={handleToggleStatus}
                            disabled={toggleLoading}
                            className="toggle-track relative rounded-full focus:outline-none flex-shrink-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            style={{
                              width: 44,
                              height: 24,
                              background: toggleLoading
                                ? "#94a3b8"
                                : isActive
                                  ? "#10b981"
                                  : "#cbd5e1",
                            }}
                          >
                            {toggleLoading ? (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <svg
                                  className="animate-spin h-3 w-3 text-white"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  />
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8v8z"
                                  />
                                </svg>
                              </span>
                            ) : (
                              <span
                                className="toggle-thumb absolute bg-white rounded-full shadow"
                                style={{
                                  top: 3,
                                  width: 18,
                                  height: 18,
                                  transform: isActive
                                    ? "translateX(23px)"
                                    : "translateX(3px)",
                                }}
                              />
                            )}
                          </button>}
                        </div>
                        <span className="text-xs text-slate-400">
                          {toggleLoading
                            ? "Please wait..."
                            : !hasAccountStatus
                              ? "Status was not returned by the service"
                              : isActive
                              ? "Click to block account"
                              : "Click to unblock account"}
                        </span>
                      </div>

                      {/* Listing Status Toggle (Website Visibility) */}
                      <div className="flex flex-col items-end gap-1.5">
                        <div
                          className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                          style={{
                            background: hasListingStatus
                              ? isListingActive ? "#ecfdf5" : "#fff1f2"
                              : "#f8fafc",
                            border: `1.5px solid ${
                              hasListingStatus
                                ? isListingActive ? "#a7f3d0" : "#fecdd3"
                                : "#e2e8f0"
                            }`,
                          }}
                        >
                          <span
                            className={`text-sm font-bold ${
                              !hasListingStatus
                                ? "text-slate-500"
                                : isListingActive
                                  ? "text-emerald-700"
                                  : "text-rose-700"
                            }`}
                          >
                            {listingToggleLoading
                              ? "Updating..."
                              : hasListingStatus
                                ? isListingActive
                                  ? "Listing: Active"
                                  : "Listing: Deactivated"
                                : "Listing status unavailable"}
                          </span>
                          {hasListingStatus && <button
                            onClick={handleToggleListingStatus}
                            disabled={listingToggleLoading}
                            className="toggle-track relative rounded-full focus:outline-none flex-shrink-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            style={{
                              width: 44,
                              height: 24,
                              background: listingToggleLoading
                                ? "#94a3b8"
                                : isListingActive
                                  ? "#10b981"
                                  : "#cbd5e1",
                            }}
                          >
                            {listingToggleLoading ? (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <svg
                                  className="animate-spin h-3 w-3 text-white"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  />
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8v8z"
                                  />
                                </svg>
                              </span>
                            ) : (
                              <span
                                className="toggle-thumb absolute bg-white rounded-full shadow"
                                style={{
                                  top: 3,
                                  width: 18,
                                  height: 18,
                                  transform: isListingActive
                                    ? "translateX(23px)"
                                    : "translateX(3px)",
                                }}
                              />
                            )}
                          </button>}
                        </div>
                        <span className="text-xs text-slate-400">
                          {listingToggleLoading
                            ? "Please wait..."
                            : !hasListingStatus
                              ? "Status was not returned by the service"
                              : isListingActive
                              ? "Visible on website"
                              : "Hidden from website"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {vendor.aboutUs && (
                    <div className="inner-divide">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                        About
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {vendor.aboutUs}
                      </p>
                    </div>
                  )}

                  <div className="inner-divide grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      {
                        icon: Mail,
                        label: "Email",
                        value: vendor.email || "No email provided",
                        accent: Boolean(vendor.email),
                        noCapitalize: true,
                      },
                      {
                        icon: Phone,
                        label: "Phone",
                        value: vendor.phone,
                        accent: true,
                      },
                      {
                        icon: Building2,
                        label: "Company",
                        value: vendor.companyName || "—",
                        accent: true,
                      },
                      {
                        icon: Activity,
                        label: "Live Availability",
                        value: vendor.availabilityStatus
                          ? vendor.availabilityStatus.charAt(0).toUpperCase() +
                            vendor.availabilityStatus.slice(1)
                          : "Available",
                        accent: true,
                      },
                    ].map(({ icon: Icon, label, value, accent, noCapitalize }) => (
                      <div key={label} className="flex items-start gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{
                            background: "#F0FDF4",
                            border: "1.5px solid #fcd5c4",
                          }}
                        >
                          <Icon size={14} className="text-[#E8431A]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400 font-medium mb-0.5">
                            {label}
                          </p>
                          <p
                            className={`text-sm font-semibold truncate ${
                              accent ? "text-[#E8431A]" : "text-slate-700"
                            } ${noCapitalize ? "" : "capitalize"}`}
                          >
                            {value || "—"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="inner-divide grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      {
                        icon: Calendar,
                        label: "Registered Date",
                        value: formatDate(vendor.createdAt),
                      },
                      {
                        icon: Clock,
                        label: "Last Updated",
                        value: formatDate(vendor.updatedAt),
                      },
                      {
                        icon: ShieldCheck,
                        label: "Account Status",
                        value: vendor.isAccountVerified
                          ? "Account Verified"
                          : "Verification Incomplete",
                      },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            background: "#f8fafc",
                            border: "1.5px solid #e2e8f0",
                          }}
                        >
                          <Icon size={14} className="text-slate-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium mb-0.5">
                            {label}
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            {!loading && vendor && (
              <>
                {/* ── KYC & Business Documents Section ── */}
                <div className="vcard p-5 mb-4">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                    <SectionHeader icon={FileText} title="KYC & Business Documents" />
                    <div className="flex items-center gap-2 flex-wrap">
                      {vendor.verificationStatus === "verified" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          KYC Approved &amp; Verified
                        </span>
                      ) : vendor.verificationStatus === "rejected" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle size={13} className="text-rose-600" />
                          KYC Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock size={13} className="text-amber-600" />
                          KYC Under Review
                        </span>
                      )}

                      {/* KYC Administrative Action Buttons */}
                      <div className="flex items-center gap-1.5 ml-2">
                        {vendor.verificationStatus !== "verified" && (
                          <button
                            type="button"
                            onClick={() => setKycConfirmOpen(true)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-[#E8431A] hover:bg-[#D03B15] text-white shadow-xs transition cursor-pointer"
                          >
                            <CheckCircle2 size={12} />
                            Approve KYC
                          </button>
                        )}
                        {vendor.verificationStatus !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => setRejectModalOpen(true)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition cursor-pointer"
                          >
                            <XCircle size={12} />
                            Reject KYC
                          </button>
                        )}
                        {(vendor.verificationStatus === "verified" || vendor.verificationStatus === "rejected") && (
                          <button
                            type="button"
                            onClick={handleResetKyc}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                            title="Revert KYC status to pending review"
                          >
                            Reset Status
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {vendor.kycRejectionReason && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                      <AlertCircle size={15} className="text-rose-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-bold">Rejection Note: </span>
                        {vendor.kycRejectionReason}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DocumentCard
                      title="Aadhaar Card (Front)"
                      subtitle="Identity Document - Front"
                      fileUrl={
                        vendor.businessDocuments?.aadhaarCardUrl ||
                        vendor.businessDocuments?.aadharFile ||
                        vendor.businessDocuments?.aadhaarFile ||
                        vendor.businessDocuments?.aadhaarCard ||
                        vendor.aadhaarCardUrl ||
                        vendor.aadharFile ||
                        vendor.aadhaarFile
                      }
                      onPreview={openPreview}
                    />
                    <DocumentCard
                      title="Aadhaar Card (Back)"
                      subtitle="Identity Document - Back"
                      fileUrl={
                        vendor.businessDocuments?.aadhaarCardBackUrl ||
                        vendor.businessDocuments?.aadharFileBack ||
                        vendor.businessDocuments?.aadhaarFileBack ||
                        vendor.aadharFileBack ||
                        vendor.aadhaarFileBack
                      }
                      onPreview={openPreview}
                    />
                    <DocumentCard
                      title="PAN Card"
                      subtitle="Tax Identification"
                      fileUrl={
                        vendor.businessDocuments?.panCardUrl ||
                        vendor.businessDocuments?.panFile ||
                        vendor.businessDocuments?.panCard ||
                        vendor.panCardUrl ||
                        vendor.panFile ||
                        vendor.panCard
                      }
                      onPreview={openPreview}
                    />
                    <DocumentCard
                      title="GST Certificate"
                      subtitle="Business Registration"
                      fileUrl={
                        vendor.businessDocuments?.gstCertificateUrl ||
                        vendor.businessDocuments?.gstFile ||
                        vendor.businessDocuments?.gstCertificate ||
                        vendor.gstCertificateUrl ||
                        vendor.gstFile ||
                        vendor.gstCertificate
                      }
                      onPreview={openPreview}
                    />
                  </div>
                </div>

                {/* ── Active Subscription & Plan Details Card ── */}
                <div className="vcard p-5 mb-4">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <SectionHeader icon={CreditCard} title="Active Subscription & Plan Details" />
                    <div className="flex items-center gap-2 flex-wrap">
                      {vendor.subscription?.status === "Active" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          Active Subscription Plan
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                          {vendor.subscription?.status || "No Active Subscription"}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={handleOpenPlanHistory}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
                      >
                        <History size={13} />
                        View Subscription History
                      </button>
                    </div>
                  </div>

                  {vendor.subscription ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Plan Name
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {vendor.subscription.plan?.name || "Subscribed Plan"}
                        </p>
                        {vendor.subscription.isTrial && (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block mt-1">
                            Trial Package
                          </span>
                        )}
                      </div>

                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Billing Amount
                        </p>
                        <p className="text-sm font-bold text-emerald-700 flex items-center">
                          <IndianRupee size={13} />
                          {vendor.subscription.totalAmount || vendor.subscription.amount || 0}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Status: {vendor.subscription.paymentStatus || "paid"}
                        </p>
                      </div>

                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Start Date
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {formatDate(vendor.subscription.startDate || vendor.subscription.purchaseDate || vendor.subscription.createdAt)}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Method: {vendor.subscription.paymentMethod || "Online"}
                        </p>
                      </div>

                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Expiry Date
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {formatDate(vendor.subscription.expiryDate)}
                        </p>
                        {vendor.subscription.expiryDate && (
                          <p className="text-[10px] font-semibold text-emerald-700 mt-1">
                            {Math.max(0, Math.ceil((new Date(vendor.subscription.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)))} Days Remaining
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 flex items-center gap-3">
                      <CreditCard className="w-6 h-6 text-slate-300 shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-700">No active subscription plan</p>
                        <p className="text-slate-400 mt-0.5">The provider is currently operating without an active paid subscription tier.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Bank & Settlement Details Card ── */}
                <div className="vcard p-5 mb-4">
                  <SectionHeader icon={Landmark} title="Bank & Settlement Details" />
                  {vendor.bankDetails && (vendor.bankDetails.accountNumber || vendor.bankDetails.bankName || vendor.bankDetails.upiId) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Bank Name
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {vendor.bankDetails.bankName || "—"}
                        </p>
                      </div>
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Account Holder Name
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {vendor.bankDetails.accountHolderName || vendor.name || "—"}
                        </p>
                      </div>
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Account Number
                        </p>
                        <p className="text-sm font-bold font-mono text-slate-800">
                          {vendor.bankDetails.accountNumber || "—"}
                        </p>
                      </div>
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          IFSC Code
                        </p>
                        <p className="text-sm font-bold font-mono text-emerald-700">
                          {vendor.bankDetails.ifscCode || "—"}
                        </p>
                      </div>
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Branch Name
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {vendor.bankDetails.branchName || "—"}
                        </p>
                      </div>
                      <div className="info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          UPI ID / VPA
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {vendor.bankDetails.upiId || "—"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 flex items-center gap-3">
                      <Landmark className="w-6 h-6 text-slate-300 shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-700">Bank details not submitted</p>
                        <p className="text-slate-400 mt-0.5">The service provider has not provided settlement bank account or IFSC information yet.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Associated Business Listings Card ── */}
                <div className="vcard p-5 mb-4">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <SectionHeader icon={Building2} title={`Associated Business Listings (${localBusinessListings.length})`} />
                  </div>

                  {localBusinessListings && localBusinessListings.length > 0 ? (
                    <div className="border border-slate-200 rounded-xl overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-100/80 border-b border-slate-200 text-slate-700">
                          <tr>
                            <th className="p-3 font-bold uppercase tracking-wider">Sr.No</th>
                            <th className="p-3 font-bold uppercase tracking-wider">Business Name</th>
                            <th className="p-3 font-bold uppercase tracking-wider">Category</th>
                            <th className="p-3 font-bold uppercase tracking-wider">City / Location</th>
                            <th className="p-3 font-bold uppercase tracking-wider">Verification</th>
                            <th className="p-3 font-bold uppercase tracking-wider">Listing Status</th>
                            <th className="p-3 font-bold uppercase tracking-wider">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {localBusinessListings.map((bl, bIndex) => (
                            <tr key={bl._id || bIndex} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3 font-semibold text-slate-600">{bIndex + 1}</td>
                              <td className="p-3 font-bold text-slate-900">
                                <div>{bl.businessListingName || "—"}</div>
                                {bl.listingId && (
                                  <span className="text-[10px] text-emerald-700 font-semibold">{bl.listingId}</span>
                                )}
                              </td>
                              <td className="p-3 text-slate-700">
                                <span className="font-semibold">{bl.category?.name || "—"}</span>
                                {bl.subCategory?.name && (
                                  <span className="text-[10px] text-slate-400 block">{bl.subCategory.name}</span>
                                )}
                                {Array.isArray(bl.services) && bl.services.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {bl.services.slice(0, 3).map((s, i) => (
                                      <span
                                        key={i}
                                        className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded"
                                      >
                                        {typeof s === "string" ? s : s?.serviceName || s?.name || ""}
                                      </span>
                                    ))}
                                    {bl.services.length > 3 && (
                                      <span className="text-[10px] text-emerald-700 font-semibold">
                                        +{bl.services.length - 3}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="p-3 text-slate-600">
                                {bl.city || "—"}, {bl.state || ""}
                              </td>
                              <td className="p-3">
                                {bl.verificationStatus === "verified" ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    ✓ Verified
                                  </span>
                                ) : bl.verificationStatus === "rejected" ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    ✕ Rejected
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    ⏳ Pending
                                  </span>
                                )}
                              </td>
                              <td className="p-3">
                                {["active", "inactive"].includes(String(bl.status || "").toLowerCase()) ? (
                                  <button
                                    type="button"
                                    disabled={togglingListingId === (bl._id || bl.listingId)}
                                    onClick={() => handleToggleSingleListing(bl._id || bl.listingId)}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer shadow-xs ${
                                      String(bl.status).toLowerCase() === "active"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                                        : "bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100"
                                    } disabled:opacity-50`}
                                    title={
                                      String(bl.status).toLowerCase() === "active"
                                        ? "Listing is Active on website. Click to deactivate"
                                        : "Listing is Inactive. Click to activate"
                                    }
                                  >
                                    <Power size={11} className={togglingListingId === (bl._id || bl.listingId) ? "animate-spin" : ""} />
                                    <span>{String(bl.status).toLowerCase() === "active" ? "Active" : "Inactive"}</span>
                                  </button>
                                ) : (
                                  <span className="text-xs text-slate-500">—</span>
                                )}
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {bl.verificationStatus !== "verified" && (
                                    <button
                                      type="button"
                                      disabled={verifyingListingId === (bl._id || bl.listingId)}
                                      onClick={() =>
                                        handleVerifyBusinessListing(bl._id || bl.listingId, "verified")
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition cursor-pointer disabled:opacity-50"
                                      title="Approve Business Listing"
                                    >
                                      ✓ Approve
                                    </button>
                                  )}
                                  {bl.verificationStatus !== "rejected" && (
                                    <button
                                      type="button"
                                      disabled={verifyingListingId === (bl._id || bl.listingId)}
                                      onClick={() =>
                                        setListingRejectModal({
                                          open: true,
                                          listingId: bl._id || bl.listingId,
                                          name: bl.businessListingName || "Business Listing",
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition cursor-pointer disabled:opacity-50"
                                      title="Reject Business Listing"
                                    >
                                      ✕ Reject
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/ViewBusinessEnquery/${bl._id || bl.listingId}`)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition cursor-pointer"
                                  >
                                    <Eye size={12} />
                                    View Enquiries
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 flex items-center gap-3">
                      <Building2 className="w-6 h-6 text-slate-300 shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-700">No business listings created yet</p>
                        <p className="text-slate-400 mt-0.5">This service provider has not added any catalog business listings yet.</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                  {/* Service Information */}
                  <div className="vcard p-5 flex flex-col justify-between">
                    <div>
                      <SectionHeader icon={Tag} title="Service Information" />
                      <div className="grid grid-cols-2 gap-4">
                        <InfoRow
                          label="Primary Category"
                          value={
                            getCategoryName(vendor.serviceCategory) !== "—"
                              ? getCategoryName(vendor.serviceCategory)
                              : vendor.otherCategoryName || "—"
                          }
                          accent
                        />
                        <InfoRow
                          label="Started In"
                          value={
                            vendor.startedIn ? `Est. ${vendor.startedIn}` : "—"
                          }
                        />
                      </div>

                      <hr className="section-divider" />

                      {/* Subcategories (Pill Badges) */}
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                          Registered / Approved Subcategories
                        </p>
                        {vendor.serviceSubcategories?.length > 0 || vendor.otherSubCategoryName ? (
                          <div className="flex gap-2 flex-wrap">
                            {vendor.serviceSubcategories?.map((s, idx) => (
                              <span
                                key={typeof s === "object" ? s._id || idx : s}
                                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-green-50 text-[#E8431A] border border-[#E8431A]/30 shadow-xs"
                              >
                                {getSubCategoryName(s)}
                              </span>
                            ))}
                            {vendor.otherSubCategoryName && (
                              <span className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-300 shadow-xs">
                                {vendor.otherSubCategoryName}
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            No subcategories selected
                          </p>
                        )}
                      </div>

                      <hr className="section-divider" />

                      {/* Services Offered */}
                      {(() => {
                        const vendorSrvs = Array.isArray(vendor?.businessInfo?.servicesOffered)
                          ? vendor.businessInfo.servicesOffered
                          : [];
                        const listingSrvs = (localBusinessListings || []).flatMap((bl) =>
                          Array.isArray(bl.services)
                            ? bl.services.map((s) => (typeof s === "object" ? s.name || s.title : s))
                            : []
                        );
                        const allSrvs = [...new Set([...vendorSrvs, ...listingSrvs].map((s) => String(s || "").trim()).filter(Boolean))];
                        return (
                          <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                              Services Offered
                            </p>
                            {allSrvs.length > 0 ? (
                              <div className="flex gap-2 flex-wrap">
                                {allSrvs.map((srv, idx) => (
                                  <span
                                    key={`${srv}-${idx}`}
                                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-50 text-[#E8431A] border border-emerald-200 shadow-xs"
                                  >
                                    {srv}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">
                                No services added yet
                              </p>
                            )}
                          </div>
                        );
                      })()}

                      <hr className="section-divider" />

                      {/* Visiting Charges & Pricing */}
                      <div className="grid grid-cols-2 gap-4">
                        <InfoRow
                          label="Visiting Charges"
                          value={
                            vendor.visitingCharges !== undefined && vendor.visitingCharges !== null
                              ? `₹${vendor.visitingCharges}`
                              : "Not specified"
                          }
                          icon={IndianRupee}
                        />
                        <InfoRow
                          label="Labour Charges"
                          value={
                            vendor.labourCharges !== undefined && vendor.labourCharges !== null
                              ? `₹${vendor.labourCharges}`
                              : "Not specified"
                          }
                          icon={IndianRupee}
                        />
                      </div>

                      <hr className="section-divider" />

                      {/* Opening Hours */}
                      <InfoRow
                        label="Opening Hours"
                        value={
                          vendor.openingTime?.from && vendor.openingTime?.to
                            ? `${vendor.openingTime.from} – ${vendor.openingTime.to}`
                            : "Flexible / Not specified"
                        }
                        icon={Clock}
                      />

                      <hr className="section-divider" />

                      {/* Opening Days */}
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                          Active Working Days
                        </p>
                        {vendor.openingDays && vendor.openingDays.length > 0 ? (
                          <div className="flex gap-1.5 flex-wrap">
                            {DAYS.map((day) => {
                              const isDayActive = vendor.openingDays?.includes(day);
                              return (
                                <span
                                  key={day}
                                  className="day-pill"
                                  style={
                                    isDayActive
                                      ? { background: "#E8431A", color: "#fff" }
                                      : {
                                          background: "#f1f5f9",
                                          color: "#94a3b8",
                                          border: "1.5px solid #e2e8f0",
                                        }
                                  }
                                >
                                  {day}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                            All Days (Flexible working schedule)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Business Information */}
                  <div className="vcard p-5 flex flex-col justify-between">
                    <div>
                      <SectionHeader
                        icon={Briefcase}
                        title="Business &amp; Account Information"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <InfoRow
                          label="Business Type"
                          value={
                            vendor.businessInfo?.businessType ||
                            vendor.listingType ||
                            "Individual Business"
                          }
                          accent
                        />
                        <InfoRow
                          label="Experience"
                          value={
                            vendor.businessInfo?.experience
                              ? `${vendor.businessInfo.experience} Years`
                              : vendor.experience
                                ? `${vendor.experience} Years`
                                : "Not provided"
                          }
                        />
                      </div>

                      <hr className="section-divider" />

                      <InfoRow
                        label="OTP Resend Count"
                        value={String(vendor.otpResendCount ?? 0)}
                      />

                      <hr className="section-divider" />

                      {/* Services Offered */}
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Specific Services Offered
                        </p>
                        {vendor.businessInfo?.servicesOffered?.length > 0 ? (
                          <div className="flex gap-1.5 flex-wrap">
                            {vendor.businessInfo.servicesOffered.map((srv) => (
                              <span
                                key={srv}
                                className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                {srv}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div
                            className="flex items-center gap-2 rounded-lg px-3 py-2"
                            style={{
                              background: "#f8fafc",
                              border: "1.5px solid #e2e8f0",
                            }}
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                            <p className="text-xs text-slate-400">
                              No specific services listed
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="vcard p-5 mb-6">
                  <SectionHeader icon={MapPin} title="Address &amp; Service Locations" />
                  {hasAddress ? (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2 info-tile">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Office / Base Address
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed font-medium">
                          {officeAddress || "Not provided"}
                        </p>
                      </div>
                      <div className="md:col-span-2 grid grid-cols-2 gap-3">
                        {[
                          {
                            label: "City",
                            value: city,
                            accent: true,
                          },
                          {
                            label: "State",
                            value: state,
                            accent: true,
                          },
                          {
                            label: "PIN Code",
                            value: pinCode,
                            accent: true,
                          },
                          {
                            label: "Service Radius",
                            value: serviceRadius ? `${serviceRadius} km` : "—",
                            accent: false,
                          },
                        ].map(({ label, value, accent }) => (
                          <div key={label} className="info-tile">
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                              {label}
                            </p>
                            <p
                              className={`text-sm font-bold ${accent ? "text-[#E8431A]" : "text-slate-700"}`}
                            >
                              {value || "—"}
                            </p>
                          </div>
                        ))}
                      </div>

                      {serviceCities.length > 0 && (
                        <div className="md:col-span-4 mt-2">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                            Operating Service Cities
                          </p>
                          <div className="flex gap-2 flex-wrap">
                            {serviceCities.map((sc) => (
                              <span
                                key={sc}
                                className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                {sc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Multi-Location Service Coverage */}
                      {vendor.addressInfo?.serviceLocations?.length > 0 && (
                        <div className="md:col-span-4 pt-2 border-t border-slate-100 mt-2">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                            Service Areas & Coverage ({vendor.addressInfo.serviceLocations.length} State{vendor.addressInfo.serviceLocations.length > 1 ? "s" : ""})
                          </p>
                          <div className="space-y-2">
                            {vendor.addressInfo.serviceLocations.map((st, i) => (
                              <div key={i} className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 text-xs">
                                <span className="font-bold text-emerald-950 uppercase">{st.state}</span>
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {(st.cities || []).map((ct, ci) => (
                                    <span key={ci} className="px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-800 font-medium">
                                      {ct.city}
                                      {ct.pinCodes?.length > 0 ? ` (${ct.pinCodes.join(", ")})` : ""}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-400">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Address Details Pending
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          The service provider has not completed their office address and service coverage area details yet.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {loading && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="vcard p-5 space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="vcard p-5 space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Full-size Image Preview Lightbox */}
      {/* KYC Rejection Reason Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Reject Provider KYC</h3>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Please specify the reason for rejecting the KYC documents. This note will be visible to the service provider.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                setRejectionError("");
              }}
              aria-invalid={Boolean(rejectionError)}
              placeholder="e.g. Aadhaar image is blurry, PAN card details do not match business name..."
              className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none focus:border-rose-500 bg-slate-50/50"
            />
            {rejectionError && (
              <p role="alert" className="text-xs text-red-600">{rejectionError}</p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={kycLoading}
                onClick={() => {
                  setRejectModalOpen(false);
                  setRejectionError("");
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={kycLoading}
                onClick={handleRejectKyc}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KYC Approve Confirmation Modal */}
      {kycConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Approve Service Provider KYC</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to approve and verify this provider&apos;s KYC documents? Their account and business listings will be marked as verified.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setKycConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApproveKyc}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition cursor-pointer"
              >
                Yes, Approve KYC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Business Listing Rejection Modal ── */}
      {listingRejectModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Reject Business Listing: {listingRejectModal.name}
            </h3>
            <p className="text-xs text-slate-600">
              Please provide a reason for rejecting this business listing. The vendor will see this message on their dashboard.
            </p>
            <textarea
              rows={3}
              value={listingRejectionReason}
              onChange={(e) => setListingRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setListingRejectModal({ open: false, listingId: null, name: "" });
                  setListingRejectionReason("");
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = listingRejectModal.listingId;
                  const reason =
                    listingRejectionReason.trim() ||
                    "Business listing details did not meet platform guidelines.";
                  setListingRejectModal({ open: false, listingId: null, name: "" });
                  setListingRejectionReason("");
                  handleVerifyBusinessListing(targetId, "rejected", reason);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      <ImagePreviewModal
        isOpen={previewData.isOpen}
        onClose={() =>
          setPreviewData({ isOpen: false, url: null, title: "", subtitle: "" })
        }
        imageUrl={previewData.url}
        title={previewData.title || vendor?.name || "Service Provider Document"}
        subtitle={previewData.subtitle || `Document Preview • ${vendor?.companyName || "Local Trade Street"}`}
      />

      <VendorPlanHistoryModal
        isOpen={showPlanHistoryModal}
        onClose={handleClosePlanHistory}
        vendor={vendor}
        planHistory={planHistory}
        loading={planHistoryLoading}
        error={planHistoryError}
        onRefresh={() => {
          if (vendor?._id) {
            dispatch(fetchVendorPlanHistory(vendor._id));
          }
        }}
      />
    </div>
  );
}

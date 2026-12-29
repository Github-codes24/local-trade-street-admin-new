import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchVendorBanners } from "../../redux/slice/vendor/viewBannerSlice";
import {
  deleteVendorBanner,
  resetDeleteState,
} from "../../redux/slice/vendor/deleteBannerSlice";
import { updateAdminVendorBannerStatusRecord } from "../../services/vendorService";
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  CircleChevronLeft,
  CircleChevronRight,
  Loader2,
  AlertTriangle,
  ZoomIn,
  ImageIcon,
  ShieldCheck,
  History,
  TrendingDown,
  TrendingUp,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Power,
} from "lucide-react";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";

const LoaderSpinner = () => (
  <div className="flex flex-col justify-center items-center py-20 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    <p className="text-slate-500 text-sm mt-4 font-medium">Loading Banners & Usage History...</p>
  </div>
);

const VendorBanner = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  // Redux state
  const {
    banners = [],
    creditsSummary = null,
    creditHistory = [],
    loading,
    error: fetchError,
  } = useSelector((state) => state.vendorBanners || {});
  const { loading: deleteLoading, success: deleteSuccess } = useSelector(
    (state) => state.deleteBanner || {}
  );

  // Local States
  const [entriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [togglingBannerId, setTogglingBannerId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedBannerId, setSelectedBannerId] = useState(null);

  // Full-size image preview modal state
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    imageUrl: null,
    title: "",
    subtitle: "",
  });

  // Initial fetch
  useEffect(() => {
    if (id) {
      dispatch(fetchVendorBanners(id));
    }
  }, [dispatch, id]);

  // Refresh list and close modal when delete is successful
  useEffect(() => {
    if (deleteSuccess) {
      dispatch(fetchVendorBanners(id));
      dispatch(resetDeleteState());
      setShowModal(false);
      setSelectedBannerId(null);
    }
  }, [deleteSuccess, dispatch, id]);

  // Open Modal function
  const openDeleteModal = (bannerId) => {
    setSelectedBannerId(bannerId);
    setShowModal(true);
  };

  // Confirm Delete logic
  const confirmDelete = () => {
    if (selectedBannerId) {
      dispatch(deleteVendorBanner(selectedBannerId));
    }
  };

  const handleToggleBannerStatus = async (banner) => {
    if (!banner?._id || togglingBannerId) return;
    const nextStatus = banner.status === "approved" ? "rejected" : "approved";
    setTogglingBannerId(banner._id);
    try {
      const response = await updateAdminVendorBannerStatusRecord(banner._id, nextStatus);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update banner status");
      }
      toast.success(
        response?.message ||
          `Banner ${nextStatus === "approved" ? "activated" : "deactivated"}`
      );
      dispatch(fetchVendorBanners(id));
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to update banner status"
      );
    } finally {
      setTogglingBannerId(null);
    }
  };

  const bannerList = useMemo(() => (Array.isArray(banners) ? banners : []), [banners]);
  const filteredBanners = useMemo(() => {
    const q = search.toLowerCase().trim();
    return bannerList.filter((banner) => {
      const matchesSearch =
        !q ||
        (banner.title || "").toLowerCase().includes(q) ||
        (banner.bannerPosition || "").toLowerCase().includes(q) ||
        (banner.city || "").toLowerCase().includes(q) ||
        (banner.state || "").toLowerCase().includes(q) ||
        (banner.categoryId?.name || "").toLowerCase().includes(q);
      const normalizedStatus = String(banner.status || "").toLowerCase();
      const matchesStatus =
        statusFilter === "all" || normalizedStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bannerList, search, statusFilter]);

  const totalEntries = filteredBanners.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / entriesPerPage));
  const startIdx = (currentPage - 1) * entriesPerPage;
  const endIdx = Math.min(startIdx + entriesPerPage, totalEntries);
  const visibleBanners = filteredBanners.slice(startIdx, endIdx);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  // Plan Quota computations
  const totalAllowed = creditsSummary?.isUnlimited
    ? "Unlimited"
    : (creditsSummary?.totalAllowedCredits ?? (creditsSummary?.maxBanners ?? 1));
  const remainingCredits = creditsSummary?.isUnlimited
    ? "Unlimited"
    : (creditsSummary?.remainingCredits ?? 0);
  const usedBanners = creditsSummary?.usedBanners ?? totalEntries;
  const isUnlimited = Boolean(creditsSummary?.isUnlimited);

  const usagePercent = isUnlimited
    ? 0
    : Math.min(100, Math.round((usedBanners / (Number(totalAllowed) || 1)) * 100));

  const getPositionBadge = (pos) => {
    switch (pos) {
      case "Home Top":
      case "top":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Search Top":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Category Top":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Listing Detail":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={12} /> Live / Approved
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} /> Pending Approval
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle size={12} /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status || "Active"}
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-50/60 min-h-screen font-sans">
      <div className="w-full px-6 py-6 max-w-7xl mx-auto space-y-6">
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/vendor/${id}`)}
              className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#E8431A] hover:bg-orange-50 hover:border-orange-200 transition-all shadow-xs"
              title="Back to Vendor Profile"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  Service Provider Banners
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {totalEntries} Banners
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage promotional banners, monitor credits, and view banner usage history
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/vendor/${id}/banners/add`)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] shadow-xs transition-all active:scale-95"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Add Banner</span>
            </button>
          </div>
        </div>

        {/* ── Banner Quota & Credit Allowance Card ── */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                <ImageIcon size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Banner Credit Allowance
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck size={12} /> {creditsSummary?.planName || "Active Plan"}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {usedBanners} of {totalAllowed} Banners Used
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:text-right">
              <div className="bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                  Remaining Credits
                </span>
                <span className="text-base font-extrabold text-emerald-700">
                  {remainingCredits}
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#E8431A] transition-all duration-500 rounded-full"
                style={{ width: `${isUnlimited ? 100 : usagePercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* ── Banners Table ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ImageIcon size={18} className="text-emerald-600" />
              Active Banners
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  aria-label="Search provider banners"
                  placeholder="Search title, position, location..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-8 pr-3 h-9 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 outline-none focus:border-[#E8431A] w-56"
                />
              </div>
              <select
                aria-label="Filter provider banners by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 outline-none focus:border-[#E8431A] cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="approved">Live / Approved</option>
                <option value="pending">Pending Approval</option>
                <option value="rejected">Rejected</option>
              </select>
              <span className="text-xs font-semibold text-slate-400">
                Showing {totalEntries > 0 ? startIdx + 1 : 0}–{endIdx} of {totalEntries}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-left">
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5 w-16">
                    Sr.No.
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Banner Preview
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Title & Position
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Target Location
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5 text-center">
                    Status
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5 text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <LoaderSpinner />
                    </td>
                  </tr>
                ) : fetchError ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <div className="flex flex-col items-center justify-center gap-3 text-red-600">
                        <p role="alert" className="text-sm font-medium">{fetchError}</p>
                        <button
                          type="button"
                          onClick={() => id && dispatch(fetchVendorBanners(id))}
                          className="rounded-lg bg-[#E8431A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : visibleBanners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-14 text-slate-400 text-sm font-medium">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <ImageIcon size={28} className="text-slate-300" />
                        <p>
                          {search || statusFilter !== "all"
                            ? "No banners match your current search or filter."
                            : "No banners uploaded by this vendor yet."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleBanners.map((banner, idx) => {
                    const bannerSrc = banner.image || null;
                    const bannerTitle = banner.title || banner.bannerPosition || "Promotional Banner";

                    return (
                      <tr
                        key={banner._id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4 text-xs font-bold text-slate-600">
                          {startIdx + idx + 1}
                        </td>

                        {/* Banner Preview Thumbnail */}
                        <td className="px-6 py-4">
                          {bannerSrc ? (
                            <div
                              onClick={() =>
                                setPreviewModal({
                                  isOpen: true,
                                  imageUrl: bannerSrc,
                                  title: bannerTitle,
                                  subtitle: `Position: ${banner.bannerPosition || "Banner"}`,
                                })
                              }
                              className="group/img relative w-36 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer shadow-2xs"
                              title="Click to preview full size"
                            >
                              <img
                                src={bannerSrc}
                                alt={bannerTitle}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <ZoomIn size={16} />
                              </div>
                            </div>
                          ) : (
                            <div className="w-36 h-20 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                              <ImageIcon size={20} className="mb-1" />
                              <span className="text-[10px] font-medium">No Image</span>
                            </div>
                          )}
                        </td>

                        {/* Title & Position */}
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900 leading-snug">
                            {bannerTitle}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getPositionBadge(
                                banner.bannerPosition
                              )}`}
                            >
                              {banner.bannerPosition || "General Banner"}
                            </span>
                            {banner.categoryId?.name && (
                              <span className="text-[11px] font-semibold text-slate-400">
                                {banner.categoryId.name}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                            <MapPin size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {[banner.city, banner.state].filter(Boolean).join(", ") || "All Locations"}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 text-center">
                          {getStatusBadge(banner.status)}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              disabled={togglingBannerId === banner._id}
                              onClick={() => handleToggleBannerStatus(banner)}
                              title={banner.status === "approved" ? "Deactivate Banner" : "Activate / Approve Banner"}
                              aria-label={banner.status === "approved" ? "Deactivate banner" : "Activate banner"}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 ${
                                banner.status === "approved"
                                  ? "text-emerald-600 hover:bg-emerald-50"
                                  : "text-amber-600 hover:bg-amber-50"
                              }`}
                            >
                              <Power size={15} className={togglingBannerId === banner._id ? "animate-spin" : ""} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/vendor/${id}/banners/edit/${banner._id}`)
                              }
                              title="Edit Banner"
                              aria-label="Edit banner"
                              className="w-8 h-8 rounded-lg text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 flex items-center justify-center transition-colors"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(banner._id)}
                              title="Delete Banner"
                              aria-label="Delete banner"
                              className="w-8 h-8 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && totalEntries > 0 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-100">
              <span className="text-xs font-bold text-emerald-700">
                Showing {startIdx + 1} to {endIdx} of {totalEntries} Entries
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={!canPrev}
                  className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <CircleChevronLeft size={18} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                      currentPage === page
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 border border-slate-200"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={!canNext}
                  className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <CircleChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Banner Credit & Usage History Section ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History size={18} className="text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">
                Banner Credit & Usage History
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              Recent 50 transactions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-left">
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Date & Time
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Event / Action
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Banner Title & Position
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5">
                    Location
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5 text-center">
                    Credits Deducted/Added
                  </th>
                  <th className="text-xs font-bold text-slate-700 px-6 py-3.5 text-center">
                    Credits Remaining
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {creditHistory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-slate-400 text-sm font-medium"
                    >
                      <div className="flex flex-col items-center justify-center space-y-1">
                        <History size={24} className="text-slate-300 mb-1" />
                        <p>No credit transactions recorded yet for this vendor.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  creditHistory.map((tx) => {
                    const isDeduction = (tx.creditsDeducted || 0) > 0;
                    const isRefund = (tx.creditsDeducted || 0) < 0;
                    const formattedDate = tx.createdAt
                      ? new Date(tx.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "N/A";

                    return (
                      <tr key={tx._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-3.5 text-xs text-slate-600 font-semibold whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="px-6 py-3.5 text-xs font-bold text-slate-800">
                          {tx.action === "BANNER_SUBMISSION"
                            ? "Banner Submission"
                            : tx.action === "BANNER_DELETED_REFUND"
                            ? "Delete Refund"
                            : tx.action === "PLAN_PURCHASE"
                            ? "Subscription Activated"
                            : tx.action || "Transaction"}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-700">
                          <span className="font-bold">{tx.bannerTitle || "Promotional Banner"}</span>
                          {tx.bannerPosition && (
                            <span className="block text-[11px] text-slate-400">
                              Pos: {tx.bannerPosition}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {tx.location || "All Locations"}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          {isDeduction && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <TrendingDown size={12} /> -{tx.creditsDeducted} Credit
                            </span>
                          )}
                          {isRefund && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <TrendingUp size={12} /> +{Math.abs(tx.creditsDeducted)} Refunded
                            </span>
                          )}
                          {!isDeduction && !isRefund && (
                            <span className="text-xs text-slate-400 font-bold">0</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-center text-xs font-extrabold text-slate-800">
                          {tx.creditsRemaining !== undefined ? tx.creditsRemaining : "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Delete Confirmation Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 transform transition-all text-center">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Delete Banner?
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to delete this promotional banner? If pending or rejected, 1 credit will be refunded to the vendor.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedBannerId(null);
                }}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Image Preview Full-size Modal ── */}
      <ImagePreviewModal
        isOpen={previewModal.isOpen}
        onClose={() => setPreviewModal((prev) => ({ ...prev, isOpen: false }))}
        imageUrl={previewModal.imageUrl}
        title={previewModal.title}
        subtitle={previewModal.subtitle}
      />
    </div>
  );
};

export default VendorBanner;

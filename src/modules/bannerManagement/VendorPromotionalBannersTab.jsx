import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  ExternalLink,
  Phone,
  MessageCircle,
  Building2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Maximize2,
} from "lucide-react";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import ConfirmModal from "../../components/common/ConfirmModal";
import {
  fetchAdminVendorBanners,
  updateAdminVendorBannerStatus,
} from "../../redux/slice/vendor/adminVendorBannerSlice";

export default function VendorPromotionalBannersTab() {
  const dispatch = useDispatch();

  const { vendorBanners, counts, pagination, loading, error } = useSelector(
    (state) => state.adminVendorBanners
  );

  const [activeStatus, setActiveStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [approvingBanner, setApprovingBanner] = useState(null);
  const [rejectingBanner, setRejectingBanner] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actingId, setActingId] = useState(null);

  const reloadBanners = () => {
    dispatch(
      fetchAdminVendorBanners({
        page: currentPage,
        limit: 10,
        status: activeStatus,
        search,
      })
    );
  };

  useEffect(() => {
    dispatch(
      fetchAdminVendorBanners({
        page: currentPage,
        limit: 10,
        status: activeStatus,
        search,
      })
    );
  }, [dispatch, currentPage, activeStatus, search]);

  const handleApproveConfirm = async () => {
    if (!approvingBanner || actingId) return;
    setActingId(approvingBanner._id);
    try {
      const result = await dispatch(
        updateAdminVendorBannerStatus({
          id: approvingBanner._id,
          status: "approved",
          adminNote: "Approved by admin",
        })
      );
      if (updateAdminVendorBannerStatus.fulfilled.match(result)) {
        reloadBanners();
      }
    } finally {
      setActingId(null);
      setApprovingBanner(null);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectingBanner || isSubmitting) return;
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejecting this banner.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await dispatch(
        updateAdminVendorBannerStatus({
          id: rejectingBanner._id,
          status: "rejected",
          adminNote: rejectionReason.trim(),
        })
      );
      if (updateAdminVendorBannerStatus.fulfilled.match(result)) {
        setRejectingBanner(null);
        setRejectionReason("");
        reloadBanners();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async (banner) => {
    if (actingId) return;
    const nextStatus = banner.status === "active" || banner.status === "approved" ? "inactive" : "approved";
    setActingId(banner._id);
    try {
      const result = await dispatch(
        updateAdminVendorBannerStatus({
          id: banner._id,
          status: nextStatus,
          adminNote: `Status updated to ${nextStatus}`,
        })
      );
      if (updateAdminVendorBannerStatus.fulfilled.match(result)) {
        reloadBanners();
      }
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Filter Tabs & Counters ── */}
      <div className="flex flex-wrap items-center gap-3">
        {[
          { id: "all", label: "All Requests", count: counts?.total || 0 },
          { id: "pending", label: "Pending Review", count: counts?.pending || 0, badgeColor: "bg-amber-500 text-white" },
          { id: "approved", label: "Approved & Live", count: counts?.approved || 0, badgeColor: "bg-emerald-600 text-white" },
          { id: "rejected", label: "Rejected", count: counts?.rejected || 0, badgeColor: "bg-rose-600 text-white" },
        ].map((tab) => {
          const isSelected = activeStatus === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveStatus(tab.id);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                isSelected
                  ? "bg-[#E8431A] text-white border-[#E8431A] shadow-sm"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-black ${
                  isSelected ? "bg-white/25 text-white" : tab.badgeColor || "bg-gray-200 text-gray-800"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Search & Actions ── */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            aria-label="Search vendor promotional banners"
            placeholder="Search by vendor, title, or city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-[#E8431A] transition-all"
          />
        </div>
      </div>

      {/* ── Vendor Banners Table ── */}
      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-700 uppercase tracking-wider">
              <th className="py-3.5 px-3">Sr.</th>
              <th className="py-3.5 px-3">Vendor & Plan</th>
              <th className="py-3.5 px-3">Banner Preview</th>
              <th className="py-3.5 px-3">Target Business & Button Link</th>
              <th className="py-3.5 px-3">Position & Location</th>
              <th className="py-3.5 px-3 text-center">Status</th>
              <th className="py-3.5 px-3 text-center">Review Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs text-gray-800">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-16 text-center text-gray-500 font-medium">
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-[#E8431A]"></div>
                    <span>Loading vendor banners...</span>
                  </div>
                </td>
              </tr>
            ) : error && vendorBanners.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-16 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={reloadBanners}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : vendorBanners.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-16 text-center text-gray-500 font-medium">
                  No vendor promotional banners found for this filter.
                </td>
              </tr>
            ) : (
              vendorBanners.map((banner, index) => {
                const vendor = banner.vendorId || {};
                const listing = banner.resolvedListing || banner.businessListingId || {};
                const plan = banner.purchasePlanId || {};
                const planTitle =
                  plan.planSnapshot?.title ||
                  plan.planSnapshot?.name ||
                  plan.planSnapshot?.subCategory ||
                  plan.planName ||
                  "Active Plan";
                const vendorDisplayName =
                  vendor.name ||
                  vendor.companyName ||
                  listing.businessListingName ||
                  listing.businessName ||
                  banner.title ||
                  "Service Provider";
                const contactLine = [
                  vendor.phone || listing.phoneNumber,
                  vendor.email || listing.emailAddress,
                ]
                  .filter(Boolean)
                  .join(" • ");
                const ctaInfo = banner.ctaInfo || {};
                const buttonLabel = ctaInfo.buttonLabel || banner.actionType || "Listing";
                const buttonLink = ctaInfo.link || banner.targetUrl || "";

                const isPending = banner.status === "pending";
                const isApproved = banner.status === "approved" || banner.status === "active";
                const isRejected = banner.status === "rejected";

                return (
                  <tr key={banner._id || index} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-gray-900">
                      {(currentPage - 1) * 10 + index + 1}
                    </td>

                    {/* Vendor & Plan info */}
                    <td className="py-3.5 px-3 max-w-[200px]">
                      <div className="space-y-1">
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={vendorDisplayName}>
                          {vendorDisplayName}
                        </div>
                        {vendor.companyName && vendor.name && vendor.companyName !== vendor.name && (
                          <div className="text-[11px] font-medium text-gray-600 truncate">
                            {vendor.companyName}
                          </div>
                        )}
                        <div className="text-gray-500 text-[11px] truncate" title={contactLine}>
                          {contactLine || "No contact info"}
                        </div>
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">
                          {planTitle} (1 Credit Used)
                        </div>
                      </div>
                    </td>

                    {/* Banner Image & Title */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          onClick={() => setPreviewImage(banner.image)}
                          className="w-20 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shadow-2xs shrink-0 cursor-pointer relative group"
                          title="Click to Fullscreen & Zoom"
                        >
                          <img
                            src={banner.image}
                            alt="Banner preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-1 right-1 w-5 h-5 rounded bg-black/70 text-white flex items-center justify-center shadow">
                            <Maximize2 size={11} />
                          </div>
                        </div>
                        <div className="min-w-0 max-w-[140px]">
                          <div className="font-bold text-gray-900 text-xs truncate" title={banner.title || "Promotional Banner"}>
                            {banner.title || "Promotional Banner"}
                          </div>
                          <span className="text-[10px] text-gray-400 block">
                            Submitted{" "}
                            {banner.createdAt && !Number.isNaN(new Date(banner.createdAt).getTime())
                              ? new Date(banner.createdAt).toLocaleDateString()
                              : "—"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Target Business & Button Link */}
                    <td className="py-3.5 px-3 max-w-[220px]">
                      <div className="space-y-1.5">
                        {listing.businessListingName || listing.businessName ? (
                          <div className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                            <Building2 size={13} className="text-emerald-600 shrink-0" />
                            <span className="truncate" title={listing.businessListingName || listing.businessName}>
                              {listing.businessListingName || listing.businessName}
                            </span>
                            {listing.listingId && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold shrink-0">
                                {listing.listingId}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400">No listing linked</span>
                        )}

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase">
                            Btn: {buttonLabel}
                          </span>
                        </div>

                        {buttonLink ? (
                          <a
                            href={buttonLink.startsWith("/") ? buttonLink : buttonLink}
                            target={buttonLink.startsWith("/") ? undefined : "_blank"}
                            rel="noreferrer"
                            className="text-[11px] font-medium text-emerald-700 hover:underline flex items-center gap-1 truncate max-w-[200px]"
                            title={buttonLink}
                          >
                            <span className="truncate">{buttonLink}</span>
                            <ExternalLink size={10} className="shrink-0" />
                          </a>
                        ) : (
                          <span className="text-[10px] text-amber-600 font-medium">No link/phone available</span>
                        )}
                      </div>
                    </td>

                    {/* Position & Location */}
                    <td className="py-3.5 px-3">
                      <div className="space-y-1 text-xs">
                        <span className="font-bold text-gray-800 block">
                          {banner.bannerPosition}
                        </span>
                        <span className="text-gray-500 text-[11px] block">
                          {[banner.area, banner.city || "All Cities", banner.state || "All States"].filter(Boolean).join(", ")}
                          {banner.pincode ? ` (${banner.pincode})` : ""}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-3 text-center">
                      {isPending && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock size={12} />
                          <span>Pending Review</span>
                        </span>
                      )}
                      {isApproved && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={12} />
                          <span>Approved & Live</span>
                        </span>
                      )}
                      {isRejected && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle size={12} />
                          <span>Rejected (Refunded)</span>
                        </span>
                      )}
                      {banner.status === "inactive" && (
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 border border-gray-200">
                          Deactivated
                        </span>
                      )}

                      {banner.adminNote && (
                        <div className="text-[10px] text-gray-500 mt-1 italic max-w-xs truncate">
                          "{banner.adminNote}"
                        </div>
                      )}
                    </td>

                    {/* Review Actions */}
                    <td className="py-4 px-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {isPending && (
                          <>
                            <button
                              type="button"
                              disabled={actingId === banner._id}
                              onClick={() => setApprovingBanner(banner)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Approve & Publish Live"
                            >
                              <CheckCircle2 size={14} />
                              <span>Approve</span>
                            </button>

                            <button
                              type="button"
                              disabled={actingId === banner._id}
                              onClick={() => {
                                setRejectingBanner(banner);
                                setRejectionReason("");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Reject & Refund 1 Credit"
                            >
                              <XCircle size={14} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {isApproved && (
                          <button
                            type="button"
                            disabled={actingId === banner._id}
                            onClick={() => handleDeactivate(banner)}
                            className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                          >
                            Deactivate
                          </button>
                        )}

                        {banner.status === "inactive" && (
                          <button
                            type="button"
                            disabled={actingId === banner._id}
                            onClick={() => handleDeactivate(banner)}
                            className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                          >
                            Reactivate
                          </button>
                        )}

                        {isRejected && (
                          <button
                            type="button"
                            disabled={actingId === banner._id}
                            onClick={() => setApprovingBanner(banner)}
                            className="px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 text-xs font-semibold border border-gray-200 transition-all cursor-pointer disabled:opacity-50"
                          >
                            Re-approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {pagination?.totalPages > 1 && (
        <div className="flex justify-between items-center text-xs text-gray-600 pt-2">
          <span>
            Showing {(currentPage - 1) * 10 + 1} to{" "}
            {(currentPage - 1) * 10 + vendorBanners.length} of {pagination.total} Banners
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              Page {currentPage} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={currentPage >= pagination.totalPages}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ── Rejection Reason Modal ── */}
      {rejectingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertCircle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Reject Banner Request</h3>
                <span className="text-xs text-rose-600 font-semibold">
                  1 promotional credit will be refunded automatically
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-600">
              Please enter the reason for rejecting this banner. This note will be sent directly to the vendor so they can make corrections.
            </p>

            <textarea
              rows="3"
              placeholder="e.g. Image resolution is too low / Inappropriate text / Violates guidelines..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              required
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingBanner(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectConfirm}
                disabled={isSubmitting || !rejectionReason.trim()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Rejecting..." : "Reject & Refund Credit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Approve Confirmation Modal ── */}
      <ConfirmModal
        isOpen={Boolean(approvingBanner)}
        title="Approve Banner Request"
        message={`Are you sure you want to approve "${approvingBanner?.title || "this banner"}"? It will go live immediately on the customer platform.`}
        confirmText="Approve"
        cancelText="Cancel"
        loading={Boolean(actingId && approvingBanner && actingId === approvingBanner._id)}
        onConfirm={handleApproveConfirm}
        onCancel={() => {
          if (!actingId) setApprovingBanner(null);
        }}
      />

      {/* ── Image Fullscreen Zoom Preview Modal ── */}
      <ImagePreviewModal
        isOpen={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage}
        title="Vendor Promotional Banner"
        subtitle="Use Zoom In / Zoom Out or scroll to inspect banner"
      />
    </div>
  );
}

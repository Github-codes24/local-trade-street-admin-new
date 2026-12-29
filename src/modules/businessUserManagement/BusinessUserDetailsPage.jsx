import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getPaginationRowModel,
} from "@tanstack/react-table";
import {
  Eye,
  ArrowLeft,
  CircleChevronLeft,
  CircleChevronRight,
  Phone,
  Mail,
  MapPin,
  Building2,
  Tag,
  ShieldCheck,
  Clock,
  XCircle,
  CreditCard,
  Hash,
  FileText,
  IndianRupee,
  Star,
  Power,
} from "lucide-react";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import {
  getBusinessUserRecord,
  reviewBusinessListing,
  toggleBusinessListingStatus,
} from "../../services/businessUserService";
import { toast } from "react-toastify";

const BusinessUserDetailsPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [userData, setUserData] = useState(null);
  const [listings, setListings] = useState([]);
  const [subscription, setSubscription] = useState(null);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [togglingListingStatusId, setTogglingListingStatusId] = useState(null);
  const [verifyingListingId, setVerifyingListingId] = useState(null);
  const [listingRejectModal, setListingRejectModal] = useState({
    open: false,
    listingId: null,
    name: "",
  });
  const [listingRejectionReason, setListingRejectionReason] = useState("");
  const [listingRejectionError, setListingRejectionError] = useState("");

  const fetchUserDetails = useCallback(async () => {
    if (!id) {
      setLoadError("Business-user ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");
    try {
      const response = await getBusinessUserRecord(id);
      const details = response?.data;
      if (
        response?.success !== true ||
        !details?.user ||
        !Array.isArray(details.listings)
      ) {
        throw new Error(response?.message || "Invalid business-user details response");
      }
      setUserData(details.user);
      setListings(details.listings);
      setSubscription(details.subscription || null);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to load business-user details";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleVerifyBusinessListing = useCallback(async (listingId, status, reason = "") => {
    if (!listingId || verifyingListingId) return;
    setVerifyingListingId(listingId);
    try {
      const response = await reviewBusinessListing(listingId, status, reason);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update business verification");
      }
      setListings((prev) =>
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
      return true;
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to update business verification"
      );
      return false;
    } finally {
      setVerifyingListingId(null);
    }
  }, [verifyingListingId]);

  const handleToggleListingStatus = useCallback(async (listingId) => {
    if (togglingListingStatusId) return;
    setTogglingListingStatusId(listingId);
    try {
      const response = await toggleBusinessListingStatus(listingId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update listing status");
      }
      const nextStatus = response?.data?.status || response?.status;
      if (nextStatus) {
        setListings((prev) =>
          prev.map((listing) =>
            listing._id === listingId || listing.listingId === listingId
              ? { ...listing, status: nextStatus }
              : listing
          )
        );
      } else {
        await fetchUserDetails();
      }
      toast.success(response?.message || "Business listing status updated.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to update listing status"
      );
    } finally {
      setTogglingListingStatusId(null);
    }
  }, [togglingListingStatusId, fetchUserDetails]);

  const columns = useMemo(
    () => [
      {
        header: "Sr.No",
        cell: (info) =>
          pagination.pageIndex * pagination.pageSize + info.row.index + 1,
      },
      {
        accessorKey: "businessListingName",
        header: "Business Name",
        cell: ({ row }) => {
          const listing = row.original;
          const isPrimary = Boolean(listing.isPrimary);
          return (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#353535]">
                  {listing.businessListingName || "—"}
                </span>
                {isPrimary && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#E23E08] border border-orange-200">
                    <Star size={10} className="fill-[#E8431A] text-[#E8431A]" /> Primary
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                {listing.listingId && (
                  <span className="text-[10px] font-semibold text-[#E23E08]">
                    ID: {listing.listingId}
                  </span>
                )}
                {listing.leadsCount !== undefined && (
                  <span className="text-[10px] text-slate-500 font-medium">
                    • {listing.leadsCount || 0} Leads
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => {
          const cat = row.original.category?.name || row.original.category || "—";
          const sub = row.original.subCategory?.name || row.original.subCategory || "";
          const services = Array.isArray(row.original.services)
            ? row.original.services
                .map((s) => (typeof s === "string" ? s : s?.serviceName || s?.name || ""))
                .filter(Boolean)
            : [];
          return (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-800">{cat}</span>
              {sub && <span className="text-[11px] text-slate-500">{sub}</span>}
              {services.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {services.slice(0, 2).map((svc, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded"
                    >
                      {svc}
                    </span>
                  ))}
                  {services.length > 2 && (
                    <span className="text-[10px] text-blue-600 font-semibold">
                      +{services.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "city",
        header: "Location",
        cell: ({ row }) => {
          const l = row.original;
          return (
            <div className="flex items-center gap-1 text-xs text-slate-700">
              <MapPin size={12} className="text-slate-400 shrink-0" />
              <span>
                {l.city || "—"}, {l.state || ""}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "isTopListed",
        header: "Top Listed",
        cell: ({ row }) => {
          const listing = row.original;
          const hasStatus = typeof listing.isTopListed === "boolean";
          const isTop = listing.isTopListed === true;
          return (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-xs ${
                isTop
                  ? "bg-orange-50 text-[#E23E08] border border-orange-200"
                  : "bg-slate-50 text-slate-500 border border-[#E2E8F0]"
              }`}
            >
              {hasStatus ? (isTop ? "Top Listed" : "Normal") : "—"}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Listing Status",
        cell: ({ row }) => {
          const listing = row.original;
          const listingId = listing._id || listing.listingId;
          const status = String(listing.status || "").toLowerCase();
          const hasStatus = status === "active" || status === "inactive";
          const isActive = status === "active";
          const isToggling = togglingListingStatusId === listingId;
          if (!hasStatus) return <span className="text-xs text-slate-500">—</span>;
          return (
            <button
              type="button"
              disabled={isToggling}
              onClick={() => handleToggleListingStatus(listingId)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                  : "bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100"
              } disabled:opacity-50`}
              title={
                isActive
                  ? "Listing is Active on website. Click to deactivate"
                  : "Listing is Inactive. Click to activate"
              }
            >
              <Power size={11} className={isToggling ? "animate-spin" : ""} />
              <span>{isActive ? "Active" : "Inactive"}</span>
            </button>
          );
        },
      },
      {
        accessorKey: "verificationStatus",
        header: "Verification",
        cell: ({ row }) => {
          const vs = row.original.verificationStatus || "pending";
          if (vs === "verified") {
            return (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ✓ Verified
              </span>
            );
          }
          if (vs === "rejected") {
            return (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                ✕ Rejected
              </span>
            );
          }
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
              ⏳ Pending
            </span>
          );
        },
      },
      {
        header: "Action",
        cell: ({ row }) => {
          const listing = row.original;
          const lid = listing._id || listing.listingId;
          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {listing.verificationStatus !== "verified" && (
                <button
                  type="button"
                  disabled={verifyingListingId === lid}
                  onClick={() => handleVerifyBusinessListing(lid, "verified")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition cursor-pointer disabled:opacity-50"
                  title="Approve Business Listing"
                >
                  ✓ Approve
                </button>
              )}
              {listing.verificationStatus !== "rejected" && (
                <button
                  type="button"
                  disabled={verifyingListingId === lid}
                  onClick={() => {
                    setListingRejectionReason("");
                    setListingRejectionError("");
                    setListingRejectModal({
                      open: true,
                      listingId: lid,
                      name: listing.businessListingName || "Business Listing",
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition cursor-pointer disabled:opacity-50"
                  title="Reject Business Listing"
                >
                  ✕ Reject
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  navigate(`/ViewBusinessEnquery/${lid}`)
                }
                className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-[#E23E08] bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors cursor-pointer"
                title="View Customer Enquiries"
              >
                <Eye size={13} />
                <span>View Enquiries</span>
              </button>
            </div>
          );
        },
      },
    ],
    [
      navigate,
      pagination,
      togglingListingStatusId,
      verifyingListingId,
      handleToggleListingStatus,
      handleVerifyBusinessListing,
    ]
  );

  const table = useReactTable({
    data: listings,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: { pagination },
  });

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="p-12 bg-white rounded-xl border border-[#E2E8F0] shadow-sm min-h-[60vh] flex justify-center items-center">
        <LoaderSpinner />
      </div>
    );
  }

  if (!userData && loadError) {
    return (
      <div className="p-8 bg-white rounded-xl border border-[#E2E8F0] shadow-sm text-center">
        <p role="alert" className="text-sm font-semibold text-red-600">{loadError}</p>
        <button
          type="button"
          onClick={fetchUserDetails}
          className="mt-4 rounded-lg bg-[#E8431A] hover:bg-[#D03B15] px-4 py-2 text-xs font-bold text-white cursor-pointer transition-colors"
        >
          Retry
        </button>
        <button
          type="button"
          onClick={() => navigate("/business-user")}
          className="ml-2 mt-4 rounded-lg border border-[#D3D3D3] px-4 py-2 text-xs font-bold text-[#353535] hover:bg-gray-50 cursor-pointer transition-colors"
        >
          Back to Business Users
        </button>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="p-8 bg-white rounded-xl border border-[#E2E8F0] shadow-sm text-center">
        <p className="text-sm font-semibold text-[#353535]">Business User Not Found</p>
        <button
          onClick={() => navigate("/business-user")}
          className="mt-4 px-4 py-2 text-xs font-bold bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg cursor-pointer transition-colors"
        >
          Back to Business Users
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/business-user")}
              className="w-9 h-9 rounded-xl bg-white border border-[#D3D3D3] flex items-center justify-center text-[#353535] hover:text-[#E8431A] hover:border-orange-300 hover:bg-orange-50 transition shadow-xs cursor-pointer"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-[#353535]">
                  Business User Details
                </h1>
                {userData.venId && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#E23E08] border border-orange-200">
                    <Hash size={11} className="text-[#E8431A]" />
                    {userData.venId}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Overview of service provider profile, active plan, and business listings
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(`/vendor/${userData.id}`)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <span>View Full Provider Profile</span>
          </button>
        </div>

        {loadError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>Could not refresh business-user details: {loadError}</span>
            <button type="button" onClick={fetchUserDetails} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col md:flex-row items-start gap-6">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-orange-50 border-2 border-orange-200 flex items-center justify-center shrink-0 shadow-2xs">
            {userData.profileImage ? (
              <img
                src={userData.profileImage}
                alt={userData.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-[#E23E08] select-none">
                {userData.name?.charAt(0).toUpperCase() || "B"}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-900 leading-tight">
                  {userData.name}
                </h2>
                {userData.companyName && userData.companyName !== "—" && (
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mt-1">
                    <Building2 size={13} className="text-slate-400" />
                    {userData.companyName}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {["active", "inactive"].includes(String(userData.status || "").toLowerCase()) ? (
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      String(userData.status).toLowerCase() === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {userData.status} Account
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-500">Account status unavailable</span>
                )}
                {userData.verificationStatus === "verified" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck size={13} className="text-emerald-600" />
                    KYC Verified
                  </span>
                ) : userData.verificationStatus === "rejected" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                    <XCircle size={13} className="text-rose-600" />
                    KYC Rejected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Clock size={13} className="text-amber-600" />
                    KYC Under Review
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-[#E2E8F0]">
                <Phone size={14} className="text-[#E8431A] shrink-0" />
                <span className="font-semibold text-[#353535]">{userData.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-[#E2E8F0]">
                <Mail size={14} className="text-[#E8431A] shrink-0" />
                <span className="font-semibold text-[#353535] truncate">{userData.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-[#E2E8F0]">
                <MapPin size={14} className="text-[#E8431A] shrink-0" />
                <span className="font-semibold text-[#353535] truncate">
                  {userData.city || "—"}, {userData.state || ""}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Subscription & Plan Card */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CreditCard size={18} className="text-[#E8431A]" />
              <h3 className="text-sm font-bold text-[#353535] uppercase tracking-wider">
                Active Subscription &amp; Plan Details
              </h3>
            </div>
            {subscription?.status === "Active" ? (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Active Plan
              </span>
            ) : (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                {subscription?.status || "No Active Plan"}
              </span>
            )}
          </div>

          {subscription ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1 uppercase tracking-wider text-[10px]">
                  Plan Name
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {subscription.plan?.name || "Standard Plan"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1 uppercase tracking-wider text-[10px]">
                  Amount Paid
                </span>
                <span className="text-sm font-bold text-emerald-700 flex items-center">
                  <IndianRupee size={13} />
                  {subscription.totalAmount || subscription.amount || 0}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1 uppercase tracking-wider text-[10px]">
                  Purchase Date
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {formatDate(subscription.purchaseDate || subscription.createdAt)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1 uppercase tracking-wider text-[10px]">
                  Expiry Date
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {formatDate(subscription.expiryDate)}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
              No active subscription plan purchased by this business user.
            </div>
          )}

          {/* Business Quota Summary */}
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Building2 size={14} className="text-[#E8431A]" />
              <span className="font-semibold text-slate-600">Multi-Business Quota:</span>
              <span className="font-bold text-[#353535]">
                {listings.length} Created
                {subscription?.limits?.maxListings
                  ? ` / ${subscription.limits.isListingsUnlimited ? "Unlimited" : subscription.limits.maxListings} Allowed`
                  : ""}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Primary Listing:{" "}
              <strong className="text-slate-800">
                {listings.find((l) => l.isPrimary)?.businessListingName || listings[0]?.businessListingName || "None"}
              </strong>
            </span>
          </div>
        </div>

        {/* Business Listings Section */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#353535] uppercase tracking-wider">
                Business Listings ({listings.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All business services and listings published by this service provider
              </p>
            </div>
          </div>

          {listings.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-[#D3D3D3] rounded-xl bg-slate-50/50">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600">
                No business listings registered yet for this user.
              </p>
            </div>
          ) : (
            <div className="border border-[#E2E8F0] rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F1F2F4] border-b border-[#E2E8F0] text-[#353535]">
                  {table.getHeaderGroups().map((hg) => (
                    <tr key={hg.id}>
                      {hg.headers.map((header) => (
                        <th
                          key={header.id}
                          className="p-3 font-bold uppercase tracking-wider text-[#353535]"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-orange-50/40 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="p-3">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {listings.length > 0 && (
            <div className="flex justify-between items-center pt-2 text-xs text-slate-600">
              <span>
                Showing {pagination.pageIndex * pagination.pageSize + 1} to{" "}
                {Math.min(
                  (pagination.pageIndex + 1) * pagination.pageSize,
                  listings.length
                )}{" "}
                of {listings.length} Listings
              </span>

              <div className="flex gap-1.5 items-center">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-1 rounded-lg text-[#353535] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <CircleChevronLeft size={20} />
                </button>

                {Array.from({ length: table.getPageCount() }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => table.setPageIndex(index)}
                    className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold transition cursor-pointer ${
                      pagination.pageIndex === index
                        ? "bg-[#E8431A] text-white"
                        : "text-[#353535] border border-[#D3D3D3] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08]"
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-1 rounded-lg text-[#353535] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <CircleChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>

      {/* ── Business Listing Rejection Modal ── */}
      {listingRejectModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-[#E2E8F0]">
            <h3 className="text-base font-bold text-slate-900">
              Reject Business Listing: {listingRejectModal.name}
            </h3>
            <p className="text-xs text-slate-600">
              Please provide a reason for rejecting this business listing. The vendor will see this message on their dashboard.
            </p>
            <textarea
              rows={3}
              value={listingRejectionReason}
              onChange={(e) => {
                setListingRejectionReason(e.target.value);
                setListingRejectionError("");
              }}
              aria-invalid={Boolean(listingRejectionError)}
              placeholder="Enter rejection reason..."
              className="w-full border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-rose-500"
            />
            {listingRejectionError && (
              <p className="text-xs text-red-600" role="alert">{listingRejectionError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(verifyingListingId)}
                onClick={() => {
                  setListingRejectModal({ open: false, listingId: null, name: "" });
                  setListingRejectionReason("");
                  setListingRejectionError("");
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = listingRejectModal.listingId;
                  const reason = listingRejectionReason.trim();
                  if (!reason) {
                    setListingRejectionError("A rejection reason is required.");
                    return;
                  }
                  const updated = await handleVerifyBusinessListing(targetId, "rejected", reason);
                  if (updated) {
                    setListingRejectModal({ open: false, listingId: null, name: "" });
                    setListingRejectionReason("");
                    setListingRejectionError("");
                  }
                }}
                disabled={Boolean(verifyingListingId)}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessUserDetailsPage;

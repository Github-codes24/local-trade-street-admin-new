import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  MessageSquare,
  Clock,
  User,
  ShieldCheck,
  Star,
  Eye,
  TrendingUp,
  PhoneCall,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { getBusinessListingRecord } from "../../services/businessUserService";

const ViewBusinessEnquiry = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [listing, setListing] = useState(null);
  const [stats, setStats] = useState({});
  const [enquiries, setEnquiries] = useState([]);

  const fetchListingAndEnquiries = useCallback(async () => {
    if (!id) {
      setError("Business listing ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await getBusinessListingRecord(id);
      const data = response?.data;
      if (
        response?.success !== true ||
        !data?.listing ||
        !Array.isArray(data.enquiries)
      ) {
        throw new Error(response?.message || "Invalid business-listing response");
      }
      setListing(data.listing);
      setStats(data.stats || {});
      setEnquiries(data.enquiries);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load business enquiries");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchListingAndEnquiries();
  }, [fetchListingAndEnquiries]);

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="p-6 bg-white min-h-screen flex justify-center items-center">
        <LoaderSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white min-h-screen flex flex-col items-center justify-center gap-4 text-center">
        <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchListingAndEnquiries}
            className="rounded-lg bg-[#E8431A] px-4 py-2 text-sm font-semibold text-white"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  const vendor = listing?.vendorId || {};

  return (
    <div className="p-6 bg-[#F8FAFC] min-h-screen font-sans -m-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation & Title */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back"
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-emerald-600 transition shadow-xs cursor-pointer"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Business Listing &amp; Customer Enquiries
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Detailed customer leads, calls, and inquiries received by this listing
              </p>
            </div>
          </div>
        </div>

        {/* Listing & Provider Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col md:flex-row items-start gap-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center shrink-0 shadow-2xs relative">
            {listing?.logo ? (
              <img
                src={listing.logo}
                alt={listing.businessListingName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 className="w-9 h-9 text-emerald-600" />
            )}
            {listing?.isPrimary && (
              <div
                title="Primary Business"
                className="absolute top-1 left-1 bg-amber-500 text-white p-0.5 rounded-full shadow-xs"
              >
                <Star size={11} className="fill-white" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900 leading-tight">
                    {listing?.businessListingName || vendor.companyName || vendor.name || "Business Listing"}
                  </h2>
                  {listing?.isPrimary && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      <Star size={12} className="fill-amber-500 text-amber-500" /> Primary Business
                    </span>
                  )}
                  {listing?.status && (
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        listing.status.toLowerCase() === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {listing.status}
                    </span>
                  )}
                </div>
                {listing?.listingId && (
                  <span className="text-xs font-semibold text-emerald-700 mt-1 inline-block">
                    Listing ID: {listing.listingId}
                  </span>
                )}
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 self-start sm:self-auto">
                {enquiries.length} {enquiries.length === 1 ? "Customer Lead" : "Customer Leads"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <User size={14} className="text-slate-500 shrink-0" />
                <span className="font-semibold">
                  Provider: {vendor.name || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <Phone size={14} className="text-emerald-600 shrink-0" />
                <span className="font-semibold">
                  {listing?.phoneNumber || vendor.phone || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <MapPin size={14} className="text-slate-500 shrink-0" />
                <span className="font-semibold truncate">
                  {listing?.city || vendor.city || "—"}, {listing?.state || vendor.state || ""}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Business Metrics & Performance Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Leads</span>
              <MessageSquare size={16} className="text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalLeads ?? enquiries.length}
            </p>
            <span className="text-[10px] text-slate-400 mt-1">Direct + Calls</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Phone Calls</span>
              <PhoneCall size={16} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.callsCount ?? enquiries.filter((e) => e.type === "call").length}
            </p>
            <span className="text-[10px] text-blue-500 mt-1">Tap-to-call</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Form Enquiries</span>
              <TrendingUp size={16} className="text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.directCount ?? enquiries.filter((e) => e.type !== "call").length}
            </p>
            <span className="text-[10px] text-emerald-600 mt-1">Website leads</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Views</span>
              <Eye size={16} className="text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.viewsCount ?? listing?.viewsCount ?? 0}
            </p>
            <span className="text-[10px] text-slate-400 mt-1">Profile visits</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Services</span>
              <Layers size={16} className="text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.servicesCount ?? listing?.services?.length ?? 0}
            </p>
            <span className="text-[10px] text-indigo-500 mt-1">Offered</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Photos</span>
              <ImageIcon size={16} className="text-pink-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {stats.photosCount ?? listing?.photos?.length ?? 0}
            </p>
            <span className="text-[10px] text-pink-500 mt-1">Gallery items</span>
          </div>
        </div>

        {/* Enquiries Table Section */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider">
                Customer Enquiries &amp; Leads ({enquiries.length})
              </h2>
            </div>
          </div>

          {enquiries.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No Customer Enquiries Received Yet</p>
              <p className="text-xs text-slate-500 mt-1">
                When customers submit inquiries or place calls to this business, they will appear here.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100/80 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="p-3 font-bold uppercase tracking-wider">Sr.No</th>
                    <th className="p-3 font-bold uppercase tracking-wider">Customer Name</th>
                    <th className="p-3 font-bold uppercase tracking-wider">Contact Number</th>
                    <th className="p-3 font-bold uppercase tracking-wider">City</th>
                    <th className="p-3 font-bold uppercase tracking-wider">Enquiry / Message</th>
                    <th className="p-3 font-bold uppercase tracking-wider">Type</th>
                    <th className="p-3 font-bold uppercase tracking-wider">Date &amp; Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enq, index) => (
                    <tr key={enq._id || index} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-semibold text-slate-600">{index + 1}</td>
                      <td className="p-3 font-bold text-slate-900">{enq.name || "Customer"}</td>
                      <td className="p-3 font-semibold text-slate-800">{enq.phone || "—"}</td>
                      <td className="p-3 text-slate-600">{enq.city || "—"}</td>
                      <td className="p-3 text-slate-700 max-w-xs truncate" title={enq.enquiry}>
                        {enq.enquiry || "Direct contact requested"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            enq.type === "call"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {enq.type === "call" ? "Phone Call" : "Form Enquiry"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">{formatDate(enq.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewBusinessEnquiry;

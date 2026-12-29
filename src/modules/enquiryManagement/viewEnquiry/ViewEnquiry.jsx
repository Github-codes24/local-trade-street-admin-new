import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEnquiryById,
  clearEnquiryDetails,
} from "../../../redux/slice/enquiry/viewEnquirySlice";
import { updateEnquiryStatus } from "../../../redux/slice/enquiry/getEnquirySlice";
import { ArrowLeft, ChevronDown, Check } from "lucide-react";

const STATUS_CONFIG = {
  Pending: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
    label: "Pending",
  },
  "In Progress": {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
    label: "In Progress",
  },
  Resolved: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    label: "Resolved",
  },
  Closed: {
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-300",
    dot: "bg-slate-400",
    label: "Closed",
  },
  Cancelled: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
    label: "Cancelled",
  },
};

const ALL_STATUSES = ["Pending", "In Progress", "Resolved", "Closed", "Cancelled"];

const StatusPicker = ({ currentStatus = "Pending", onSelect }) => {
  const [open, setOpen] = useState(false);
  const pickerRef = useRef(null);
  const cfg = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.Pending;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setOpen(false);
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={pickerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-label="Change enquiry status"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-90 shadow-2xs`}
      >
        <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
        <span>{cfg.label}</span>
        <ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden py-1 animate-fadeIn">
          <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Change Status
          </div>
          {ALL_STATUSES.map((st) => {
            const itemCfg = STATUS_CONFIG[st];
            const isSelected = st === currentStatus;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  onSelect(st);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors hover:bg-slate-50 cursor-pointer ${
                  isSelected ? "font-bold text-slate-900 bg-slate-50" : "text-slate-600"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${itemCfg.dot}`} />
                  <span>{st}</span>
                </div>
                {isSelected && <Check size={13} className="text-emerald-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const LoaderSpinner = () => (
  <div className="flex justify-center items-center h-[60vh] w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

const ViewEnquiry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    data: enquiry,
    loading,
    error,
  } = useSelector((state) => state.viewEnquiry);

  useEffect(() => {
    if (id) {
      dispatch(fetchEnquiryById(id));
    }
    return () => dispatch(clearEnquiryDetails());
  }, [dispatch, id]);

  const formattedDate = enquiry?.createdAt
    ? new Date(enquiry.createdAt).toLocaleDateString("en-GB")
    : "N/A";

  const formattedTime = enquiry?.createdAt
    ? new Date(enquiry.createdAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "N/A";

  return (
    <div className="bg-white p-6 rounded min-h-screen">
      {/* Fixed Header Section */}
      <div className="flex items-center gap-4 mb-4">
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">View Enquiry</h1>
      </div>

      <hr className="border-gray-200 mt-2" />

      {/* Conditional Content Area */}
      <div className="mt-4 rounded-xl">
        {loading ? (
          <LoaderSpinner />
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-[50vh]">
            <p className="text-red-500 font-bold text-lg">{error}</p>
            <button
              onClick={() => dispatch(fetchEnquiryById(id))}
              className="mt-4 text-blue-500 underline"
            >
              Try Again
            </button>
          </div>
        ) : !enquiry ? (
          <p className="p-10 text-center text-gray-500">
            No details found for this enquiry.
          </p>
        ) : (
          <>
            {enquiry.senderRole === "vendor" || enquiry.type === "vendor_contact" || enquiry.vendor ? (
              // ── VENDOR SUPPORT MESSAGE VIEW ──
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 p-4 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-200 text-amber-800">
                      Vendor Support Message
                    </span>
                    <span className="text-xs text-amber-700">
                      Submitted from Vendor Portal Contact Us
                    </span>
                  </div>
                  {enquiry.vendor?._id && (
                    <button
                      type="button"
                      onClick={() => navigate(`/vendor/${enquiry.vendor._id}`)}
                      className="text-xs font-bold text-amber-800 hover:underline cursor-pointer"
                    >
                      View Provider Profile →
                    </button>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-gray-900">
                  Business & Provider Details
                </h2>
                <div className="border border-gray-200 p-5 rounded-xl bg-white shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-lg text-gray-900">
                        {enquiry.vendor?.companyName || enquiry.vendor?.businessName || enquiry.name}
                      </p>
                      {enquiry.vendor?.venId && (
                        <span className="font-mono text-xs font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded border border-gray-200">
                          {enquiry.vendor.venId}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {enquiry.phone && (
                        <a
                          href={`tel:${enquiry.phone}`}
                          className="px-4 py-2 bg-[#E8431A] text-white text-xs font-bold rounded-lg hover:bg-[#D03B15] transition"
                        >
                          Call Provider
                        </a>
                      )}
                      {enquiry.email && (
                        <a
                          href={`mailto:${enquiry.email}?subject=Re: ${encodeURIComponent(enquiry.subject || "Local Trade Street Support Request")}`}
                          className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition"
                        >
                          Email Provider
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-gray-100 text-sm">
                    <div>
                      <span className="text-xs text-gray-400 block">Contact Person</span>
                      <span className="font-medium text-gray-800">{enquiry.name || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 block">Mobile Number</span>
                      <span className="font-medium text-gray-800">{enquiry.phone || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 block">Email Address</span>
                      <span className="font-medium text-gray-800">{enquiry.email || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-semibold text-gray-900">
                  Message Details
                </h2>
                <div className="border border-gray-200 p-5 rounded-xl bg-gray-50/50 space-y-4">
                  {enquiry.subject && (
                    <div>
                      <span className="text-xs text-gray-400 block">Subject</span>
                      <p className="font-bold text-base text-gray-900">{enquiry.subject}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-xs text-gray-400 block">Date & Time</span>
                      <span className="font-medium text-gray-800">
                        {formattedDate} at {formattedTime}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 block mb-1">Status</span>
                      <StatusPicker
                        currentStatus={enquiry.status || "Pending"}
                        onSelect={(newStatus) => {
                          dispatch(updateEnquiryStatus({ id, status: newStatus }));
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <span className="text-xs text-gray-400 block mb-1">Message Content</span>
                    <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-line bg-white p-4 rounded-lg border border-gray-200">
                      {enquiry.enquiry || "No message provided."}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              // ── CUSTOMER LEAD VIEW ──
              <>
                <h2 className="text-2xl font-semibold text-[#E8431A]">
                  Customer Details
                </h2>
                <div className="py-3 border border-[#D9D9D9] p-4 rounded-lg my-4 bg-white shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="mt-1 font-bold text-lg capitalize text-gray-800">
                      {enquiry.name || "N/A"}
                    </p>
                    <p className="font-medium text-[#353535] mt-1">
                      Contact Number: {enquiry.phone || "N/A"}
                    </p>
                    {enquiry.email && (
                      <p className="text-xs text-gray-500 mt-0.5">Email: {enquiry.email}</p>
                    )}
                    {enquiry.pincode && (
                      <p className="text-xs text-gray-500 mt-0.5">Pincode: {enquiry.pincode}</p>
                    )}
                  </div>
                  {enquiry.phone && (
                    <a
                      href={`tel:${enquiry.phone}`}
                      className="px-4 py-2 bg-[#E8431A] text-white text-xs font-bold rounded-lg hover:bg-[#D03B15] transition"
                    >
                      Call Customer
                    </a>
                  )}
                </div>

                <h2 className="text-2xl font-semibold text-[#E8431A]">
                  Enquiry Details
                </h2>
                <div className="py-3 space-y-3 border border-[#D9D9D9] p-5 rounded-lg my-4 bg-gray-50/30">
                  {enquiry.subject && (
                    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                      <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Subject:</span>
                      <p className="text-gray-900 font-semibold break-words">{enquiry.subject}</p>
                    </div>
                  )}

                  {enquiry.type !== "contact" && (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                        <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Category:</span>
                        <p className="text-[#353535]">
                          {enquiry.category?.name || enquiry.category || "General Service Enquiry"}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                        <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Sub-Category:</span>
                        <p className="text-[#353535]">
                          {enquiry.subcategory?.name || enquiry.subcategory || "N/A"}
                        </p>
                      </div>
                    </>
                  )}

                  {Array.isArray(enquiry.services) && enquiry.services.length > 0 && (
                    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                      <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Services:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {enquiry.services.map((svc, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full"
                          >
                            {svc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Status:</span>
                    <StatusPicker
                      currentStatus={enquiry.status || "Pending"}
                      onSelect={(newStatus) => {
                        dispatch(updateEnquiryStatus({ id, status: newStatus }));
                      }}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                    <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Type:</span>
                    <p className="text-[#353535] uppercase">{enquiry.type || "Enquiry"}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                    <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Enquiry Date:</span>
                    <p className="text-[#353535]">{formattedDate}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                    <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">
                      Enquiry Timing:
                    </span>
                    <p className="text-[#353535] uppercase">{formattedTime}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                    <span className="w-full sm:w-48 shrink-0 font-bold text-gray-700">Enquiry:</span>
                    <p className="text-[#353535] flex-1 whitespace-pre-line break-words">
                      {enquiry.enquiry || "No message provided"}
                    </p>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ViewEnquiry;
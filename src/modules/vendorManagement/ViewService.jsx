import React, { useEffect } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Tag,
  IndianRupee,
  User,
  ImageIcon,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchServiceById,
  clearServiceDetails,
} from "../../redux/slice/vendor/viewVendorServiceSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const ViewService = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id, serviceId } = useParams();

  const { service, loading, error } = useSelector(
    (state) => state.serviceDetails || {},
  );

  useEffect(() => {
    if (serviceId) {
      dispatch(fetchServiceById(serviceId));
    }
    return () => dispatch(clearServiceDetails());
  }, [dispatch, serviceId]);

  const formattedDate = service?.createdAt
    ? new Date(service.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "N/A";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Header Section ── */}
      <header className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(`/vendor/${id}/items`)}
            className="group w-11 h-11 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:border-green-600 hover:text-green-600 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              Service Details
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Manage and view service provider service information
            </p>
          </div>
        </div>
      </header>

      {/* ── Main Body ── */}
      <main className="max-w-5xl mx-auto p-6 lg:p-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl shadow-sm border border-slate-100">
            <LoaderSpinner />
            <p className="mt-6 text-slate-400 font-medium animate-pulse text-lg">
              Synchronizing data...
            </p>
          </div>
        ) : error ? (
          <div className="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-2xl font-bold">!</span>
            </div>
            <p role="alert" className="text-slate-800 font-semibold text-lg mb-4">{error}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => serviceId && dispatch(fetchServiceById(serviceId))}
                className="px-6 py-2.5 bg-[#E8431A] text-white rounded-xl font-bold hover:opacity-90 transition-all shadow-sm cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => navigate(`/vendor/${id}/items`)}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-sm cursor-pointer"
              >
                Back to Services
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Image Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white p-4 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-6">
                <div className="aspect-square bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-100 flex items-center justify-center">
                  {service?.image ? (
                    <img
                      src={service.image}
                      alt={service?.name || "Service"}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-300">
                      <ImageIcon size={56} />
                      <span className="text-xs font-medium mt-2 text-slate-400">No image uploaded</span>
                    </div>
                  )}
                </div>
                <div className="mt-6 px-2 pb-2">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      Image Reference
                    </span>
                    <Tag size={14} />
                  </div>
                  <p className="text-xs text-slate-500 break-all font-mono line-clamp-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {service?.image || "Default reference icon used"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Information Details */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Title Card */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <span className="inline-block px-4 py-1.5 mb-4 text-[11px] font-bold bg-green-100 text-green-600 rounded-full uppercase tracking-wider">
                  Service Provider Service
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2 break-words">
                  {service?.name || "Service Name Unavailable"}
                </h2>
                <div className="w-16 h-1.5 bg-gradient-to-r from-green-600 to-green-300 rounded-full"></div>
              </div>

              {/* Stats/Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Price Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-green-200 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                      <IndianRupee size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Service Price
                    </span>
                  </div>
                  <p className="text-2xl font-black text-slate-800">
                    ₹{service?.price?.toLocaleString("en-IN") || "0"}
                  </p>
                </div>

                {/* Date Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <Calendar size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Added On
                    </span>
                  </div>
                  <p className="text-lg font-bold text-slate-800">
                    {formattedDate}
                  </p>
                </div>

                {/* ID Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 sm:col-span-2">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                      <User size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Ownership Tracking
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="text-[11px] bg-slate-800 text-white px-2 py-0.5 rounded font-mono">
                      SERVICE_PROVIDER_ID
                    </span>
                    <p className="text-sm text-slate-600 font-mono font-medium">
                      {service?.vendorId?._id || id}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              {service?.image && (
                <div className="mt-2 flex flex-col sm:flex-row gap-4">
                  <a
                    href={service.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-white text-slate-700 py-4 px-6 rounded-2xl font-bold border border-slate-200 hover:bg-slate-50 transition-all shadow-sm active:scale-[0.98]"
                  >
                    <ExternalLink size={18} />
                    View Full Asset
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ViewService;

import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  ExternalLink,
  Tag,
  User,
  Camera,
  Building2,
  Hash,
} from "lucide-react";
import {
  fetchGalleryDetail,
  resetDetail,
} from "../../redux/slice/vendor/viewGallerySlice";
import LoaderSpinner from "../../components/common/LoaderSpinner"; // Ensure correct path

const ViewGalleryDetail = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id, photoId } = useParams();

  // Redux state
  const { photo, loading, error } = useSelector(
    (state) => state.galleryDetail || {},
  );

  useEffect(() => {
    if (photoId) {
      dispatch(fetchGalleryDetail(photoId));
    }
    return () => {
      dispatch(resetDetail());
    };
  }, [dispatch, photoId]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Header Section ── */}
      <header className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(`/vendor/${id}/gallery`)}
            className="group w-11 h-11 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:border-green-600 hover:text-green-600 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              Gallery Details
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              View and manage service provider gallery assets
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
              Fetching asset details...
            </p>
          </div>
        ) : error ? (
          <div className="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-2xl font-bold">!</span>
            </div>
            <p className="text-slate-800 font-semibold text-lg mb-2">{error}</p>
            <button
              onClick={() => navigate(`/vendor/${id}/gallery`)}
              className="px-8 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95"
            >
              Back to Gallery
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Image Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white p-4 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-6">
                <div className="aspect-square bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-50">
                  <img
                    src={
                      photo?.image ||
                      "https://cdn-icons-png.flaticon.com/512/7486/7486740.png"
                    }
                    alt="Gallery Asset"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                  />
                </div>
                <div className="mt-6 px-2 pb-2">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      Image Source
                    </span>
                    <Tag size={14} />
                  </div>
                  <p className="text-xs text-slate-500 break-all font-mono line-clamp-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {photo?.image || "Source URL unavailable"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Information Details */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Title Card */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <span className="inline-block px-4 py-1.5 mb-4 text-[11px] font-bold bg-green-100 text-green-600 rounded-full uppercase tracking-wider">
                  {photo?.EntityType || "Gallery Asset"}
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
                  {photo?.vendorId?.name || "Service Provider Asset"}
                </h2>
                <div className="w-16 h-1.5 bg-gradient-to-r from-green-600 to-green-300 rounded-full"></div>
              </div>

              {/* Stats/Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Vendor Name Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-green-200 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <User size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Service Provider Contact
                    </span>
                  </div>
                  <p className="text-lg font-bold text-slate-800">
                    {photo?.vendorId?.name || "N/A"}
                  </p>
                </div>

                {/* Company Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                      <Building2 size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Company
                    </span>
                  </div>
                  <p className="text-lg font-bold text-slate-800">
                    {photo?.vendorId?.companyName || "N/A"}
                  </p>
                </div>

                {/* ID Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 sm:col-span-2">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                      <Hash size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Asset Identification
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="text-[11px] bg-slate-800 text-white px-2 py-0.5 rounded font-mono">
                      PHOTO_ID
                    </span>
                    <p className="text-sm text-slate-600 font-mono font-medium">
                      {photo?._id}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="mt-2 flex flex-col sm:flex-row gap-4">
                <a
                  href={photo?.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-white text-slate-700 py-4 px-6 rounded-2xl font-bold border border-slate-200 hover:bg-slate-50 transition-all shadow-sm active:scale-[0.98]"
                >
                  <ExternalLink size={18} />
                  View High Resolution
                </a>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ViewGalleryDetail;

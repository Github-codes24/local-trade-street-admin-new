import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Home, Download, ExternalLink, Maximize2 } from "lucide-react";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  fetchBannerById,
  resetBannerDetails,
} from "../../redux/slice/bannermanagement/bannerDetailsSlice";

const LoaderSpinner = () => {
  return (
    <div className="flex justify-center items-center h-[60vh]">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    </div>
  );
};

const BannerDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { data, loading, error } = useSelector((state) => state.bannerDetails);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchBannerById(id));
    }

    return () => {
      dispatch(resetBannerDetails());
    };
  }, [id, dispatch]);

  const handleDownload = async (imageUrl) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `banner-${id || "image"}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
    }
  };

  return (
    <div className="bg-white min-h-screen font-sans">
      {/* Header Section */}
      <div className="top-0 z-10 bg-white p-6 pb-2">
        <div className="flex items-center justify-between mb-4 gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
            >
              <ArrowLeft size={17} />
            </button>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">
              View Banner Details
            </h1>
          </div>

          {!loading && !error && data?.bannerImage && (
            <button
              type="button"
              onClick={() => handleDownload(data.bannerImage)}
              className="flex items-center gap-2 px-4 py-2 bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg transition-colors shadow-sm font-medium text-sm flex-shrink-0 cursor-pointer"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Download</span>
            </button>
          )}
        </div>
        <hr className="border border-gray-100" />
      </div>

      {/* Main Content Section */}
      <div className="p-6 pt-2">
        {loading ? (
          <LoaderSpinner />
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-[50vh] gap-3">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
            <div className="flex items-center gap-3">
              {id && (
                <button
                  type="button"
                  onClick={() => dispatch(fetchBannerById(id))}
                  className="px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold cursor-pointer"
              >
                Go Back
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[#E8431A] font-semibold text-lg mb-4">
              Banner Specifications
            </p>

            {/* Location & Metadata Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {data?.bannerId && (
                <div className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  ID: <span className="text-slate-900">{data.bannerId}</span>
                </div>
              )}

              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                <Home size={16} className="text-gray-700" />
                <span className="text-gray-900 font-bold text-xs uppercase">
                  {data?.page ? data.page : "Home Screen"}
                </span>
              </div>

              {(data?.title || data?.bannerTitle || data?.name) && (
                <div className="text-xs font-semibold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  Title: <span className="text-gray-900 font-bold">{data.title || data.bannerTitle || data.name}</span>
                </div>
              )}

              {data?.subtitle && (
                <div className="text-xs font-semibold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  Subtitle: <span className="text-gray-900 font-medium">{data.subtitle}</span>
                </div>
              )}

              {(data?.categoryId?.name || data?.categoryName) && (
                <div className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-200">
                  Category: <span className="font-bold">{data.categoryId?.name || data.categoryName}</span>
                </div>
              )}

              {(data?.subcategoryId?.name || data?.subcategoryId?.subCategoryName || data?.subCategoryName) && (
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                  Subcategory: <span className="font-bold">{data.subcategoryId?.name || data.subcategoryId?.subCategoryName || data.subCategoryName}</span>
                </div>
              )}

              {(data?.city || data?.state) && (
                <div className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                  Location: <span className="font-bold">{[data.city, data.state].filter(Boolean).join(", ")}</span>
                </div>
              )}

              {data?.createdAt && !Number.isNaN(new Date(data.createdAt).getTime()) && (
                <div className="text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  Created: {new Date(data.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
              )}
            </div>

            {/* Custom CTA Action Buttons if configured */}
            {Array.isArray(data?.buttons) && data.buttons.length > 0 && (
              <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  Configured CTA Action Buttons ({data.buttons.length} / 3)
                </h4>
                <div className="flex flex-wrap items-center gap-3">
                  {data.buttons.map((btn, bIdx) => (
                    <a
                      key={bIdx}
                      href={btn.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold tracking-wider uppercase text-xs px-4 py-2 rounded-full shadow-sm inline-flex items-center gap-1.5 transition-transform hover:scale-105 border border-black/10"
                      style={{
                        backgroundColor: btn.bgColor || "#E8431A",
                        color: btn.textColor || "#ffffff",
                      }}
                    >
                      <span>{btn.text}</span>
                      <ExternalLink size={12} className="opacity-80" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Banner Image Container */}
            <div className="relative group w-full h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden rounded-xl border border-gray-100 shadow-sm bg-[#F9FAFB] flex items-center justify-center">
              {data?.bannerImage ? (
                <>
                  <img
                    src={data.bannerImage}
                    alt="Banner Large"
                    onClick={() => setIsZoomOpen(true)}
                    className="max-w-full max-h-full object-contain mx-auto cursor-zoom-in"
                  />
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(true)}
                    title="Fullscreen & Zoom"
                    className="absolute bottom-3 right-3 px-3 py-2 rounded-lg bg-black/75 hover:bg-black text-white flex items-center gap-1.5 text-xs font-semibold shadow-lg transition-all cursor-pointer"
                  >
                    <Maximize2 size={15} />
                    <span>Fullscreen / Zoom</span>
                  </button>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  No Image Found
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <ImagePreviewModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        imageUrl={data?.bannerImage}
        title={data?.title || data?.bannerTitle || data?.bannerId || "Banner Preview"}
        subtitle="Use Zoom In / Zoom Out or scroll to inspect banner"
      />
    </div>
  );
};

export default BannerDetails;

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Maximize2 } from "lucide-react";
import { getServiceById } from "../../redux/slice/Servicemanagement/getService";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import { resolveMediaUrl } from "../../services/categoryService";

const ViewService = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const {
    singleService: service,
    singleLoading: loading,
    error,
  } = useSelector((state) => state.getservice);

  useEffect(() => {
    if (id) dispatch(getServiceById(id));
  }, [dispatch, id]);

  const capitalizeFirst = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  const formatDate = (val) => {
    if (!val) return "—";
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
  };

  const resolvedImage = resolveMediaUrl(service?.image);

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* ── Fixed Header ─────────────────────────────────────── */}
      <div className=" top-0 z-10 bg-white px-6 pt-6 pb-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">View Service</h1>
        </div>
        <hr className="border-gray-200" />
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col px-6 pt-6 pb-6">
        {/* Loading */}
        {loading && (
          <div className="flex-1 flex items-center justify-center min-h-[60vh]">
            <LoaderSpinner />
          </div>
        )}

        {/* Error */}
        {!loading && (error || !service) && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 min-h-[60vh]">
            <p className="text-red-600 text-sm font-medium">
              {error || "Service not found."}
            </p>
            {id && (
              <button
                type="button"
                onClick={() => dispatch(getServiceById(id))}
                className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Content */}
        {!loading && service && (
          <div className="border border-gray-200 rounded-xl p-8 w-full">
            {/* Image */}
            <div className="flex justify-center mb-8">
              {resolvedImage ? (
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="relative group cursor-pointer"
                  title="Click to preview full image"
                >
                  <img
                    src={resolvedImage}
                    alt={service.title}
                    className="w-36 h-36 rounded-2xl object-cover border border-gray-200 shadow"
                  />
                  <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-gray-200 shadow flex items-center justify-center text-gray-700 group-hover:text-[#E8431A]">
                    <Maximize2 size={13} />
                  </span>
                </button>
              ) : (
                <div className="w-36 h-36 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-2xl font-bold text-[#E8431A]">
                  {(service.title || "S").slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Detail Rows */}
            <div className="divide-y divide-gray-100">
              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Category
                </span>
                <span className="text-sm font-medium text-gray-800">
                  {service.category?.name || "—"}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Sub-Category
                </span>
                <span className="text-sm font-medium text-gray-800">
                  {service.subCategory?.name || "—"}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Title / Services
                </span>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(service.services) && service.services.length > 0
                    ? service.services
                    : service.title
                      ? [service.title]
                      : []
                  ).map((svc, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full text-[13px] font-bold bg-green-100 text-green-600 border border-green-200"
                    >
                      {capitalizeFirst(svc)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Description
                </span>
                <span className="text-sm text-gray-700 leading-relaxed">
                  {service.description}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Status
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    !service.isDeleted
                      ? "bg-green-100 text-green-600 border-green-200"
                      : "bg-red-100 text-red-500 border-red-200"
                  }`}
                >
                  {!service.isDeleted ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Created At
                </span>
                <span className="text-sm text-gray-700">
                  {formatDate(service.createdAt)}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Updated At
                </span>
                <span className="text-sm text-gray-700">
                  {formatDate(service.updatedAt)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <ImagePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        imageUrl={resolvedImage}
        title={service?.title || "Service Image"}
      />
    </div>
  );
};

export default ViewService;

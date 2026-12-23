import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, SquarePen } from "lucide-react";
import { getServiceById } from "../../redux/slice/Servicemanagement/getService";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const ViewService = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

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

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* ── Fixed Header ─────────────────────────────────────── */}
      <div className=" top-0 z-10 bg-white px-6 pt-6 pb-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] transition-all flex-shrink-0"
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
          <div className="flex-1 flex items-center justify-center min-h-[60vh]">
            <p className="text-gray-400 text-sm">
              {error || "Service not found."}
            </p>
          </div>
        )}

        {/* Content */}
        {!loading && service && (
          <div className="border border-gray-200 rounded-xl p-8 w-full">
            {/* Image */}
            <div className="flex justify-center mb-8">
              <img
                src={service.image}
                alt={service.title}
                className="w-36 h-36 rounded-2xl object-cover border border-gray-200 shadow"
              />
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
                  {new Date(service.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex py-3.5 gap-4">
                <span className="w-36 text-sm font-semibold text-gray-500 flex-shrink-0">
                  Updated At
                </span>
                <span className="text-sm text-gray-700">
                  {new Date(service.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewService;

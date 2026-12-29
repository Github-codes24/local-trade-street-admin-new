import React, { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchKeywordById,
  resetKeywordDetail,
} from "../../redux/slice/keyword/viewKeywordSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const ViewKeyword = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    data: apiData,
    loading,
    error,
  } = useSelector((state) => state.keywordDetail);

  useEffect(() => {
    if (id) {
      dispatch(fetchKeywordById(id));
    }
    return () => {
      dispatch(resetKeywordDetail());
    };
  }, [id, dispatch]);

  const keyword = apiData || state;
  const keywords = keyword?.keyword || [];

  return (
    <div className="bg-white min-h-screen p-6">
      {/* ── Fixed Header (Common for all states) ── */}
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-200">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          View Keyword Details
        </h1>
      </div>

      {/* ── Conditional Content ── */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoaderSpinner />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-3">
            <p className="text-red-600 text-sm font-medium">{error}</p>
            <div className="flex items-center justify-center gap-3">
              {id && (
                <button
                  type="button"
                  onClick={() => dispatch(fetchKeywordById(id))}
                  className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate("/keyword")}
                className="text-[#E8431A] hover:underline font-medium text-sm cursor-pointer"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      ) : !keyword ? (
        <div className="p-6 text-center text-gray-500">
          No keyword data found.{" "}
          <button
            onClick={() => navigate("/keyword")}
            className="text-[#E8431A] hover:underline font-medium"
          >
            Go Back
          </button>
        </div>
      ) : (
        <>
          {/* ── Info Card ── */}
          <div className="border border-gray-200 rounded-lg px-6 py-5 mb-6">
            <p className="text-[17px] font-bold text-gray-900">
              {keyword.category?.name || "—"}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Sub Category :{" "}
              <span className="font-medium text-gray-700">
                {keyword.subCategory?.name || "—"}
              </span>
            </p>
          </div>

          {/* ── Keywords Overview ── */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-gray-900 font-semibold text-[15px]">
              Keyword Overview
            </p>
            <span className="text-xs font-semibold bg-[#E8431A] text-white px-3 py-1 rounded-full">
              Total : {keywords.length}
            </span>
          </div>

          <div className="border border-gray-200 rounded-lg p-5">
            {keywords.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-block bg-orange-50 border border-orange-200 text-[#E23E08] text-sm font-medium px-4 py-2 rounded-full hover:bg-orange-100 transition-colors"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400 text-sm">
                No keywords found.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ViewKeyword;

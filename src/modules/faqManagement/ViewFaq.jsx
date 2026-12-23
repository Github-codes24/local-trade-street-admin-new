import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";

// Redux Imports
import { fetchFaqById, clearViewFaq } from "../../redux/slice/faq/viewFaqSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const ViewFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const {
    faqData: faq,
    loading,
    error,
  } = useSelector((state) => state.viewfaq);

  useEffect(() => {
    if (id) {
      dispatch(fetchFaqById(id));
    }
    return () => dispatch(clearViewFaq());
  }, [id, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      navigate("/faq");
    }
  }, [error, navigate]);

  // ✅ Backend status check: "active" means true
  const isActive = faq?.status === "active";

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] hover:border-green-200 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">View FAQ</h1>
        </div>
      </div>
      <hr className="border-gray-200 mt-4 mb-8" />

      {loading || !faq ? (
        <div className="flex items-center justify-center py-40">
          <LoaderSpinner />
        </div>
      ) : (
        <div className="w-full mx-auto ">
          <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Card Header */}
            <div className="bg-[#16A34A] px-6 py-4 flex items-center justify-between">
              <span className="text-white font-semibold text-lg">
                FAQ Details
              </span>
              {/* Top Right Status Badge */}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {faq?.status || "N/A"}
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {/* FAQ ID */}
              {faq.faqId && (
                <div className="flex px-6 py-4 gap-4">
                  <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                    FAQ ID
                  </span>
                  <span className="font-mono text-sm font-bold text-gray-700">
                    {faq.faqId}
                  </span>
                </div>
              )}

              {/* Target Audience */}
              <div className="flex px-6 py-4 gap-4">
                <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                  Target Audience
                </span>
                <span className="capitalize px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                  {faq.targetAudience === "customer"
                    ? "Customer (Website)"
                    : faq.targetAudience === "vendor"
                    ? "Vendor (Business Portal)"
                    : "General Platform"}
                </span>
              </div>

              {/* Category */}
              <div className="flex px-6 py-4 gap-4">
                <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                  Category
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-600 border border-green-200 uppercase tracking-wide self-start">
                  {faq.category?.name || "All Categories (General)"}
                </span>
              </div>

              {/* City */}
              <div className="flex px-6 py-4 gap-4">
                <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                  City
                </span>
                <span className="text-gray-800 font-medium text-sm">
                  {faq.city?.name || faq.city || "All Cities (Pan India)"}
                </span>
              </div>

              {/* Question */}
              <div className="flex px-6 py-4 gap-4">
                <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                  Question
                </span>
                <span className="text-gray-800 font-medium text-sm leading-relaxed text-left">
                  {faq.title || faq.description || "N/A"}
                </span>
              </div>

              {/* Answer */}
              <div className="flex px-6 py-4 gap-4">
                <span className="w-36 shrink-0 text-sm font-semibold text-gray-500">
                  Answer
                </span>
                <span className="text-gray-700 text-sm leading-relaxed text-left whitespace-pre-line">
                  {faq.answer || "No answer provided."}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewFaq;

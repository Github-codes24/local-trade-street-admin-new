import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchFaqDetails,
  updateFaq,
  clearUpdateState,
} from "../../redux/slice/faq/updateFaqSlice";
import { fetchCategories } from "../../redux/slice/categoryandsubcategory/getBothSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const EditFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { faq, fetchLoading, updateLoading, error } = useSelector(
    (state) => state.updatefaq,
  );
  const { categories, catLoading } = useSelector((state) => state.categoryboth);

  const [form, setForm] = useState({
    question: "",
    answer: "",
    category: "",
    status: "active",
    title: "",
    city: "",
    targetAudience: "general",
  });

  const [questionError, setQuestionError] = useState("");
  const [answerError, setAnswerError] = useState("");

  const validateQuestion = (val) => {
    if (!val || !val.trim()) return "Question is required";
    if (val.trim().length < 5) {
      return "Question must be at least 5 characters long";
    }
    if (val.length > 250) return "Question cannot exceed 250 characters";
    return "";
  };

  const validateAnswer = (val) => {
    if (!val || !val.trim()) return "Answer is required";
    if (val.trim().length < 5) {
      return "Answer must be at least 5 characters long";
    }
    if (val.length > 2000) return "Answer cannot exceed 2000 characters";
    return "";
  };

  useEffect(() => {
    if (id) dispatch(fetchFaqDetails(id));
    dispatch(fetchCategories());
    return () => dispatch(clearUpdateState());
  }, [id, dispatch]);

  // Step 1: Sync all fields except category
  useEffect(() => {
    if (faq) {
      setForm((prev) => ({
        ...prev,
        question: faq.title || faq.description || "",
        answer: faq.answer || "",
        status: faq.status || "active",
        title: faq.title || "",
        city: faq.city?.name || faq.city || "",
        targetAudience: faq.targetAudience || "general",
      }));
    }
  }, [faq]);

  // Step 2: Category autofill — dono ready hone ke baad
  useEffect(() => {
    if (faq && categories.length > 0) {
      const faqCatId =
        typeof faq.category === "object"
          ? faq.category?._id || faq.category?.id || ""
          : faq.category || "";

      if (!faqCatId) {
        setForm((prev) => ({ ...prev, category: "" }));
        return;
      }

      const matched = categories.find(
        (cat) =>
          (cat._id && cat._id.toString() === faqCatId.toString()) ||
          (cat.id && cat.id.toString() === faqCatId.toString()),
      );

      if (matched) {
        const matchedId = matched._id || matched.id || "";
        setForm((prev) => ({ ...prev, category: matchedId }));
      }
    }
  }, [faq, categories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === "question") {
      setQuestionError(validateQuestion(value));
    } else if (name === "answer") {
      setAnswerError(validateAnswer(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const qErr = validateQuestion(form.question);
    const aErr = validateAnswer(form.answer);

    if (qErr || aErr) {
      setQuestionError(qErr);
      setAnswerError(aErr);
      toast.error("Please resolve the validation errors");
      return;
    }

    if (!form.question?.trim() || !form.answer?.trim()) {
      toast.error("Question and Answer are required.");
      return;
    }

    const payload = {
      title: form.title?.trim() || form.question.trim(),
      description: form.question.trim(),
      question: form.question.trim(),
      answer: form.answer.trim(),
      category: form.category || null,
      city: form.city?.trim() || "",
      targetAudience: form.targetAudience || "general",
      status: form.status,
    };

    const result = await dispatch(updateFaq({ id, formData: payload }));
    if (updateFaq.fulfilled.match(result)) {
      toast.success("FAQ updated successfully!");
      navigate("/faq");
    } else {
      toast.error(result.payload || "Failed to update FAQ");
    }
  };

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Edit FAQ</h1>
      </div>
      <hr className="border-gray-200 mt-4 mb-8" />

      {fetchLoading ? (
        <div className="flex items-center justify-center py-40">
          <LoaderSpinner />
        </div>
      ) : error && !faq ? (
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <p className="text-sm font-semibold text-red-600">{error}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => id && dispatch(fetchFaqDetails(id))}
              className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => navigate("/faq")}
              className="px-4 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-semibold cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full mx-auto space-y-6 animate-in fade-in duration-500"
        >
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Target Audience */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Target Audience <span className="text-red-500">*</span>
              </label>
              <select
                name="targetAudience"
                value={form.targetAudience}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#E8431A] appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                }}
              >
                <option value="general">General (Platform / All Users)</option>
                <option value="customer">Customer (Website Users & Searchers)</option>
                <option value="vendor">Vendor (Business Partners & Providers)</option>
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Title / Topic
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Short topic or summary"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#E8431A] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                disabled={catLoading}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#E8431A] appearance-none disabled:opacity-60"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                }}
              >
                <option value="">All Categories (General / Universal)</option>
                {categories.map((cat, index) => {
                  const catId = cat._id || cat.id || index;
                  return (
                    <option key={catId} value={catId}>
                      {cat.name}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="All Cities (Pan India)"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#E8431A] transition-all"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#E8431A] appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                }}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Question */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Question <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="question"
              value={form.question}
              onChange={handleChange}
              onBlur={(e) => setQuestionError(validateQuestion(e.target.value))}
              placeholder="Enter the FAQ question"
              maxLength={250}
              className={`w-full px-4 py-3 rounded-xl border bg-gray-50 text-sm text-gray-700 outline-none transition-all ${
                questionError
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-200 focus:border-[#E8431A]"
              }`}
            />
            {questionError && (
              <p className="text-red-500 text-xs mt-1">{questionError}</p>
            )}
          </div>

          {/* Answer */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Answer <span className="text-red-500">*</span>
            </label>
            <textarea
              name="answer"
              value={form.answer}
              onChange={handleChange}
              onBlur={(e) => setAnswerError(validateAnswer(e.target.value))}
              placeholder="Enter the FAQ answer"
              rows={5}
              maxLength={1000}
              className={`w-full px-4 py-3 rounded-xl border bg-gray-50 text-sm text-gray-700 outline-none resize-none transition-all ${
                answerError
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-200 focus:border-[#E8431A]"
              }`}
            />
            {answerError && (
              <p className="text-red-500 text-xs mt-1">{answerError}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-2 justify-center">
            <button
              type="button"
              onClick={() => navigate("/faq")}
              className="w-36 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateLoading}
              className="w-36 py-3 cursor-pointer bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
            >
              {updateLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditFaq;

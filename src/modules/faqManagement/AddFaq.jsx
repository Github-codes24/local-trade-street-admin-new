import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import Select from "react-select";
import { fetchCategories } from "../../redux/slice/categoryandsubcategory/getBothSlice";
import { createFaq, resetFaqState } from "../../redux/slice/faq/addFaqSlice";
import { fetchCities } from "../../redux/slice/city/getCitySlice"; // Import Fetch Cities

// Aapka Custom Loader Component
const LoaderSpinner = () => {
  return (
    <div className="flex justify-center items-center h-[60vh]">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    </div>
  );
};

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: "0.75rem",
    border: state.isFocused ? "1px solid #E8431A" : "1px solid #e5e7eb",
    backgroundColor: "#f9fafb",
    minHeight: "48px",
    fontSize: "0.875rem",
    "&:hover": { borderColor: "#E8431A" },
  }),
};

const AddFaq = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux State
  const { categories, catLoading } = useSelector((state) => state.categoryboth);
  const { cities, loading: cityLoading } = useSelector((state) => state.city);
  const {
    loading: faqLoading,
    success: faqSuccess,
    error: faqError,
  } = useSelector((state) => state.faq);

  const [form, setForm] = useState({
    title: "",
    question: "",
    answer: "",
    targetAudience: "general",
    categoryId: "",
    city: null,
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
    dispatch(fetchCategories());
    dispatch(fetchCities()); // Fetch cities on mount
  }, [dispatch]);

  useEffect(() => {
    if (faqSuccess) {
      toast.success("FAQ added successfully!");
      dispatch(resetFaqState());
      navigate("/faq");
    }
  }, [faqSuccess, dispatch, navigate]);

  useEffect(() => {
    return () => {
      dispatch(resetFaqState());
    };
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === "question") {
      setQuestionError(validateQuestion(value));
    } else if (name === "answer") {
      setAnswerError(validateAnswer(value));
    }
  };

  const handleSubmit = (e) => {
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
      question: form.question.trim(),
      targetAudience: form.targetAudience || "general",
      categoryId: form.categoryId || null,
      city: form.city?.value || "",
      answer: form.answer.trim(),
    };
    dispatch(createFaq(payload));
  };

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Add FAQ</h1>
      </div>
      <hr className="border-gray-200 mt-4 mb-8" />

      {catLoading ? (
        <LoaderSpinner />
      ) : (
        <form onSubmit={handleSubmit} className="w-full mx-auto space-y-6">
          {faqError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {faqError}
            </div>
          )}
          {/* Target Audience & Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Target Audience <span className="text-red-500">*</span>
              </label>
              <select
                name="targetAudience"
                value={form.targetAudience}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-[#E8431A] appearance-none"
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
              <p className="text-xs text-gray-400 mt-1">
                Where should this FAQ appear? General appears everywhere, Vendor in Vendor Portal, Customer on Website.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Title / Short Topic
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Account & Verification"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-[#E8431A]"
              />
            </div>
          </div>

          {/* Category & City (Optional) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                }}
              >
                <option value="">All Categories (General / Universal)</option>
                {categories?.map((cat) => (
                  <option key={cat.id || cat._id} value={cat.id || cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <Select
                options={cities}
                isLoading={cityLoading}
                value={form.city}
                isClearable
                onChange={(selected) => setForm({ ...form, city: selected })}
                styles={customSelectStyles}
                placeholder={cityLoading ? "Loading cities..." : "All Cities (Pan India)"}
              />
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
              placeholder="Enter Question"
              maxLength={250}
              className={`w-full px-4 py-3 rounded-xl border bg-gray-50 text-sm outline-none transition-all ${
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
              placeholder="Enter Answer"
              rows={5}
              maxLength={1000}
              className={`w-full px-4 py-3 rounded-xl border bg-gray-50 text-sm outline-none resize-none transition-all ${
                answerError
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-200 focus:border-[#E8431A]"
              }`}
            />
            {answerError && (
              <p className="text-red-500 text-xs mt-1">{answerError}</p>
            )}
          </div>

          <div className="flex gap-4 pt-2 justify-center">
            <button
              type="button"
              onClick={() => navigate("/faq")}
              className="w-36 py-3 cursor-pointer rounded-xl border border-gray-200 text-gray-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={faqLoading}
              className="w-36 py-3 cursor-pointer bg-[#E8431A] text-white rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {faqLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Add FAQ"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AddFaq;

import { useState, useEffect } from "react";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import {
  createServiceKeyword,
  resetStatus,
} from "../../redux/slice/keyword/addKeywordSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const AddKeyword = () => {
  // 1. Forceful Local Loader State
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState([]);
  const [keywordError, setKeywordError] = useState("");

  const validateKeyword = (val) => {
    if (!val.trim()) return "";
    if (val.length > 50) return "Keyword cannot exceed 50 characters";
    const pattern = /^[\p{L}\p{M}\p{N}\s\-',.()]+$/u;
    if (!pattern.test(val)) {
      return "Keyword can only contain letters, numbers, spaces, and basic punctuation (-, ', ., ,, ())";
    }
    return "";
  };

  const handleKeywordChange = (e) => {
    const val = e.target.value;
    setKeywordInput(val);
    setKeywordError(validateKeyword(val));
  };
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const categoryboth = useSelector((state) => state.categoryboth);
  const { loading: apiLoading, success } = useSelector(
    (state) => state.keywords,
  );

  const categories = Array.isArray(categoryboth?.categories)
    ? categoryboth.categories
    : [];
  const subCategories = Array.isArray(categoryboth?.subCategories)
    ? categoryboth.subCategories
    : [];
  const catLoading = categoryboth?.loading ?? false;
  const subLoading = categoryboth?.subLoading ?? false;

  useEffect(() => {
    if (success) {
      dispatch(resetStatus());
      navigate(-1);
    }
  }, [success, dispatch, navigate]);

  // 2. Updated useEffect with forced delay for Loader visibility
  useEffect(() => {
    const initPage = async () => {
      setIsInitialLoading(true); // Loader Start
      await dispatch(fetchCategories());

      // Kam se kam 800ms tak loader dikhao taaki user ko "Feel" ho
      setTimeout(() => {
        setIsInitialLoading(false); // Loader Stop
      }, 800);
    };

    initPage();
    return () => dispatch(resetStatus());
  }, [dispatch]);

  const addKeywordToList = (value) => {
    const trimmed = value.replace(/,/g, "").trim();
    const err = validateKeyword(trimmed);
    if (err) {
      setKeywordError(err);
      return;
    }
    if (trimmed) {
      if (!keywords.includes(trimmed)) {
        setKeywords((prev) => [...prev, trimmed]);
      }
      setKeywordInput("");
      setKeywordError("");
    }
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addKeywordToList(keywordInput);
    }
  };

  const removeKeyword = (kw) => {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  };

  const handleSubmit = () => {
    if (!category || !subCategory) {
      toast.warn("Please select Category and Specific Service");
      return;
    }

    let finalKeywords = [...keywords];
    if (keywordInput.trim() !== "") {
      const currentInput = keywordInput.replace(/,/g, "").trim();
      const err = validateKeyword(currentInput);
      if (err) {
        setKeywordError(err);
        toast.error("Please resolve the keyword validation error");
        return;
      }
      if (!finalKeywords.includes(currentInput)) {
        finalKeywords.push(currentInput);
      }
    }

    if (finalKeywords.length === 0) {
      toast.warn("Please add at least one keyword");
      return;
    }

    const payload = {
      categoryId: category,
      subCategoryId: subCategory,
      keyword: finalKeywords,
      status: "active",
    };

    dispatch(createServiceKeyword(payload));
  };

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen font-sans">
      <div className="p-8 bg-[#FFFFFF] rounded-lg shadow-sm min-h-[85vh] flex flex-col">
        {/* Header - Fixed Always */}
        <div className="flex items-center gap-4 mb-4">
          <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] hover:border-green-200 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Add Service keyword
        </h1>


        </div>

        <hr className="mb-8 border-gray-100" />

        {/* 3. FINAL LOADER CONDITION (Checking both Redux and Local state) */}
        {catLoading || isInitialLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <LoaderSpinner />
          </div>
        ) : (
          <>
            <div className="flex-1">
              <h2 className="text-[#16A34A] text-[18px] font-semibold mb-8">
                Service Configuration
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <div>
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setSubCategory("");
                      if (e.target.value)
                        dispatch(fetchSubCategories(e.target.value));
                      else dispatch(clearSubCategories());
                    }}
                    className="w-full h-[45px] bg-white border border-gray-300 rounded-[6px] px-4 outline-none focus:border-[#16A34A] text-gray-600 cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat._id} value={cat.id || cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Sub-Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full h-[45px] bg-white border border-gray-300 rounded-[6px] px-4 outline-none focus:border-[#16A34A] text-gray-600 cursor-pointer"
                    disabled={!category || subLoading}
                  >
                    <option value="">
                      {subLoading ? "Loading..." : "Select Sub-Service"}
                    </option>
                    {subCategories.map((sub) => (
                      <option key={sub.id || sub._id} value={sub.id || sub._id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Keywords{" "} <span className="text-red-500">*</span>
                    <span className="text-gray-400 font-normal ml-1">
                      (Press Enter or comma to add)
                    </span>
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={keywordInput}
                    onChange={handleKeywordChange}
                    onKeyDown={handleKeywordKeyDown}
                    placeholder="Type and press Enter to add keywords..."
                    className={`w-full h-[45px] bg-[#F7F8F9] border rounded-[6px] px-4 outline-none text-gray-700 transition-colors ${
                      keywordError
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-300 focus:border-[#16A34A]"
                    }`}
                  />
                  {keywordError && (
                    <p className="text-red-500 text-xs mt-1">{keywordError}</p>
                  )}

                  <div className="mt-4 min-h-[60px] border border-gray-200 border-dashed rounded-[6px] p-4 bg-gray-50/50">
                    {keywords.length === 0 ? (
                      <p className="text-gray-400 text-sm italic text-center">
                        {keywordInput.trim()
                          ? "Press Enter to register: " + keywordInput
                          : "No keywords added yet. Type above to add manually."}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {keywords.map((kw) => (
                          <span
                            key={kw}
                            className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-emerald-700 text-[13px] px-3 py-1.5 rounded-full shadow-sm"
                          >
                            {kw}
                            <X
                              size={14}
                              className="cursor-pointer text-gray-400 hover:text-red-500 transition-colors"
                              onClick={() => removeKeyword(kw)}
                            />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-12 mb-4">
              <button
                onClick={() => navigate(-1)}
                className="px-12 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={apiLoading}
                className="px-12 py-2.5 bg-[#16A34A] text-white rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center transition shadow-md disabled:opacity-70 cursor-pointer"
              >
                {apiLoading ? (
                  <Loader2 className="animate-spin mr-2" size={20} />
                ) : (
                  "Save Keywords"
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AddKeyword;

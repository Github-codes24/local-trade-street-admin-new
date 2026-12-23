import { useState, useEffect } from "react";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import {
  updateKeyword,
  resetEditKeyword,
} from "../../redux/slice/keyword/editKeywordSlice";
import {
  fetchKeywordById,
  resetKeywordDetail,
} from "../../redux/slice/keyword/viewKeywordSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const EditKeyword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const dispatch = useDispatch();
  const rowData = location.state;

  const { loading: apiLoading, success } = useSelector(
    (state) => state.editKeyword || {}
  );
  const { data: fetchedData, loading: fetchLoading } = useSelector(
    (state) => state.keywordDetail || {}
  );
  const categoryboth = useSelector((state) => state.categoryboth || {});

  const categories = Array.isArray(categoryboth?.categories)
    ? categoryboth.categories
    : [];
  const subCategories = Array.isArray(categoryboth?.subCategories)
    ? categoryboth.subCategories
    : [];
  const subLoading = categoryboth?.subLoading ?? false;

  // --- States ---
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState([]);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [keywordError, setKeywordError] = useState("");
  const [isDataInitialized, setIsDataInitialized] = useState(false);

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

  // Fetch categories on mount
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // If rowData not passed via state, fetch from API using id
  useEffect(() => {
    if (!rowData && id) {
      dispatch(fetchKeywordById(id));
    }
    return () => {
      dispatch(resetKeywordDetail());
    };
  }, [id, rowData, dispatch]);

  // Autofill logic
  useEffect(() => {
    const dataToUse = rowData || fetchedData;
    if (dataToUse && !isDataInitialized) {
      const catId =
        dataToUse.category?._id ||
        (typeof dataToUse.category === "string" ? dataToUse.category : "") ||
        dataToUse.categoryId ||
        "";

      const subCatId =
        dataToUse.subCategory?._id ||
        (typeof dataToUse.subCategory === "string" ? dataToUse.subCategory : "") ||
        dataToUse.subCategoryId ||
        "";

      setCategory(catId);
      setSubCategory(subCatId);

      if (catId) {
        dispatch(fetchSubCategories(catId));
      }

      const initialKeywords = Array.isArray(dataToUse.keyword)
        ? dataToUse.keyword
        : Array.isArray(dataToUse.keywords)
        ? dataToUse.keywords
        : [];
      setKeywords(initialKeywords);

      setIsDataInitialized(true);
    }
  }, [rowData, fetchedData, isDataInitialized, dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(resetEditKeyword());
      navigate(-1);
    }
  }, [success, dispatch, navigate]);

  const addKeyword = (kw) => {
    const trimmed = kw.replace(/,/g, "").trim();
    const err = validateKeyword(trimmed);
    if (err) {
      setKeywordError(err);
      return;
    }
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords((prev) => [...prev, trimmed]);
    }
    setKeywordInput("");
    setKeywordError("");
  };

  const removeKeyword = (kw) => {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  };

  const handleEditKeyword = (kw) => {
    setKeywordInput(kw);
    removeKeyword(kw);
  };

  const handleCategoryChange = (e) => {
    const selectedCat = e.target.value;
    setCategory(selectedCat);
    setSubCategory("");
    if (selectedCat) {
      dispatch(fetchSubCategories(selectedCat));
    } else {
      dispatch(clearSubCategories());
    }
  };

  const handleSubmit = () => {
    if (!category) {
      toast.warn("Please select a Category");
      return;
    }
    if (!subCategory) {
      toast.warn("Please select a Sub-Category");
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
      setKeywordError("Please add at least one keyword.");
      toast.warn("Please add at least one keyword");
      return;
    }

    const payload = {
      categoryId: category,
      subCategoryId: subCategory,
      keyword: finalKeywords,
    };

    const targetId = id || rowData?._id || fetchedData?._id;
    dispatch(updateKeyword({ id: targetId, payload }));
  };

  const dataToUse = rowData || fetchedData;
  const isLoading = fetchLoading || (!dataToUse && !isDataInitialized && !!id);

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen font-sans">
      <div className="p-8 bg-[#FFFFFF] rounded-lg shadow-sm min-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#16A34A] hover:border-green-200 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Edit Service Keyword
          </h1>
        </div>

        <hr className="mb-8 border-gray-100" />

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center min-h-[300px]">
            <LoaderSpinner />
          </div>
        ) : !dataToUse && !isDataInitialized ? (
          <div className="p-6 text-center text-gray-500 flex-1 flex flex-col items-center justify-center">
            <p className="mb-3">No keyword data found.</p>
            <button
              onClick={() => navigate(-1)}
              className="text-[#16A34A] underline font-semibold cursor-pointer"
            >
              Go Back
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-[#16A34A] text-[18px] font-semibold">
                  Service Configuration
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                {/* Category */}
                <div>
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={handleCategoryChange}
                    className="w-full h-[45px] bg-white border border-gray-300 rounded-[6px] px-4 outline-none focus:border-[#16A34A] text-gray-700 cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat._id} value={cat.id || cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub-Category */}
                <div>
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Sub-Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full h-[45px] bg-white border border-gray-300 rounded-[6px] px-4 outline-none focus:border-[#16A34A] text-gray-700 cursor-pointer"
                    disabled={!category || subLoading}
                  >
                    <option value="">
                      {subLoading ? "Loading Sub-Categories..." : "Select Sub-Category"}
                    </option>
                    {subCategories.map((sub) => (
                      <option key={sub.id || sub._id} value={sub.id || sub._id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Keywords with Tag Edit Support */}
                <div className="md:col-span-2">
                  <label className="block text-[14px] font-semibold text-gray-700 mb-2">
                    Keywords <span className="text-red-500">*</span>
                    <span className="text-gray-400 font-normal ml-1">
                      (Click on a tag to edit it, or press Enter/comma to add)
                    </span>
                  </label>
                  <div
                    className={`min-h-[48px] bg-[#F7F8F9] border rounded-[8px] px-3 py-2 flex flex-wrap gap-2 items-center transition-colors ${
                      keywordError
                        ? "border-red-500 focus-within:border-red-500"
                        : "border-gray-300 focus-within:border-[#16A34A]"
                    }`}
                  >
                    {keywords.map((kw) => (
                      <span
                        key={kw}
                        className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full shadow-sm cursor-pointer hover:bg-green-100 transition-all"
                        onClick={() => handleEditKeyword(kw)}
                        title="Click to edit"
                      >
                        {kw}
                        <X
                          size={12}
                          className="hover:text-red-500 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeKeyword(kw);
                          }}
                        />
                      </span>
                    ))}
                    <input
                      type="text"
                      maxLength={50}
                      value={keywordInput}
                      onChange={handleKeywordChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          addKeyword(keywordInput);
                        }
                      }}
                      placeholder="Type and press Enter..."
                      className="flex-1 min-w-[150px] bg-transparent outline-none text-[15px] text-gray-700"
                    />
                  </div>
                  {keywordError && (
                    <p className="text-red-500 text-xs mt-1">{keywordError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-center gap-6 mt-16 pb-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-40 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={apiLoading}
                className="w-40 py-2.5 bg-[#16A34A] text-white rounded-lg font-semibold flex items-center justify-center hover:bg-green-600 transition shadow-md disabled:opacity-70 cursor-pointer"
              >
                {apiLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EditKeyword;

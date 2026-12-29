import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, ChevronDown, Maximize2, UploadCloud } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  createSubCategory,
  resetCreateState,
} from "../../redux/slice/subcategory/addSubCategory";
import { getAllCategories } from "../../redux/slice/subcategory/getAllCategory";
import LoaderSpinner from "../../components/common/LoaderSpinner"; 

const AddSubCategory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const activePromiseRef = useRef(null);

  const { creating, createSuccess, createError } = useSelector(
    (state) => state.createSubCategory,
  );

  const { categories, categoriesLoading } = useSelector(
    (state) => state.getAllCategories,
  );

  const [searchParams] = useSearchParams();
  const prefillName = searchParams.get("name") || "";
  const prefillCatId = searchParams.get("categoryId") || "";
  const prefillCatName = searchParams.get("categoryName") || "";

  const [categoryId, setCategoryId] = useState(prefillCatId);
  const [subCategoryName, setSubCategoryName] = useState(prefillName);
  const [subCategoryNameError, setSubCategoryNameError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [imageError, setImageError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const dropdownRef = useRef(null);

  const validateSubCategoryName = (val) => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "Sub-category name is required";
    }
    if (trimmed.length < 2) {
      return "Enter proper sub-category name (minimum 2 characters)";
    }
    if (!/^[\p{L}\p{M}\p{N}\s&,/().'-]+$/u.test(trimmed)) {
      return "Enter proper sub-category name";
    }
    if (val.length > 80) {
      return "Sub-category name cannot exceed 80 characters";
    }
    return "";
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setSubCategoryName(val);
    const err = validateSubCategoryName(val);
    setSubCategoryNameError(err);
  };

  useEffect(() => {
    if (prefillName) {
      setSubCategoryName(prefillName);
    }
  }, [prefillName]);

  useEffect(() => {
    if (categories?.length > 0) {
      if (prefillCatId) {
        setCategoryId(prefillCatId);
      } else if (prefillCatName && !categoryId) {
        const found = categories.find(
          (c) =>
            (c.name || c.categoryName || "").trim().toLowerCase() ===
            prefillCatName.trim().toLowerCase()
        );
        if (found) {
          setCategoryId(found._id || found.id);
        }
      }
    }
  }, [categories, prefillCatId, prefillCatName, categoryId]);

  // Fetch categories on mount
  useEffect(() => {
    dispatch(getAllCategories());
    dispatch(resetCreateState());
    return () => {
      dispatch(resetCreateState());
      if (activePromiseRef.current) {
        activePromiseRef.current.abort();
      }
    };
  }, [dispatch]);

  useEffect(() => {
    if (createSuccess) {
      dispatch(resetCreateState());
      navigate("/sub-category");
    }
  }, [createSuccess, dispatch, navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setImageError("Enter proper sub-category image (image files only)");
        setImageFile(null);
        setImagePreview(null);
        e.target.value = "";
        return;
      }
      setImageFile(file);
      setImageError("");
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageError("Enter proper sub-category image");
    }
  };

  const handleSubmit = () => {
    let hasError = false;

    if (!categoryId) {
      setCategoryError("Enter proper category selection");
      hasError = true;
    } else {
      setCategoryError("");
    }

    const nameErr = validateSubCategoryName(subCategoryName);
    if (nameErr) {
      setSubCategoryNameError(nameErr);
      hasError = true;
    } else {
      setSubCategoryNameError("");
    }

    if (!imageFile) {
      setImageError("Enter proper sub-category image");
      hasError = true;
    }

    if (hasError) return;

    const formData = new FormData();
    formData.append("name", subCategoryName.trim());
    formData.append("categoryName", categoryId);
    formData.append("categoryId", categoryId);
    formData.append("image", imageFile);

    activePromiseRef.current = dispatch(createSubCategory(formData));
  };

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-8 bg-[#FFFFFF] rounded-lg shadow-sm min-h-[85vh] flex flex-col">
        {/* Header Navigation - Hamesha visible rahega */}
        <div className="flex items-center gap-4 mb-4">
          <Link
            to="/sub-category"
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Add Sub Category</h1>
        </div>

        <hr className="mb-8 border-gray-200" />

      
        {categoriesLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <LoaderSpinner />
          </div>
        ) : (
          <>
            <div className="flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {/* 1. Category Name Dropdown */}
                <div>
                  <label className="block text-[15px] font-medium text-gray-800 mb-2">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className={`w-full h-[48px] bg-[#F7F8F9] border rounded-[8px] px-4 flex items-center justify-between text-[15px] transition-colors cursor-pointer text-left ${
                        categoryError ? "border-red-500" : "border-gray-300 focus:border-[#E8431A]"
                      }`}
                    >
                      <span className={categoryId ? "text-gray-900" : "text-gray-400"}>
                        {categoryId
                          ? categories.find((cat) => cat._id === categoryId)?.name || "Select Category"
                          : "Select Category"}
                      </span>
                      <ChevronDown
                        size={20}
                        className={`text-gray-500 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute top-full left-0 z-50 w-full bg-white border border-gray-300 rounded-[8px] shadow-lg mt-1 p-2 flex flex-col gap-2">
                        <input
                          type="text"
                          placeholder="Search category..."
                          value={categorySearch}
                          onChange={(e) => setCategorySearch(e.target.value)}
                          className="w-full h-[36px] px-3 border border-gray-300 rounded-[6px] text-sm outline-none focus:border-[#E8431A]"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="max-h-60 overflow-y-auto flex flex-col">
                          {categories
                            .filter((cat) => cat.isActive === true || cat.isActive === "active")
                            .filter((cat) => cat.name.toLowerCase().includes(categorySearch.toLowerCase()))
                            .map((cat) => (
                              <button
                                key={cat._id}
                                type="button"
                                onClick={() => {
                                  setCategoryId(cat._id);
                                  setCategoryError("");
                                  setDropdownOpen(false);
                                  setCategorySearch("");
                                }}
                                className={`w-full text-left px-3 py-2 rounded-[6px] text-sm hover:bg-[#F3F4F6] transition-colors ${
                                  categoryId === cat._id ? "bg-green-50 font-semibold text-[#E8431A]" : "text-gray-700"
                                }`}
                              >
                                {cat.name}
                              </button>
                            ))}
                          {categories.filter(
                            (cat) =>
                              (cat.isActive === true || cat.isActive === "active") &&
                              cat.name.toLowerCase().includes(categorySearch.toLowerCase())
                          ).length === 0 && (
                            <div className="text-gray-400 text-xs text-center py-2">
                              No categories found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  {categoryError && (
                    <p className="text-red-500 text-xs mt-1">{categoryError}</p>
                  )}
                </div>

                {/* 2. Sub Category Name */}
                <div>
                  <label className="block text-[15px] font-medium text-gray-800 mb-2">
                    Sub Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={subCategoryName}
                    onChange={handleNameChange}
                    maxLength={80}
                    placeholder="Enter Sub-Category Name"
                    className={`w-full h-[48px] bg-[#F7F8F9] border rounded-[8px] px-4 outline-none text-[15px] transition-colors placeholder:text-gray-600 ${
                      subCategoryNameError ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-[#E8431A]"
                    }`}
                  />
                  {subCategoryNameError && (
                    <p className="text-red-500 text-xs mt-1">{subCategoryNameError}</p>
                  )}
                </div>

                 {/* 3. Image Upload */}
                 <div>
                   <label className="block text-[15px] font-medium text-gray-800 mb-2">
                     Sub-Category Image <span className="text-red-500">*</span>
                   </label>
                   <div
                     className={`relative w-full h-36 bg-[#F7F8F9] border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden transition ${
                       imageError
                         ? "border-red-500"
                         : "border-gray-300 hover:border-[#E8431A]"
                     }`}
                   >
                     {imagePreview ? (
                       <>
                         <img
                           src={imagePreview}
                           alt="Sub-Category"
                           className="w-full h-full object-contain p-2 bg-white"
                         />
                         <div className="absolute top-2 right-2 flex items-center gap-1.5">
                           <button
                             type="button"
                             onClick={() => setIsFullScreenOpen(true)}
                             className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#E8431A] border border-emerald-200 shadow-xs hover:bg-orange-50 cursor-pointer"
                           >
                             <Maximize2 size={12} />
                             Full Screen
                           </button>
                           <label className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E8431A] text-white shadow-xs hover:bg-[#D03B15] cursor-pointer">
                             Change
                             <input
                               type="file"
                               accept="image/*"
                               className="hidden"
                               onChange={handleFileChange}
                             />
                           </label>
                         </div>
                       </>
                     ) : (
                       <label className="w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-orange-50 transition">
                         <UploadCloud size={26} className="text-[#E8431A]" />
                         <span className="text-sm font-semibold text-gray-700">
                           Click to upload Sub-Category Image
                         </span>
                         <span className="text-xs text-gray-400">PNG, JPG, WEBP</span>
                         <input
                           type="file"
                           accept="image/*"
                           className="hidden"
                           onChange={handleFileChange}
                         />
                       </label>
                     )}
                   </div>
                   {imageError && (
                     <p className="text-red-500 text-xs mt-1">{imageError}</p>
                   )}
                 </div>
               </div>
 
               {/* Error Message */}
               {createError && (
                 <p className="mt-4 text-red-500 text-[14px]">
                   {createError}
                 </p>
               )}
             </div>

            {/* Bottom Buttons */}
            <div className="flex justify-center gap-6 mt-16 pb-4">
              <Link
                to="/sub-category"
                className="w-40 flex items-center justify-center py-2.5 bg-white border border-gray-800 text-gray-900 rounded-lg font-semibold text-[15px] hover:bg-gray-50 transition"
              >
                Cancel
              </Link>
              <button
                onClick={handleSubmit}
                disabled={creating}
                className="w-40 py-2.5 bg-[#E8431A] border border-[#E8431A] text-white rounded-lg font-semibold text-[15px] hover:bg-[#D03B15] transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {creating ? "Saving..." : "Add Sub Category"}
              </button>
            </div>
          </>
        )}
      </div>

      <ImagePreviewModal
        isOpen={isFullScreenOpen}
        onClose={() => setIsFullScreenOpen(false)}
        imageUrl={imagePreview}
        title="Sub-Category Image Preview"
      />
    </div>
  );
};

export default AddSubCategory;

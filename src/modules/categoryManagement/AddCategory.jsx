import { useState, useEffect } from "react";
import { ArrowLeft, Loader2, Maximize2, UploadCloud } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  createCategory,
  resetCategoryState,
} from "../../redux/slice/category/addCategorySlice";

const AddCategory = () => {
  const [searchParams] = useSearchParams();
  const prefillName = searchParams.get("name") || "";
  const [name, setName] = useState(prefillName);
  const [nameError, setNameError] = useState("");
  const [imageError, setImageError] = useState("");
  const [iconError, setIconError] = useState("");

  // Image state
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [fullScreenPreview, setFullScreenPreview] = useState({
    isOpen: false,
    url: null,
    title: "",
  });

  // Icon state
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, success, error } = useSelector((state) => state.category);

  const validateCategoryName = (val) => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "Category name is required";
    }
    if (trimmed.length < 2) {
      return "Enter proper category name (minimum 2 characters)";
    }
    if (!/^[\p{L}\p{M}\p{N}\s&,/().'-]+$/u.test(trimmed)) {
      return "Enter proper category name";
    }
    if (val.length > 80) {
      return "Category name cannot exceed 80 characters";
    }
    return "";
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    const err = validateCategoryName(val);
    setNameError(err);
  };

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setImageError("Enter proper category image (image files only)");
        setFile(null);
        setImagePreview(null);
        e.target.value = "";
        return;
      }
      setFile(selectedFile);
      setImageError("");
      setImagePreview(URL.createObjectURL(selectedFile));
    } else {
      setImageError("Enter proper category image");
    }
  };

  const handleIconChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setIconError("Enter proper category icon (image files only)");
        setIconFile(null);
        setIconPreview(null);
        e.target.value = "";
        return;
      }
      setIconFile(selectedFile);
      setIconError("");
      const reader = new FileReader();
      reader.onloadend = () => setIconPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setIconError("Enter proper category icon");
    }
  };

  const handleSubmit = () => {
    let hasError = false;
    const err = validateCategoryName(name);
    if (err) {
      setNameError(err);
      hasError = true;
    }
    if (!file) {
      setImageError("Enter proper category image");
      hasError = true;
    }
    if (!iconFile) {
      setIconError("Enter proper category icon");
      hasError = true;
    }

    if (hasError) return;

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("categoryName", name.trim());
    formData.append("image", file);
    formData.append("icon", iconFile);

    dispatch(createCategory(formData));
  };

  useEffect(() => {
    dispatch(resetCategoryState());
    return () => {
      dispatch(resetCategoryState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(resetCategoryState());
      navigate("/category");
    }
  }, [success, dispatch, navigate]);

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-8 bg-[#FFFFFF] rounded-lg shadow-sm min-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Add Category</h1>
        </div>

        <hr className="mb-8 border-gray-200" />

        <div className="flex-1">
          <h2 className="text-gray-900 text-[20px] font-semibold mb-8">
            Category Details
          </h2>

          {error && (
            <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {/* Category Name */}
            <div className="md:col-span-2">
              <label className="block text-[15px] font-medium text-gray-800 mb-2">
                Category Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={handleNameChange}
                maxLength={80}
                placeholder="Enter Category Name"
                className={`w-full h-[48px] bg-[#F7F8F9] border rounded-[8px] px-4 outline-none text-[15px] transition-colors ${
                  nameError ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-[#E8431A]"
                }`}
              />
              {nameError && (
                <p className="text-red-500 text-xs mt-1">{nameError}</p>
              )}
            </div>

            {/* Category Image */}
            <div>
              <label className="block text-[15px] font-medium text-gray-800 mb-2">
                Category Image <span className="text-red-500">*</span>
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
                      alt="Category"
                      className="w-full h-full object-contain p-2 bg-white"
                    />
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setFullScreenPreview({
                            isOpen: true,
                            url: imagePreview,
                            title: "Category Image",
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#E8431A] border border-emerald-200 shadow-xs hover:bg-orange-50 cursor-pointer"
                      >
                        <Maximize2 size={12} />
                        Full Screen
                      </button>
                      <label className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E8431A] text-white shadow-xs hover:bg-[#D03B15] cursor-pointer">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept="image/*"
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-orange-50 transition">
                    <UploadCloud size={26} className="text-[#E8431A]" />
                    <span className="text-sm font-semibold text-gray-700">
                      Click to upload Category Image
                    </span>
                    <span className="text-xs text-gray-400">PNG, JPG, WEBP</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </label>
                )}
              </div>
              {imageError && (
                <p className="text-red-500 text-xs mt-1">{imageError}</p>
              )}
            </div>

            {/* Category Icon */}
            <div>
              <label className="block text-[15px] font-medium text-gray-800 mb-2">
                Category Icon <span className="text-red-500">*</span>
              </label>
              <div
                className={`relative w-full h-36 bg-[#F7F8F9] border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden transition ${
                  iconError
                    ? "border-red-500"
                    : "border-gray-300 hover:border-[#E8431A]"
                }`}
              >
                {iconPreview ? (
                  <>
                    <img
                      src={iconPreview}
                      alt="Category Icon"
                      className="w-full h-full object-contain p-3 bg-white"
                    />
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setFullScreenPreview({
                            isOpen: true,
                            url: iconPreview,
                            title: "Category Icon",
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#E8431A] border border-emerald-200 shadow-xs hover:bg-orange-50 cursor-pointer"
                      >
                        <Maximize2 size={12} />
                        Full Screen
                      </button>
                      <label className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E8431A] text-white shadow-xs hover:bg-[#D03B15] cursor-pointer">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleIconChange}
                          accept="image/*"
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-orange-50 transition">
                    <UploadCloud size={26} className="text-[#E8431A]" />
                    <span className="text-sm font-semibold text-gray-700">
                      Click to upload Category Icon
                    </span>
                    <span className="text-xs text-gray-400">PNG, JPG, SVG</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleIconChange}
                      accept="image/*"
                    />
                  </label>
                )}
              </div>
              {iconError && (
                <p className="text-red-500 text-xs mt-1">{iconError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-6 mt-16 pb-4">
          <button
            onClick={() => navigate("/category")}
            className="w-40 py-2.5 bg-white border border-gray-800 text-gray-900 rounded-lg font-semibold text-[15px] hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center cursor-pointer gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Add Category"
            )}
          </button>
        </div>
      </div>

      <ImagePreviewModal
        isOpen={fullScreenPreview.isOpen}
        onClose={() => setFullScreenPreview({ isOpen: false, url: null, title: "" })}
        imageUrl={fullScreenPreview.url}
        title={fullScreenPreview.title}
      />
    </div>
  );
};

export default AddCategory;

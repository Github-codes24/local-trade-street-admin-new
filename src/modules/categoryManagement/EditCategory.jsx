import { ArrowLeft, Loader2, Maximize2, UploadCloud } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  updateCategory,
  resetUpdateState,
} from "../../redux/slice/category/updateCategorySlice";
import { getCategoryById } from "../../redux/slice/category/getCategorySlice";
import { resolveMediaUrl } from "../../services/categoryService";

const LoaderSpinner = () => {
  return (
    <div className="flex justify-center items-center h-full">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    </div>
  );
};

const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [imageError, setImageError] = useState("");
  const [iconError, setIconError] = useState("");

  // Image state
  const [image, setImage] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState("");
  const [existingImage, setExistingImage] = useState("");

  // Icon state
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState("");
  const [existingIcon, setExistingIcon] = useState("");
  const [fullScreenPreview, setFullScreenPreview] = useState({
    isOpen: false,
    url: null,
    title: "",
  });

  const [dataLoaded, setDataLoaded] = useState(false);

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

  const { loading, success, error } = useSelector((state) => state.updateCategory);
  const { categories, byIdLoading } = useSelector(
    (state) => state.categoryList,
  );

  const pageLoading = byIdLoading || !dataLoaded;

  useEffect(() => {
    const fillData = async () => {
      setDataLoaded(false);

      // 1. Try to find in Redux store first
      if (categories && categories.length > 0) {
        const currentCategory = categories.find((cat) => cat._id === id);
        if (currentCategory) {
          setName(currentCategory.name || "");
          setExistingImage(currentCategory.image || "");
          setExistingIcon(currentCategory.icon || ""); // icon from store
          setDataLoaded(true);
          return;
        }
      }

      // 2. If not in store or refreshed, fetch from API
      try {
        const resultAction = await dispatch(getCategoryById(id));
        if (getCategoryById.fulfilled.match(resultAction)) {
          const data = resultAction.payload;
          setName(data.name || "");
          setExistingImage(data.image || "");
          setExistingIcon(data.icon || ""); // icon from API
        }
      } catch (error) {
        console.error("Category fetch failed:", error);
      } finally {
        setDataLoaded(true);
      }
    };

    fillData();
  }, [id, dispatch, categories]);

  useEffect(() => {
    if (success) {
      dispatch(resetUpdateState());
      navigate("/category");
    }
  }, [success, navigate, dispatch]);

  useEffect(() => {
    return () => {
      if (newImagePreview && newImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(newImagePreview);
      }
    };
  }, [newImagePreview]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setImageError("Enter proper category image (image files only)");
        setImage(null);
        setNewImagePreview("");
        e.target.value = "";
        return;
      }
      setImage(file);
      setNewImagePreview(URL.createObjectURL(file));
      setImageError("");
    } else {
      setImageError("");
    }
  };

  const handleIconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setIconError("Enter proper category icon (image files only)");
        setIconFile(null);
        setIconPreview("");
        e.target.value = "";
        return;
      }
      setIconFile(file);
      setIconError("");
      const reader = new FileReader();
      reader.onloadend = () => setIconPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setIconError("");
    }
  };

  const handleSave = () => {
    let hasError = false;
    const err = validateCategoryName(name);
    if (err) {
      setNameError(err);
      hasError = true;
    }
    if (imageError) {
      hasError = true;
    }
    if (iconError) {
      hasError = true;
    }

    if (hasError) return;

    const formData = new FormData();
    formData.append("name", name);
    if (image) {
      formData.append("image", image);
    }
    if (iconFile) {
      formData.append("icon", iconFile);
    }
    dispatch(updateCategory({ id, formData }));
  };

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-8 bg-[#FFFFFF] rounded-lg shadow-sm min-h-[85vh] flex flex-col relative">
        {/* Overlay Spinner during Save action */}
        {loading && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-50 rounded-lg">
            <LoaderSpinner />
          </div>
        )}

        {/* Header Section */}
        <div className="flex items-center gap-4 mb-4">
          <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Edit Category
        </h1>
        </div>

        <hr className="mb-8 border-gray-200" />

        <h2 className="text-gray-900 text-[20px] font-semibold mb-8">
          Category Details
        </h2>

        {/* Main Content Area */}
        <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden flex flex-col">
          {pageLoading ? (
            <div className="flex flex-1 items-center justify-center min-h-[300px]">
              <LoaderSpinner />
            </div>
          ) : (
            <div className="p-6">
              {error && (
                <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                {/* Category Name */}
                <div className="md:col-span-2">
                  <label className="block text-[15px] font-medium text-gray-800 mb-2">
                    Category Name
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
                    Category Image
                  </label>
                  <div
                    className={`relative w-full h-36 bg-[#F7F8F9] border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden transition ${
                      imageError ? "border-red-500" : "border-gray-300 hover:border-[#E8431A]"
                    }`}
                  >
                    {(newImagePreview || existingImage) ? (
                      <>
                        <img
                          src={newImagePreview || resolveMediaUrl(existingImage)}
                          alt="Category"
                          className="w-full h-full object-contain p-2 bg-white"
                        />
                        <div className="absolute top-2 right-2 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFullScreenPreview({
                                isOpen: true,
                                url: newImagePreview || resolveMediaUrl(existingImage),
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
                     Category Icon
                   </label>
                   <div
                     className={`relative w-full h-36 bg-[#F7F8F9] border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden transition ${
                       iconError ? "border-red-500" : "border-gray-300 hover:border-[#E8431A]"
                     }`}
                   >
                     {(iconPreview || existingIcon) ? (
                       <>
                         <img
                           src={iconPreview || resolveMediaUrl(existingIcon)}
                           alt="Category Icon"
                           className="w-full h-full object-contain p-3 bg-white"
                         />
                         <div className="absolute top-2 right-2 flex items-center gap-1.5">
                           <button
                             type="button"
                             onClick={() =>
                               setFullScreenPreview({
                                 isOpen: true,
                                 url: iconPreview || resolveMediaUrl(existingIcon),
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
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-6 mt-16 pb-4">
          <button
            onClick={() => navigate(-1)}
            disabled={loading || pageLoading}
            className="w-40 py-2.5 bg-white border border-gray-800 text-gray-900 rounded-lg font-semibold text-[15px] hover:bg-gray-50 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading || pageLoading}
            className="w-40 py-2.5 bg-[#E8431A] border border-[#E8431A] text-white rounded-lg font-semibold text-[15px] hover:bg-[#D03B15] transition shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : "Save"}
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

export default EditCategory;

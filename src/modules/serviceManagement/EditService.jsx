import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, UploadCloud, Maximize2, ChevronDown, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  getServiceById,
  updateService,
  fetchServices,
} from "../../redux/slice/Servicemanagement/getService";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import { resolveMediaUrl } from "../../services/categoryService";

const SearchableSelect = ({
  label,
  required = false,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  value = "",
  options = [],
  disabled = false,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt._id === value);
  const filtered = options.filter((opt) =>
    (opt.name || "").toLowerCase().includes(query.toLowerCase().trim())
  );

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev);
        }}
        className={`w-full border rounded-lg px-4 py-2.5 text-sm flex items-center justify-between transition ${
          disabled
            ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            : "bg-white border-gray-200 text-gray-800 cursor-pointer hover:border-[#E8431A]"
        }`}
      >
        <span className={selectedOption ? "text-gray-900 font-medium" : "text-gray-400"}>
          {selectedOption ? selectedOption.name : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && !disabled && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg z-30 overflow-hidden">
          <div className="p-2 border-b border-gray-100 bg-gray-50">
            <div className="relative flex items-center">
              <Search size={14} className="absolute left-3 text-gray-400 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 outline-none focus:border-[#E8431A]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto py-1 divide-y divide-gray-50">
            {filtered.length > 0 ? (
              filtered.map((opt) => (
                <div
                  key={opt._id}
                  onClick={() => {
                    onChange(opt._id);
                    setIsOpen(false);
                  }}
                  className={`px-4 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                    opt._id === value
                      ? "bg-emerald-50 text-[#E8431A] font-semibold"
                      : "text-gray-700 hover:bg-orange-50 hover:text-[#E8431A]"
                  }`}
                >
                  {opt.name}
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-center text-xs text-gray-400 italic">
                No matching options
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const EditService = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  const {
    singleService: service,
    singleLoading,
    updateLoading,
    error,
    page,
    limit,
  } = useSelector((state) => state.getservice);

  const categoryboth = useSelector((state) => state.categoryboth);
  const categories = (
    Array.isArray(categoryboth?.categories) ? categoryboth.categories : []
  )
    .slice()
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const subCategories = (
    Array.isArray(categoryboth?.subCategories) ? categoryboth.subCategories : []
  )
    .slice()
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  const [imagePreview, setImagePreview] = useState(null);
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false);
  const [form, setForm] = useState({
    category: "",
    subCategory: "",
    title: "",
    image: null,
  });

  useEffect(() => {
    dispatch(fetchCategories());
    if (id) dispatch(getServiceById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (service) {
      const catId =
        typeof service.category === "object" && service.category !== null
          ? service.category._id
          : service.category || "";
      const subCatId =
        typeof service.subCategory === "object" && service.subCategory !== null
          ? service.subCategory._id
          : service.subCategory || "";
      const srvName =
        (Array.isArray(service.services) && service.services[0]) ||
        service.title ||
        "";
      setForm({
        category: catId,
        subCategory: subCatId,
        title: srvName,
        image: null,
      });
      setImagePreview(service.image ? resolveMediaUrl(service.image) : null);
    }
  }, [service]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    dispatch(clearSubCategories());
    if (form.category) {
      dispatch(fetchSubCategories(form.category));
    }
  }, [dispatch, form.category]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file");
        e.target.value = "";
        return;
      }
      setForm((prev) => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.category) {
      toast.error("Please select a Category");
      return;
    }
    if (!form.subCategory) {
      toast.error("Please select a Sub-Category");
      return;
    }
    if (!form.title.trim()) {
      toast.error("Please enter Service Name");
      return;
    }

    const formData = new FormData();
    formData.append("category", form.category);
    formData.append("subCategory", form.subCategory);
    formData.append("services", JSON.stringify([form.title.trim()]));
    formData.append("title", form.title.trim());
    formData.append("description", "");

    if (form.image) {
      formData.append("image", form.image);
    }

    const result = await dispatch(updateService({ id, formData }));
    if (updateService.fulfilled.match(result)) {
      toast.success("Service updated successfully!");
      dispatch(fetchServices({ page, limit }));
      navigate("/service");
    } else {
      toast.error(result.payload || "Failed to update service");
    }
  };

  if (singleLoading) {
    return (
      <div className="bg-white min-h-screen flex flex-col">
        <div className="sticky top-0 z-10 bg-white px-6 pt-6 pb-0">
          <div className="flex items-center gap-3 mb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
            >
              <ArrowLeft size={17} />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Edit Service</h1>
          </div>
          <hr className="border-gray-200" />
        </div>
        <div className="flex-1 flex items-center justify-center min-h-[60vh]">
          <LoaderSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <div className="top-0 z-10 bg-white px-6 pt-6 pb-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Edit Service</h1>
        </div>
        <hr className="border-gray-200" />
      </div>

      <div className="flex-1 px-6 pt-6 pb-6">
        {error && !service ? (
          <div className="border border-red-200 bg-red-50 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => id && dispatch(getServiceById(id))}
              className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
        <div className="border border-gray-200 rounded-xl p-8 w-full mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SearchableSelect
                label="Category"
                required
                placeholder="Select Category"
                searchPlaceholder="Search Category..."
                value={form.category}
                options={categories}
                onChange={(val) =>
                  setForm({ ...form, category: val, subCategory: "" })
                }
              />

              <SearchableSelect
                label="Sub-Category"
                required
                placeholder={form.category ? "Select Sub-Category" : "Select Category first"}
                searchPlaceholder="Search Sub-Category..."
                value={form.subCategory}
                options={subCategories}
                disabled={!form.category}
                onChange={(val) => setForm({ ...form, subCategory: val })}
              />
            </div>

            {/* Service Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Service Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Building Construction"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full h-[48px] bg-[#F7F8F9] border border-gray-300 rounded-[8px] px-4 text-sm outline-none focus:border-[#E8431A] focus:bg-white transition"
              />
            </div>

            {/* Service Image (Next Row) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Service Image <span className="text-xs font-normal text-gray-400">(Optional)</span>
              </label>
              <div className="relative w-full h-36 bg-[#F7F8F9] border-2 border-dashed border-gray-300 hover:border-[#E8431A] rounded-xl flex items-center justify-center overflow-hidden transition">
                {imagePreview ? (
                  <>
                    <img
                      src={imagePreview}
                      alt="Service"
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
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-orange-50 transition">
                    <UploadCloud size={26} className="text-[#E8431A]" />
                    <span className="text-sm font-semibold text-gray-700">
                      Click to upload Service Image
                    </span>
                    <span className="text-xs text-gray-400">PNG, JPG, WEBP</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-center items-center gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate("/service")}
                className="px-8 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateLoading}
                className="min-w-[160px] h-[42px] cursor-pointer px-6 bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
              >
                {updateLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Updating...</span>
                  </div>
                ) : (
                  "Update Service"
                )}
              </button>
            </div>
          </form>
        </div>
        )}
      </div>

      <ImagePreviewModal
        isOpen={isFullScreenOpen}
        onClose={() => setIsFullScreenOpen(false)}
        imageUrl={imagePreview}
        title={form.title || "Service Image"}
      />
    </div>
  );
};

export default EditService;

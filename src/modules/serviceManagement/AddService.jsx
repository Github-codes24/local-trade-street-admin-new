import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, ChevronDown, Search, Maximize2, UploadCloud, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify"; // Toast notifications add kar di hain
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import {
  createService,
  clearServiceState,
} from "../../redux/slice/Servicemanagement/addService";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";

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

const AddService = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const { loading, error, successMessage } = useSelector(
    (state) => state.service,
  );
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

  const isInitialLoading = categoryboth?.catLoading ?? false;
  const objectUrlsRef = useRef(new Set());
  const [imagePreview, setImagePreview] = useState(null);
  const [fullScreenModal, setFullScreenModal] = useState({
    isOpen: false,
    url: null,
    title: "",
  });
  const [fileName, setFileName] = useState("No File Chosen");
  const [form, setForm] = useState({
    category: "",
    subCategory: "",
    image: null,
  });
  const [serviceInput, setServiceInput] = useState("");
  const [servicesList, setServicesList] = useState([]); // [{ title, imageFile, imagePreview, fileName }]

  useEffect(() => {
    dispatch(fetchCategories());
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
      dispatch(clearServiceState());
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(clearSubCategories());
    if (form.category) {
      dispatch(fetchSubCategories(form.category));
    }
  }, [dispatch, form.category]);

  const handleAddServiceTag = () => {
    const val = serviceInput.trim();
    if (!val) {
      toast.error("Please enter a service name");
      return;
    }
    if (servicesList.some((s) => s.title.toLowerCase() === val.toLowerCase())) {
      toast.info("This service is already added");
      return;
    }
    setServicesList((prev) => [
      ...prev,
      {
        title: val,
        imageFile: form.image || null,
        imagePreview: imagePreview || null,
        fileName: form.image ? fileName : "",
      },
    ]);
    setServiceInput("");
    setForm((prev) => ({ ...prev, image: null }));
    setFileName("No File Chosen");
    setImagePreview(null);
  };

  const handleRemoveServiceTag = (idx) => {
    setServicesList((prev) => {
      const removed = prev[idx];
      if (removed?.imagePreview && objectUrlsRef.current.has(removed.imagePreview)) {
        URL.revokeObjectURL(removed.imagePreview);
        objectUrlsRef.current.delete(removed.imagePreview);
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  // ─── Success Handling ───────────────────────────────────────
  useEffect(() => {
    if (successMessage) {
      toast.success("Service added successfully!"); // UX ke liye toast
      dispatch(clearServiceState());
      navigate("/service");
    }
  }, [successMessage, dispatch, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file");
        e.target.value = "";
        return;
      }
      if (imagePreview && objectUrlsRef.current.has(imagePreview)) {
        URL.revokeObjectURL(imagePreview);
        objectUrlsRef.current.delete(imagePreview);
      }
      const nextUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(nextUrl);
      setForm({ ...form, image: file });
      setFileName(file.name);
      setImagePreview(nextUrl);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.category) {
      toast.error("Please select a Category");
      return;
    }
    if (!form.subCategory) {
      toast.error("Please select a Sub-Category");
      return;
    }

    const pendingTyped = serviceInput.trim();
    const finalServices =
      servicesList.length > 0
        ? [
            ...servicesList,
            ...(pendingTyped &&
            !servicesList.some(
              (s) => s.title.toLowerCase() === pendingTyped.toLowerCase()
            )
              ? [
                  {
                    title: pendingTyped,
                    imageFile: form.image || null,
                  },
                ]
              : []),
          ]
        : pendingTyped
          ? [{ title: pendingTyped, imageFile: form.image || null }]
          : [];

    if (finalServices.length === 0) {
      toast.error("Please add at least one service");
      return;
    }

    const formData = new FormData();
    formData.append("category", form.category);
    formData.append("subCategory", form.subCategory);

    const servicesMeta = finalServices.map((s, idx) => ({
      title: s.title,
      imageIndex: idx,
    }));
    formData.append("servicesMeta", JSON.stringify(servicesMeta));
    finalServices.forEach((s, idx) => {
      if (s.imageFile) {
        formData.append(`image_${idx}`, s.imageFile);
      }
    });

    dispatch(createService(formData));
  };

  // ─── Full Page Loader (Page Open Hote He) ───────────────────
  if (isInitialLoading) {
    return (
      <div className="bg-white min-h-screen flex flex-col">
        <div className="sticky top-0 z-10 bg-white px-6 pt-6 pb-0">
          <div className="flex items-center gap-3 mb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500"
            >
              <ArrowLeft size={17} />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Add Service</h1>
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
      {/* ── Fixed Header ─────────────────────────────────────── */}
      <div className=" top-0 z-10 bg-white px-6 pt-6 pb-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Add Service</h1>
        </div>
        <hr className="border-gray-200" />
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div className="flex-1 px-6 pt-6 pb-6">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="border border-gray-200 rounded-xl p-8 w-full mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Searchable Category Dropdown */}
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

              {/* Searchable Sub-Category Dropdown */}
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
                value={serviceInput}
                onChange={(e) => setServiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddServiceTag();
                  }
                }}
                className="w-full h-[48px] bg-[#F7F8F9] border border-gray-300 rounded-[8px] px-4 text-sm outline-none focus:border-[#E8431A] focus:bg-white transition"
              />
            </div>

            {/* Separate Image (Next Row) */}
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
                        onClick={() =>
                          setFullScreenModal({
                            isOpen: true,
                            url: imagePreview,
                            title: serviceInput.trim() || "Service Image",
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

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddServiceTag}
                className="px-5 py-2.5 bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus size={16} />
                Add to Services Table
              </button>
            </div>

            {/* Added Services Table */}
            {servicesList.length > 0 && (
              <div className="border border-gray-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-700">
                    <tr>
                      <th className="p-3 font-bold uppercase text-xs">Sr.No.</th>
                      <th className="p-3 font-bold uppercase text-xs">Category</th>
                      <th className="p-3 font-bold uppercase text-xs">Sub-Category</th>
                      <th className="p-3 font-bold uppercase text-xs">Service Name</th>
                      <th className="p-3 font-bold uppercase text-xs">Image</th>
                      <th className="p-3 font-bold uppercase text-xs text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {servicesList.map((srv, idx) => {
                      const catName =
                        categories.find((c) => c._id === form.category)?.name || "—";
                      const subCatName =
                        subCategories.find((sc) => sc._id === form.subCategory)?.name || "—";
                      return (
                        <tr key={`${srv.title}-${idx}`} className="hover:bg-gray-50/70">
                          <td className="p-3 font-medium text-gray-600">{idx + 1}</td>
                          <td className="p-3 font-semibold text-gray-800">{catName}</td>
                          <td className="p-3 text-gray-700">{subCatName}</td>
                          <td className="p-3 font-bold text-[#E8431A]">{srv.title}</td>
                          <td className="p-3">
                            {srv.imagePreview ? (
                              <div className="flex items-center gap-2">
                                <img
                                  src={srv.imagePreview}
                                  alt={srv.title}
                                  className="w-10 h-10 object-cover rounded border border-gray-200"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFullScreenModal({
                                      isOpen: true,
                                      url: srv.imagePreview,
                                      title: srv.title,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-emerald-50 text-[#E8431A] border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                                >
                                  <Maximize2 size={11} />
                                  Full Screen
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">No Image</span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveServiceTag(idx)}
                              className="inline-flex items-center justify-center p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* ── Buttons ─────────────────────────────────────── */}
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
                disabled={loading}
                className="min-w-[160px] h-[42px] cursor-pointer px-6 bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Adding...</span>
                  </div>
                ) : (
                  "Add Service"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ImagePreviewModal
        isOpen={fullScreenModal.isOpen}
        onClose={() => setFullScreenModal({ isOpen: false, url: null, title: "" })}
        imageUrl={fullScreenModal.url}
        title={fullScreenModal.title}
      />
    </div>
  );
};

export default AddService;

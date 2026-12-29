import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  updateVendorService,
  resetUpdateState,
} from "../../redux/slice/vendor/editVendorServiceSlice";
import { fetchServiceById } from "../../redux/slice/vendor/viewVendorServiceSlice";

const LoaderSpinner = () => {
  return (
    <div className="flex justify-center items-center h-[70vh] w-full">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    </div>
  );
};

const UpdateItem = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id, serviceId } = useParams();

  const fileInputRef = useRef(null);
  const [itemName, setItemName] = useState("");
  const [itemNameError, setItemNameError] = useState("");
  const [price, setPrice] = useState(""); // Default empty string
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState("");

  const validateItemName = (name) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return "Service name is required.";
    }
    if (trimmed.length > 50) {
      return "Service name cannot exceed the maximum character limit.";
    }
    const nameRegex = /^(?![0-9]+$)[\p{L}\p{M}\p{N}\s&,.\-'/()]+$/u;
    if (!nameRegex.test(trimmed)) {
      return "Please enter a valid service name.";
    }
    return "";
  };

  const {
    loading: updateLoading,
    success,
    error,
  } = useSelector((state) => state.updateService);
  const { service, loading: fetchLoading } = useSelector(
    (state) => state.serviceDetails || {},
  );

  useEffect(() => {
    if (serviceId && (!service || service._id !== serviceId)) {
      dispatch(fetchServiceById(serviceId));
    }
  }, [dispatch, serviceId, service]);

  useEffect(() => {
    if (service && service._id === serviceId) {
      setItemName(service.name || "");
      setPrice(service.price?.toString() || "");
      if (service.image) {
        setPreviewUrl(service.image);
        setFileName("Current Service Image");
      }
    }
  }, [service, serviceId]);

  useEffect(() => {
    if (success) {
      dispatch(resetUpdateState());
      navigate(`/vendor/${id}/items`);
    }
  }, [success, navigate, dispatch, id]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const processFile = (file) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB.");
      return;
    }
    setSelectedFile(file);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    processFile(file);
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleUpload = () => {
    const nameErr = validateItemName(itemName);
    if (nameErr) {
      setItemNameError(nameErr);
      return;
    }
    if (!itemName.trim() || !price) {
      toast.error("Please fill name and price");
      return;
    }

    const formData = new FormData();
    formData.append("name", itemName);
    formData.append("price", price); // FormData supports large numbers as strings/numbers
    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    dispatch(updateVendorService({ serviceId, formData }));
  };

  return (
    <div className="min-h-screen font-sans bg-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <div className="sticky top-0 z-20 w-full bg-white border-b border-slate-200 px-6 py-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/vendor/${id}/items`)}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Edit Services
          </h1>
        </div>
      </div>

      <div className="w-full px-6 py-6">
        {error && (
          <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">
            {error}
          </p>
        )}

        {fetchLoading ? (
          <LoaderSpinner />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Upload Service Image
              </h2>
              <p className="text-sm text-slate-500 mb-5">
                Upload an image to display as this service provider's Service.
              </p>

              <div className="mb-5">
                <span className="text-sm font-semibold text-slate-700 block mb-2">
                  Service Name <span className="text-red-500">*</span>
                </span>
                <input
                  type="text"
                  value={itemName}
                  maxLength={50}
                  onChange={(e) => {
                    const val = e.target.value;
                    setItemName(val);
                    if (val.trim()) {
                      setItemNameError(validateItemName(val));
                    } else {
                      setItemNameError("");
                    }
                  }}
                  onBlur={(e) => setItemNameError(validateItemName(e.target.value))}
                  placeholder="e.g. RO Filter Membrane"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-700 outline-none focus:ring-2 transition-all bg-white ${
                    itemNameError
                      ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                      : "border-slate-200 focus:border-[#E8431A] focus:ring-orange-200"
                  }`}
                />
                {itemNameError && (
                  <p className="text-xs text-red-500 mt-1.5">{itemNameError}</p>
                )}
              </div>

              <div className="mb-5">
                <span className="text-sm font-semibold text-slate-700 block mb-2">
                  Price
                </span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)} // Ab ye large numbers accept karega
                    onWheel={(e) => e.target.blur()} // Prevents scrolling to change number
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-[#E8431A] focus:ring-2 focus:ring-orange-200 transition-all bg-white"
                  />
                </div>
              </div>

              <div className="mb-2">
                <span className="text-sm font-semibold text-slate-700">
                  Service Image
                </span>
              </div>
              <div
                onClick={() => fileInputRef.current.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="w-full rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#E8431A] hover:bg-orange-50 transition-colors cursor-pointer flex flex-col items-center justify-center py-12 px-6"
                style={{ minHeight: 180 }}
              >
                {previewUrl ? (
                  <div className="flex flex-col items-center gap-3 w-full">
                    <img
                      src={previewUrl}
                      alt="preview"
                      className="max-h-36 rounded-lg object-contain border border-slate-200 shadow-sm"
                    />
                    <p className="text-xs text-slate-500 font-medium">
                      {fileName}
                    </p>
                    <p className="text-xs text-[#E8431A] font-semibold">
                      Click to change image
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <ImageIcon
                      size={52}
                      className="text-slate-300"
                      strokeWidth={1.2}
                    />
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-600">
                        Click to upload image
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        JPG, PNG, WEBP • Max 5 MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => navigate(`/vendor/${id}/items`)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!itemName.trim() || updateLoading}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all flex items-center gap-2 ${
                  itemName.trim() && !updateLoading
                    ? "bg-[#E8431A] hover:bg-[#D03B15] shadow-sm"
                    : "bg-slate-300 cursor-not-allowed"
                }`}
              >
                {updateLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Updating...
                  </>
                ) : (
                  "Update Service"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpdateItem;

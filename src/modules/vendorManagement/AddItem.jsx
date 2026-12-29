import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  addVendorService,
  resetAddServiceState,
} from "../../redux/slice/vendor/addServiceSlice";

const AddItem = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  // Redux State
  const { loading, success, error } = useSelector((state) => state.addService || {});

  const [itemName, setItemName] = useState("");
  const [itemNameError, setItemNameError] = useState("");
  const [price, setPrice] = useState("");
  const [priceError, setPriceError] = useState("");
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

  const validatePrice = (val) => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "Price is required.";
    }
    const num = Number(trimmed);
    if (isNaN(num) || num <= 0 || /^0+(\.0+)?$/.test(trimmed)) {
      return "Please enter a valid price greater than 0.";
    }
    return "";
  };

  // Handle Success Redirect
  useEffect(() => {
    if (success) {
      dispatch(resetAddServiceState());
      navigate(`/vendor/${id}/items`);
    }
  }, [success, navigate, id, dispatch]);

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

  const handleCancel = () => {
    navigate(`/vendor/${id}/items`);
  };

  const handleUpload = () => {
    const nameErr = validateItemName(itemName);
    const priceErr = validatePrice(price);
    
    if (nameErr || priceErr) {
      setItemNameError(nameErr);
      setPriceError(priceErr);
      return;
    }

    if (!selectedFile) {
      toast.error("Please select an image");
      return;
    }

    const formData = new FormData();
    formData.append("name", itemName);
    formData.append("price", price);
    formData.append("image", selectedFile);

    dispatch(addVendorService({ vendorId: id, formData }));
  };

  return (
    <div className="min-h-screen font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <div className="w-full px-6 py-6">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={handleCancel}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Add Services
          </h1>
        </div>
        <hr className="border-t border-slate-200 mt-3 mb-5" />

        {error && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Upload Service Image
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Upload an image to display as this service provider's Service.
            </p>

            {/* Service Name */}
            <div className="mb-5">
              <div className="flex items-center gap-1 mb-2">
                <span className="text-sm font-semibold text-slate-700">
                  Service Name <span className="text-red-500">*</span>
                </span>
              </div>
              <input
                type="text"
                value={itemName}
                maxLength={50}
                onChange={(e) => {
                  const val = e.target.value;
                  setItemName(val);
                  if (val.trim()) {
                    const err = validateItemName(val);
                    setItemNameError(err);
                  } else {
                    setItemNameError("");
                  }
                }}
                onBlur={(e) => {
                  const err = validateItemName(e.target.value);
                  setItemNameError(err);
                }}
                placeholder="e.g. Servicing"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 transition-all bg-white ${
                  itemNameError
                    ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                    : "border-slate-200 focus:border-[#E8431A] focus:ring-orange-200"
                }`}
              />
              {itemNameError && (
                <p className="text-xs text-red-500 mt-1.5">{itemNameError}</p>
              )}
            </div>

            {/* Price */}
            <div className="mb-5">
              <div className="flex items-center gap-1 mb-2">
                <span className="text-sm font-semibold text-slate-700">
                  Price <span className="text-red-500">*</span>
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPrice(val);
                    if (val.trim()) {
                      const err = validatePrice(val);
                      setPriceError(err);
                    } else {
                      setPriceError("");
                    }
                  }}
                  onBlur={(e) => {
                    const err = validatePrice(e.target.value);
                    setPriceError(err);
                  }}
                  placeholder="0.00"
                  min="0"
                  className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 transition-all bg-white ${
                    priceError
                      ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                      : "border-slate-200 focus:border-[#E8431A] focus:ring-orange-200"
                  }`}
                />
              </div>
              {priceError && (
                <p className="text-xs text-red-500 mt-1.5">{priceError}</p>
              )}
            </div>

            {/* Service Image Label */}
            <div className="flex items-center gap-1 mb-2">
              <span className="text-sm font-semibold text-slate-700">
                Service Image <span className="text-red-500">*</span>
              </span>
            </div>

            {/* Drop zone */}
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
                  <div className="w-16 h-16 flex items-center justify-center">
                    <ImageIcon
                      size={52}
                      className="text-slate-300"
                      strokeWidth={1.2}
                    />
                  </div>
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

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
            <button
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={loading || !itemName.trim() || itemNameError || !price.trim() || priceError || !selectedFile}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors flex items-center gap-2 ${
                !loading && itemName.trim() && !itemNameError && price.trim() && !priceError && selectedFile
                  ? "bg-[#E8431A] hover:bg-[#D03B15] shadow-sm"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Uploading..." : "Upload Service"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddItem;

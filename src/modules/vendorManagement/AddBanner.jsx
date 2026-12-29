import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  addVendorBanner,
  resetBannerState,
} from "../../redux/slice/vendor/addBannerSlice";
import { toast } from "react-toastify";

const AddBanner = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  // Redux State with safety check to avoid "cannot destructure" error
  const { loading, success, error } = useSelector(
    (state) => state.banner || {},
  );

  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  // Success handling
  useEffect(() => {
    if (success) {
      // Toast logic usually handled in thunk, but keeping navigation here
      dispatch(resetBannerState());
      navigate(`/vendor/${id}/banners`);
    }
  }, [success, dispatch, navigate, id]);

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
      toast.error("File size is too large (Max 5MB)");
      return;
    }
    setSelectedFile(file);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleCancel = () => {
    dispatch(resetBannerState());
    navigate(`/vendor/${id}/banners`);
  };

  const handleUpload = () => {
    if (!selectedFile) {
      toast.warn("Please select an image first");
      return;
    }

    const formData = new FormData();

    // FIX: Changed "banner" to "image" to match backend expectation
    // Agar "image" se bhi same error aaye, toh backend dev se field name confirm karein ya "file" try karein
    formData.append("image", selectedFile);

    dispatch(addVendorBanner({ vendorId: id, formData }));
  };

  return (
    <div className="min-h-screen font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <div className="w-full px-6 py-6">
        {/* ── Page Title ── */}
        <div className="flex items-center gap-3 mb-1">
          <button
            type="button"
            aria-label="Back to banners"
            onClick={() => navigate(`/vendor/${id}/banners`)}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Add Banners
          </h1>
        </div>
        <hr className="border-t border-slate-200 mt-3 mb-5" />

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* ── Card ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Upload Banner Image
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Upload an image to display as this service provider's banner.
            </p>

            <div className="flex items-center gap-1 mb-2">
              <span className="text-sm font-semibold text-slate-700">
                Banner Image
              </span>
              <span className="text-red-500 text-sm font-bold">*</span>
            </div>

            {/* Drop zone */}
            <div
              onClick={() => !loading && fileInputRef.current.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className={`w-full rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center py-12 px-6 ${
                loading
                  ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
                  : "border-slate-300 bg-white hover:border-[#E8431A] hover:bg-orange-50"
              }`}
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
                    {loading ? "Uploading..." : "Click to change image"}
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
                      Click to upload banner image
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      JPG, PNG, WEBP • Recommended: 1200×400px • Max 5 MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={loading}
            />
          </div>

          {/* ── Footer ── */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
            <button
              onClick={handleCancel}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!previewUrl || loading}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors flex items-center gap-2 ${
                previewUrl && !loading
                  ? "bg-[#E8431A] hover:bg-[#D03B15] shadow-sm"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Uploading..." : "Upload Banner"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddBanner;

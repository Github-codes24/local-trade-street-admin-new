import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  updateGalleryThunk,
  resetGalleryState,
} from "../../redux/slice/vendor/editGallerySlice";

const EditGallery = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, photoId } = useParams();
  const dispatch = useDispatch();

  const { loading, success, error } = useSelector(
    (state) => state.updateGallery,
  );

  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  // ✅ Autofill Logic: Original UI layout intact
  useEffect(() => {
    const existingImageUrl = location.state?.currentImage;

    if (existingImageUrl) {
      setPreviewUrl(existingImageUrl);
      setFileName("current_gallery_image.png");

      const fillExistingFile = async () => {
        try {
          const response = await fetch(existingImageUrl);
          const blob = await response.blob();
          const file = new File([blob], "existing_image.png", {
            type: blob.type,
          });
          setSelectedFile(file);
        } catch (err) {
          console.error("Image loading error:", err);
        }
      };
      fillExistingFile();
    }
  }, [location.state]);

  useEffect(() => {
    if (success) {
      dispatch(resetGalleryState());
      navigate(`/vendor/${id}/gallery`);
    }
  }, [success, dispatch, navigate, id]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB.");
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append("image", selectedFile);
    dispatch(updateGalleryThunk({ photoId, formData }));
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <div className="w-full px-6 py-6">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate(`/vendor/${id}/gallery`)}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all shadow-sm"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Edit Gallery
          </h1>
        </div>

        <hr className="border-t border-slate-200 mt-3 mb-5" />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Upload Gallery Image
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Current Gallery Photo ID: {photoId}
            </p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div
              onClick={() => !loading && fileInputRef.current.click()}
              className={`w-full rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center py-12 px-6 ${
                loading
                  ? "bg-slate-50 border-slate-200"
                  : "border-slate-300 bg-white hover:border-[#E8431A] hover:bg-orange-50"
              }`}
              style={{ minHeight: 180 }}
            >
              {previewUrl ? (
                <div className="flex flex-col items-center gap-3 w-full">
                  <img
                    src={previewUrl}
                    alt="preview"
                    crossOrigin="anonymous"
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
                  <ImageIcon size={52} className="text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600">
                    Click to upload image
                  </p>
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
              onClick={() => navigate(`/vendor/${id}/gallery`)}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!selectedFile || loading}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all flex items-center gap-2 ${
                selectedFile && !loading
                  ? "bg-[#E8431A] hover:bg-[#D03B15] shadow-sm"
                  : "bg-slate-300 cursor-not-allowed"
              }`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Updating..." : "Update Gallery"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditGallery;

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  CircleChevronLeft,
  CircleChevronRight,
  Loader2,
  AlertTriangle,
  ZoomIn,
  CheckSquare,
  Square,
  ImageIcon,
  Sparkles,
} from "lucide-react";
import { fetchVendorGallery } from "../../redux/slice/vendor/getGallerySlice";
import {
  deleteGalleryPhoto,
  deleteMultipleGalleryPhotos,
  resetDeleteState,
} from "../../redux/slice/vendor/deleteGallerySlice";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";

const LoaderSpinner = () => (
  <div className="flex flex-col justify-center items-center py-20 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
    <p className="text-slate-500 text-sm mt-4 font-medium">Loading Gallery Photos...</p>
  </div>
);

const VendorGallery = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  // Redux States
  const { gallery = [], loading, error: fetchError } = useSelector((state) => state.viewGallery || {});
  const { loading: isDeleting, success: deleteSuccess } = useSelector(
    (state) => state.deleteGallery || {}
  );

  // Local States
  const [entriesPerPage] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);

  // Single delete modal state
  const [showSingleModal, setShowSingleModal] = useState(false);
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);

  // Bulk delete state & modal
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Full-size image preview modal state
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    imageUrl: null,
    title: "",
    subtitle: "",
  });

  // Fetch Gallery Data
  useEffect(() => {
    if (id) dispatch(fetchVendorGallery(id));
  }, [dispatch, id]);

  // Re-fetch after successful delete
  useEffect(() => {
    if (deleteSuccess) {
      dispatch(fetchVendorGallery(id));
      dispatch(resetDeleteState());
      setShowSingleModal(false);
      setShowBulkModal(false);
      setSelectedPhotoId(null);
      setSelectedIds([]);
    }
  }, [deleteSuccess, dispatch, id]);

  // Clear selections on page change
  useEffect(() => {
    setSelectedIds([]);
  }, [currentPage]);

  // Pagination Logic
  const galleryList = Array.isArray(gallery) ? gallery : [];
  const totalEntries = galleryList.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / entriesPerPage));
  const startIdx = (currentPage - 1) * entriesPerPage;
  const endIdx = Math.min(startIdx + entriesPerPage, totalEntries);
  const visibleGallery = galleryList.slice(startIdx, endIdx);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  // Multi-select handlers
  const isAllSelected =
    visibleGallery.length > 0 &&
    visibleGallery.every((item) => selectedIds.includes(item._id));

  const handleSelectAll = () => {
    if (isAllSelected) {
      const visibleIdSet = new Set(visibleGallery.map((item) => item._id));
      setSelectedIds((prev) => prev.filter((photoId) => !visibleIdSet.has(photoId)));
    } else {
      const newIds = visibleGallery.map((item) => item._id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...newIds])));
    }
  };

  const handleSelectOne = (e, photoId) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId]
    );
  };

  // Open Preview Modal
  const handleOpenPreview = (photo, index) => {
    setPreviewModal({
      isOpen: true,
      imageUrl: photo.image,
      title: `Gallery Photo #${startIdx + index + 1}`,
      subtitle: photo.EntityType ? `Type: ${photo.EntityType}` : "Vendor Photo Gallery",
    });
  };

  // Single Delete handlers
  const openSingleDeleteModal = (photoId) => {
    setSelectedPhotoId(photoId);
    setShowSingleModal(true);
  };

  const confirmSingleDelete = () => {
    if (selectedPhotoId) {
      dispatch(deleteGalleryPhoto(selectedPhotoId));
    }
  };

  // Bulk Delete handlers
  const openBulkDeleteModal = () => {
    if (selectedIds.length === 0) return;
    setShowBulkModal(true);
  };

  const confirmBulkDelete = () => {
    if (selectedIds.length > 0) {
      dispatch(deleteMultipleGalleryPhotos(selectedIds));
    }
  };

  return (
    <div className="bg-slate-50/60 min-h-screen font-sans">
      <div className="w-full px-6 py-6 max-w-7xl mx-auto space-y-6">
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/vendor/${id}`)}
              className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#E8431A] hover:bg-orange-50 hover:border-orange-200 transition-all shadow-xs"
              title="Back to Vendor Profile"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  Service Provider Gallery
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {totalEntries} Photos
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage, preview, and organize vendor portfolio photos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dynamic Delete Selected Button */}
            {selectedIds.length > 0 && (
              <button
                onClick={openBulkDeleteModal}
                disabled={isDeleting}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition-all active:scale-95 animate-fadeIn"
              >
                <Trash2 size={16} />
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
            )}

            <button
              onClick={() => navigate(`/vendor/${id}/gallery/add`)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] shadow-xs transition-all active:scale-95"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Add Photo</span>
            </button>
          </div>
        </div>

        {/* ── Selection & Filter Toolbar ── */}
        {totalEntries > 0 && (
          <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-slate-200 shadow-xs">
            <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-700 select-none">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={handleSelectAll}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-orange-200 cursor-pointer accent-emerald-600"
              />
              <span>Select All on this page</span>
              {selectedIds.length > 0 && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {selectedIds.length} selected
                </span>
              )}
            </label>

            <span className="text-xs font-semibold text-slate-400">
              Showing {startIdx + 1}–{endIdx} of {totalEntries} photos
            </span>
          </div>
        )}

        {/* ── Gallery Content: Cards Grid ── */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12">
            <LoaderSpinner />
          </div>
        ) : fetchError ? (
          <div className="bg-white rounded-2xl border border-red-200 p-12 text-center flex flex-col items-center justify-center gap-3">
            <p role="alert" className="text-sm font-semibold text-red-600">{fetchError}</p>
            <button
              type="button"
              onClick={() => id && dispatch(fetchVendorGallery(id))}
              className="rounded-xl bg-[#E8431A] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : visibleGallery.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center space-y-3 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-1">
              <ImageIcon size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Gallery Photos Found</h3>
            <p className="text-sm text-slate-400 max-w-md">
              This vendor does not have any gallery photos yet. Add their storefront, work samples, or service photos to showcase here.
            </p>
            <button
              onClick={() => navigate(`/vendor/${id}/gallery/add`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-all shadow-xs mt-2"
            >
              <Plus size={16} strokeWidth={2.5} /> Add First Photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {visibleGallery.map((photo, index) => {
              const isSelected = selectedIds.includes(photo._id);
              const photoNumber = startIdx + index + 1;

              return (
                <div
                  key={photo._id}
                  className={`group relative bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md flex flex-col ${
                    isSelected
                      ? "border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50/10"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {/* Image container with hover overlay & preview click */}
                  <div
                    onClick={() => handleOpenPreview(photo, index)}
                    className="relative w-full aspect-square bg-slate-100 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={photo.image}
                      alt={`Gallery #${photoNumber}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Checkbox overlay (top-left) */}
                    <div
                      onClick={(e) => handleSelectOne(e, photo._id)}
                      className="absolute top-2 left-2 z-10"
                    >
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all shadow-xs cursor-pointer ${
                          isSelected
                            ? "bg-[#E8431A] text-white"
                            : "bg-black/40 hover:bg-black/60 text-white backdrop-blur-xs border border-white/20"
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare size={14} className="stroke-[2.5]" />
                        ) : (
                          <Square size={14} className="stroke-[2]" />
                        )}
                      </div>
                    </div>

                    {/* Photo number pill (top-right) */}
                    <div className="absolute top-2 right-2 z-10">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/50 text-white backdrop-blur-xs border border-white/10 shadow-xs">
                        #{photoNumber}
                      </span>
                    </div>

                    {/* Hover Zoom Overlay */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 text-slate-800 text-xs font-bold shadow-md backdrop-blur-xs">
                        <ZoomIn size={14} /> Full View
                      </span>
                    </div>
                  </div>

                  {/* Card Footer Bar */}
                  <div className="p-2.5 flex items-center justify-between border-t border-slate-100 bg-white">
                    <span className="text-[11px] font-bold text-slate-500 truncate max-w-[80px]">
                      {photo.EntityType || "Photo"}
                    </span>

                    <div className="flex items-center gap-1">
                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/vendor/${id}/gallery/edit/${photo._id}`, {
                            state: { currentImage: photo.image },
                          });
                        }}
                        title="Edit Photo"
                        className="w-7 h-7 rounded-lg text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 flex items-center justify-center transition-colors"
                      >
                        <Edit size={14} />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSingleDeleteModal(photo._id);
                        }}
                        title="Delete Photo"
                        className="w-7 h-7 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Pagination Footer ── */}
        {!loading && totalEntries > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-emerald-700">
              Showing {startIdx + 1} to {endIdx} of {totalEntries} Entries
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={!canPrev}
                className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Previous Page"
              >
                <CircleChevronLeft size={18} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                    currentPage === page
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={!canNext}
                className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Next Page"
              >
                <CircleChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Single Delete Confirmation Modal ── */}
      {showSingleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 transform transition-all text-center">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Delete Gallery Photo?
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to delete this photo from the vendor's gallery? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowSingleModal(false);
                  setSelectedPhotoId(null);
                }}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSingleDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Delete Confirmation Modal ── */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 transform transition-all text-center">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Delete {selectedIds.length} Selected Photos?
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to permanently delete these {selectedIds.length} photos from this vendor's gallery?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowBulkModal(false)}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmBulkDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  `Delete (${selectedIds.length})`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Image Preview Full-size Modal ── */}
      <ImagePreviewModal
        isOpen={previewModal.isOpen}
        onClose={() => setPreviewModal((prev) => ({ ...prev, isOpen: false }))}
        imageUrl={previewModal.imageUrl}
        title={previewModal.title}
        subtitle={previewModal.subtitle}
      />
    </div>
  );
};

export default VendorGallery;

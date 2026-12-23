import React, { useEffect, useState } from "react";
import { X, ExternalLink, Download, ZoomIn, ZoomOut, RotateCw } from "lucide-react";

export default function ImagePreviewModal({
  isOpen,
  onClose,
  imageUrl,
  title = "Profile Photo",
  subtitle = "Full Size Preview",
}) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Reset transforms whenever opened or image changes
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
      setIsLoading(true);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, imageUrl]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.25, 4));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.25, 0.5));
  const handleWheelZoom = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setScale((s) => Math.min(s + 0.2, 4));
    } else {
      setScale((s) => Math.max(s - 0.2, 0.5));
    }
  };
  const handleDoubleClickZoom = (e) => {
    e.stopPropagation();
    setScale((s) => (s > 1 ? 1 : 2));
  };
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleReset = () => {
    setScale(1);
    setRotation(0);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      const cleanName = (title || "service-provider-profile")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-");
      a.download = `${cleanName}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-between p-3 sm:p-6 bg-black/90 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* ── Top Bar ── */}
      <div
        className="w-full max-w-5xl flex items-center justify-between gap-3 text-white bg-slate-900/80 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 shadow-2xl z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white truncate leading-tight">
            {title}
          </h3>
          <p className="text-xs text-slate-400 truncate mt-0.5">{subtitle}</p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Zoom Out */}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            title="Zoom Out"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all cursor-pointer"
          >
            <ZoomOut size={16} />
          </button>

          {/* Zoom Level Reset Button */}
          <button
            type="button"
            onClick={handleReset}
            title="Reset Zoom & Rotation"
            className="px-2.5 h-8 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-semibold text-white transition-all cursor-pointer"
          >
            {Math.round(scale * 100)}%
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= 4}
            title="Zoom In"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all cursor-pointer"
          >
            <ZoomIn size={16} />
          </button>

          {/* Rotate */}
          <button
            type="button"
            onClick={handleRotate}
            title="Rotate 90°"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white transition-all cursor-pointer"
          >
            <RotateCw size={16} />
          </button>

          {/* Open Original */}
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open original image in new tab"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white transition-all"
          >
            <ExternalLink size={16} />
          </a>

          {/* Download */}
          <button
            type="button"
            onClick={handleDownload}
            title="Download image"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-lg shadow-emerald-900/50 transition-all cursor-pointer"
          >
            <Download size={16} />
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            title="Close (Esc)"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-rose-600/80 active:scale-95 text-white transition-all cursor-pointer ml-1"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* ── Centered Image Canvas ── */}
      <div
        className="flex-1 w-full flex items-center justify-center overflow-hidden my-3 sm:my-4 relative select-none"
        onWheel={handleWheelZoom}
        onClick={(e) => {
          // If clicking on image viewport background, close
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        <img
          src={imageUrl}
          alt={title}
          onLoad={() => setIsLoading(false)}
          onError={() => setIsLoading(false)}
          onDoubleClick={handleDoubleClickZoom}
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg)`,
            transition: "transform 0.2s ease-out",
          }}
          className={`max-h-[75vh] sm:max-h-[80vh] max-w-[92vw] sm:max-w-[85vw] object-contain rounded-2xl shadow-2xl cursor-grab active:cursor-grabbing border border-white/15 bg-slate-950/40 ${
            isLoading ? "opacity-0" : "opacity-100"
          }`}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* ── Bottom Helper Bar ── */}
      <div
        className="text-[11px] sm:text-xs text-slate-400 bg-slate-900/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        Click backdrop or press <kbd className="px-1.5 py-0.5 bg-white/15 rounded text-white font-mono text-[10px]">ESC</kbd> to close • Use zoom controls to inspect details
      </div>
    </div>
  );
}

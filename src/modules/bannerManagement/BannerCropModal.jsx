import React, { useState, useRef, useEffect } from "react";
import { Crop, X, Check, RotateCcw } from "lucide-react";

const DEFAULT_CROP = { x: 0, y: 0, w: 100, h: 100 };

export default function BannerCropModal({
  isOpen,
  imageSrc,
  onClose,
  onCropComplete,
}) {
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const [dragMode, setDragMode] = useState(null);
  const dragStartRef = useRef({ clientX: 0, clientY: 0, crop: DEFAULT_CROP });
  const imgRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setCrop(DEFAULT_CROP);
      setDragMode(null);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen || !imageSrc) return null;

  const startDrag = (e, mode) => {
    e.preventDefault();
    e.stopPropagation();
    setDragMode(mode);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      crop: { ...crop },
    };
  };

  const handleMouseMove = (e) => {
    if (!dragMode || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dx = ((e.clientX - dragStartRef.current.clientX) / rect.width) * 100;
    const dy = ((e.clientY - dragStartRef.current.clientY) / rect.height) * 100;
    const start = dragStartRef.current.crop;
    const minSize = 10;

    let { x, y, w, h } = start;

    if (dragMode === "move") {
      x = Math.max(0, Math.min(100 - w, start.x + dx));
      y = Math.max(0, Math.min(100 - h, start.y + dy));
    } else {
      if (dragMode.includes("w")) {
        const newX = Math.max(0, Math.min(start.x + start.w - minSize, start.x + dx));
        w = start.w + (start.x - newX);
        x = newX;
      }
      if (dragMode.includes("e")) {
        w = Math.max(minSize, Math.min(100 - start.x, start.w + dx));
      }
      if (dragMode.includes("n")) {
        const newY = Math.max(0, Math.min(start.y + start.h - minSize, start.y + dy));
        h = start.h + (start.y - newY);
        y = newY;
      }
      if (dragMode.includes("s")) {
        h = Math.max(minSize, Math.min(100 - start.y, start.h + dy));
      }
    }

    setCrop({ x, y, w, h });
  };

  const handleMouseUp = () => setDragMode(null);

  const handleCrop = () => {
    const img = imgRef.current;
    if (!img) return;

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    if (!natW || !natH) return;

    const sx = Math.round((crop.x / 100) * natW);
    const sy = Math.round((crop.y / 100) * natH);
    const sw = Math.max(1, Math.round((crop.w / 100) * natW));
    const sh = Math.max(1, Math.round((crop.h / 100) * natH));

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `banner-cropped-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        const previewUrl = URL.createObjectURL(file);
        onCropComplete?.(file, previewUrl);
        onClose?.();
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crop size={18} className="text-[#E8431A]" />
            <div>
              <h3 className="text-sm font-bold text-gray-900">Crop Banner Image</h3>
              <p className="text-[11px] text-gray-500">
                Drag any edge or corner to resize crop area from all 4 sides
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 bg-slate-900 flex items-center justify-center select-none">
          <div ref={wrapperRef} className="relative inline-block max-w-full max-h-[60vh] overflow-hidden">
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              className="max-w-full max-h-[60vh] block select-none pointer-events-none"
            />
            <div
              onMouseDown={(e) => startDrag(e, "move")}
              style={{
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.w}%`,
                height: `${crop.h}%`,
                boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.55)",
              }}
              className="absolute border-2 border-white cursor-move"
            >
              <div onMouseDown={(e) => startDrag(e, "n")} className="absolute -top-1.5 left-2 right-2 h-3 cursor-ns-resize flex items-center justify-center">
                <span className="w-8 h-1 bg-white rounded-full shadow" />
              </div>
              <div onMouseDown={(e) => startDrag(e, "s")} className="absolute -bottom-1.5 left-2 right-2 h-3 cursor-ns-resize flex items-center justify-center">
                <span className="w-8 h-1 bg-white rounded-full shadow" />
              </div>
              <div onMouseDown={(e) => startDrag(e, "w")} className="absolute top-2 bottom-2 -left-1.5 w-3 cursor-ew-resize flex items-center justify-center">
                <span className="w-1 h-8 bg-white rounded-full shadow" />
              </div>
              <div onMouseDown={(e) => startDrag(e, "e")} className="absolute top-2 bottom-2 -right-1.5 w-3 cursor-ew-resize flex items-center justify-center">
                <span className="w-1 h-8 bg-white rounded-full shadow" />
              </div>
              <div onMouseDown={(e) => startDrag(e, "nw")} className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-white border border-slate-700 rounded-sm cursor-nwse-resize" />
              <div onMouseDown={(e) => startDrag(e, "ne")} className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-white border border-slate-700 rounded-sm cursor-nesw-resize" />
              <div onMouseDown={(e) => startDrag(e, "sw")} className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-white border border-slate-700 rounded-sm cursor-nesw-resize" />
              <div onMouseDown={(e) => startDrag(e, "se")} className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-white border border-slate-700 rounded-sm cursor-nwse-resize" />
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-white border-t border-gray-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setCrop(DEFAULT_CROP)}
            className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCrop}
            className="px-4 py-2 rounded-xl bg-[#E8431A] hover:bg-[#0b8555] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}

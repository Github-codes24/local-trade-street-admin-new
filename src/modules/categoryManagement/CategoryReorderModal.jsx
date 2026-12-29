import React, { useState, useEffect, useCallback } from "react";
import { ArrowUp, ArrowDown, GripVertical, X, Check, ListOrdered } from "lucide-react";
import { toast } from "react-toastify";
import {
  getCategories,
  reorderCategories,
} from "../../services/categoryService";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableCategoryRow({ cat, idx, total, onMove, isRecentlyMoved }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cat._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-cat-id={cat._id}
      className={`flex items-center justify-between gap-3 p-3 rounded-xl border select-none transition-colors duration-200 ${
        isDragging
          ? "bg-orange-50 border-2 border-dashed border-[#E8431A] shadow-xl scale-[1.02]"
          : isRecentlyMoved
          ? "bg-emerald-50/70 border-[#E8431A] ring-2 ring-[#E8431A]/30 shadow-sm"
          : "bg-white border-gray-200 hover:border-emerald-300"
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex items-center gap-3 min-w-0 flex-1 cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={16} className="text-gray-400 shrink-0" />
        <span className="w-7 h-7 rounded-full bg-emerald-50 text-[#E8431A] text-xs font-black flex items-center justify-center shrink-0">
          {idx + 1}
        </span>
        <span className="text-sm font-semibold text-gray-800 truncate">
          {cat.name}
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => onMove(idx, idx - 1)}
          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          title="Move Up"
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          disabled={idx === total - 1}
          onClick={() => onMove(idx, idx + 1)}
          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          title="Move Down"
        >
          <ArrowDown size={14} />
        </button>
      </div>
    </div>
  );
}

export default function CategoryReorderModal({
  isOpen,
  onClose,
  categories = [],
  onSaved,
}) {
  const [list, setList] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [lastMovedId, setLastMovedId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const loadAllCategories = useCallback(async () => {
    setLoadingList(true);
    setLoadError("");
    try {
      const res = await getCategories({ page: 1, limit: 1000 });
      const all = res?.data || res?.categories || [];
      setList(Array.isArray(all) ? [...all] : []);
      setHasChanges(false);
    } catch (err) {
      setLoadError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load categories for reordering"
      );
      setList(Array.isArray(categories) ? [...categories] : []);
      setHasChanges(false);
    } finally {
      setLoadingList(false);
    }
  }, [categories]);

  useEffect(() => {
    if (!isOpen) return;
    setList(Array.isArray(categories) ? [...categories] : []);
    setHasChanges(false);
    loadAllCategories();
  }, [isOpen, loadAllCategories]);

  if (!isOpen) return null;

  const moveItem = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const moved = list[fromIdx];
    setList((prev) => arrayMove(prev, fromIdx, toIdx));
    setHasChanges(true);
    if (moved?._id) {
      setLastMovedId(moved._id);
      setTimeout(() => {
        document
          .querySelector(`[data-cat-id="${moved._id}"]`)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }, 50);
      setTimeout(() => setLastMovedId(null), 700);
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = list.findIndex((c) => c._id === active.id);
    const newIndex = list.findIndex((c) => c._id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      moveItem(oldIndex, newIndex);
    }
  };

  const handleSave = async () => {
    if (saving || list.length === 0) return;
    try {
      setSaving(true);
      const orders = list.map((cat, idx) => ({
        _id: cat._id,
        order: idx + 1,
      }));
      const res = await reorderCategories(orders);
      if (res?.success !== false) {
        toast.success("Category sequence updated!");
        setHasChanges(false);
        onClose?.();
        try {
          onSaved?.();
        } catch {
          // ignore callback errors
        }
      } else {
        toast.error(res?.message || "Failed to update sequence");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to update sequence"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-[#E8431A]">
              <ListOrdered size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Reorder Category Sequence
              </h3>
              <p className="text-[11px] text-gray-500">
                Drag rows smoothly or use Up/Down arrows to set 1st, 2nd, 3rd... order
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (hasChanges) {
                setShowDiscardConfirm(true);
                return;
              }
              onClose?.();
            }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2 flex-1 bg-slate-50/60">
          {loadError && (
            <div className="p-3 rounded-xl border border-red-200 bg-red-50 text-xs text-red-700 flex items-center justify-between gap-2">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={loadAllCategories}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}
          {loadingList && list.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">
              Loading categories...
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={list.map((c) => c._id)}
                strategy={verticalListSortingStrategy}
              >
                {list.map((cat, idx) => (
                  <SortableCategoryRow
                    key={cat._id}
                    cat={cat}
                    idx={idx}
                    total={list.length}
                    onMove={moveItem}
                    isRecentlyMoved={lastMovedId === cat._id}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>

        {showDiscardConfirm && (
          <div className="px-5 py-3 bg-amber-50 border-t border-amber-200 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-amber-900">
              Are you sure? Unsaved sequence changes will be lost.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(false)}
                className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDiscardConfirm(false);
                  setHasChanges(false);
                  onClose?.();
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        <div className="px-5 py-3.5 border-t border-gray-100 bg-white flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (hasChanges) {
                setShowDiscardConfirm(true);
                return;
              }
              onClose?.();
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || loadingList || list.length === 0}
            onClick={handleSave}
            className={`px-4 py-2 rounded-xl bg-[#E8431A] hover:bg-[#D03B15] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 ${
              hasChanges ? "animate-pulse ring-2 ring-[#E8431A]/40 shadow-md" : ""
            }`}
          >
            <Check size={14} />
            <span>{saving ? "Saving..." : "Save Sequence"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

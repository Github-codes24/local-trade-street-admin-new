import React, { useMemo, useState, useEffect } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getPaginationRowModel,
} from "@tanstack/react-table";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Edit,
  BookOpen,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllPlans,
  deletePlan,
  togglePlanStatus,
} from "../../redux/slice/subscription/getAllPlanSlice";
import { fetchPlanCategories } from "../../redux/slice/subscription/planCategorySlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import PlanRulesGuide from "./PlanRulesGuide";

const formatCategoryName = (cat) => {
  if (!cat) return "";
  return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
};

const subCategoryLabelMap = {
  PRIME: "Membership",
  DYNAMIC: "Silver",
  SILVER: "Silver",
  GOLD: "Gold",
  DIAMOND: "Diamond",
  MEMBERSHIP: "Membership",
};

const formatSubCategoryLabel = (sub) => {
  if (!sub) return "";
  const key = String(sub).toUpperCase();
  return subCategoryLabelMap[key] || sub;
};

const SubscriptionManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const {
    plans = [],
    loading,
    error,
    deleteLoading,
  } = useSelector((state) => state.getPlans ?? {});
  const { categories = [] } = useSelector((state) => state.planCategory ?? {});

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showGuide, setShowGuide] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewImage(null);
      }
    };
    if (previewImage) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewImage]);

  useEffect(() => {
    dispatch(getAllPlans());
    dispatch(fetchPlanCategories());
  }, [dispatch, location.key]);

  const handleDeleteClick = (plan) => {
    setSelectedPlan(plan);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPlan || deleteLoading) return;
    await dispatch(deletePlan(selectedPlan._id));
    setShowDeleteModal(false);
    setSelectedPlan(null);
  };

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((plan) => {
      const categoryText = (plan.category || "").toLowerCase();
      const subCategoryRaw = (plan.subCategory || "").toLowerCase();
      const subCategoryFormatted = formatSubCategoryLabel(plan.subCategory).toLowerCase();
      const fullName = `${categoryText} ${subCategoryFormatted}`.toLowerCase();
      const planName = (plan.name || plan.title || plan.planName || "").toLowerCase();
      const desc = (plan.description || "").toLowerCase();
      const prices = (plan.durations || []).map((d) => String(d?.price ?? "")).join(" ");
      const combined = `${categoryText} ${subCategoryRaw} ${subCategoryFormatted} ${fullName} ${planName} ${desc} ${prices}`;

      const matchesSearch =
        !q ||
        combined.includes(q) ||
        q.split(/\s+/).every((token) => combined.includes(token));

      const matchesCategory = selectedCategory
        ? (plan.category || "").toLowerCase() === selectedCategory.toLowerCase()
        : true;
      return matchesSearch && matchesCategory;
    });
  }, [plans, search, selectedCategory]);

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        id: "srNo",
        size: 55,
        cell: (info) =>
          info.table.getState().pagination.pageIndex *
            info.table.getState().pagination.pageSize +
          info.row.index +
          1,
      },
      {
        header: "Banner",
        id: "image",
        size: 70,
        cell: ({ row }) => {
          const plan = row.original;
          const imgUrl = plan.image;
          if (!imgUrl) {
            return (
              <div
                className="w-10 h-10 rounded-lg bg-gray-150/70 border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 select-none"
                title="No banner uploaded"
              >
                <ImageIcon size={14} className="text-gray-400" />
                <span className="text-[8px] font-semibold text-gray-400 mt-0.5">No Img</span>
              </div>
            );
          }
          return (
            <button
              type="button"
              onClick={() =>
                setPreviewImage({
                  url: imgUrl,
                  title: plan.name || plan.subCategory || "Plan Banner",
                  category: plan.category,
                })
              }
              className="group relative w-11 h-11 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 hover:ring-2 hover:ring-emerald-500 hover:shadow-md transition cursor-pointer flex items-center justify-center shrink-0"
              title="Click to view large image"
            >
              <img
                src={imgUrl}
                alt={plan.name || "Plan banner"}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Eye size={14} className="text-white drop-shadow" />
              </div>
            </button>
          );
        },
      },
      {
        header: "Plan Name",
        accessorKey: "name",
        size: 180,
        cell: ({ row }) => {
          const plan = row.original;
          const name = plan.name || plan.subCategory || "Plan";
          return (
            <div className="flex flex-col gap-1 items-start">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-extrabold text-gray-900 text-sm">{name}</span>
                {plan.isTrial && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Free Trial ({plan.trialDays || 7}d)
                  </span>
                )}
                {plan.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                    {plan.badge}
                  </span>
                )}
              </div>
              {plan.tagline && (
                <span className="text-xs text-gray-500 truncate max-w-[200px]">
                  {plan.tagline}
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Duration(s)",
        accessorKey: "durations",
        size: 130,
        cell: ({ row }) => {
          const plan = row.original;
          if (plan.isTrial) {
            return (
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                {plan.trialDays || 7} Days Trial
              </span>
            );
          }
          const durations = plan.durations || [];
          if (durations.length === 0) return <span className="text-gray-400 text-xs">N/A</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {durations.map((d, i) => {
                const label = d?.label || (d?.duration >= 30 ? `${Math.round(d.duration / 30)}M` : `${d.duration}d`);
                return (
                  <span key={i} className="px-2 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                    {label}
                  </span>
                );
              })}
            </div>
          );
        },
      },
      {
        header: "Pricing",
        id: "pricing",
        size: 150,
        cell: ({ row }) => {
          const plan = row.original;
          if (plan.isTrial) {
            return <span className="text-sm font-black text-emerald-600">₹0 (Free)</span>;
          }
          const durations = plan.durations || [];
          if (durations.length === 0) return <span className="text-gray-400 text-xs">N/A</span>;
          return (
            <div className="flex flex-col gap-1">
              {durations.slice(0, 2).map((d, i) => (
                <div key={i} className="text-xs flex items-baseline gap-1.5 whitespace-nowrap">
                  <span className="font-extrabold text-gray-900">₹{d.price}</span>
                  {d.originalPrice > d.price && (
                    <span className="text-gray-400 line-through text-[11px]">₹{d.originalPrice}</span>
                  )}
                  {d.discountPercentage > 0 && (
                    <span className="text-[10px] text-red-600 font-bold bg-red-50 px-1 rounded">
                      {d.discountPercentage}% OFF
                    </span>
                  )}
                </div>
              ))}
              {durations.length > 2 && (
                <span className="text-[10px] text-gray-400">+{durations.length - 2} more</span>
              )}
            </div>
          );
        },
      },
      {
        header: "Limits & Badges",
        id: "limits",
        size: 160,
        cell: ({ row }) => {
          const plan = row.original;
          const limits = plan.limits || {};
          const toggles = plan.featuresToggles || {};
          return (
            <div className="flex flex-wrap gap-1 text-[11px]">
              <span className="px-1.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-gray-700 font-medium">
                🎯 {limits.isLeadsUnlimited ? "Unltd Leads" : `${limits.leadsLimit ?? 50} Leads`}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-gray-700 font-medium">
                🏢 {limits.isListingsUnlimited ? "Unltd List" : `${limits.maxListings ?? 1} List`}
              </span>
              {toggles.verifiedBadge !== false && (
                <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                  ✓ Verified
                </span>
              )}
              {toggles.topBadge && (
                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  ★ Top
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Status",
        id: "status",
        size: 110,
        cell: ({ row }) => {
          const plan = row.original;
          const isActive = plan.status !== "inactive";
          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={togglingId === plan._id}
                onClick={async () => {
                  if (togglingId) return;
                  setTogglingId(plan._id);
                  try {
                    await dispatch(
                      togglePlanStatus({
                        id: plan._id,
                        status: isActive ? "inactive" : "active",
                      })
                    );
                  } finally {
                    setTogglingId(null);
                  }
                }}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isActive ? "bg-emerald-600" : "bg-gray-300"
                }`}
                title="Toggle Active / Inactive"
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    isActive ? "translate-x-4" : "translate-x-1"
                  }`}
                />
              </button>
              <span
                className={`text-xs font-bold ${
                  isActive ? "text-emerald-700" : "text-gray-400"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
          );
        },
      },
      {
        header: "Actions",
        id: "actions",
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-1">
            <button
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#007AFF]"
              onClick={() =>
                navigate(`/subscription/view-subscriptions/${row.original._id}`)
              }
              title="View Plan"
            >
              <Eye size={18} />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#00CFFF]"
              onClick={() =>
                navigate(`/subscription/edit-subscriptions/${row.original._id}`)
              }
              title="Edit Plan"
            >
              <Edit size={18} />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-full hover:bg-red-50 text-red-500"
              onClick={() => handleDeleteClick(row.original)}
              title="Delete Plan"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ),
      },
    ],
    [navigate, dispatch, togglingId]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: false,
  });

  useEffect(() => {
    const totalRows = table.getFilteredRowModel().rows.length;
    const maxPage = Math.ceil(totalRows / pagination.pageSize) - 1;
    if (pagination.pageIndex > 0 && pagination.pageIndex > maxPage) {
      setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, maxPage) }));
    }
  }, [plans, pagination.pageIndex, pagination.pageSize, table]);

  const totalPages = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex;

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 0; i < totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 2) {
        pages.push(0, 1, 2, 3, "...", totalPages - 1);
      } else if (currentPage >= totalPages - 3) {
        pages.push(
          0,
          "...",
          totalPages - 4,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
        );
      } else {
        pages.push(
          0,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages - 1,
        );
      }
    }
    return pages;
  };

  return (
    <div className="p-6 bg-white rounded-lg min-h-screen font-sans relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Subscription Management
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            सर्विस प्रोवाइडर (Service Provider) के लिए डायनामिक प्लान्स बनाएं और मैनेज करें।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-orange-200 bg-orange-50 hover:bg-orange-100 text-[#E23E08] transition cursor-pointer shrink-0 shadow-xs"
        >
          <BookOpen size={16} />
          <span>{showGuide ? "गाइड छुपाएं (Hide Guide)" : "📖 प्लान नियम व गाइड (Rules & Guide)"}</span>
        </button>
      </div>

      <hr className="border border-gray-200 mt-5 mb-5" />

      {/* Expandable Guide Section */}
      {showGuide && (
        <div className="mb-6 animate-fadeIn">
          <PlanRulesGuide defaultOpen={true} />
        </div>
      )}

      <div className="flex justify-between items-center mb-6 gap-4">
        <div className="relative w-64">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500"
            size={18}
          />
          <input
            type="text"
            aria-label="Search subscription plans"
            placeholder="Enter plan name,Enter price"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-4">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 bg-gray-50/30"
          >
            <option value="">All Categories</option>
            {categories.map((cat, index) => (
              <option key={index} value={cat}>
                {formatCategoryName(cat)}
              </option>
            ))}
          </select>

          <button
            onClick={() => navigate("/subscription/add-subscriptions")}
            className="flex items-center cursor-pointer gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-6 py-2.5 rounded-lg shadow-sm"
          >
            <Plus size={20} />
            <span>Add Plan</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm min-h-[400px] bg-white">
        <table className="w-full text-center border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-gray-100 border-b border-gray-100"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-4 text-center text-sm font-semibold text-gray-900"
                    style={{
                      width:
                        header.getSize() !== 150 ? header.getSize() : "auto",
                    }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="relative">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <div className="flex justify-center">
                    <LoaderSpinner />
                  </div>
                </td>
              </tr>
            ) : error && plans.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-16 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => dispatch(getAllPlans())}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-10 text-center text-gray-500 text-sm"
                >
                  No plans found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 hover:bg-gray-50/50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 py-3 text-sm align-middle"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex justify-between items-center">
        <p className="text-sm text-green-600 font-medium">
          Showing{" "}
          {filteredData.length > 0 ? currentPage * pagination.pageSize + 1 : 0}{" "}
          to{" "}
          {Math.min(
            (currentPage + 1) * pagination.pageSize,
            filteredData.length,
          )}{" "}
          of {filteredData.length} Entries
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50"
          >
            <ChevronLeft size={18} />
          </button>

          {getPageNumbers().map((page, idx) =>
            page === "..." ? (
              <span key={`dots-${idx}`} className="px-1 text-gray-400 text-sm">
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => table.setPageIndex(page)}
                style={
                  currentPage === page
                    ? {
                        backgroundColor: "#1E293B",
                        color: "#fff",
                        borderColor: "#1E293B",
                      }
                    : {}
                }
                className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium border transition-all
        ${
          currentPage === page
            ? "text-white"
            : "border-gray-200 text-gray-600 hover:bg-gray-50"
        }`}
              >
                {page + 1}
              </button>
            ),
          )}

          <button
            type="button"
            aria-label="Next page"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[360px] flex flex-col gap-4">
            <h2 className="text-lg font-bold text-gray-800">Delete Plan</h2>
            <p className="text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-800">
                {formatSubCategoryLabel(selectedPlan?.subCategory)}
              </span>
              ?
            </p>
            <div className="flex justify-end gap-3 mt-2">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setShowDeleteModal(false)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click-to-enlarge Image Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <ImageIcon size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-gray-900 leading-tight">
                    {previewImage.title || "Plan Banner Image"}
                  </h3>
                  {previewImage.category && (
                    <span className="text-[11px] text-gray-500 font-medium">
                      Category: {formatCategoryName(previewImage.category)}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition cursor-pointer"
                title="Close (Esc)"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Image Body */}
            <div className="p-4 sm:p-6 bg-gray-900/5 flex items-center justify-center min-h-[250px] max-h-[70vh] overflow-auto">
              <img
                src={previewImage.url}
                alt={previewImage.title || "Plan Banner Large"}
                className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl shadow-md border border-gray-200 bg-white"
              />
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-gray-150 bg-white flex items-center justify-between text-xs text-gray-500">
              <span>बाहर क्लिक करें या Esc दबाएं बंद करने के लिए</span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white font-bold transition cursor-pointer shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;

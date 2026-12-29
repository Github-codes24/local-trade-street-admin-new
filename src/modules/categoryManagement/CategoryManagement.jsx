import {
  Search,
  Plus,
  SquarePen,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Sparkles,
  FolderPlus,
  Check,
  X,
  ExternalLink,
  ListOrdered,
  Maximize2,
} from "lucide-react";
import CategoryReorderModal from "./CategoryReorderModal";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Link } from "react-router-dom";
import ConfirmModal from "../../components/common/ConfirmModal";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllCategories,
  deleteCategory,
} from "../../redux/slice/category/getCategorySlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toggleCategoryStatus } from "../../redux/slice/category/updateStatusSlice";
import {
  getCategoryRequests,
  updateCategoryRequestStatus,
  resolveMediaUrl,
} from "../../services/categoryService";

const CategoryImageCell = ({ row, onPreview }) => {
  const [imageError, setImageError] = useState(false);
  const image = row.original.image;
  const resolved = resolveMediaUrl(image);

  if (!resolved || imageError) {
    return (
      <div className="flex justify-center">
        <div className="w-12 h-12 rounded-md bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#E8431A] font-bold text-sm uppercase shadow-sm">
          {(row.original.name?.slice(0, 1) || "C").toUpperCase()}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <div
        onClick={() => onPreview?.(resolved, row.original.name)}
        className="relative group cursor-pointer"
        title="Click to expand image"
      >
        <img
          src={resolved}
          alt={row.original.name || "category"}
          onError={() => setImageError(true)}
          className="w-12 h-12 object-cover rounded-md shadow-sm group-hover:scale-105 transition-transform"
        />
        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 group-hover:text-[#E8431A] group-hover:border-[#E8431A] transition-colors">
          <Maximize2 size={10} />
        </span>
      </div>
    </div>
  );
};

const CategoryIconCell = ({ row }) => {
  const [iconError, setIconError] = useState(false);
  const name = (row.original.name || "").toLowerCase().trim();
  const icon = row.original.icon;
  const resolved = resolveMediaUrl(icon);

  const isSanitation =
    name.includes("sanitat") ||
    name.includes("clean") ||
    name.includes("hygiene");

  if (!resolved || iconError) {
    if (isSanitation) {
      return (
        <div className="flex justify-center">
          <div
            className="w-10 h-10 rounded-lg border border-emerald-200 bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm"
            title={row.original.name}
          >
            <Sparkles size={20} className="text-emerald-600" />
          </div>
        </div>
      );
    }
    return (
      <div className="flex justify-center">
        <div
          className="w-10 h-10 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-gray-500 font-semibold text-xs uppercase shadow-sm"
          title={row.original.name}
        >
          {(row.original.name?.slice(0, 2) || "IC").toUpperCase()}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <img
        src={resolved}
        alt={row.original.name || "icon"}
        onError={() => setIconError(true)}
        className="w-10 h-10 object-contain rounded-lg border border-gray-200 bg-gray-50 p-1"
      />
    </div>
  );
};

const StatusToggle = ({ initialStatus, categoryId, onToggle }) => {
  const [enabled, setEnabled] = useState(
    initialStatus === "active" || initialStatus === true,
  );
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setEnabled(initialStatus === "active" || initialStatus === true);
  }, [initialStatus]);

  const handleToggle = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    const result = await onToggle(categoryId);
    if (result) {
      setEnabled(!enabled);
    }
    setIsUpdating(false);
  };

  return (
    <div className="flex justify-center">
      <label
        className={`relative inline-flex items-center ${isUpdating ? "cursor-not-allowed opacity-60" : "cursor-pointer"} transition-opacity duration-200`}
      >
        <input
          type="checkbox"
          className="sr-only peer"
          checked={enabled}
          disabled={isUpdating}
          onChange={handleToggle}
        />
        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all duration-500 peer-checked:bg-green-500"></div>
      </label>
    </div>
  );
};

const CategoryManagement = () => {
  const dispatch = useDispatch();
  const [reorderModalOpen, setReorderModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const {
    categories = [],
    loading = false,
    error = null,
    pagination: apiPagination = { totalPages: 1, totalItems: 0 },
  } = useSelector((state) => state.categoryList) || {};

  const [search, setSearch] = useState("");
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [requestsModalOpen, setRequestsModalOpen] = useState(false);
  const [categoryRequests, setCategoryRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState("");

  const fetchCategoryRequests = useCallback(async () => {
    try {
      setRequestsLoading(true);
      setRequestsError("");
      const res = await getCategoryRequests({ status: "pending", limit: 50 });
      if (res?.success && Array.isArray(res?.data)) {
        setCategoryRequests(res.data);
      } else if (Array.isArray(res?.data)) {
        setCategoryRequests(res.data);
      }
    } catch (e) {
      setRequestsError(
        e.response?.data?.message || e.message || "Failed to load category requests",
      );
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryRequests();
  }, [fetchCategoryRequests]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateCategoryRequestStatus(id, status);
      toast.success(`Request marked as ${status}`);
      setCategoryRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Failed to update status");
    }
  };

  const [{ pageIndex, pageSize }, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const pagination = useMemo(
    () => ({ pageIndex, pageSize }),
    [pageIndex, pageSize],
  );

  const fetchCategories = useCallback(() => {
    dispatch(
      getAllCategories({
        page: pageIndex + 1,
        limit: pageSize,
        search: search,
      }),
    );
  }, [dispatch, pageIndex, pageSize, search]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCategories();
    }, 500);

    return () => {
      clearTimeout(delayDebounceFn);
    };
  }, [fetchCategories]);

  useEffect(() => {
    if (!loading && (categories || []).length === 0 && pageIndex > 0) {
      setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
    }
  }, [categories, loading, pageIndex]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStatusToggle = useCallback(
    async (id) => {
      const resultAction = await dispatch(toggleCategoryStatus(id));
      if (toggleCategoryStatus.fulfilled.match(resultAction)) {
        return true;
      }
      return false;
    },
    [dispatch],
  );

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) => pageIndex * pageSize + info.row.index + 1,
      },
      {
        accessorKey: "name",
        header: "Category Name",
      },
      {
        accessorKey: "image",
        header: "Image",
        cell: ({ row }) => (
          <CategoryImageCell
            row={row}
            onPreview={(url, name) => setPreviewImage({ url, name })}
          />
        ),
      },
      {
        accessorKey: "subcategoryCount",
        header: "Sub Category",
      },
      {
        header: "Status",
        cell: ({ row }) => (
          <StatusToggle
            initialStatus={row.original.isActive}
            categoryId={row.original._id}
            onToggle={handleStatusToggle}
          />
        ),
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center gap-3 items-center">
            <Link to={`/category/edit-category/${row.original._id}`}>
              <SquarePen
                size={20}
                className="text-[#00C0E8] transition hover:scale-110 cursor-pointer"
              />
            </Link>
            <button
              onClick={() => setDeleteRow(row.original)}
              className="transition hover:scale-110 cursor-pointer"
            >
              <Trash2
                size={20}
                className="text-[#E8431A]"
              />
            </button>
          </div>
        ),
      },
    ],
    [pageIndex, pageSize, handleStatusToggle],
  );

  const table = useReactTable({
    data: categories || [],
    columns,
    pageCount: apiPagination?.totalPages || 1,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-6 bg-[#FFFFFF] rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Category List</h1>
        <hr className="mt-5 mb-6 border-gray-200" />

        <div className="flex justify-between items-center mb-6">
          <div className="relative w-72">
            <Search
              size={20}
              className="text-[#E8431A] absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={handleSearchChange}
              className="w-full border border-gray-300 bg-[#F8F9FA] text-[15px] rounded-lg pl-10 pr-4 py-2.5 outline-none focus:border-[#E8431A] transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setRequestsModalOpen(true)}
              className="flex items-center cursor-pointer gap-2 bg-orange-50 hover:bg-orange-100 text-[#E23E08] border border-orange-200 text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-xs"
            >
              <FolderPlus size={18} className="text-[#E8431A]" />
              <span>Category Requests</span>
              {categoryRequests.length > 0 && (
                <span className="bg-[#E8431A] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {categoryRequests.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setReorderModalOpen(true)}
              className="flex items-center cursor-pointer gap-2 bg-white hover:bg-orange-50 text-[#E8431A] border border-orange-200 text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-sm"
            >
              <ListOrdered size={18} /> Reorder
            </button>

            <Link
              to="/category/add-category"
              className="flex items-center cursor-pointer gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm"
            >
              <Plus size={20} /> Add Category
            </Link>
          </div>
        </div>

        {/* ✅ Fixed: min-h-[450px] flex flex-col added */}
        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[450px] flex flex-col">
          <table className="w-full border-collapse text-center">
            <thead className="bg-[#F1F2F4]">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className={`p-4 text-sm font-semibold text-gray-900 ${
                        header.column.id === "name" ? "text-left pl-8" : "text-center"
                      }`}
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
            {/* ✅ Fixed: opacity transition hataya loader ke liye */}
            <tbody>
              {loading ? (
                <tr>
                  {/* ✅ Fixed: py-20 text-center */}
                  <td colSpan={columns.length} className="py-20 text-center">
                    <LoaderSpinner />
                  </td>
                </tr>
              ) : error && categories.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-20 text-center">
                    <p className="text-sm font-semibold text-red-600">{error}</p>
                    <button
                      type="button"
                      onClick={fetchCategories}
                      className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : categories.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-gray-200 border-b hover:bg-gray-50 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={`p-1.5 text-[15px] text-gray-700 ${
                          cell.column.id === "name" ? "text-left pl-8" : "text-center"
                        }`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-20 text-center text-gray-500 font-medium"
                  >
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        <div className="flex justify-between items-center mt-6 text-[15px]">
          <span className="text-slate-600 font-medium">
            Showing{" "}
            {(apiPagination?.totalItems ?? 0) === 0 ? 0 : pageIndex * pageSize + 1} to{" "}
            {Math.min((pageIndex + 1) * pageSize, apiPagination?.totalItems ?? 0)} of{" "}
            {apiPagination?.totalItems ?? 0} Entries
          </span>

          <div className="flex gap-2 items-center">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage() || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] transition disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>

            {Array.from({ length: table.getPageCount() }).map((_, index) => (
              <button
                key={index}
                onClick={() => table.setPageIndex(index)}
                disabled={loading}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition ${
                  pageIndex === index
                    ? "bg-[#E8431A] text-white"
                    : "border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08]"
                }`}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage() || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] transition disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Category Requests Modal */}
        {requestsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-orange-50/70">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-[#E8431A]">
                    <FolderPlus size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#353535]">
                      Vendor Category & Subcategory Requests
                    </h2>
                    <p className="text-xs text-slate-500">
                      Review requests submitted by vendors
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setRequestsModalOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-orange-100 text-slate-400 hover:text-[#E23E08] flex items-center justify-center transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 overflow-y-auto flex-1 space-y-3 bg-[#F3F4F6]">
                {requestsLoading ? (
                  <div className="py-16 flex justify-center">
                    <LoaderSpinner />
                  </div>
                ) : requestsError ? (
                  <div className="py-16 text-center space-y-3">
                    <p className="text-sm text-red-600 font-medium">{requestsError}</p>
                    <button
                      type="button"
                      onClick={fetchCategoryRequests}
                      className="px-4 py-1.5 rounded-lg bg-[#E8431A] hover:bg-[#D03B15] text-xs font-semibold text-white cursor-pointer transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                ) : categoryRequests.length === 0 ? (
                  <div className="py-16 text-center text-slate-500 text-sm">
                    No pending category requests from vendors.
                  </div>
                ) : (
                  categoryRequests.map((req) => {
                    const subList = (req.requestedSubCategoryName || "")
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);

                    const catParam = req.parentCategoryId
                      ? `&categoryId=${req.parentCategoryId}`
                      : req.parentCategoryName || req.requestedCategoryName
                      ? `&categoryName=${encodeURIComponent(req.parentCategoryName || req.requestedCategoryName)}`
                      : "";

                    const typeBadgeStyles =
                      req.type === "both"
                        ? "bg-purple-50 text-purple-700 border-purple-200"
                        : req.type === "subcategory"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-orange-50 text-[#E23E08] border-orange-200";

                    return (
                      <div
                        key={req._id}
                        className="p-4 rounded-xl border border-[#E2E8F0] bg-white hover:border-orange-200 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${typeBadgeStyles}`}
                            >
                              {req.type}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              From: <span className="capitalize">{req.source?.replace(/_/g, " ")}</span>
                            </span>
                          </div>

                          {req.requestedCategoryName && (
                            <p className="text-sm text-[#353535]">
                              <span className="font-semibold text-[#353535]">Category: </span>
                              <span className="font-bold text-[#E8431A]">{req.requestedCategoryName}</span>
                            </p>
                          )}

                          {!req.requestedCategoryName && req.parentCategoryName && (
                            <p className="text-sm text-[#353535]">
                              <span className="font-semibold text-[#353535]">Parent Category: </span>
                              <span className="font-bold text-[#E8431A]">{req.parentCategoryName}</span>
                            </p>
                          )}

                          {subList.length > 0 && (
                            <div className="text-sm text-[#353535] flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#353535]">
                                {subList.length > 1 ? "Subcategories:" : "Subcategory:"}
                              </span>
                              {subList.map((sub, sIdx) => (
                                <Link
                                  key={sIdx}
                                  to={`/add-sub-category?name=${encodeURIComponent(sub)}${catParam}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-md bg-orange-50 hover:bg-orange-100 text-[#E23E08] border border-orange-200 transition cursor-pointer"
                                  title={`Click to add subcategory "${sub}" in new tab`}
                                >
                                  <Plus size={12} className="text-[#E8431A]" />
                                  <span>{sub}</span>
                                </Link>
                              ))}
                              {req.parentCategoryName && req.requestedCategoryName ? (
                                <span className="text-xs text-slate-400">
                                  (under {req.parentCategoryName})
                                </span>
                              ) : null}
                            </div>
                          )}

                          <p className="text-xs text-slate-500">
                            Requester:{" "}
                            <span className="text-[#353535] font-medium">{req.requesterName}</span>
                            {req.requesterPhone ? ` • ${req.requesterPhone}` : ""}
                            {req.requesterEmail ? ` • ${req.requesterEmail}` : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                          {req.requestedCategoryName && (
                            <Link
                              to={`/category/add-category?name=${encodeURIComponent(req.requestedCategoryName)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#E8431A] hover:bg-[#D03B15] text-white rounded-lg transition-colors shadow-xs"
                              title="Add category in new tab"
                            >
                              <Plus size={14} /> Add Cat
                            </Link>
                          )}
                          {subList.length > 0 && (
                            <Link
                              to={`/add-sub-category?name=${encodeURIComponent(subList[0])}${catParam}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white hover:bg-orange-50 text-[#E23E08] border border-orange-200 rounded-lg transition-colors shadow-xs"
                              title={subList.length > 1 ? `Add Sub (starts with ${subList[0]}) in new tab` : "Add Subcategory in new tab"}
                            >
                              <Plus size={14} /> Add Sub
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(req._id, "approved")}
                            title="Mark Approved"
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(req._id, "rejected")}
                            title="Mark Rejected"
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        <ConfirmModal
          isOpen={!!deleteRow}
          title="Delete"
          message={
            deleteRow
              ? `Are you sure you want to delete "${deleteRow.name}"?`
              : ""
          }
          confirmText="Delete"
          cancelText="Cancel"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setDeleteRow(null);
          }}
          onConfirm={async () => {
            if (!deleteRow?._id || deleting) return;
            setDeleting(true);
            try {
              await dispatch(deleteCategory(deleteRow._id)).unwrap();
              toast.success(`"${deleteRow.name}" deleted successfully!`);
              fetchCategories();
            } catch (err) {
              toast.error(err || "Failed to delete category");
            } finally {
              setDeleting(false);
              setDeleteRow(null);
            }
          }}
        />
      </div>
      <CategoryReorderModal
        isOpen={reorderModalOpen}
        onClose={() => setReorderModalOpen(false)}
        categories={categories}
        onSaved={fetchCategories}
      />

      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl cursor-default"
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <span className="text-sm font-bold text-gray-800">
                {previewImage.name || "Category Image"}
              </span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 bg-slate-900 flex items-center justify-center">
              <img
                src={previewImage.url}
                alt={previewImage.name || "Category"}
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;

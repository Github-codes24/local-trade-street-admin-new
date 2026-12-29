import {
  Search,
  Plus,
  SquarePen,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FolderPlus,
  Check,
  X,
  Maximize2,
} from "lucide-react";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useDispatch, useSelector } from "react-redux";
import { getAllSubCategories, deleteSubCategory, clearError } from "../../redux/slice/subcategory/getSubCategory";
import { getAllCategories } from "../../redux/slice/subcategory/getAllCategory";
import { toggleSubCategoryStatus, resetToggleState } from "../../redux/slice/subcategory/status";
import { resetCreateState } from "../../redux/slice/subcategory/addSubCategory";
import { resetUpdateState } from "../../redux/slice/subcategory/updateSubCategory";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ConfirmModal from "../../components/common/ConfirmModal";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import { toast } from "react-toastify";
import {
  getCategoryRequests,
  updateCategoryRequestStatus,
  resolveMediaUrl,
} from "../../services/categoryService";

const PAGE_SIZE = 10;

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
};

const getPaginationRange = (currentPage, totalPages) => {
  const delta = 2;
  const range = [];
  const rangeWithDots = [];

  const left = Math.max(2, currentPage - delta);
  const right = Math.min(totalPages - 1, currentPage + delta);

  range.push(1);
  for (let i = left; i <= right; i++) range.push(i);
  if (totalPages > 1) range.push(totalPages);

  let prev;
  for (const page of range) {
    if (prev) {
      if (page - prev === 2) {
        rangeWithDots.push(prev + 1);
      } else if (page - prev > 2) {
        rangeWithDots.push("...");
      }
    }
    rangeWithDots.push(page);
    prev = page;
  }
  return rangeWithDots;
};

const SubCategoryImageCell = ({ row, onPreview }) => {
  const [imageError, setImageError] = useState(false);
  const resolved = resolveMediaUrl(row.original.image);
  const name = row.original.subCategoryName || "S";

  if (!resolved || imageError) {
    return (
      <div className="flex justify-center">
        <div className="w-12 h-12 rounded-md bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#E8431A] font-bold text-sm uppercase shadow-sm">
          {name.slice(0, 2).toUpperCase()}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => onPreview?.(resolved, name)}
        className="relative group cursor-pointer"
        title="Click to preview full image"
        aria-label={`Preview ${name} image`}
      >
        <img
          src={resolved}
          alt={name}
          onError={() => setImageError(true)}
          className="w-12 h-12 object-cover rounded-md shadow-sm group-hover:scale-105 transition-transform"
        />
        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 group-hover:text-[#E8431A] group-hover:border-[#E8431A] transition-colors">
          <Maximize2 size={10} />
        </span>
      </button>
    </div>
  );
};

const SubCategoryManagement = () => {
  const dispatch = useDispatch();
  const activeTogglePromiseRef = useRef(null);
  const activeDeletePromiseRef = useRef(null);
  const { subCategories = [], loading = false, error = null } = useSelector(
    (state) => state.getSubCategory,
  ) || {};
  const { categories = [] } = useSelector((state) => state.getAllCategories) || {};
  const { toggling = false } = useSelector((state) => state.toggleSubCategoryStatus) || {};

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [localData, setLocalData] = useState([]);
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewImage, setPreviewImage] = useState({
    isOpen: false,
    url: null,
    title: "",
  });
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
        e.response?.data?.message || e.message || "Failed to load subcategory requests",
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
      const res = await updateCategoryRequestStatus(id, status);
      if (res?.success !== false) {
        toast.success(`Request marked as ${status}`);
        fetchCategoryRequests();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Failed to update request status");
    }
  };

  const subCategoryRequests = useMemo(() => {
    return categoryRequests.filter(
      (r) => r.requestedSubCategoryName || r.type === "subcategory" || r.type === "both"
    );
  }, [categoryRequests]);

  const debouncedSearch = useDebounce(search, 500);

  const filteredData = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return localData.filter((item) => {
      const matchesSearch = !q ||
        item.subCategoryName.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      const matchesCategory = !categoryFilter || item.categoryNameId === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [localData, debouncedSearch, categoryFilter]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredData.slice(start, end);
  }, [filteredData, currentPage]);

  useEffect(() => {
    dispatch(getAllCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(clearError());
    dispatch(resetCreateState());
    dispatch(resetUpdateState());
    dispatch(resetToggleState());
    return () => {
      dispatch(clearError());
      dispatch(resetCreateState());
      dispatch(resetUpdateState());
      dispatch(resetToggleState());
      if (activeTogglePromiseRef.current) {
        activeTogglePromiseRef.current.abort();
      }
      if (activeDeletePromiseRef.current) {
        activeDeletePromiseRef.current.abort();
      }
    };
  }, [dispatch]);

  const fetchData = useCallback(() => {
    dispatch(
      getAllSubCategories({
        page: 1,
        limit: 1000,
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!loading && (currentPage - 1) * PAGE_SIZE >= filteredData.length && currentPage > 1) {
      setCurrentPage(Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE)));
    }
  }, [filteredData.length, loading, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryFilter]);

  useEffect(() => {
    if (subCategories && Array.isArray(subCategories)) {
      const validRows = subCategories
        .filter((item) => {
          if (!item || !item._id) return false;
          const rawName = (item.name || item.subCategoryName || "").trim();
          if (!rawName || rawName === "—" || rawName.toLowerCase() === "undefined" || rawName.toLowerCase() === "null") {
            return false;
          }
          return true;
        })
        .map((item) => {
          let categoryTitle = "—";
          let categoryId = "";

          if (item.categoryName && typeof item.categoryName === "object") {
            categoryTitle = item.categoryName.name || item.categoryName.categoryName || "—";
            categoryId = item.categoryName._id || item.categoryName.id || "";
          } else if (typeof item.categoryName === "string" && item.categoryName.trim()) {
            const foundCat = categories.find(
              (c) => c._id === item.categoryName || c.name?.toLowerCase() === item.categoryName.toLowerCase()
            );
            categoryTitle = foundCat ? foundCat.name : item.categoryName;
            categoryId = foundCat ? foundCat._id : item.categoryName;
          } else if (item.categoryId) {
            const catIdStr = typeof item.categoryId === "object" && item.categoryId !== null ? item.categoryId._id || item.categoryId.id : item.categoryId;
            const foundCat = categories.find((c) => c._id === catIdStr || c.id === catIdStr);
            categoryTitle = foundCat ? foundCat.name : (typeof item.categoryId === "object" ? item.categoryId.name : "—");
            categoryId = catIdStr;
          }

          if (categoryTitle && categoryTitle !== "—") {
            categoryTitle = categoryTitle.charAt(0).toUpperCase() + categoryTitle.slice(1);
          }

          const rawSubName = (item.name || item.subCategoryName || "").trim();
          const subCategoryTitle = rawSubName
            ? rawSubName.charAt(0).toUpperCase() + rawSubName.slice(1)
            : "—";

          return {
            id: item._id,
            categoryName: categoryTitle,
            categoryNameId: categoryId,
            subCategoryName: subCategoryTitle,
            image: item.image,
            isActive: item.isActive ?? true,
          };
        })
        .filter(
          (item) =>
            item.subCategoryName &&
            item.subCategoryName !== "—" &&
            item.subCategoryName.toLowerCase() !== "undefined" &&
            item.subCategoryName.toLowerCase() !== "null"
        );

      setLocalData(validRows);
    }
  }, [subCategories, categories]);

  const handleToggle = async (row) => {
    if (toggling) return;
    const resultAction = await dispatch(
      toggleSubCategoryStatus({
        id: row.id,
        name: row.subCategoryName,
        isActive: row.isActive,
      }),
    );
    if (toggleSubCategoryStatus.fulfilled.match(resultAction)) {
      setLocalData((prev) =>
        prev.map((item) =>
          item.id === row.id
            ? { ...item, isActive: resultAction.payload.isActive }
            : item,
        ),
      );
    }
  };

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) => (currentPage - 1) * PAGE_SIZE + info.row.index + 1,
      },
      { accessorKey: "categoryName", header: "Category Name" },
      { accessorKey: "subCategoryName", header: "Sub Category Name" },
      {
        accessorKey: "image",
        header: "Image",
        cell: ({ row }) => (
          <SubCategoryImageCell
            row={row}
            onPreview={(url, title) =>
              setPreviewImage({ isOpen: true, url, title })
            }
          />
        ),
      },
      {
        header: "Status",
        cell: ({ row }) => {
          const isActive = row.original.isActive;
          return (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => handleToggle(row.original)}
                disabled={toggling}
                className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none cursor-pointer disabled:opacity-60 ${
                  isActive ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-300 ${
                    isActive ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          );
        },
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center gap-3 items-center">
            <Link
              to={`/edit-sub-category/${row.original.id}`}
              state={row.original}
            >
              <SquarePen
                size={20}
                className="text-[#00C0E8] hover:scale-110 transition cursor-pointer"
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
    [currentPage, toggling],
  );

  const table = useReactTable({
    data: paginatedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(currentPage * PAGE_SIZE, totalItems);
  const paginationRange = getPaginationRange(currentPage, totalPages);
  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-7 bg-[#FFFFFF] rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">
          Sub Categories List
        </h1>
        <hr className="mt-4 mb-8 border-gray-200" />

        <div className="flex flex-wrap justify-between items-center mb-6 gap-3">
          <div className="relative w-72">
            <Search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search Subcategory or Category Name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-300 bg-[#F8F9FA] text-[15px] rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-1 focus:ring-orange-200 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 bg-[#F8F9FA] text-[15px] rounded-lg px-4 py-2.5 outline-none transition-colors w-48 text-gray-700 cursor-pointer focus:ring-1 focus:ring-orange-200"
            >
              <option value="">All Categories</option>
              {categories
                .filter((cat) => cat && (cat.name || cat.categoryName) && (cat.name || cat.categoryName).trim() !== "—" && (cat.name || cat.categoryName).trim().toLowerCase() !== "undefined")
                .map((cat) => (
                  <option key={cat._id || cat.id} value={cat._id || cat.id}>
                    {cat.name || cat.categoryName}
                  </option>
                ))}
            </select>

            <button
              onClick={() => setRequestsModalOpen(true)}
              className="flex items-center cursor-pointer gap-2 bg-orange-50 hover:bg-orange-100 text-[#E23E08] border border-orange-200 text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-xs"
            >
              <FolderPlus size={18} className="text-[#E8431A]" />
              <span>Subcategory Requests</span>
              {categoryRequests.length > 0 && (
                <span className="bg-[#E8431A] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {subCategoryRequests.length > 0 ? subCategoryRequests.length : categoryRequests.length}
                </span>
              )}
            </button>

            <Link
              to="/add-sub-category"
              className="inline-flex items-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm whitespace-nowrap"
            >
              <Plus size={20} /> Add Sub Category
            </Link>
          </div>
        </div>

        {/* ✅ Fixed: min-h-[450px] flex flex-col added */}
        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[450px] flex flex-col">
          <table className="w-full border-collapse text-center text-[15px]">
            <thead className="bg-[#F1F2F4]">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className={`p-4 text-sm font-semibold text-gray-900 ${
                        header.column.id === "categoryName" || header.column.id === "subCategoryName"
                          ? "text-left pl-8"
                          : "text-center"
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
            <tbody>
              {loading ? (
                <tr>
                  {/* ✅ Fixed: py-20 text-center */}
                  <td colSpan={6} className="py-20 text-center">
                    <LoaderSpinner />
                  </td>
                </tr>
              ) : error && localData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <p className="text-sm font-semibold text-red-600">{error}</p>
                    <button
                      type="button"
                      onClick={fetchData}
                      className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : paginatedData.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={`p-3 text-gray-700 ${
                          cell.column.id === "categoryName" || cell.column.id === "subCategoryName"
                            ? "text-left pl-8"
                            : "text-center"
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
                  <td colSpan={6} className="py-10 text-gray-500">
                    No Subcategories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap justify-between items-center mt-6 gap-3 text-[15px]">
          <span className="text-slate-600 font-medium">
            Showing {showingFrom} to {showingTo} of {totalItems} Entries
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={!hasPrevPage || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>

            {paginationRange.map((page, idx) =>
              page === "..." ? (
                <span
                  key={`dots-${idx}`}
                  className="w-9 h-9 flex items-center justify-center text-gray-500 select-none"
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors text-sm font-medium ${
                    currentPage === page
                      ? "bg-[#E8431A] text-white"
                      : "border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08]"
                  }`}
                >
                  {page}
                </button>
              ),
            )}

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={!hasNextPage || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-40 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        {/* Vendor Category & Subcategory Requests Modal */}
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
                    No pending requests from vendors.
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
              ? `Are you sure you want to delete "${deleteRow.subCategoryName}"?`
              : ""
          }
          confirmText="Delete"
          cancelText="Cancel"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setDeleteRow(null);
          }}
          onConfirm={async () => {
            if (!deleteRow?.id || deleting) return;
            setDeleting(true);
            try {
              activeDeletePromiseRef.current = dispatch(deleteSubCategory(deleteRow.id));
              await activeDeletePromiseRef.current.unwrap();
              toast.success(`"${deleteRow.subCategoryName}" deleted successfully!`);
              fetchData();
            } catch (err) {
              if (err !== "canceled" && err?.name !== "AbortError" && err?.message !== "Aborted") {
                toast.error(err || "Failed to delete sub-category");
              }
            } finally {
              setDeleting(false);
              setDeleteRow(null);
            }
          }}
        />
      </div>

      <ImagePreviewModal
        isOpen={previewImage.isOpen}
        onClose={() => setPreviewImage({ isOpen: false, url: null, title: "" })}
        imageUrl={previewImage.url}
        title={previewImage.title || "Sub-Category Image"}
      />
    </div>
  );
};

export default SubCategoryManagement;

import { useState, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Search,
  Eye,
  Trash2,
  Plus,
  SquarePen,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  fetchServices,
  deleteService,
  toggleServiceStatus,
  setPage,
} from "../../redux/slice/Servicemanagement/getService";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import { resolveMediaUrl } from "../../services/categoryService";

const Service = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { services, loading, deleteLoading, error, page, total, totalPages, limit } =
    useSelector((state) => state.getservice);

  const [deleteRow, setDeleteRow] = useState(null);
  const [viewRow, setViewRow] = useState(null);
  const [previewImage, setPreviewImage] = useState({
    isOpen: false,
    url: null,
    title: "",
  });
  const [togglingId, setTogglingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subCategoryFilter, setSubCategoryFilter] = useState("");

  const { categories = [], subCategories = [] } = useSelector(
    (state) => state.categoryboth || {}
  );

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const reloadServices = () => {
    dispatch(
      fetchServices({
        page,
        limit,
        search,
        category: categoryFilter,
        subCategory: subCategoryFilter,
      })
    );
  };

  // ─── Fetch on page change / search debounce ───────────────────
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      dispatch(
        fetchServices({
          page,
          limit,
          search,
          category: categoryFilter,
          subCategory: subCategoryFilter,
        })
      );
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [dispatch, page, limit, search, categoryFilter, subCategoryFilter]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    dispatch(setPage(1));
  };

  // ─── Toggle Status ───────────────────────────────────────────
  const handleToggle = async (id, isDeleted) => {
    if (togglingId) return;
    setTogglingId(id);
    try {
      const result = await dispatch(toggleServiceStatus({ id, isDeleted }));
      if (toggleServiceStatus.fulfilled.match(result)) {
        toast.success("Status updated successfully!", { toastId: `service-status-${id}` });
      } else {
        toast.error(result.payload || "Failed to update status", { toastId: `service-status-${id}` });
      }
    } finally {
      setTogglingId(null);
    }
  };

  // ─── Delete ──────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteRow?._id || deleteLoading) return;
    const result = await dispatch(deleteService(deleteRow._id));
    if (deleteService.fulfilled.match(result)) {
      toast.success("Service deleted successfully!", { toastId: "service-delete-toast" });
      setDeleteRow(null);
      const newTotal = Math.max(0, total - 1);
      const newTotalPages = Math.max(1, Math.ceil(newTotal / limit));
      if (page > newTotalPages) {
        dispatch(setPage(newTotalPages));
      } else {
        dispatch(
          fetchServices({
            page,
            limit,
            search,
            category: categoryFilter,
            subCategory: subCategoryFilter,
          })
        );
      }
    } else {
      toast.error(result.payload || "Failed to delete service", { toastId: "service-delete-toast" });
      setDeleteRow(null);
    }
  };

  // ─── Pagination ──────────────────────────────────────────────
  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const endEntry = Math.min(page * limit, total);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    dispatch(setPage(newPage));
  };

  // ─── Table Data ──────────────────────────────────────────────
  const tableData = useMemo(() => {
    const serviceList = Array.isArray(services) ? services : [];
    const filtered = serviceList.filter((s) =>
      !search.trim() ||
      s.title?.toLowerCase().includes(search.toLowerCase())
    );
    return filtered.map((s, index) => ({
      srNo: (page - 1) * limit + index + 1,
      _id: s._id,
      categoryName: s.category?.name || "—",
      subCategoryName: s.subCategory?.name || "—",
      servicesList: Array.isArray(s.services) && s.services.length > 0 ? s.services : (s.title ? [s.title] : []),
      title: s.title,
      description: s.description,
      image: s.image,
      isDeleted: s.isDeleted,
      isTopListed: s.isTopListed,
    }));
  }, [services, page, limit, search]);

  // ─── Columns ─────────────────────────────────────────────────
  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        accessorKey: "srNo",
        cell: ({ getValue }) => (
          <span className="text-gray-600 font-medium">{getValue()}</span>
        ),
      },
      {
        header: "Image",
        accessorKey: "image",
        cell: ({ getValue, row }) => {
          const resolved = resolveMediaUrl(getValue());
          return (
            <div className="flex justify-center">
              {resolved ? (
                <button
                  type="button"
                  onClick={() =>
                    setPreviewImage({
                      isOpen: true,
                      url: resolved,
                      title: row.original.title || "Service Image",
                    })
                  }
                  className="relative group cursor-pointer"
                  title="Click to preview full image"
                  aria-label={`Preview ${row.original.title || "service"} image`}
                >
                  <img
                    src={resolved}
                    alt={row.original.title}
                    className="w-11 h-11 rounded-lg object-cover border border-gray-200 mx-auto group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 group-hover:text-[#E8431A]">
                    <Maximize2 size={9} />
                  </span>
                </button>
              ) : (
                <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xs font-bold text-[#E8431A] mx-auto">
                  {(row.original.title || "S").slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
          );
        },
      },
      {
        header: "Category",
        accessorKey: "categoryName",
        cell: ({ getValue }) => (
          <span className="text-xs font-semibold text-gray-800">{getValue()}</span>
        ),
      },
      {
        header: "Sub-Category",
        accessorKey: "subCategoryName",
        cell: ({ getValue }) => (
          <span className="text-xs font-medium text-gray-600">{getValue()}</span>
        ),
      },
      {
        header: "Services",
        accessorKey: "servicesList",
        cell: ({ getValue }) => {
          const list = getValue() || [];
          return (
            <div className="flex flex-wrap gap-1 justify-center max-w-xs mx-auto">
              {list.map((srv, idx) => (
                <span
                  key={`${srv}-${idx}`}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-700 border border-green-200"
                >
                  {srv}
                </span>
              ))}
            </div>
          );
        },
      },
      {
        header: "Status",
        accessorKey: "isDeleted",
        cell: ({ row, getValue }) => {
          const isDeleted = Boolean(getValue());
          const isActive = !isDeleted;
          const isToggling = togglingId === row.original._id;
          return (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={isToggling}
                onClick={() => handleToggle(row.original._id, isDeleted)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isActive ? "bg-green-600" : "bg-gray-300"
                }`}
                title={isActive ? "Active - Click to deactivate" : "Inactive - Click to activate"}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isActive ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span
                className={`text-xs font-semibold ${
                  isActive ? "text-green-700" : "text-gray-500"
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
        cell: ({ row }) => (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => setViewRow(row.original)}
              className="p-1.5 cursor-pointer hover:bg-blue-50 rounded-md"
              title="View Service"
            >
              <Eye size={20} className="text-blue-500" />
            </button>
            <button
              onClick={() => navigate(`/service/edit/${row.original._id}`)}
              className="p-1.5 cursor-pointer hover:bg-sky-50 rounded-md"
            >
              <SquarePen size={20} className="text-sky-500" />
            </button>
            <button
              onClick={() => setDeleteRow(row.original)}
              className="p-1.5 cursor-pointer hover:bg-red-50 rounded-md"
            >
              <Trash2 size={20} className="text-[#FF3B30]" />
            </button>
          </div>
        ),
      },
    ],
    [navigate, togglingId],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      {/* Page Title */}
      <h1 className="text-2xl font-bold text-gray-800">Service Management</h1>
      <hr className="border-gray-200 mt-4 mb-5" />

      {/* Search & Add Panel */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search
              size={18}
              className="text-[#E8431A] absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Search Services..."
              value={search}
              onChange={handleSearchChange}
              className="w-full border border-gray-200 bg-[#F8F9FA] text-[15px] rounded-lg pl-10 pr-4 py-2 outline-none focus:border-[#E8431A] transition-colors"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              const val = e.target.value;
              setCategoryFilter(val);
              setSubCategoryFilter("");
              dispatch(setPage(1));
              if (val) dispatch(fetchSubCategories(val));
              else dispatch(clearSubCategories());
            }}
            className="border border-gray-200 bg-[#F8F9FA] text-sm rounded-lg px-3 py-2 outline-none focus:border-[#E8431A] text-gray-700 cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id || cat.id} value={cat._id || cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={subCategoryFilter}
            disabled={!categoryFilter}
            onChange={(e) => {
              setSubCategoryFilter(e.target.value);
              dispatch(setPage(1));
            }}
            className="border border-gray-200 bg-[#F8F9FA] text-sm rounded-lg px-3 py-2 outline-none focus:border-[#E8431A] text-gray-700 cursor-pointer disabled:opacity-50"
          >
            <option value="">All Sub-Categories</option>
            {subCategories.map((sub) => (
              <option key={sub._id || sub.id} value={sub._id || sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => navigate("/service/add")}
          className="bg-[#E8431A] cursor-pointer text-white px-5 h-10 rounded-lg flex items-center gap-2 hover:bg-[#D03B15] font-semibold shadow-sm transition-all"
        >
          <Plus size={18} /> Add Service
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-xl min-h-[400px]">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50 border-b border-gray-200">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-4 text-sm font-semibold text-gray-600 text-center"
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
                <td colSpan={columns.length} className="py-32 text-center">
                  <LoaderSpinner />
                </td>
              </tr>
            ) : error && tableData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-10 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={reloadServices}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : tableData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-10 text-center text-gray-400"
                >
                  No services found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors text-center"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="p-4 text-sm text-gray-700 font-medium"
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

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <p className="text-sm text-green-600 font-medium">
          {total === 0
            ? "Showing 0 to 0 of 0 Entries"
            : `Showing ${startEntry} to ${endEntry} of ${total} Entries`}
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1 || loading}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold transition-all shadow-sm ${
                p === page
                  ? "bg-[#1C2434] text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50 bg-white"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages || loading}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* View Service Modal */}
      {viewRow && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewRow(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Service Details</h3>
              <button
                type="button"
                onClick={() => setViewRow(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex justify-center">
              {resolveMediaUrl(viewRow.image) ? (
                <button
                  type="button"
                  onClick={() =>
                    setPreviewImage({
                      isOpen: true,
                      url: resolveMediaUrl(viewRow.image),
                      title: viewRow.title || "Service Image",
                    })
                  }
                  className="relative group cursor-pointer"
                  title="Click to preview full image"
                >
                  <img
                    src={resolveMediaUrl(viewRow.image)}
                    alt={viewRow.title || "Service"}
                    className="w-32 h-32 rounded-xl object-cover border border-gray-200 shadow-xs"
                  />
                  <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-gray-200 shadow flex items-center justify-center text-gray-700 group-hover:text-[#E8431A]">
                    <Maximize2 size={13} />
                  </span>
                </button>
              ) : (
                <div className="w-24 h-24 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xl font-bold text-[#E8431A]">
                  {(viewRow.title || "S").slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 font-medium">Category</span>
                <span className="font-semibold text-gray-900">
                  {viewRow.categoryName || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 font-medium">Sub-Category</span>
                <span className="font-semibold text-gray-900">
                  {viewRow.subCategoryName || "—"}
                </span>
              </div>
              <div className="py-2 border-b border-gray-100">
                <span className="text-gray-500 font-medium block mb-2">Services</span>
                <div className="flex flex-wrap gap-1.5">
                  {(viewRow.servicesList || []).map((srv, idx) => (
                    <span
                      key={`${srv}-${idx}`}
                      className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-gray-500 font-medium">Status</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    !viewRow.isDeleted
                      ? "bg-green-100 text-[#E8431A]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {!viewRow.isDeleted ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewRow(null)}
                className="px-5 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={!!deleteRow}
        onCancel={() => {
          if (!deleteLoading) setDeleteRow(null);
        }}
        onConfirm={handleDelete}
        title="Delete Service"
        message="Are you sure you want to delete this service?"
        loading={deleteLoading}
      />

      <ImagePreviewModal
        isOpen={previewImage.isOpen}
        onClose={() => setPreviewImage({ isOpen: false, url: null, title: "" })}
        imageUrl={previewImage.url}
        title={previewImage.title || "Service Image"}
      />
    </div>
  );
};

export default Service;

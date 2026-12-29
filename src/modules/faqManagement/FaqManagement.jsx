import { useState, useMemo, useEffect } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Eye,
  Trash2,
  Plus,
  Edit,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  Building2,
  Globe2,
} from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllFaqs,
  deleteFaq,
  toggleFaqStatus,
} from "../../redux/slice/faq/getFaqSlice";
import { fetchCategories } from "../../redux/slice/categoryandsubcategory/getBothSlice";

const FaqManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    data: faqs,
    loading,
    error,
    pagination,
    deleteLoading,
  } = useSelector((state) => state.getfaq);
  const { categories: globalCategories } = useSelector((state) => state.categoryboth);

  const [searchText, setSearchText] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteRow, setDeleteRow] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const loadData = (page = 1) => {
    dispatch(
      fetchAllFaqs({
        page,
        limit: 10,
        status: statusFilter,
        audience: audienceFilter,
        category: categoryFilter,
        search: searchText,
      }),
    );
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, audienceFilter, categoryFilter, statusFilter, dispatch]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= (pagination.totalPages || 1)) {
      loadData(newPage);
    }
  };

  const handleToggle = (id) => {
    if (togglingId) return;
    setTogglingId(id);
    dispatch(toggleFaqStatus(id))
      .then((res) => {
        if (toggleFaqStatus.rejected.match(res)) {
          toast.error(res.payload?.error || "Status update failed!", { toastId: `faq-status-${id}` });
        } else {
          toast.success("Status updated successfully!", { toastId: `faq-status-${id}` });
        }
      })
      .finally(() => setTogglingId(null));
  };

  const audienceBadge = (audience) => {
    const aud = audience?.toLowerCase() || "general";
    if (aud === "customer") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1.5 whitespace-nowrap">
          <Users size={12} /> Customer
        </span>
      );
    }
    if (aud === "vendor") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1.5 whitespace-nowrap">
          <Building2 size={12} /> Vendor
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1.5 whitespace-nowrap">
        <Globe2 size={12} /> General
      </span>
    );
  };

  const tableData = useMemo(
    () =>
      faqs.map((f, index) => ({
        srNo: ((pagination.currentPage || 1) - 1) * 10 + index + 1,
        _id: f._id,
        faqId: f.faqId || "N/A",
        audience: f.targetAudience || "general",
        question: f.title || f.description,
        answer: f.answer,
        category: f.category?.name || "All Categories",
        city: f.city?.name || f.city || "All Cities",
        status: f.status === "active" ? "Active" : "Inactive",
      })),
    [faqs, pagination],
  );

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
        header: "Audience",
        accessorKey: "audience",
        cell: ({ getValue }) => audienceBadge(getValue()),
      },
      {
        header: "Category",
        accessorKey: "category",
        cell: ({ getValue }) => {
          const val = getValue();
          const isAll = val === "All Categories" || val === "N/A";
          return (
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase whitespace-nowrap inline-block ${
                isAll
                  ? "bg-gray-100 text-gray-600 border-gray-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {val}
            </span>
          );
        },
      },
      {
        header: "City",
        accessorKey: "city",
        cell: ({ getValue }) => {
          const val = getValue();
          const isAll = val === "All Cities" || val === "N/A";
          return (
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase whitespace-nowrap inline-block ${
                isAll
                  ? "bg-gray-100 text-gray-600 border-gray-200"
                  : "bg-sky-50 text-sky-700 border-sky-200"
              }`}
            >
              {val}
            </span>
          );
        },
      },
      {
        header: "Question",
        accessorKey: "question",
        cell: ({ getValue }) => (
          <div className="line-clamp-2 max-w-xs text-left mx-auto break-words font-medium text-gray-800" title={getValue() || ""}>
            {getValue()}
          </div>
        ),
      },
      {
        header: "Answer",
        accessorKey: "answer",
        cell: ({ getValue }) => (
          <div className="line-clamp-2 max-w-xs text-left mx-auto text-gray-500 break-words" title={getValue() || ""}>
            {getValue()}
          </div>
        ),
      },
      {
        header: "Status",
        accessorKey: "status",
        cell: ({ row, getValue }) => (
          <button
            type="button"
            disabled={togglingId === row.original._id}
            onClick={() => handleToggle(row.original._id)}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all hover:opacity-80 select-none disabled:opacity-50 disabled:cursor-not-allowed ${
              getValue() === "Active"
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-red-100 text-red-600 border border-red-200"
            }`}
          >
            {getValue()}
          </button>
        ),
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => navigate(`/faq/view/${row.original._id}`)}
              className="p-1.5 cursor-pointer hover:bg-blue-50 rounded-md"
              title="View FAQ"
            >
              <Eye size={18} className="text-blue-500" />
            </button>
            <button
              onClick={() => navigate(`/faq/edit/${row.original._id}`)}
              className="p-1.5 cursor-pointer hover:bg-sky-50 rounded-md"
              title="Edit FAQ"
            >
              <Edit size={18} className="text-sky-500" />
            </button>
            <button
              onClick={() => setDeleteRow(row.original)}
              className="p-1.5 cursor-pointer hover:bg-red-50 rounded-md"
              title="Delete FAQ"
            >
              <Trash2 size={18} className="text-[#FF3B30]" />
            </button>
          </div>
        ),
      },
    ],
    [navigate, pagination],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleDelete = async () => {
    if (!deleteRow?._id || deleteLoading) return;
    const result = await dispatch(deleteFaq(deleteRow._id));
    if (deleteFaq.fulfilled.match(result)) {
      toast.success("FAQ deleted successfully!", { toastId: "faq-delete-toast" });
      setDeleteRow(null);
      loadData(pagination.currentPage || 1);
    } else {
      toast.error(result.payload || "Delete failed. Please try again.", { toastId: "faq-delete-toast" });
      setDeleteRow(null);
    }
  };

  const total = pagination.totalRecords || 0;
  const startEntry = total === 0 ? 0 : ((pagination.currentPage || 1) - 1) * 10 + 1;
  const endEntry = Math.min((pagination.currentPage || 1) * 10, total);

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">FAQ Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage FAQs across General Platform, Customer Website, and Vendor Portal.
          </p>
        </div>
        <button
          onClick={() => navigate("/faq/add-faq")}
          className="bg-[#E8431A] cursor-pointer text-white px-5 h-10 rounded-lg flex items-center justify-center gap-2 hover:bg-[#D03B15] font-semibold shadow-sm transition-all"
        >
          <Plus size={18} /> Add FAQ
        </button>
      </div>

      <hr className="border-gray-200 mt-4 mb-5" />

      {/* Audience Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[
          { key: "all", label: "All Audiences" },
          { key: "general", label: "General Platform" },
          { key: "customer", label: "Customer / Users" },
          { key: "vendor", label: "Vendor / Businesses" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setAudienceFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              audienceFilter === tab.key
                ? "bg-[#E8431A] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and Dropdown Filters */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-5 gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            aria-label="Search FAQs"
            placeholder="Search FAQs by question, answer, city..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-[#E8431A] text-sm bg-gray-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {globalCategories?.map((cat) => (
              <option key={cat._id || cat.id} value={cat._id || cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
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
                    className="p-4 text-xs uppercase tracking-wider font-semibold text-gray-600 text-center"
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
            ) : error && faqs.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-16 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => loadData(pagination.currentPage || 1)}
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
                  No FAQs found matching your criteria.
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
                      className="p-4 text-sm text-gray-700"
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

      {/* Pagination Section */}
      <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-3">
        <p className="text-sm text-green-700 font-medium">
          {total === 0
            ? "Showing 0 to 0 of 0 Entries"
            : `Showing ${startEntry} to ${endEntry} of ${total} Entries`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => handlePageChange((pagination.currentPage || 1) - 1)}
            disabled={(pagination.currentPage || 1) <= 1 || loading}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>

          {Array.from(
            { length: pagination.totalPages || 1 },
            (_, i) => i + 1,
          ).map((p) => (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold transition-all shadow-sm ${
                p === (pagination.currentPage || 1)
                  ? "bg-[#1C2434] text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50 bg-white"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            aria-label="Next page"
            onClick={() => handlePageChange((pagination.currentPage || 1) + 1)}
            disabled={
              (pagination.currentPage || 1) >= (pagination.totalPages || 1) || loading
            }
            className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteRow)}
        onCancel={() => {
          if (!deleteLoading) setDeleteRow(null);
        }}
        onConfirm={handleDelete}
        title="Delete FAQ"
        message="Are you sure you want to delete this FAQ?"
        loading={deleteLoading}
      />
    </div>
  );
};

export default FaqManagement;

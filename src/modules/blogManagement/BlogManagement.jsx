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
  Edit,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  fetchBlogs,
  deleteBlog,
  setPage,
} from "../../redux/slice/blog/getBlogSlice";

const BlogManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { blogs=[], loading, deleteLoading, error, total, page, limit } =
    useSelector((state) => state.getblog);

  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [deleteRow, setDeleteRow] = useState(null);

  useEffect(() => {
    dispatch(fetchBlogs({ page, limit }));
  }, [dispatch, page, limit]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (!loading && (blogs || []).length === 0 && page > 1) {
      dispatch(setPage(page - 1));
    }
  }, [blogs, loading, page, dispatch]);

  const totalPages = Math.ceil(total / limit);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      dispatch(setPage(newPage));
    }
  };

  const getPageRange = () => {
    const delta = 2;
    const range = [];
    const left = Math.max(1, page - delta);
    const right = Math.min(totalPages, page + delta);
    for (let i = left; i <= right; i++) {
      range.push(i);
    }
    return range;
  };

  const categories = useMemo(() => {
    const cats = (blogs || []).map((b) => b.categoryId?.name).filter(Boolean);
    return ["All Categories", ...new Set(cats)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchSearch =
        !searchText.trim() ||
        b.title?.toLowerCase().includes(searchText.toLowerCase()) ||
        b.author?.toLowerCase().includes(searchText.toLowerCase());

      const matchCategory =
        categoryFilter === "All Categories" ||
        b.categoryId?.name === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [blogs, searchText, categoryFilter]);

  const tableData = useMemo(
    () =>
      (filteredBlogs || []).map((b, index) => ({
        srNo: (page - 1) * limit + index + 1,
        _id: b._id,
        name: b.title,
        author: b.author,
        image: b.image,
        category: b.categoryId?.name || "N/A",
        createdAt: b.createdAt,
      })),
    [filteredBlogs, page, limit],
  );

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        accessorKey: "srNo",
      },
      {
        header: "Image",
        accessorKey: "image",
        cell: ({ getValue }) => (
          <div className="flex justify-center">
            {getValue() ? (
              <img
                src={getValue()}
                alt="blog"
                className="w-12 h-12 object-cover rounded-md shadow-sm border border-gray-100"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center text-xs text-gray-400 font-medium">
                No Image
              </div>
            )}
          </div>
        ),
      },
      {
        header: "Title",
        accessorKey: "name",
        cell: ({ getValue }) => (
          <span className="font-semibold text-gray-800 hover:text-green-600 transition-colors cursor-pointer max-w-[200px] truncate block" title={getValue()}>
            {getValue()}
          </span>
        ),
      },
      {
        header: "Category",
        accessorKey: "category",
        cell: ({ getValue }) => (
          <div className="flex justify-center">
            <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-semibold border border-green-100">
              {getValue()}
            </span>
          </div>
        ),
      },
      {
        header: "Author",
        accessorKey: "author",
        cell: ({ getValue }) => (
          <span className="text-gray-600">{getValue()}</span>
        ),
      },
      {
        header: "Date",
        accessorKey: "createdAt",
        cell: ({ getValue }) => {
          const val = getValue();
          if (!val) return <span className="text-gray-400 text-xs">—</span>;
          const d = new Date(val);
          return (
            <span className="text-gray-600 text-xs whitespace-nowrap">
              {Number.isNaN(d.getTime())
                ? "—"
                : d.toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
            </span>
          );
        },
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center items-center gap-3">
            <button
              className="p-1.5 cursor-pointer rounded-md hover:bg-blue-50 transition-colors"
              onClick={() => navigate(`/blog/view/${row.original._id}`)}
            >
              <Eye size={20} className="text-blue-500" />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-md hover:bg-sky-50 transition-colors"
              onClick={() => navigate(`/blog/edit/${row.original._id}`)}
            >
              <Edit size={20} className="text-sky-500" />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-md hover:bg-red-50 transition-colors"
              onClick={() => setDeleteRow(row.original)}
            >
              <Trash2 size={20} className="text-[#FF3B30]" />
            </button>
          </div>
        ),
      },
    ],
    [navigate],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const endEntry = Math.min(page * limit, total);

  const handleDelete = async () => {
    if (!deleteRow?._id || deleteLoading) return;
    try {
      await dispatch(deleteBlog(deleteRow._id)).unwrap();
      toast.success("Blog deleted successfully!", { toastId: "blog-delete-toast" });
      dispatch(fetchBlogs({ page, limit }));
    } catch (err) {
      toast.error(err || "Failed to delete blog", { toastId: "blog-delete-toast" });
    } finally {
      setDeleteRow(null);
    }
  };

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Blog Management</h1>
      </div>
      <hr className="border-gray-200 mt-4 mb-5" />

      {/* Filter Header */}
      <div className="flex justify-between items-center gap-4 mb-5">
        <div className="flex items-center border border-[#D3D3D3] rounded-lg px-3 bg-white w-72 h-11 focus-within:border-[#E8431A] transition-all shadow-sm">
          <Search size={16} className="text-[#E8431A] mr-2 shrink-0" />
          <input
            type="text"
            aria-label="Search blogs by title or author"
            placeholder="Blog Title, Author"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="bg-transparent outline-none text-sm w-full text-gray-700 placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
  value={categoryFilter}
  onChange={(e) => setCategoryFilter(e.target.value)}
  className="h-11 px-3 border border-[#D3D3D3] rounded-lg text-sm text-gray-600 bg-white outline-none focus:border-[#E8431A] shadow-sm transition-all cursor-pointer pr-8 appearance-none"
  style={{
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%231F2937' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
    backgroundSize: "14px",
  }}
>
  {categories.map((cat) => (
    <option key={cat} value={cat}>
      {cat}
    </option>
  ))}
</select>

          <button
            onClick={() => navigate("/blog/add-blog")}
            className="bg-[#E8431A] cursor-pointer text-white px-5 h-11 rounded-lg flex items-center gap-2 hover:bg-[#D03B15] transition-all font-semibold shadow-md whitespace-nowrap"
          >
            <Plus size={18} />
            <span>Add Blog</span>
          </button>
        </div>
      </div>

      {/* Table Container - Added min-height to prevent jumping */}
      <div className="overflow-x-auto border border-gray-200 rounded-xl min-h-[450px] relative bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`p-4 text-sm font-semibold text-gray-600 ${
                      ["name", "author"].includes(header.column.id)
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
          <tbody className="relative">
            {loading ? (
              <tr>
                <td colSpan={columns.length}>
                  {/* Absolute positioning handles the overlay while keeping the table structure */}
                  <div className="flex items-center justify-center py-32">
                    <LoaderSpinner />
                  </div>
                </td>
              </tr>
            ) : error && blogs.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-16 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => dispatch(fetchBlogs({ page, limit }))}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-10 text-center text-gray-400 text-sm"
                >
                  No blogs found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={`p-4 text-sm text-gray-700 ${
                        ["name", "author"].includes(cell.column.id)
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
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-5">
        <p className="text-sm text-[#E8431A] font-medium">
          {total === 0
            ? "No Entries found"
            : `Showing ${startEntry} to ${endEntry} of ${total} Entries`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>

          {getPageRange()[0] > 1 && (
            <>
              <button
                onClick={() => handlePageChange(1)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 bg-white shadow-sm transition-all"
              >
                1
              </button>
              {getPageRange()[0] > 2 && (
                <span className="w-8 h-8 flex items-center justify-center text-gray-400">
                  ...
                </span>
              )}
            </>
          )}

          {getPageRange().map((p) => (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all shadow-sm ${
                p === page
                  ? "bg-[#1C2434] text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50 bg-white"
              }`}
            >
              {p}
            </button>
          ))}

          {getPageRange()[getPageRange().length - 1] < totalPages && (
            <>
              {getPageRange()[getPageRange().length - 1] < totalPages - 1 && (
                <span className="w-8 h-8 flex items-center justify-center text-gray-400">
                  ...
                </span>
              )}
              <button
                onClick={() => handlePageChange(totalPages)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 bg-white shadow-sm transition-all"
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            type="button"
            aria-label="Next page"
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages || totalPages === 0}
            className="w-8 cursor-pointer h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteRow}
        onCancel={() => {
          if (!deleteLoading) setDeleteRow(null);
        }}
        onConfirm={handleDelete}
        title="Delete Blog"
        message={`Are you sure you want to delete "${deleteRow?.name}"?`}
        loading={deleteLoading}
      />
    </div>
  );
};

export default BlogManagement;

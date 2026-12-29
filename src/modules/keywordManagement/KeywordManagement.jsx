import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Search,
  Plus,
  SquarePen,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import {
  fetchKeywords,
  deleteKeyword,
  toggleKeywordStatus,
} from "../../redux/slice/keyword/getKeywordSlice";

const MAX_VISIBLE_KEYWORDS = 2;

const StatusToggle = ({ id, initialStatus }) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const enabled = initialStatus === "active";

  const handleToggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await dispatch(toggleKeywordStatus(id));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex justify-center items-center group">
      <div className="flex items-center justify-center min-w-[60px] gap-2">
        <label
          className={`relative inline-flex items-center ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <input
            type="checkbox"
            className="sr-only peer"
            checked={enabled}
            onChange={handleToggle}
            disabled={loading}
          />
          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all duration-300 peer-checked:bg-green-500" />
        </label>
        <div className="w-5 h-5 flex items-center justify-center">
          {loading && (
            <Loader2 size={16} className="animate-spin text-gray-400" />
          )}
        </div>
      </div>
    </div>
  );
};

const KeywordManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    data = [],
    loading = false,
    error = null,
    pagination: apiPagination = { currentPage: 1, totalPages: 1, totalRecords: 0, limit: 10 },
  } = useSelector((state) => state.keywordManagement) || {};

  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchKeywordsData = useCallback(() => {
    dispatch(
      fetchKeywords({
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: search.trim(),
      })
    );
  }, [dispatch, pagination.pageIndex, pagination.pageSize, search]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchKeywordsData();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchKeywordsData]);

  // Clean pageIndex if pages shrink
  useEffect(() => {
    if (!loading && data.length === 0 && pagination.pageIndex > 0) {
      setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
    }
  }, [data, loading, pagination.pageIndex]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const confirmDelete = async () => {
    if (!deleteRow?._id || deleting) return;
    setDeleting(true);
    try {
      const result = await dispatch(deleteKeyword(deleteRow._id));
      if (deleteKeyword.fulfilled.match(result)) {
        fetchKeywordsData();
      }
    } finally {
      setDeleting(false);
      setDeleteRow(null);
    }
  };

  const handleView = (rowData) => {
    navigate(`/viewkeyword/${rowData._id}`, { state: rowData });
  };

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) => {
          const pageIndex = info.table.getState().pagination.pageIndex;
          const pageSize = info.table.getState().pagination.pageSize;
          return pageIndex * pageSize + info.row.index + 1;
        },
      },
      {
        header: "Category",
        cell: ({ row }) => {
          const name = row.original.category?.name || "—";
          return (
            <div className="max-w-[150px] truncate mx-auto text-center font-medium" title={name}>
              {name}
            </div>
          );
        },
      },
      {
        header: "Sub Category",
        cell: ({ row }) => {
          const name = row.original.subCategory?.name || "—";
          return (
            <div className="max-w-[150px] truncate mx-auto text-center" title={name}>
              {name}
            </div>
          );
        },
      },
      {
        accessorKey: "keyword",
        header: "Keywords",
        cell: (info) => {
          const all = info.getValue() || [];
          const visible = all.slice(0, MAX_VISIBLE_KEYWORDS);
          const remaining = all.length - MAX_VISIBLE_KEYWORDS;
          return (
            <div className="flex flex-wrap justify-center items-center gap-1.5">
              {visible.map((kw, i) => (
                <span
                  key={i}
                  className="inline-block bg-green-50 border border-green-200 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full"
                >
                  {kw}
                </span>
              ))}
              {remaining > 0 && (
                <button
                  onClick={() => handleView(info.row.original)}
                  className="bg-[#E8431A] text-white text-xs font-semibold px-2.5 py-1 rounded-full"
                >
                  +{remaining} more
                </button>
              )}
            </div>
          );
        },
      },
      {
        header: "Status",
        cell: ({ row }) => (
          <StatusToggle
            id={row.original._id}
            initialStatus={row.original.status}
          />
        ),
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center gap-3">
            <button onClick={() => handleView(row.original)}>
              <Eye
                size={20}
                className="text-blue-500 cursor-pointer hover:scale-110 transition"
              />
            </button>
            <Link to={`/editkeyword/${row.original._id}`} state={row.original}>
              <SquarePen
                size={20}
                className="text-[#00C0E8] cursor-pointer hover:scale-110 transition"
              />
            </Link>
            <button onClick={() => setDeleteRow(row.original)}>
              <Trash2
                size={20}
                className="text-[#E8431A] cursor-pointer hover:scale-110 transition"
              />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: data || [],
    columns,
    pageCount: apiPagination?.totalPages || 1,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const pageIndex = pagination.pageIndex;
  const pageSize = pagination.pageSize;
  const totalPages = apiPagination?.totalPages || 1;
  const totalRecords = apiPagination?.totalRecords || 0;
  const showingFrom = totalRecords === 0 ? 0 : pageIndex * pageSize + 1;
  const showingTo = Math.min((pageIndex + 1) * pageSize, totalRecords);

  const getPageRange = () => {
    const delta = 2;
    const range = [];
    const left = Math.max(0, pageIndex - delta);
    const right = Math.min(totalPages - 1, pageIndex + delta);
    for (let i = left; i <= right; i++) {
      range.push(i);
    }
    return range;
  };

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen">
      <div className="p-7 bg-white rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Keyword Management</h1>
        <hr className="mt-4 mb-8 border-gray-200" />
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-72">
            <Search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              aria-label="Search keywords"
              placeholder="Search"
              value={search}
              onChange={handleSearchChange}
              className="w-full border border-gray-300 bg-[#F8F9FA] rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-1 focus:ring-orange-200"
            />
          </div>
          <Link
            to="/addkeyword"
            className="flex items-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all"
          >
            <Plus size={20} /> Add Keyword
          </Link>
        </div>

        {/* ✅ Fixed: min-h + flex flex-col added to wrapper */}
        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[450px] flex flex-col">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-center text-[15px] border-collapse">
              <thead className="bg-[#F1F2F4]">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap"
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
                    {/* ✅ Fixed: py-20 text-center — same as location management */}
                    <td colSpan={6} className="py-20 text-center">
                      <LoaderSpinner />
                    </td>
                  </tr>
                ) : error && data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <p className="text-sm font-semibold text-red-600">{error}</p>
                      <button
                        type="button"
                        onClick={fetchKeywordsData}
                        className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : data.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="p-3 text-gray-700 whitespace-nowrap">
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
                    <td colSpan={6} className="py-12 text-gray-500">
                      No Keywords found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between items-center mt-6 text-[15px]">
          <span className="text-[#E8431A] font-semibold">
            Showing {showingFrom} to {showingTo} of {totalRecords} Entries
          </span>
          <div className="flex gap-2 items-center">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage() || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-30 transition-all cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>

            {getPageRange()[0] > 0 && (
              <>
                <button
                  onClick={() => table.setPageIndex(0)}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] transition-all cursor-pointer font-medium"
                >
                  1
                </button>
                {getPageRange()[0] > 1 && (
                  <span className="w-6 text-center text-gray-400">...</span>
                )}
              </>
            )}

            {getPageRange().map((i) => (
              <button
                key={i + 1}
                onClick={() => table.setPageIndex(i)}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors cursor-pointer font-medium ${
                  pageIndex === i
                    ? "bg-[#E8431A] text-white"
                    : "border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08]"
                }`}
              >
                {i + 1}
              </button>
            ))}

            {getPageRange()[getPageRange().length - 1] < totalPages - 1 && (
              <>
                {getPageRange()[getPageRange().length - 1] < totalPages - 2 && (
                  <span className="w-6 text-center text-gray-400">...</span>
                )}
                <button
                  onClick={() => table.setPageIndex(totalPages - 1)}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] transition-all cursor-pointer font-medium"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              aria-label="Next page"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage() || loading}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-[#D3D3D3] text-[#353535] hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-30 transition-all cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <ConfirmModal
          isOpen={!!deleteRow}
          title="Delete Keyword"
          message={`Are you sure you want to delete this keyword entry?`}
          confirmText="Delete"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setDeleteRow(null);
          }}
          onConfirm={confirmDelete}
        />
      </div>
    </div>
  );
};

export default KeywordManagement;

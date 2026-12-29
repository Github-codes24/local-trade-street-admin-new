import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { gettelecaller } from "../../redux/slice/telecaller/getCallerSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ConfirmModal from "../../components/common/ConfirmModal";
import {
  deleteTelecaller,
  clearDeleteState,
  updateTelecallerStatus,
} from "../../redux/slice/telecaller/viewCallerSlice";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Eye,
  Edit,
  Trash2,
  RotateCcw,
} from "lucide-react";

const TelecallerManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { telecallers = [], loading, error } = useSelector(
    (state) => state.gettelecaller || {}
  );
  const { deleteLoading, deleteSuccess, statusLoading } = useSelector(
    (state) => state.viewTelecaller || {}
  );

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedName, setSelectedName] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const dropdownRef = useRef(null);

  // Close status dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch list in bulk to support client-side status filtering across pages
  const refreshList = useCallback(() => {
    dispatch(
      gettelecaller({
        page: 1,
        limit: 1000,
        search,
      })
    );
  }, [dispatch, search]);

  const handleStatusFilterSelect = (status) => {
    setSelectedStatus(status);
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    setShowStatusDropdown(false);
  };

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  useEffect(() => {
    if (deleteSuccess) {
      dispatch(clearDeleteState());
      refreshList();
      setShowDeleteModal(false);
      setSelectedId(null);
      setSelectedName("");
    }
  }, [deleteSuccess, dispatch, refreshList]);

  const handleDeleteClick = useCallback((id, name) => {
    setSelectedId(id);
    setSelectedName(name || "this telecaller");
    setShowDeleteModal(true);
  }, []);

  const handleDeleteConfirm = () => {
    if (!selectedId || deleteLoading) return;
    dispatch(deleteTelecaller(selectedId));
  };

  const handleToggleStatus = useCallback(
    async (id, currentStatus) => {
      if (!id || togglingId || statusLoading) return;
      const newStatus = currentStatus === "Active" ? "Blocked" : "Active";
      setTogglingId(id);
      try {
        const result = await dispatch(
          updateTelecallerStatus({ id, newStatus })
        );
        if (updateTelecallerStatus.fulfilled.match(result)) {
          refreshList();
        }
      } finally {
        setTogglingId(null);
      }
    },
    [dispatch, refreshList, togglingId, statusLoading]
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700 hover:bg-green-200";
      case "Blocked":
        return "bg-red-100 text-red-600 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-600 hover:bg-gray-200";
    }
  };

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) =>
          info.table.getState().pagination.pageIndex *
            info.table.getState().pagination.pageSize +
          info.row.index +
          1,
      },
      { accessorKey: "name", header: "Telecaller Name" },
      { accessorKey: "mobileNumber", header: "Mobile Number" },
      { accessorKey: "email", header: "Email Address" },
      {
        accessorKey: "target",
        header: "Target",
        cell: (info) => info.getValue() || "N/A",
      },
      {
        header: "Status",
        cell: (info) => {
          const row = info.row.original;
          const isToggling = togglingId === row._id;

          return (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => handleToggleStatus(row._id, row.status)}
                disabled={isToggling || statusLoading}
                aria-label={`Toggle status for ${row.name || "telecaller"}`}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                  ${getStatusStyle(row.status)}
                  ${isToggling || statusLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                {isToggling ? "Updating..." : row.status || "Unknown"}
              </button>
            </div>
          );
        },
      },
      {
        header: "Actions",
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate(`/telecaller/view-telecaller/${row._id}`)
                }
                title="View Telecaller & Assigned Leads"
                aria-label={`View ${row.name || "telecaller"}`}
                className="p-1 rounded-md text-blue-500 hover:bg-blue-50 cursor-pointer"
              >
                <Eye size={18} />
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate(`/telecaller/edit-telecaller/${row._id}`)
                }
                title="Edit Telecaller"
                aria-label={`Edit ${row.name || "telecaller"}`}
                className="p-1 rounded-md text-[#00A8CC] hover:bg-cyan-50 cursor-pointer"
              >
                <Edit size={18} />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteClick(row._id, row.name)}
                title="Delete Telecaller"
                aria-label={`Delete ${row.name || "telecaller"}`}
                className="p-1 rounded-md text-red-500 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={18} />
              </button>
            </div>
          );
        },
      },
    ],
    [navigate, togglingId, statusLoading, handleToggleStatus, handleDeleteClick]
  );

  const filteredTelecallers = useMemo(() => {
    if (!Array.isArray(telecallers)) return [];
    return telecallers.filter((item) => {
      if (!selectedStatus) return true;
      return String(item.status).toLowerCase() === selectedStatus.toLowerCase();
    });
  }, [telecallers, selectedStatus]);

  const table = useReactTable({
    data: filteredTelecallers,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
    autoResetPageIndex: false,
  });

  useEffect(() => {
    const rowCount = table.getRowModel().rows.length;
    const pageIndex = table.getState().pagination.pageIndex;

    if (!loading && rowCount === 0 && pageIndex > 0) {
      table.previousPage();
    }
  }, [filteredTelecallers, loading, table]);

  const totalEntries = filteredTelecallers.length;
  const showingFrom =
    totalEntries > 0 ? pagination.pageIndex * pagination.pageSize + 1 : 0;
  const showingTo = Math.min(
    (pagination.pageIndex + 1) * pagination.pageSize,
    totalEntries
  );

  return (
    <div className="bg-white p-6 rounded-lg">
      <h1 className="text-2xl font-bold text-slate-900">
        Telecaller Management
      </h1>
      <hr className="border-gray-300 mt-4 mb-4" />

      <div className="flex flex-wrap justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#D3D3D3] rounded-lg px-4 bg-[#F7F8F9] w-72 h-11">
            <Search size={18} className="text-[#666666] mr-2 flex-shrink-0" />
            <input
              type="text"
              aria-label="Search telecallers"
              placeholder="Search telecallers..."
              className="bg-transparent outline-none text-sm text-gray-700 w-full"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowStatusDropdown((prev) => !prev)}
              aria-label="Filter by status"
              className="flex items-center justify-between border border-[#D3D3D3] rounded-lg px-4 h-11 w-44 bg-[#F7F8F9] cursor-pointer hover:bg-gray-100 transition-all select-none"
            >
              <span className="text-sm text-gray-700">
                {selectedStatus || "All Status"}
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  showStatusDropdown ? "rotate-180" : ""
                }`}
              />
            </button>
            {showStatusDropdown && (
              <div className="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleStatusFilterSelect("")}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  All Status
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusFilterSelect("Active")}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusFilterSelect("Blocked")}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Blocked
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={refreshList}
            disabled={loading}
            className="flex items-center gap-2 border border-gray-200 bg-[#F7F8F9] hover:bg-gray-100 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-lg cursor-pointer disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => navigate("/telecaller/add-telecaller")}
            className="bg-[#E8431A] hover:bg-[#D03B15] cursor-pointer text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            + Add Telecaller
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshList}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-x-auto border border-gray-100 rounded-2xl relative min-h-[420px]">
        <table className="w-full border-collapse">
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
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-20">
                  <div className="flex justify-center items-center w-full">
                    <LoaderSpinner />
                  </div>
                </td>
              </tr>
            ) : error && filteredTelecallers.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-10 text-center text-red-600 text-sm"
                >
                  Unable to load telecallers. Please retry when the backend is reachable.
                </td>
              </tr>
            ) : filteredTelecallers.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-10 text-center text-gray-500 text-sm"
                >
                  No telecallers found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="p-3 text-sm text-center whitespace-nowrap"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3 mt-4 text-sm">
        <p className="text-slate-600 font-semibold">
          Showing {showingFrom} to {showingTo} of {totalEntries} Entries
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} />
          </button>
          {Array.from({ length: Math.max(table.getPageCount(), 1) }).map(
            (_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => table.setPageIndex(i)}
                className={`w-10 h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  table.getState().pagination.pageIndex === i
                    ? "bg-[#E8431A] text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-100 border border-transparent"
                }`}
              >
                {i + 1}
              </button>
            )
          )}
          <button
            type="button"
            aria-label="Next page"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Telecaller"
        message={`Are you sure you want to delete ${selectedName}? This action cannot be undone.`}
        confirmText={deleteLoading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        loading={deleteLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (!deleteLoading) {
            setShowDeleteModal(false);
          }
        }}
      />
    </div>
  );
};

export default TelecallerManagement;

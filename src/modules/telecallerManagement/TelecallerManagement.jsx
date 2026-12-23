import { useState, useMemo, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { gettelecaller } from "../../redux/slice/telecaller/getCallerSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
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
} from "lucide-react";

const TelecallerManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { telecallers = [], loading } = useSelector(
    (state) => state.gettelecaller || {},
  );
  const { deleteLoading, deleteSuccess, statusLoading } = useSelector(
    (state) => state.viewTelecaller,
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

  // Fetch list on dependency changes
  useEffect(() => {
    refreshList();
  }, [refreshList]);

  useEffect(() => {
    if (deleteSuccess) {
      dispatch(clearDeleteState());
      refreshList();
      setShowDeleteModal(false);
    }
  }, [deleteSuccess, dispatch, refreshList]);

  const handleDeleteClick = (id, name) => {
    setSelectedId(id);
    setSelectedName(name);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedId) {
      dispatch(deleteTelecaller(selectedId));
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Blocked" : "Active";
    setTogglingId(id);
    await dispatch(updateTelecallerStatus({ id, newStatus }));
    refreshList();
    setTogglingId(null);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-600 hover:bg-green-200";
      case "Blocked":
        return "bg-red-100 text-red-500 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-500 hover:bg-gray-200";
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
        header: "Status",
        cell: (info) => {
          const row = info.row.original;
          const isToggling = togglingId === row._id;

          return (
            <div className="flex justify-center">
              <button
                onClick={() => handleToggleStatus(row._id, row.status)}
                disabled={isToggling || statusLoading}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                  ${getStatusStyle(row.status)}
                  ${isToggling ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                {isToggling ? "..." : row.status}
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
            <div className="flex items-center justify-center gap-4">
              <Eye
                size={20}
                onClick={() =>
                  navigate(`/telecaller/view-telecaller/${row._id}`)
                }
                className="text-blue-500 cursor-pointer"
              />
              <Edit
                size={20}
                onClick={() =>
                  navigate(`/telecaller/edit-telecaller/${row._id}`)
                }
                className="text-[#00C0E8] cursor-pointer"
              />
              <Trash2
                size={20}
                className="text-red-500 cursor-pointer"
                onClick={() => handleDeleteClick(row._id, row.name)}
              />
            </div>
          );
        },
      },
    ],
    [navigate, togglingId, statusLoading],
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

  const showingFrom = totalEntries > 0 ? pagination.pageIndex * pagination.pageSize + 1 : 0;
  const showingTo = Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalEntries);

  return (
    <div className="bg-white p-6 rounded-lg">
      <ToastContainer position="top-right" autoClose={3000} />

      <h1 className="text-2xl font-bold">Telecaller Management</h1>
      <hr className="border-gray-300 mt-4 py-2" />

      <div className="flex justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-[#D3D3D3] rounded-lg px-4 bg-[#F7F8F9] w-72 h-11">
            <Search size={18} className="text-[#666666] mr-2" />
            <input
              type="text"
              placeholder="Search "
              className="bg-transparent outline-none text-sm text-[#666666] w-full"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <div
              onClick={() => setShowStatusDropdown(!showStatusDropdown)}
              className="flex items-center justify-between border border-[#D3D3D3] rounded-lg px-4 h-11 w-44 bg-[#F7F8F9] cursor-pointer hover:bg-gray-100 transition-all select-none"
            >
              <span className="text-sm text-gray-700">{selectedStatus || "Select Status"}</span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${showStatusDropdown ? "rotate-180" : ""}`}
              />
            </div>
            {showStatusDropdown && (
              <div className="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                <div
                  onClick={() => handleStatusFilterSelect("")}
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  All Status
                </div>
                <div
                  onClick={() => handleStatusFilterSelect("Active")}
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Active
                </div>
                <div
                  onClick={() => handleStatusFilterSelect("Blocked")}
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Blocked
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          {/* <button className="bg-[#16A34A] text-white text-sm font-semibold px-5 py-2.5 rounded-lg">
            Assign Leads
          </button> */}
          <button
            onClick={() => navigate("/telecaller/add-telecaller")}
            className="bg-[#16A34A] cursor-pointer text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
          >
            + Add Telecaller
          </button>
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-100 rounded-2xl relative min-h-[600px]">
        <table className="w-full border-collapse">
          <thead className="bg-[#F1F2F4]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-4 text-center text-sm font-semibold text-gray-900"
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
                <td colSpan={columns.length} className="py-20">
                  <div className="flex justify-center items-center w-full">
                    <LoaderSpinner />
                  </div>
                </td>
              </tr>
            ) : filteredTelecallers.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-4 text-center text-gray-500"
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
                    <td key={cell.id} className="p-3 text-sm text-center">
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

      <div className="flex justify-between items-center mt-4 text-sm">
        <p className="text-[#EA740C] font-semibold">
          Showing {showingFrom} to {showingTo} of {totalEntries} Entries
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          {Array.from({ length: Math.max(table.getPageCount(), 1) }).map(
            (_, i) => (
              <button
                key={i}
                onClick={() => table.setPageIndex(i)}
                className={`w-10 h-10 rounded-full text-sm font-semibold transition-all ${
                  table.getState().pagination.pageIndex === i
                    ? "bg-[#1D2144] text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-100 border border-transparent"
                }`}
              >
                {i + 1}
              </button>
            ),
          )}
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {showDeleteModal && (
     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
  <div className="bg-white rounded-xl shadow-lg p-6 w-[360px] max-w-[90vw] flex flex-col gap-4 overflow-hidden">
    <h2 className="text-lg font-bold text-gray-800">
      Delete Telecaller
    </h2>

    <p className="text-sm text-gray-500 break-words">
      Are you sure you want to delete{" "}
      <span className="font-semibold text-gray-800 break-all">
        {selectedName}
      </span>
      ? This action cannot be undone.
    </p>

    <div className="flex justify-end gap-3 mt-2">
      <button
        onClick={() => setShowDeleteModal(false)}
        disabled={deleteLoading}
        className="px-5 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        onClick={handleDeleteConfirm}
        disabled={deleteLoading}
        className="px-5 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {deleteLoading ? "Deleting..." : "Delete"}
      </button>
    </div>
  </div>
</div>
      )}
    </div>
  );
};

export default TelecallerManagement;

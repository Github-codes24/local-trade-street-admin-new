import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCustomers, deleteCustomer } from "../../redux/slice/customer/getCustomerSlice";
import { toggleCustomerStatus } from "../../redux/slice/customer/toggleStatusSlice";
import * as XLSX from "xlsx";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  Download,
  X,
} from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const getCreatedDateFromId = (id) => {
  if (!id || id.length !== 24) return null;
  const timestamp = parseInt(id.substring(0, 8), 16);
  return new Date(timestamp * 1000);
};

const LoaderSpinner = () => (
  <div className="flex justify-center items-center h-64 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

const StatusToggle = ({ customerId, initialStatus, onToggle }) => {
  const [enabled, setEnabled] = useState(
    initialStatus?.toLowerCase() === "active",
  );
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setEnabled(initialStatus?.toLowerCase() === "active");
  }, [initialStatus]);

  const handleToggle = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    const result = await onToggle(customerId);
    if (result) {
      setEnabled((prev) => !prev);
    }
    setIsUpdating(false);
  };

  return (
    <div className="flex justify-center">
      <label
        className={`relative inline-flex items-center ${
          isUpdating ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        } transition-opacity duration-200`}
      >
        <input
          type="checkbox"
          className="sr-only peer"
          checked={enabled}
          onChange={handleToggle}
          disabled={isUpdating}
          aria-label={`Toggle status for customer ${customerId}`}
        />
        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all duration-500 peer-checked:bg-green-500"></div>
      </label>
    </div>
  );
};

const CustomerManagement = () => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Select Status");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // ✅ FIX 1: Track whether it's the very first load
  const isInitialLoad = useRef(true);

  const { customers, loading, error } = useSelector(
    (state) => state.customer,
  );

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);

  const options = ["Active", "Blocked"];

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    dispatch(
      fetchCustomers({
        page: 1,
        limit: 1000,
        search: "",
      }),
    ).finally(() => {
      // ✅ FIX 2: After first fetch completes, mark initial load done
      isInitialLoad.current = false;
    });
  }, [dispatch]);

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

  const refetchCustomers = useCallback(() => {
    dispatch(
      fetchCustomers({
        page: 1,
        limit: 1000,
        search: "",
      }),
    );
  }, [dispatch]);

  const handleStatusToggle = useCallback(
    async (id) => {
      const resultAction = await dispatch(toggleCustomerStatus(id));
      if (toggleCustomerStatus.fulfilled.match(resultAction)) {
        const newStatus = resultAction.payload?.status;
        const msg =
          newStatus && newStatus !== "toggled"
            ? `Customer ${newStatus === "active" ? "activated" : "blocked"} successfully`
            : resultAction.payload?.message || "Customer status updated successfully";
        toast.success(msg, { toastId: `customer-status-${id}` });
        refetchCustomers();
        return true;
      } else {
        const errMsg = resultAction.payload || "Failed to update status";
        toast.error(errMsg, { toastId: `customer-status-${id}` });
        return false;
      }
    },
    [dispatch, refetchCustomers],
  );

  const handleDeleteConfirm = async () => {
    if (isDeleting || isDeletingRef.current || !customerToDelete) return;
    setIsDeleting(true);
    isDeletingRef.current = true;

    try {
      const res = await dispatch(deleteCustomer(customerToDelete._id)).unwrap();
      const msg = res?.message || "Customer deleted successfully";
      toast.success(msg);
      setCustomerToDelete(null);
      refetchCustomers();
    } catch (err) {
      const errMsg = err?.message || (typeof err === "string" ? err : "Failed to delete customer");
      toast.error(errMsg);
    } finally {
      setIsDeleting(false);
      isDeletingRef.current = false;
    }
  };



  const filteredData = useMemo(() => {
    if (!customers) return [];
    const lowerSearch = search.toLowerCase().trim();
    let searched = customers.filter((item) => {
      const matchName = item.name?.toLowerCase().includes(lowerSearch);
      const matchPhone = String(item.phone || item.mobile || "").toLowerCase().includes(lowerSearch);
      return matchName || matchPhone;
    });

    if (fromDate) {
      const from = new Date(fromDate);
      from.setHours(0, 0, 0, 0);
      searched = searched.filter((item) => {
        const regDate = item.createdAt ? new Date(item.createdAt) : getCreatedDateFromId(item._id);
        if (!regDate) return false;
        return regDate >= from;
      });
    }

    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      searched = searched.filter((item) => {
        const regDate = item.createdAt ? new Date(item.createdAt) : getCreatedDateFromId(item._id);
        if (!regDate) return false;
        return regDate <= to;
      });
    }

    return searched.filter((item) => {
      const matchStatus =
        selected === "Select Status" || capitalize(item.status) === selected;
      return matchStatus;
    });
  }, [customers, search, selected, fromDate, toDate]);

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast.warn("No customer data available to export");
      return;
    }

    // Format the data for Excel sheet
    const excelData = filteredData.map((item, index) => {
      const date = item.createdAt ? new Date(item.createdAt) : getCreatedDateFromId(item._id);
      return {
        "S.No.": index + 1,
        "Customer Name": item.name ? item.name.charAt(0).toUpperCase() + item.name.slice(1) : "-",
        "Mobile Number": item.phone || item.mobile || "-",
        "Status": item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : "-",
        "Created Date": date ? date.toLocaleDateString("en-IN") : "-",
      };
    });

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Customers");

    // Adjust column widths automatically
    const max_width = excelData.reduce((w, r) => Math.max(w, r["Customer Name"].length), 15);
    worksheet["!cols"] = [
      { wch: 8 },  // S.No.
      { wch: Math.max(max_width, 15) }, // Customer Name
      { wch: 15 }, // Mobile Number
      { wch: 12 }, // Status
      { wch: 15 }  // Created Date
    ];

    // Download the file
    XLSX.writeFile(workbook, "Customer_Management_Export.xlsx");
    toast.success("Excel sheet downloaded successfully!");
  };



  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setFromDate("");
    setToDate("");
    setSelected("Select Status");
    setOpen(false);
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
  };

  const paginatedData = useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize;
    const end = start + pagination.pageSize;
    return filteredData.slice(start, end);
  }, [filteredData, pagination]);

  useEffect(() => {
    if (!loading && paginatedData.length === 0 && pagination.pageIndex > 0) {
      setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
    }
  }, [paginatedData, loading, pagination.pageIndex]);

  const total = filteredData.length;
  const totalPages = Math.ceil(total / pagination.pageSize) || 1;

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) => (
          <div className="text-center text-gray-900 text-sm">
            {pagination.pageIndex * pagination.pageSize + info.row.index + 1}
          </div>
        ),
      },
      {
        accessorKey: "name",
        header: "Customer Name",
        cell: (info) => (
          <div className="text-center font-semibold text-gray-800 text-sm max-w-[150px] truncate mx-auto block" title={info.getValue() ? capitalize(info.getValue()) : ""}>
            {capitalize(info.getValue())}
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Mobile Number",
        cell: (info) => (
          <div className="text-center text-gray-700 text-sm">
            {info.row.original.phone || info.row.original.mobile || "—"}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created Date",
        cell: (info) => {
          const date = info.getValue() ? new Date(info.getValue()) : getCreatedDateFromId(info.row.original._id);
          return (
            <div className="text-center text-gray-700 text-sm">
              {date ? date.toLocaleDateString("en-IN") : "-"}
            </div>
          );
        },
      },
      {
        header: "Toggle Status",
        cell: (info) => (
          <StatusToggle
            customerId={info.row.original._id}
            initialStatus={info.row.original.status}
            onToggle={handleStatusToggle}
          />
        ),
      },
      {
        header: "Actions",
        cell: (info) => (
          <div className="flex justify-center items-center gap-1">
            <button
              onClick={() =>
                navigate("/customer/profile", {
                  state: info.row.original,
                })
              }
              title="View Customer Profile"
              aria-label="View customer profile"
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#007AFF] transition-all"
            >
              <Eye size={20} />
            </button>
            <button
              onClick={() => setCustomerToDelete(info.row.original)}
              title="Delete Customer"
              aria-label="Delete customer"
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#E8431A] transition-all"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ),
      },
    ],
    [navigate, pagination, handleStatusToggle],
  );

  const table = useReactTable({
    data: paginatedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  });

  const getPageRange = () => {
    const delta = 2;
    const range = [];
    const left = Math.max(0, pagination.pageIndex - delta);
    const right = Math.min(totalPages - 1, pagination.pageIndex + delta);
    for (let i = left; i <= right; i++) {
      range.push(i);
    }
    return range;
  };

  // ✅ FIX 3: Only show full-screen loader on initial load,
  //           not on every refetch (toggle, pagination, search)
  const showFullLoader = loading && isInitialLoad.current;

  return (
    <div className="bg-white p-6 rounded-lg min-h-screen font-sans">
      <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
      <hr className="border-gray-200 mt-4 py-2" />

      {/* Search + Date Filters + Buttons Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-6 relative">
        
        {/* Left Side: Search + Date Inputs */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center border border-gray-300 rounded-lg px-4 bg-gray-50 w-full sm:w-64 h-11 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
            <Search size={18} className="text-[#E8431A] mr-2" />
            <input
              type="text"
              placeholder="Search Name or Phone"
              aria-label="Search customers by name or phone"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="bg-transparent outline-none text-sm w-full text-gray-700"
            />
          </div>

          {/* From Date */}
          <div className="flex items-center border border-gray-300 rounded-lg px-3 bg-gray-50 h-11 w-full sm:w-44 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
            <span className="text-xs text-gray-400 mr-2 font-medium">From:</span>
            <input
              type="date"
              aria-label="Filter customers from date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-transparent outline-none text-sm w-full text-gray-700 cursor-pointer"
            />
          </div>

            {/* To Date */}
            <div className="flex items-center border border-gray-300 rounded-lg px-3 bg-gray-50 h-11 w-full sm:w-44 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
              <span className="text-xs text-gray-400 mr-2 font-medium">To:</span>
              <input
                type="date"
                aria-label="Filter customers to date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className="bg-transparent outline-none text-sm w-full text-gray-700 cursor-pointer"
              />
            </div>

            {(searchInput || fromDate || toDate || selected !== "Select Status") && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="flex items-center justify-center p-2.5 h-11 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 hover:text-red-500 text-gray-400 transition-all cursor-pointer"
                title="Clear Filters"
                aria-label="Clear customer filters"
              >
                <X size={16} />
              </button>
            )}
          </div>

        {/* Right Side: Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
          {/* Download Button */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="flex items-center justify-center gap-2 px-3.5 h-11 text-xs font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] active:scale-[0.98] rounded-xl shadow-sm transition-all duration-200 cursor-pointer w-full sm:w-auto"
          >
            <Download size={15} />
            <span>Download</span>
          </button>

          {/* Status Dropdown */}
          <div className="relative w-full sm:w-auto">
            <div
              onClick={() => setOpen(!open)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setOpen((previous) => !previous);
                }
              }}
              className="flex items-center justify-between border border-gray-300 rounded-lg px-4 h-11 w-full sm:w-44 bg-gray-50 cursor-pointer shadow-sm hover:bg-gray-100 transition-all"
            >
              <span className="text-sm text-gray-700">{selected}</span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </div>
            {open && (
              <div className="absolute right-0 mt-1 w-full sm:w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                {options.map((option) => (
                  <div
                    key={option}
                    onClick={() => {
                      setSelected(option);
                      setOpen(false);
                      setPagination((previous) => ({ ...previous, pageIndex: 0 }));
                    }}
                    className="px-4 py-2.5 text-sm hover:bg-orange-50 cursor-pointer transition-colors text-[#353535]"
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm">
        <table className="w-full border-collapse">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-gray-100">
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
          <tbody className="divide-y divide-gray-100">
            {/* ✅ FIX 4: showFullLoader use karo, loading nahi */}
            {showFullLoader ? (
              <tr>
                <td colSpan={columns.length} className="py-20">
                  <LoaderSpinner />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={columns.length} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 text-red-600">
                    <p role="alert">{error}</p>
                    <button
                      type="button"
                      onClick={refetchCustomers}
                      disabled={loading}
                      className="rounded-lg bg-[#E8431A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : filteredData.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  // ✅ FIX 5: Refetch ke waqt rows dim ho jaate hain (optional UX)
                  className={`hover:bg-gray-50 transition-colors ${
                    loading ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-4">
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
                <td colSpan={columns.length} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <Search size={48} className="mb-2 opacity-20" />
                    <p className="text-lg font-medium">No Customers Found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Section */}
      {!showFullLoader && total > 0 && (
        <div className="flex justify-between items-center mt-8 text-sm">
          <span className="text-[#E8431A] font-medium">
            Showing {pagination.pageIndex * pagination.pageSize + 1} to{" "}
            {Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)}{" "}
            of {total} Entries
          </span>

          <div className="flex gap-2 items-center">
            <button
              onClick={() =>
                setPagination((p) => ({ ...p, pageIndex: p.pageIndex - 1 }))
              }
              disabled={pagination.pageIndex === 0}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={20} />
            </button>

            {getPageRange()[0] > 0 && (
              <>
                <button
                  onClick={() => setPagination((p) => ({ ...p, pageIndex: 0 }))}
                  className="w-10 h-10 rounded-full text-sm font-bold border border-gray-300 hover:bg-gray-50"
                >
                  1
                </button>
                {getPageRange()[0] > 1 && (
                  <span className="w-8 text-center text-gray-400">...</span>
                )}
              </>
            )}

            {getPageRange().map((i) => (
              <button
                key={i}
                onClick={() => setPagination((p) => ({ ...p, pageIndex: i }))}
                className={`w-10 h-10 rounded-full text-sm font-bold transition-all border ${
                  pagination.pageIndex === i
                    ? "bg-[#E8431A] text-white border-[#E8431A] shadow-md"
                    : "border-gray-300 hover:bg-gray-50 text-gray-500"
                }`}
              >
                {i + 1}
              </button>
            ))}

            {getPageRange()[getPageRange().length - 1] < totalPages - 1 && (
              <>
                {getPageRange()[getPageRange().length - 1] < totalPages - 2 && (
                  <span className="w-8 text-center text-gray-400">...</span>
                )}
                <button
                  onClick={() =>
                    setPagination((p) => ({
                      ...p,
                      pageIndex: totalPages - 1,
                    }))
                  }
                  className="w-10 h-10 rounded-full text-sm font-bold border border-gray-300 hover:bg-gray-50"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() =>
                setPagination((p) => ({ ...p, pageIndex: p.pageIndex + 1 }))
              }
              disabled={pagination.pageIndex >= totalPages - 1}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!customerToDelete}
        onCancel={() => !isDeleting && setCustomerToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Customer"
        message={`Are you sure you want to delete customer "${customerToDelete?.name ? capitalize(customerToDelete.name) : ""}"?`}
        loading={isDeleting}
      />
    </div>
  );
};

export default CustomerManagement;

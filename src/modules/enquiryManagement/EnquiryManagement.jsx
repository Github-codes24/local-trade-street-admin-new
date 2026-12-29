import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEnquiries,
  deleteEnquiry,
  updateEnquiryStatus,
} from "../../redux/slice/enquiry/getEnquirySlice";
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
  Calendar,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/common/ConfirmModal";
import { toast } from "react-toastify";

// Loader Spinner Component
const LoaderSpinner = () => (
  <div className="flex justify-center items-center h-64 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

const STATUS_CONFIG = {
  Pending: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
  },
  "In Progress": {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  Resolved: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
  },
  Closed: {
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-300",
  },
  Cancelled: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
  },
};

const ALL_STATUSES = ["Pending", "In Progress", "Resolved", "Closed", "Cancelled"];

const TableStatusSelect = ({ currentStatus = "Pending", onChange }) => {
  if (!ALL_STATUSES.includes(currentStatus)) {
    return (
      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
        {currentStatus || "—"}
      </span>
    );
  }

  const cfg = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.Pending;

  return (
    <select
      aria-label="Change enquiry status"
      value={currentStatus}
      onChange={(e) => onChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      className={`cursor-pointer px-2.5 py-1 text-xs font-bold rounded-lg border outline-none transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-90 shadow-2xs`}
    >
      {ALL_STATUSES.map((st) => (
        <option key={st} value={st} className="bg-white text-slate-800 font-medium text-xs">
          {st}
        </option>
      ))}
    </select>
  );
};

const EnquiryManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { enquiries, loading, error } = useSelector((state) => state.enquiry);

  // States
  const [search, setSearch] = useState("");
  const [selectedSource, setSelectedSource] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("Select Status");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [openDropdown, setOpenDropdown] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const statusOptions = ["All Statuses", "Pending", "In Progress", "Resolved", "Closed", "Cancelled"];

  const refetch = useCallback(() => {
    dispatch(
      fetchEnquiries({
        page: 1,
        limit: 1000,
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setSelectedSource("all");
    setSelectedStatus("Select Status");
    setSearch("");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

  // Filter Data
  const filteredData = useMemo(() => {
    if (!enquiries) return [];
    const lowerSearch = search.toLowerCase().trim();
    let result = enquiries.filter((item) => {
      const matchSearch =
        !lowerSearch ||
        (item.name && item.name.toLowerCase().includes(lowerSearch)) ||
        (item.email && item.email.toLowerCase().includes(lowerSearch)) ||
        (item.phone && String(item.phone).toLowerCase().includes(lowerSearch)) ||
        (item.subject && item.subject.toLowerCase().includes(lowerSearch)) ||
        (item.enquiry && item.enquiry.toLowerCase().includes(lowerSearch)) ||
        (item.vendor?.companyName && item.vendor.companyName.toLowerCase().includes(lowerSearch)) ||
        (item.vendor?.venId && item.vendor.venId.toLowerCase().includes(lowerSearch));

      const matchStatus =
        selectedStatus === "Select Status" ||
        selectedStatus === "All Statuses" ||
        (item.status || "Pending") === selectedStatus;

      const isVendorMessage =
        item.senderRole === "vendor" || item.type === "vendor_contact";
      const type = String(item.type || "").toLowerCase();
      const status = String(item.status || "").toLowerCase();
      const isCall = type === "call" || status === "call";
      const isEnquiry = type === "enquiry" || status === "enquiry";

      const matchSource =
        selectedSource === "all" ||
        (selectedSource === "vendor" && isVendorMessage) ||
        (selectedSource === "customer" && !isVendorMessage) ||
        (selectedSource === "call" && isCall) ||
        (selectedSource === "enquiry" && isEnquiry);

      return matchSearch && matchStatus && matchSource;
    });

    if (startDate) {
      const from = new Date(startDate);
      from.setHours(0, 0, 0, 0);
      result = result.filter((item) => {
        if (!item.createdAt) return false;
        return new Date(item.createdAt) >= from;
      });
    }

    if (endDate) {
      const to = new Date(endDate);
      to.setHours(23, 59, 59, 999);
      result = result.filter((item) => {
        if (!item.createdAt) return false;
        return new Date(item.createdAt) <= to;
      });
    }

    return result;
  }, [enquiries, search, selectedStatus, selectedSource, startDate, endDate]);

  const paginatedData = useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize;
    const end = start + pagination.pageSize;
    return filteredData.slice(start, end);
  }, [filteredData, pagination]);

  const total = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(total / pagination.pageSize));

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) =>
          pagination.pageIndex * pagination.pageSize + info.row.index + 1,
      },
      {
        header: "Type / Source",
        cell: (info) => {
          const item = info.row.original;
          const isVendor =
            item.senderRole === "vendor" || item.type === "vendor_contact";
          if (isVendor) {
            return (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 inline-block whitespace-nowrap">
                Vendor Support
              </span>
            );
          }
          if (item.type === "contact") {
            return (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 inline-block whitespace-nowrap">
                Contact Form
              </span>
            );
          }
          if (String(item.type || "").toLowerCase() === "call") {
            return (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 inline-block whitespace-nowrap">
                Call
              </span>
            );
          }
          if (String(item.type || "").toLowerCase() === "enquiry") {
            return (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block whitespace-nowrap">
                Enquiry
              </span>
            );
          }
          return (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 inline-block whitespace-nowrap">
              Customer Lead
            </span>
          );
        },
      },
      {
        header: "From / Business",
        cell: (info) => {
          const item = info.row.original;
          const isVendor =
            item.senderRole === "vendor" || item.type === "vendor_contact";

          if (isVendor) {
            return (
              <div className="text-left mx-auto max-w-[200px]">
                <p className="font-bold text-sm text-gray-900 truncate" title={item.vendor?.companyName || item.name}>
                  {item.vendor?.companyName || item.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded border border-amber-200">
                    {item.vendor?.venId || "VENDOR"}
                  </span>
                  <span className="text-xs text-gray-500 truncate">
                    {item.name}
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div className="text-left mx-auto max-w-[180px]">
              <span className="font-semibold text-sm text-gray-800 block truncate" title={item.name}>
                {capitalize(item.name) || "Customer"}
              </span>
              {item.category && (
                <span className="text-xs text-emerald-600 block truncate font-medium">
                  {item.category}
                </span>
              )}
              {Array.isArray(item.services) && item.services.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {item.services.slice(0, 2).map((svc, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded"
                    >
                      {svc}
                    </span>
                  ))}
                  {item.services.length > 2 && (
                    <span className="text-[10px] text-blue-600 font-semibold">
                      +{item.services.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        header: "Subject / Message",
        cell: (info) => {
          const item = info.row.original;
          return (
            <div className="line-clamp-2 max-w-xs text-left mx-auto break-words" title={item.enquiry || ""}>
              {item.subject && (
                <p className="font-bold text-xs text-gray-900 mb-0.5">{item.subject}</p>
              )}
              <p className="text-xs text-gray-500">{item.enquiry || "-"}</p>
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: "Contact Details",
        cell: (info) => {
          const item = info.row.original;
          return (
            <div className="text-left mx-auto">
              {item.phone ? (
                <a
                  href={`tel:${item.phone}`}
                  className="text-xs font-semibold text-gray-800 hover:text-green-600 block"
                >
                  {item.phone}
                </a>
              ) : (
                <span className="text-xs text-gray-400 block">—</span>
              )}
              {item.email && (
                <a
                  href={`mailto:${item.email}`}
                  className="text-[11px] text-gray-400 hover:text-blue-600 block truncate max-w-[140px]"
                  title={item.email}
                >
                  {item.email}
                </a>
              )}
            </div>
          );
        },
      },
      {
        header: "Status",
        cell: (info) => {
          const item = info.row.original;
          return (
            <TableStatusSelect
              currentStatus={item.status || "Pending"}
              onChange={(newStatus) => {
                dispatch(updateEnquiryStatus({ id: item._id, status: newStatus }));
              }}
            />
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Date & Time",
        cell: (info) =>
          info.getValue()
            ? new Date(info.getValue()).toLocaleString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : "-",
      },
      {
        header: "Actions",
        cell: (info) => (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => navigate(`/enquiry/view/${info.row.original._id}`)}
              className="p-1.5 cursor-pointer hover:bg-blue-50 rounded-md text-blue-500"
              title="View Inquiry"
            >
              <Eye size={18} />
            </button>
            <button
              onClick={() => setDeleteRow(info.row.original)}
              className="p-1.5 cursor-pointer hover:bg-red-50 rounded-md text-red-500"
              title="Delete Inquiry"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ),
      },
    ],
    [dispatch, navigate, pagination],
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

  const confirmDelete = async () => {
    if (isDeleting || isDeletingRef.current || !deleteRow) return;

    isDeletingRef.current = true;
    setIsDeleting(true);
    const targetId = deleteRow._id;
    try {
      const result = await dispatch(deleteEnquiry(targetId)).unwrap();
      const msg = typeof result === "string" ? result : result?.message || "Enquiry deleted successfully";
      toast.success(msg);
      setDeleteRow(null);
      refetch();
    } catch (err) {
      const errMsg = err?.message || (typeof err === "string" ? err : "Failed to delete enquiry");
      toast.error(errMsg);
    } finally {
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (!loading && paginatedData.length === 0 && pagination.pageIndex > 0) {
      setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, prev.pageIndex - 1) }));
    }
  }, [paginatedData, loading, pagination.pageIndex]);

  return (
    <div className="bg-white p-6 rounded-lg min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800">Enquiry Management</h1>
      <hr className="border-gray-200 mt-4 mb-4" />

      {/* Inquiry Source Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {[
          { key: "all", label: "All Inquiries" },
          { key: "customer", label: "Customer Leads" },
          { key: "vendor", label: "Vendor Support Messages" },
          { key: "call", label: "Call" },
          { key: "enquiry", label: "Enquiry" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setSelectedSource(tab.key);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              selectedSource === tab.key
                ? "bg-[#E8431A] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 py-5">
        <div className="flex items-center border border-[#D3D3D3] rounded-lg px-4 bg-[#F7F8F9] w-64 h-11">
          <Search size={18} className="text-[#E8431A] mr-2" />
          <input
            type="text"
            placeholder="Search name, phone, email, ID..."
            aria-label="Search enquiries"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className="bg-transparent outline-none text-sm w-full"
          />
        </div>

        <div className="flex items-center border border-[#D3D3D3] rounded-lg px-3 bg-[#F7F8F9] h-11">
          <Calendar size={16} className="text-gray-500 mr-2" />
          <input
            type="date"
            aria-label="Filter enquiries from date"
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className="bg-transparent outline-none text-sm text-gray-700 cursor-pointer"
          />
        </div>

        <div className="flex items-center border border-[#D3D3D3] rounded-lg px-3 bg-[#F7F8F9] h-11">
          <Calendar size={16} className="text-gray-500 mr-2" />
          <input
            type="date"
            aria-label="Filter enquiries to date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            className="bg-transparent outline-none text-sm text-gray-700 cursor-pointer"
          />
        </div>

        <button
          onClick={handleReset}
          type="button"
          aria-label="Clear enquiry filters"
          className="flex items-center justify-center w-11 h-11 border border-[#D3D3D3] rounded-lg bg-[#F7F8F9] hover:bg-gray-100 text-[#E8431A] transition-all"
        >
          <RotateCcw size={18} />
        </button>

        <div className="relative ml-auto">
          <div
            onClick={() => setOpenDropdown(!openDropdown)}
            className="flex items-center justify-between border border-[#D3D3D3] rounded-lg px-4 h-11 w-44 bg-[#F7F8F9] cursor-pointer"
          >
            <span className="text-sm text-gray-700">{selectedStatus}</span>
            <ChevronDown
              size={16}
              className={`transition-transform ${openDropdown ? "rotate-180" : ""}`}
            />
          </div>
          {openDropdown && (
            <div className="absolute right-0 mt-1 w-44 bg-white border border-[#D3D3D3] rounded-lg shadow-lg z-50 overflow-hidden">
              {statusOptions.map((opt) => (
                <div
                  key={opt}
                  onClick={() => {
                    setSelectedStatus(opt);
                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                    setOpenDropdown(false);
                  }}
                  className="px-4 py-2.5 text-sm hover:bg-gray-100 cursor-pointer"
                >
                  {opt}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm min-h-[400px]">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 border-b border-gray-100">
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
                <td colSpan={columns.length}>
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
                      onClick={refetch}
                      disabled={loading}
                      className="rounded-lg bg-[#E8431A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="p-4 text-sm text-center text-gray-600"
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
                <td colSpan={columns.length} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <Search size={48} className="mb-2 opacity-20" />
                    <p className="text-lg font-medium">No Enquiry Found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && total > 0 && (
        <div className="flex justify-between items-center mt-6 text-sm">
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
              className="w-10 h-10 border rounded-full disabled:opacity-30 hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft size={20} className="mx-auto" />
            </button>

            {getPageRange()[0] > 0 && (
              <>
                <button
                  onClick={() => setPagination((p) => ({ ...p, pageIndex: 0 }))}
                  className="w-10 h-10 rounded-full font-bold text-gray-500 border hover:bg-gray-50"
                >
                  1
                </button>
                {getPageRange()[0] > 1 && (
                  <span className="w-10 h-10 flex items-center justify-center text-gray-400">
                    ...
                  </span>
                )}
              </>
            )}

            {getPageRange().map((i) => (
              <button
                key={i}
                onClick={() => setPagination((p) => ({ ...p, pageIndex: i }))}
                className={`w-10 h-10 rounded-full font-bold transition-colors ${
                  pagination.pageIndex === i
                    ? "bg-[#E8431A] text-white"
                    : "text-gray-500 border hover:bg-gray-50"
                }`}
              >
                {i + 1}
              </button>
            ))}

            {getPageRange()[getPageRange().length - 1] < totalPages - 1 && (
              <>
                {getPageRange()[getPageRange().length - 1] < totalPages - 2 && (
                  <span className="w-10 h-10 flex items-center justify-center text-gray-400">
                    ...
                  </span>
                )}
                <button
                  onClick={() =>
                    setPagination((p) => ({ ...p, pageIndex: totalPages - 1 }))
                  }
                  className="w-10 h-10 rounded-full font-bold text-gray-500 border hover:bg-gray-50"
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
              className="w-10 h-10 border rounded-full disabled:opacity-30 hover:bg-gray-50 transition-colors"
            >
              <ChevronRight size={20} className="mx-auto" />
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteRow}
        onCancel={() => !isDeleting && setDeleteRow(null)}
        onConfirm={confirmDelete}
        title="Delete Enquiry"
        message={`Are you sure you want to delete "${capitalize(deleteRow?.name)}"?`}
        loading={isDeleting}
      />
    </div>
  );
};

export default EnquiryManagement;
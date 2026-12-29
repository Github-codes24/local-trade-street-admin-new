import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Eye,
  Ban,
  CircleSlash,
  ChevronDown,
  Search,
  CircleChevronLeft,
  CircleChevronRight,
  Building2,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  XCircle,
  RefreshCw,
  Hash,
} from "lucide-react";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toast } from "react-toastify";
import { getBusinessUserRecords, changeBusinessUserAccountStatus } from "../../services/businessUserService";

const BusinessUserManagement = () => {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toggleStatusRow, setToggleStatusRow] = useState(null);
  const [toggleAction, setToggleAction] = useState(""); // "block" or "unblock"
  const [actionLoading, setActionLoading] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const fetchBusinessUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await getBusinessUserRecords({
        search: search.trim() || undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        page: 1,
        limit: 200,
      });
      if (response?.success !== true || !Array.isArray(response.data)) {
        throw new Error(response?.message || "Invalid business-user response");
      }
      setData(response.data);
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Failed to load business users";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBusinessUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchBusinessUsers]);

  const filteredData = useMemo(() => {
    return data.filter((user) => {
      const matchSearch =
        !search ||
        user.name?.toLowerCase().includes(search.toLowerCase()) ||
        user.companyName?.toLowerCase().includes(search.toLowerCase()) ||
        user.phone?.includes(search) ||
        user.email?.toLowerCase().includes(search.toLowerCase()) ||
        user.venId?.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === "All" ||
        user.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchSearch && matchStatus;
    });
  }, [data, search, statusFilter]);

  const handleToggleStatus = async () => {
    if (!toggleStatusRow) return;
    setActionLoading(true);
    try {
      const response = await changeBusinessUserAccountStatus(toggleStatusRow.id);
      if (response?.success !== true) {
        throw new Error(response?.message || "Failed to update account status");
      }
      toast.success(response.status
        ? `Business user "${toggleStatusRow.name}" is now ${response.status}`
        : `Account status updated for "${toggleStatusRow.name}".`);
      await fetchBusinessUsers();
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to update account status"
      );
    } finally {
      setActionLoading(false);
      setToggleStatusRow(null);
      setToggleAction("");
    }
  };

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) =>
          pagination.pageIndex * pagination.pageSize + info.row.index + 1,
      },
      {
        accessorKey: "name",
        header: "Service Provider & Business",
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex flex-col">
              <span className="font-bold text-slate-900">{user.name}</span>
              {user.companyName && user.companyName !== "—" && (
                <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Building2 size={11} className="text-slate-400" />
                  {user.companyName}
                </span>
              )}
              {user.venId && user.venId !== "—" && (
                <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 flex items-center gap-0.5">
                  <Hash size={10} />
                  {user.venId}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: "Contact Details",
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex flex-col gap-0.5 text-xs text-slate-700">
              <span className="flex items-center gap-1.5 font-medium">
                <Phone size={12} className="text-emerald-600" />
                {user.phone || "—"}
              </span>
              {user.email && user.email !== "—" && (
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Mail size={12} className="text-slate-400" />
                  {user.email}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            {row.original.category || "—"}
          </span>
        ),
      },
      {
        accessorKey: "listingCount",
        header: "Listings",
        cell: ({ row }) => {
          const count = row.original.listingCount;
          const listingStatus = String(row.original.listingStatus || "").toLowerCase();
          const hasListingStatus = listingStatus === "active" || listingStatus === "inactive";
          const isListingActive = listingStatus === "active";
          return (
            <div className="flex flex-col gap-1 items-start">
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  count > 0
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {typeof count === "number"
                  ? `${count} ${count === 1 ? "Listing" : "Listings"}`
                  : "—"}
              </span>
              {count > 0 && hasListingStatus && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isListingActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {isListingActive ? "Active" : "Deactivated"}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "verificationStatus",
        header: "KYC Status",
        cell: ({ row }) => {
          const status = String(row.original.verificationStatus || "").toLowerCase();
          if (status === "verified") {
            return (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <ShieldCheck size={12} className="text-emerald-600" />
                Verified
              </span>
            );
          }
          if (status === "rejected") {
            return (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <XCircle size={12} className="text-rose-600" />
                Rejected
              </span>
            );
          }
          if (status === "pending" || status === "under_review") return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              <Clock size={12} className="text-amber-600" />
              Under Review
            </span>
          );
          return <span className="text-xs text-slate-500">—</span>;
        },
      },
      {
        accessorKey: "status",
        header: "Account Status",
        cell: ({ row }) => {
          const status = row.original.status;
          const normalizedStatus = String(status || "").toLowerCase();
          const isActive = normalizedStatus === "active";
          if (normalizedStatus !== "active" && normalizedStatus !== "inactive") {
            return <span className="text-xs text-slate-500">—</span>;
          }
          return (
            <button
              onClick={() => {
                setToggleStatusRow(row.original);
                setToggleAction(isActive ? "block" : "unblock");
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                  : "bg-rose-100 text-rose-800 hover:bg-rose-200"
              }`}
              title={`Click to ${isActive ? "block" : "activate"} user`}
            >
              {status || "Unavailable"}
            </button>
          );
        },
      },
      {
        header: "Action",
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/BusinessUserDetailsPage/${user.id}`)}
                className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                title="View Full Business Profile & Listings"
              >
                <Eye size={18} />
              </button>
              {String(user.status || "").toLowerCase() === "active" ? (
                <button
                  type="button"
                  onClick={() => {
                    setToggleStatusRow(user);
                    setToggleAction("block");
                  }}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Block User"
                >
                  <Ban size={18} />
                </button>
              ) : String(user.status || "").toLowerCase() === "inactive" ? (
                <button
                  type="button"
                  onClick={() => {
                    setToggleStatusRow(user);
                    setToggleAction("unblock");
                  }}
                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                  title="Activate User"
                >
                  <CircleSlash size={18} />
                </button>
              ) : null}
            </div>
          );
        },
      },
    ],
    [navigate, pagination]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="bg-[#F8FAFC] -m-6 min-h-screen p-6 font-sans">
      <div className="p-6 bg-white rounded-2xl shadow-xs border border-slate-200">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Business User Management
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage registered service providers, trade profiles, business listings &amp; statuses
            </p>
          </div>
          <button
            type="button"
            onClick={fetchBusinessUsers}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>

        <hr className="mt-2 mb-6 border-slate-200" />

        {/* Searching & Filters */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-6">
          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by name, company, phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((previous) => ({ ...previous, pageIndex: 0 }));
              }}
              className="w-full border border-slate-200 pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:border-[#E8431A] bg-slate-50/50"
            />
          </div>

          <div className="relative w-full sm:w-56">
            <select
              className="appearance-none w-full border border-slate-200 px-4 py-2 rounded-xl text-sm text-slate-700 outline-none pr-10 bg-slate-50/50 focus:border-[#E8431A] cursor-pointer"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((previous) => ({ ...previous, pageIndex: 0 }));
              }}
            >
              <option value="All">All Account Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Blocked / Inactive</option>
            </select>
            <ChevronDown
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-28">
            <LoaderSpinner />
          </div>
        ) : loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
              <p role="alert">{loadError}</p>
              <button
                type="button"
                onClick={fetchBusinessUsers}
                disabled={loading}
                className="rounded-lg bg-[#E8431A] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                Retry
              </button>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Business Users Found</h3>
            <p className="text-xs text-slate-500 mt-1">
                {search
                ? `No matching records found for "${search}". Try adjusting your filters.`
                : "No registered business users found in the system."}
            </p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100/80 border-b border-slate-200 text-slate-700">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="p-3.5 font-bold text-xs uppercase tracking-wider text-slate-600"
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
              <tbody className="divide-y divide-slate-100">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-orange-50/40 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-3.5 align-middle">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredData.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-5 text-xs text-slate-600">
            <span>
              Showing{" "}
              <strong className="text-slate-800">
                {pagination.pageIndex * pagination.pageSize + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-slate-800">
                {Math.min(
                  (pagination.pageIndex + 1) * pagination.pageSize,
                  filteredData.length
                )}
              </strong>{" "}
              of <strong className="text-slate-800">{filteredData.length}</strong> Entries
            </span>

            <div className="flex gap-1.5 items-center">
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <CircleChevronLeft size={22} />
              </button>

              {Array.from({ length: table.getPageCount() }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => table.setPageIndex(index)}
                  className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
                    pagination.pageIndex === index
                      ? "bg-[#E8431A] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {index + 1}
                </button>
              ))}

              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <CircleChevronRight size={22} />
              </button>
            </div>
          </div>
        )}

        {/* Toggle Status Confirmation Modal */}
        <ConfirmModal
          isOpen={!!toggleStatusRow}
          title={toggleAction === "block" ? "Block Business User" : "Activate Business User"}
          message={
            toggleStatusRow
              ? `Are you sure you want to ${toggleAction === "block" ? "block" : "activate"} "${toggleStatusRow.name}"? ${
                  toggleAction === "block"
                    ? "The user and their listings will be temporarily hidden from customer searches."
                    : "The user will be re-enabled on the platform."
                }`
              : ""
          }
          confirmText={toggleAction === "block" ? "Block User" : "Activate User"}
          cancelText="Cancel"
          loading={actionLoading}
          onCancel={() => {
            if (actionLoading) return;
            setToggleStatusRow(null);
            setToggleAction("");
          }}
          onConfirm={handleToggleStatus}
        />
      </div>
    </div>
  );
};

export default BusinessUserManagement;

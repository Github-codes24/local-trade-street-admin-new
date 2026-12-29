import React, { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchRevenue,
  fetchDashboardStats,
} from "../../redux/slice/revenue/getRevenueSlice";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import {
  Eye,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Wallet,
  ArrowRightLeft,
  AlertCircle,
  Download,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { generateAdminInvoicePdf } from "../../utils/generateInvoicePdf";

const RevenueManagement = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const pageSize = 10;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleDownloadInvoice = async (item) => {
    const statusStr = String(item.status || item.paymentStatus || "").toLowerCase();
    const isPaid = statusStr === "successful" || statusStr === "paid";
    if (!isPaid) {
      toast.error("Invoice is only available for successful payments.");
      return;
    }

    setDownloadingId(item.id);
    try {
      await generateAdminInvoicePdf(item);
      toast.success("Invoice downloaded successfully!");
    } catch (err) {
      console.error("Failed to download invoice:", err);
      toast.error(err.message || "Failed to download invoice. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const {
    items: apiData,
    loading,
    error,
    statsError,
    stats,
    pagination: backendPagination,
  } = useSelector((state) => state.revenue);

  const reloadRevenue = () => {
    dispatch(fetchDashboardStats());
    dispatch(
      fetchRevenue({
        page: currentPage,
        limit: pageSize,
        paymentStatus: selectedStatus,
        startDate,
        endDate,
      }),
    );
  };

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(
      fetchRevenue({
        page: currentPage,
        limit: pageSize,
        paymentStatus: selectedStatus,
        startDate,
        endDate,
      }),
    );
  }, [dispatch, currentPage, selectedStatus, startDate, endDate]);

  const data = useMemo(() => {
    return (apiData || []).map((item, index) => {
      const transId =
        item.transactionId ||
        item.payment?.transactionId ||
        item.payment?.paymentId ||
        (item.id ? `#ET${String(item.id).slice(-8).toUpperCase()}` : "N/A");

      const planName =
        item.planTitle ||
        item.plan?.title ||
        (item.plan?.subCategory ? `${item.plan.subCategory} Package` : "") ||
        (item.plan?.id ? "Premium Plan" : "Free Plan");

      const clientName =
        item.clientName ||
        item.vendor?.name ||
        item.vendor?.companyName ||
        "Service Provider";

      const amt = item.totalAmount ?? item.amount ?? 0;

      let displayStatus = "Pending";
      const rawStatus = (item.payment?.status || item.paymentStatus || "").toLowerCase();
      if (rawStatus === "paid" || rawStatus === "successful") {
        displayStatus = "Successful";
      } else if (rawStatus === "failed") {
        displayStatus = "Failed";
      } else {
        displayStatus = "Pending";
      }

      const dateTimeStr =
        item.dates?.formattedDateTime ||
        (item.dates?.purchase
          ? new Date(item.dates.purchase).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "N/A");

      const utr = item.utr || item.payment?.utr || null;

      return {
        srNo: (currentPage - 1) * pageSize + index + 1,
        id: item.id || item._id,
        vendorId: item.vendor?._id || item.vendor?.id || (typeof item.vendorId === "string" ? item.vendorId : item.vendorId?._id) || "",
        planId: item.plan?._id || item.plan?.id || (typeof item.planId === "string" ? item.planId : item.planId?._id) || "",
        transactionId: transId,
        utr,
        clientName,
        plan: planName,
        amount: `₹${Number(amt).toLocaleString("en-IN")}`,
        rawAmount: Number(amt),
        dateTime: dateTimeStr,
        status: displayStatus,
        paymentStatus: item.payment?.status || item.paymentStatus || displayStatus,
        rawItem: item,
      };
    });
  }, [apiData, currentPage]);

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        accessorKey: "srNo",
        cell: ({ getValue }) => (
          <span className="font-semibold text-gray-700">{getValue()}</span>
        ),
      },
      {
        header: "Transaction ID / UTR",
        accessorKey: "transactionId",
        cell: ({ row, getValue }) => {
          const transId = getValue();
          const utr = row.original.utr;
          return (
            <div className="flex flex-col gap-1 items-start">
              <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 tracking-tight inline-block whitespace-nowrap">
                {transId}
              </span>
              {utr ? (
                <span
                  className="font-mono text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tracking-tight inline-flex items-center gap-1 whitespace-nowrap"
                  title="Bank Unique Transaction Reference (UTR / RRN)"
                >
                  <span className="font-bold text-emerald-700">
                    UTR:
                  </span>
                  <span>{String(utr).replace(/^UTR:?\s*/i, "")}</span>
                </span>
              ) : (
                <span
                  className="font-mono text-[11px] font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 tracking-tight inline-flex items-center gap-1 whitespace-nowrap"
                  title="No UTR recorded"
                >
                  <span className="font-bold text-slate-600">UTR:</span>
                  <span>N/A</span>
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Client Name",
        accessorKey: "clientName",
        cell: ({ row, getValue }) =>
          row.original.vendorId ? (
            <button
              type="button"
              onClick={() => navigate(`/vendor/${row.original.vendorId}`)}
              className="font-semibold text-[#E8431A] hover:underline whitespace-nowrap cursor-pointer"
              title="Open Provider Details"
            >
              {getValue()}
            </button>
          ) : (
            <span className="font-semibold text-gray-900 whitespace-nowrap">
              {getValue()}
            </span>
          ),
      },
      {
        header: "Plan Details",
        accessorKey: "plan",
        cell: ({ row, getValue }) =>
          row.original.planId ? (
            <button
              type="button"
              onClick={() =>
                navigate(`/subscription/view-subscriptions/${row.original.planId}`)
              }
              className="font-medium text-blue-600 hover:underline whitespace-nowrap cursor-pointer"
              title="Open Subscription Plan Details"
            >
              {getValue()}
            </button>
          ) : (
            <span className="font-medium text-gray-800 whitespace-nowrap">
              {getValue()}
            </span>
          ),
      },
      {
        header: "Amount",
        accessorKey: "amount",
        cell: ({ getValue }) => (
          <span className="font-bold text-gray-900 whitespace-nowrap">
            {getValue()}
          </span>
        ),
      },
      {
        header: "Date & Time",
        accessorKey: "dateTime",
        cell: ({ getValue }) => (
          <span className="text-gray-600 whitespace-nowrap text-xs sm:text-sm font-medium">
            {getValue()}
          </span>
        ),
      },
      {
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => {
          const status = getValue();
          const colorClass =
            status === "Successful"
              ? "bg-[#22C55E]"
              : status === "Pending"
              ? "bg-amber-500"
              : "bg-[#EF4444]";
          return (
            <div className="flex justify-center">
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-white text-xs font-bold tracking-wide shadow-xs whitespace-nowrap ${colorClass}`}
              >
                {status}
              </span>
            </div>
          );
        },
      },
      {
        header: "Invoice",
        id: "invoice",
        cell: ({ row }) => {
          const isPaid =
            String(row.original.status).toLowerCase() === "successful" ||
            String(row.original.paymentStatus).toLowerCase() === "paid";
          return (
            <div className="flex justify-center">
              {isPaid ? (
                <button
                  type="button"
                  onClick={() => handleDownloadInvoice(row.original)}
                  disabled={downloadingId === row.original.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#E8431A] bg-[#ebfff5] hover:bg-[#d8f5e7] border border-[#a2e3c3] rounded-lg shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  title="Download Tax Invoice"
                >
                  {downloadingId === row.original.id ? (
                    <span className="inline-block animate-spin rounded-full h-3.5 w-3.5 border-t-2 border-b-2 border-[#E8431A]" />
                  ) : (
                    <Download size={14} className="text-[#E8431A]" />
                  )}
                  <span>Invoice</span>
                </button>
              ) : (
                <span className="text-gray-400 text-xs font-semibold select-none">N/A</span>
              )}
            </div>
          );
        },
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                navigate(`/revenue/revenue-details/${row.original.id}`)
              }
              className="p-1.5 rounded-lg text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-all cursor-pointer"
              title="View Details"
            >
              <Eye size={18} />
            </button>
          </div>
        ),
      },
    ],
    [navigate, downloadingId],
  );

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,
  });

  const totalPages = backendPagination?.totalPages || 1;
  const totalRecords = backendPagination?.totalRecords || 0;

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) pages.push(1, 2, 3, 4, "...", totalPages);
      else if (currentPage >= totalPages - 2)
        pages.push(
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        );
      else
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages,
        );
    }
    return pages;
  };

  return (
    <div className="p-6 bg-white rounded-lg min-h-screen font-sans">
      <h1 className="text-2xl font-bold text-gray-900">Revenue Management</h1>
      <hr className="border border-gray-200 mt-5 mb-5" />

      {statsError && (
        <div role="alert" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{statsError}</span>
          <button type="button" onClick={reloadRevenue} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Stats Cards - Corrected Mapping */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div
          className="rounded-xl p-6 text-white relative overflow-hidden"
          style={{ background: "#CB30E0" }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm opacity-90 mb-1 font-medium">
                Total Revenue
              </p>
              <h2 className="text-3xl font-bold mb-4">
                ₹{stats?.totalRevenue || 0}
              </h2>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <Wallet size={24} />
            </div>
          </div>
          <div className="flex justify-between items-center text-xs opacity-80">
            <span>Overall Summary</span>
            <div className="bg-white text-[#CB30E0] px-2 py-1 rounded-full font-bold flex items-center gap-1">
              <TrendingUp size={12} /> Live
            </div>
          </div>
        </div>

        <div
          className="rounded-xl p-6 text-white relative overflow-hidden"
          style={{ background: "#AC7F5E" }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm opacity-90 mb-1 font-medium">
                Successful Payments
              </p>
              <h2 className="text-3xl font-bold mb-4">
                {stats?.totalTransactions || 0}
              </h2>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <ArrowRightLeft size={24} />
            </div>
          </div>
          <div className="flex justify-between items-center text-xs opacity-80">
            <span>Total Paid</span>
            <div className="bg-white text-[#AC7F5E] px-2 py-1 rounded-full font-bold flex items-center gap-1">
              <TrendingUp size={12} /> Live
            </div>
          </div>
        </div>

        <div
          className="rounded-xl p-6 text-white relative overflow-hidden"
          style={{ background: "#FFCC00" }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm opacity-90 mb-1 font-medium text-white">
                Failed Payments
              </p>
              <h2 className="text-3xl font-bold mb-4">
                {stats?.failedPayments || 0}
              </h2>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <AlertCircle size={24} />
            </div>
          </div>
          <div className="flex justify-between items-center text-xs opacity-80">
            <span>Total Declined</span>
            <div className="bg-white text-[#FFCC00] px-2 py-1 rounded-full font-bold flex items-center gap-1">
              <TrendingUp size={12} /> Alert
            </div>
          </div>
        </div>
      </div>
      



      

      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-6">
        <input
          type="text"
          aria-label="Search revenue records"
          placeholder="Search by client, transaction ID, or plan..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="border border-gray-300 outline-none rounded-lg px-4 py-2 w-full lg:w-72 text-sm focus:border-[#E8431A] focus:ring-1 focus:ring-[#E8431A]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="rev-start-date" className="text-xs font-semibold text-gray-600">
              From
            </label>
            <input
              id="rev-start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 bg-white outline-none focus:border-[#E8431A]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="rev-end-date" className="text-xs font-semibold text-gray-600">
              To
            </label>
            <input
              id="rev-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 bg-white outline-none focus:border-[#E8431A]"
            />
          </div>
          {(startDate || endDate || selectedStatus || globalFilter) && (
            <button
              type="button"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSelectedStatus("");
                setGlobalFilter("");
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
            >
              Clear
            </button>
          )}
          <select
            aria-label="Filter by payment status"
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 focus:outline-none bg-white cursor-pointer font-medium"
            value={selectedStatus ? (selectedStatus === "paid" ? "Successful" : selectedStatus === "pending" ? "Pending" : "Failed") : "All"}
            onChange={(e) => {
              const val = e.target.value;
              let statusParam = "";
              if (val === "Successful" || val === "paid") {
                statusParam = "paid";
              } else if (val === "Pending" || val === "pending") {
                statusParam = "pending";
              } else if (val === "Failed" || val === "failed") {
                statusParam = "failed";
              }
              setSelectedStatus(statusParam);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Status</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-xs relative min-h-[400px] bg-white">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-[#F8FAFC] border-b border-gray-200"
              >
                {headerGroup.headers.map((header) => {
                  const isCentered =
                    header.column.id === "status" ||
                    header.column.id === "Actions";
                  return (
                    <th
                      key={header.id}
                      className={`px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap ${
                        isCentered ? "text-center" : "text-left"
                      }`}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-24 text-center">
                  <LoaderSpinner />
                </td>
              </tr>
            ) : error && apiData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-20 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={reloadRevenue}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => {
                    const isCentered =
                      cell.column.id === "status" ||
                      cell.column.id === "Actions";
                    return (
                      <td
                        key={cell.id}
                        className={`px-6 py-4 text-sm text-gray-700 whitespace-nowrap align-middle ${
                          isCentered ? "text-center" : "text-left"
                        }`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-20 text-center text-gray-500 font-medium"
                >
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex justify-between items-center">
        <p className="text-sm text-slate-600 font-medium">
          Showing {totalRecords > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
          {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords}{" "}
          Entries
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 text-gray-400"
          >
            <ChevronLeft size={20} />
          </button>
          {getPageNumbers().map((page, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => typeof page === "number" && setCurrentPage(page)}
              className={`w-10 h-10 rounded-full text-sm font-bold border ${currentPage === page ? "bg-[#1D3557] text-white" : "text-gray-500 border-gray-200 hover:bg-gray-50"}`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            aria-label="Next page"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 text-gray-400"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RevenueManagement;

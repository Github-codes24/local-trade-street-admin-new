import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, History, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { fetchAdminVendorBannerCreditHistory } from "../../redux/slice/vendor/adminVendorBannerSlice";

export default function BannerCreditAuditTab() {
  const dispatch = useDispatch();

  const {
    creditHistory,
    creditHistoryPagination,
    creditHistoryLoading,
    creditHistoryError,
  } = useSelector((state) => state.adminVendorBanners);

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const reloadHistory = () => {
    dispatch(
      fetchAdminVendorBannerCreditHistory({
        page: currentPage,
        limit: 10,
        search,
        action: actionFilter,
      })
    );
  };

  useEffect(() => {
    dispatch(
      fetchAdminVendorBannerCreditHistory({
        page: currentPage,
        limit: 10,
        search,
        action: actionFilter,
      })
    );
  }, [dispatch, currentPage, search, actionFilter]);

  return (
    <div className="space-y-6">
      {/* ── Filters & Search ── */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            aria-label="Search banner credit audit log"
            placeholder="Search vendor, title, or note..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-[#E8431A] transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <select
            aria-label="Filter credit actions"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 cursor-pointer focus:outline-none"
          >
            <option value="all">All Actions</option>
            <option value="BANNER_SUBMITTED">Banner Submitted</option>
            <option value="BANNER_APPROVED">Banner Approved</option>
            <option value="BANNER_REJECTED_REFUND">Banner Rejected (Refund)</option>
            <option value="BANNER_DELETED_REFUND">Banner Deleted (Refund)</option>
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm bg-white">
        <table className="w-full text-left border-collapse min-w-[900px] text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 font-bold text-gray-700 uppercase tracking-wider">
              <th className="py-4 px-5">Date & Time</th>
              <th className="py-4 px-5">Vendor</th>
              <th className="py-4 px-5">Action</th>
              <th className="py-4 px-5">Banner / Campaign</th>
              <th className="py-4 px-5 text-center">Credit Change</th>
              <th className="py-4 px-5 text-center">Remaining Balance</th>
              <th className="py-4 px-5">Notes / Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-800">
            {creditHistoryLoading ? (
              <tr>
                <td colSpan="7" className="py-16 text-center text-gray-500 font-medium">
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-[#E8431A]"></div>
                    <span>Loading audit transactions...</span>
                  </div>
                </td>
              </tr>
            ) : creditHistoryError && creditHistory.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-16 text-center">
                  <p className="text-sm font-semibold text-red-600">{creditHistoryError}</p>
                  <button
                    type="button"
                    onClick={reloadHistory}
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : creditHistory.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-16 text-center text-gray-500 font-medium">
                  No credit transactions recorded yet.
                </td>
              </tr>
            ) : (
              creditHistory.map((item, index) => {
                const vendor = item.vendorId || {};
                const isRefund = item.creditsDeducted < 0;
                const isDeduction = item.creditsDeducted > 0;

                return (
                  <tr key={item._id || index} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-4 px-5 text-gray-600 whitespace-nowrap">
                      {item.createdAt && !Number.isNaN(new Date(item.createdAt).getTime())
                        ? new Date(item.createdAt).toLocaleString()
                        : "—"}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-gray-900">
                        {vendor.companyName || vendor.name || "Vendor"}
                      </div>
                      <span className="text-[11px] text-gray-500">{vendor.phone || "—"}</span>
                    </td>
                    <td className="py-4 px-5 font-semibold text-gray-800">
                      <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 font-medium">
                        {item.action?.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-gray-700">
                      <div className="font-semibold text-gray-900 line-clamp-1">
                        {item.bannerTitle || item.bannerId?.title || "Promotional Banner"}
                      </div>
                      <span className="text-[10px] text-gray-500">
                        {item.bannerPosition} {item.location ? `• ${item.location}` : ""}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-center font-bold">
                      {isRefund && (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                          +{Math.abs(item.creditsDeducted)} Refund
                        </span>
                      )}
                      {isDeduction && (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                          -{item.creditsDeducted} Deducted
                        </span>
                      )}
                      {!isRefund && !isDeduction && (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-center font-extrabold text-gray-900">
                      {item.creditsRemaining}
                    </td>
                    <td className="py-4 px-5 text-gray-600 text-[11px] max-w-xs">
                      {item.note || "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {creditHistoryPagination?.totalPages > 1 && (
        <div className="flex justify-between items-center text-xs text-gray-600 pt-2">
          <span>
            Showing {(currentPage - 1) * 10 + 1} to{" "}
            {(currentPage - 1) * 10 + creditHistory.length} of {creditHistoryPagination.total} Transactions
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              Page {currentPage} of {creditHistoryPagination.totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              onClick={() => setCurrentPage((p) => Math.min(creditHistoryPagination.totalPages, p + 1))}
              disabled={currentPage >= creditHistoryPagination.totalPages}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

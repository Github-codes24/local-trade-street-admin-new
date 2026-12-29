import { useState, useEffect, useCallback } from "react";
import {
  Star,
  Search,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Building2,
  Users,
  Briefcase,
  Sparkles,
  RefreshCw,
  Filter,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  getTopListedItems,
  getTopListedStats,
  toggleTopListedEntity,
} from "../../services/topListedService";

export default function TopListedManagement() {
  const navigate = useNavigate();

  // Active Tab: 'listings' | 'vendors' | 'services'
  const [activeTab, setActiveTab] = useState("listings");

  // Filter & Search States
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [topOnlyFilter, setTopOnlyFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Data States
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [items, setItems] = useState([]);
  const [itemsError, setItemsError] = useState("");
  const [totalItems, setTotalItems] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Fetch Dashboard Stats
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const response = await getTopListedStats();
      const hasCompleteStats = ["listings", "vendors", "services"].every(
        (key) =>
          Number.isFinite(response?.data?.[key]?.topCount) &&
          Number.isFinite(response?.data?.[key]?.totalCount)
      );
      if (!response?.success || !hasCompleteStats) {
        throw new Error(response?.message || "Failed to load Top Listed statistics");
      }
      setStats(response.data);
      setStatsError("");
    } catch (error) {
      setStatsError(error.response?.data?.message || error.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch Items for active tab
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getTopListedItems({
          type: activeTab,
          search: searchTerm,
          topOnly: topOnlyFilter ? "true" : "false",
          page: currentPage,
          limit: pageSize,
      });
      if (
        !response?.success ||
        !Array.isArray(response.data) ||
        !Number.isFinite(response.total) ||
        !Number.isFinite(response.totalPages)
      ) {
        throw new Error(response?.message || "Failed to load Top Listed records");
      }
      setItems(response.data);
      setTotalItems(response.total);
      setTotalPages(response.totalPages);
      setItemsError("");
    } catch (error) {
      setItemsError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab, searchTerm, topOnlyFilter, currentPage]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Tab switch handler
  const handleTabChange = (tab) => {
    if (activeTab === tab) return;
    setActiveTab(tab);
    setSearchInput("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  // Toggle Top-Listed
  const handleToggleTopListed = async (item) => {
    if (togglingId) return;
    const itemId = item._id || item.id;
    const entityType =
      activeTab === "listings"
        ? "listing"
        : activeTab === "vendors"
        ? "vendor"
        : "service";

    setTogglingId(itemId);
    try {
      const response = await toggleTopListedEntity(entityType, itemId);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to toggle Top Listed status");
      }
      const isNowTop = response.data?.isTopListed;
      if (typeof isNowTop === "boolean") {
        setItems((prev) =>
          prev.map((i) =>
            (i._id === itemId || i.id === itemId)
              ? {
                  ...i,
                  isTopListed: isNowTop,
                  topListedAt: isNowTop ? new Date() : null,
                }
              : i
          )
        );
      } else {
        await fetchItems();
      }
      toast.success(
        response.message ||
          `${item.title || "Item"} ${
              isNowTop === false ? "removed from" : "marked as"
          } Top Listed`
      );
      await fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-[#E8431A] shadow-xs shrink-0">
              <Star className="w-5 h-5 fill-[#E8431A] text-[#E8431A]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#353535] tracking-tight">
                Top Listed Management
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Control and prioritize service providers, listed businesses, and services appearing at the top of the platform.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            fetchStats();
            fetchItems();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#353535] bg-white border border-[#D3D3D3] rounded-lg hover:bg-orange-50 hover:border-[#E8431A] hover:text-[#E23E08] shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading || statsLoading ? "animate-spin text-[#E8431A]" : ""} />
          <span>Refresh Data</span>
        </button>
      </div>

      {statsError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{statsError}</span>
          <button type="button" onClick={fetchStats} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {/* ── Stats Summary Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Listed Businesses */}
        <div
          onClick={() => handleTabChange("listings")}
          className={`p-5 rounded-xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "listings"
              ? "bg-orange-50/70 border-[#E8431A] ring-2 ring-[#E8431A]/15"
              : "bg-white border-[#E2E8F0] hover:border-orange-300 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Listed Businesses
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-[#E8431A] flex items-center justify-center">
              <Building2 size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#353535]">
              {stats?.listings?.topCount ?? "—"}
            </span>
            <span className="text-xs text-slate-500">
              of {stats?.listings?.totalCount ?? "—"} active listings Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#E8431A] h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats?.listings?.totalCount > 0
                    ? Math.min(100, (stats.listings.topCount / stats.listings.totalCount) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Card 2: Service Providers */}
        <div
          onClick={() => handleTabChange("vendors")}
          className={`p-5 rounded-xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "vendors"
              ? "bg-orange-50/70 border-[#E8431A] ring-2 ring-[#E8431A]/15"
              : "bg-white border-[#E2E8F0] hover:border-orange-300 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Service Providers (Vendors)
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-[#EA740C] flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#353535]">
              {stats?.vendors?.topCount ?? "—"}
            </span>
            <span className="text-xs text-slate-500">
              of {stats?.vendors?.totalCount ?? "—"} active vendors Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#EA740C] h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats?.vendors?.totalCount > 0
                    ? Math.min(100, (stats.vendors.topCount / stats.vendors.totalCount) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Card 3: Platform Services */}
        <div
          onClick={() => handleTabChange("services")}
          className={`p-5 rounded-xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "services"
              ? "bg-orange-50/70 border-[#E8431A] ring-2 ring-[#E8431A]/15"
              : "bg-white border-[#E2E8F0] hover:border-orange-300 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Platform Services
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-[#E23E08] flex items-center justify-center">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#353535]">
              {stats?.services?.topCount ?? "—"}
            </span>
            <span className="text-xs text-slate-500">
              of {stats?.services?.totalCount ?? "—"} active services Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#E23E08] h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats?.services?.totalCount > 0
                    ? Math.min(100, (stats.services.topCount / stats.services.totalCount) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Main Container: Tabs, Search & Table ─────────────────────── */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden flex flex-col">
        {/* Navigation Tabs */}
        <div className="border-b border-[#E2E8F0] px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleTabChange("listings")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "listings"
                  ? "border-[#E8431A] text-[#E23E08]"
                  : "border-transparent text-slate-500 hover:text-[#353535]"
              }`}
            >
              <Building2 size={16} />
              <span>Listed Businesses</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full border ${
                  activeTab === "listings"
                    ? "bg-orange-50 text-[#E23E08] border-orange-200"
                    : "bg-gray-100 text-slate-600 border-transparent"
                }`}
              >
                {stats?.listings?.topCount ?? "—"} Top
              </span>
            </button>

            <button
              onClick={() => handleTabChange("vendors")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "vendors"
                  ? "border-[#E8431A] text-[#E23E08]"
                  : "border-transparent text-slate-500 hover:text-[#353535]"
              }`}
            >
              <Users size={16} />
              <span>Service Providers</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full border ${
                  activeTab === "vendors"
                    ? "bg-orange-50 text-[#E23E08] border-orange-200"
                    : "bg-gray-100 text-slate-600 border-transparent"
                }`}
              >
                {stats?.vendors?.topCount ?? "—"} Top
              </span>
            </button>

            <button
              onClick={() => handleTabChange("services")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "services"
                  ? "border-[#E8431A] text-[#E23E08]"
                  : "border-transparent text-slate-500 hover:text-[#353535]"
              }`}
            >
              <Sparkles size={16} />
              <span>Services</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full border ${
                  activeTab === "services"
                    ? "bg-orange-50 text-[#E23E08] border-orange-200"
                    : "bg-gray-100 text-slate-600 border-transparent"
                }`}
              >
                {stats?.services?.topCount ?? "—"} Top
              </span>
            </button>
          </div>

          {/* Quick Filter: Top Listed Only Toggle */}
          <div className="flex items-center gap-3 pb-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#353535] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={topOnlyFilter}
                onChange={(e) => {
                  setTopOnlyFilter(e.target.checked);
                  setCurrentPage(1);
                }}
                className="w-4 h-4 rounded border-[#D3D3D3] accent-[#E8431A] focus:ring-orange-200 cursor-pointer"
              />
              <span className="inline-flex items-center gap-1">
                <Star size={13} className="text-[#E8431A] fill-[#E8431A]" />
                Show Top Listed Only
              </span>
            </label>
          </div>
        </div>

        {/* Search & Actions Bar */}
        <div className="p-4 sm:p-6 border-b border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F8FAFC]">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              aria-label={`Search ${activeTab}`}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-10 pr-8 py-2 bg-white border border-[#D3D3D3] rounded-lg text-xs sm:text-sm text-[#353535] focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A] transition-all"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E23E08] text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Found <span className="font-bold text-[#353535]">{totalItems ?? "—"}</span> {activeTab}
          </div>
        </div>

        {itemsError && (
          <div role="alert" className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{itemsError}</span>
            <button type="button" onClick={fetchItems} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Table Content */}
        <div className="overflow-x-auto flex-1 min-h-[380px]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#F1F2F4] border-b border-[#E2E8F0] text-xs font-bold text-[#353535] uppercase tracking-wider">
                <th className="p-4 text-center w-16">Sr.</th>
                <th className="p-4">Entity / Title</th>
                <th className="p-4">Category</th>
                {activeTab !== "services" && <th className="p-4">Location</th>}
                {activeTab !== "services" && <th className="p-4">Owner / Contact</th>}
                <th className="p-4 text-center">Top Listed</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {loading ? (
                <tr>
                  <td colSpan={activeTab === "services" ? 5 : 7} className="py-24 text-center">
                    <LoaderSpinner />
                    <p className="mt-3 text-xs text-slate-400">Loading {activeTab}...</p>
                  </td>
                </tr>
              ) : itemsError && items.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === "services" ? 5 : 7} className="py-20 text-center text-red-700">
                    <p className="text-base font-semibold">Unable to load {activeTab}</p>
                    <p className="mt-1 text-xs">{itemsError}</p>
                    <button
                      type="button"
                      onClick={fetchItems}
                      className="mt-3 rounded-lg bg-[#E8431A] hover:bg-[#D03B15] px-4 py-1.5 text-xs font-semibold text-white shadow-sm cursor-pointer transition-colors"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === "services" ? 5 : 7} className="py-20 text-center text-slate-400">
                    <Star size={40} className="mx-auto mb-2 opacity-25 text-[#E8431A]" />
                    <p className="text-base font-semibold text-[#353535]">No {activeTab} found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {topOnlyFilter
                        ? "No items are currently marked as Top Listed."
                        : "Try adjusting your search criteria."}
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const itemId = item._id || item.id;
                  const isTop = Boolean(item.isTopListed);
                  const isToggling = togglingId === itemId;

                  return (
                    <tr
                      key={itemId}
                      className={`hover:bg-orange-50/40 transition-colors ${
                        isTop ? "bg-orange-50/25" : ""
                      }`}
                    >
                      {/* Sr */}
                      <td className="p-4 text-center text-xs text-slate-500 font-medium">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>

                      {/* Entity / Title */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-10 h-10 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center font-bold text-[#E23E08] shrink-0">
                              {(item.title || "E").charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#353535] truncate max-w-xs block" title={item.title}>
                                {item.title}
                              </span>
                              {isTop && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-[#E23E08] border border-orange-200">
                                  <Star size={10} className="fill-[#E8431A] text-[#E8431A]" />
                                  Top
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block font-mono">
                              ID: {item.code}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-[#353535]">
                            {item.category}
                          </span>
                          {item.subCategory && (
                            <span className="text-[11px] text-slate-400 truncate max-w-[150px]">
                              {item.subCategory}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Location */}
                      {activeTab !== "services" && (
                        <td className="p-4">
                          <span className="text-xs text-slate-600 block max-w-[160px] truncate" title={item.location}>
                            {item.location || "—"}
                          </span>
                        </td>
                      )}

                      {/* Owner / Contact */}
                      {activeTab !== "services" && (
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-[#353535] truncate max-w-[150px]">
                              {item.owner}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {item.ownerPhone}
                            </span>
                          </div>
                        </td>
                      )}

                      {/* Top Listed 1-Click Toggle */}
                      <td className="p-4 text-center">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => handleToggleTopListed(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
                            isTop
                              ? "bg-[#E8431A] text-white border border-[#E8431A] hover:bg-[#D03B15]"
                              : "bg-white text-slate-600 border border-[#D3D3D3] hover:bg-orange-50 hover:border-[#E8431A] hover:text-[#E23E08]"
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={isTop ? "Click to remove from Top List" : "Click to Pin at Top everywhere"}
                        >
                          {isToggling ? (
                            <svg className={`animate-spin h-3.5 w-3.5 ${isTop ? "text-white" : "text-[#E8431A]"}`} viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                          ) : (
                            <Star
                              size={13}
                              className={isTop ? "text-white fill-white" : "text-slate-400"}
                            />
                          )}
                          <span>{isTop ? "Top Listed" : "Normal"}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center">
                        {activeTab === "listings" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/ViewBusinessEnquery/${itemId}`)}
                            className="p-1.5 text-[#E8431A] hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                            title="View Business Listing Enquiries"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                        {activeTab === "vendors" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/vendor/${itemId}`)}
                            className="p-1.5 text-[#E8431A] hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                            title="View Vendor Details"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                        {activeTab === "services" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/service/view/${itemId}`)}
                            className="p-1.5 text-[#E8431A] hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                            title="View Service Details"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {!loading && totalItems > 0 && (
          <div className="p-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing{" "}
              <span className="font-semibold text-[#353535]">
                {(currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-[#353535]">
                {Math.min(currentPage * pageSize, totalItems)}
              </span>{" "}
              of <span className="font-semibold text-[#353535]">{totalItems}</span> entries
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-9 h-9 flex items-center justify-center border border-[#D3D3D3] text-[#353535] rounded-full hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-3 py-1 font-semibold text-[#353535]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-9 h-9 flex items-center justify-center border border-[#D3D3D3] text-[#353535] rounded-full hover:border-[#E8431A] hover:bg-orange-50 hover:text-[#E23E08] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

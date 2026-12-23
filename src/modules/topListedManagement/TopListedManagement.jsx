import { useState, useEffect, useMemo, useCallback } from "react";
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
import axiosInstance from "../../redux/slice/auth/axiosInstance";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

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
  const [stats, setStats] = useState({
    vendors: { topCount: 0, totalCount: 0 },
    listings: { topCount: 0, totalCount: 0 },
    services: { topCount: 0, totalCount: 0 },
    totalTopCombined: 0,
  });
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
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
      const res = await axiosInstance.get("/top-listed/stats");
      if (res.data?.success && res.data?.data) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch top listed stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch Items for active tab
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/top-listed/items", {
        params: {
          type: activeTab,
          search: searchTerm,
          topOnly: topOnlyFilter ? "true" : "false",
          page: currentPage,
          limit: pageSize,
        },
      });

      if (res.data?.success) {
        setItems(res.data.data || []);
        setTotalItems(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch items:", err);
      toast.error(err.response?.data?.message || "Failed to load records");
      setItems([]);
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
      const res = await axiosInstance.patch("/top-listed/toggle", {
        entityType,
        entityId: itemId,
      });

      if (res.data?.success) {
        const isNowTop = res.data.data?.isTopListed;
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

        toast.success(
          res.data.message ||
            `${item.title} ${isNowTop ? "marked as Top Listed" : "removed from Top Listed"}`
        );

        // Refresh stats
        fetchStats();
      }
    } catch (err) {
      console.error("Toggle error:", err);
      toast.error(err.response?.data?.message || "Failed to toggle top-listed status");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Top Listed Management
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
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
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading || statsLoading ? "animate-spin text-[#16A34A]" : ""} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* ── Stats Summary Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Listed Businesses */}
        <div
          onClick={() => handleTabChange("listings")}
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "listings"
              ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20"
              : "bg-white border-gray-100 hover:border-emerald-200 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Listed Businesses
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100/70 text-[#16A34A] flex items-center justify-center">
              <Building2 size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-gray-900">
              {stats.listings.topCount}
            </span>
            <span className="text-xs text-gray-500">
              of {stats.listings.totalCount} active listings Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#16A34A] h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats.listings.totalCount > 0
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
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "vendors"
              ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20"
              : "bg-white border-gray-100 hover:border-emerald-200 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Service Providers (Vendors)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-100/70 text-blue-600 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-gray-900">
              {stats.vendors.topCount}
            </span>
            <span className="text-xs text-gray-500">
              of {stats.vendors.totalCount} active vendors Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats.vendors.totalCount > 0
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
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            activeTab === "services"
              ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20"
              : "bg-white border-gray-100 hover:border-emerald-200 hover:shadow-md"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Platform Services
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100/70 text-amber-600 flex items-center justify-center">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-gray-900">
              {stats.services.topCount}
            </span>
            <span className="text-xs text-gray-500">
              of {stats.services.totalCount} active services Top Listed
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-1.5 rounded-full transition-all duration-500"
              style={{
                width: `${
                  stats.services.totalCount > 0
                    ? Math.min(100, (stats.services.topCount / stats.services.totalCount) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Main Container: Tabs, Search & Table ─────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-100 px-6 pt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleTabChange("listings")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "listings"
                  ? "border-[#16A34A] text-[#16A34A]"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <Building2 size={16} />
              <span>Listed Businesses</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                {stats.listings.topCount} Top
              </span>
            </button>

            <button
              onClick={() => handleTabChange("vendors")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "vendors"
                  ? "border-[#16A34A] text-[#16A34A]"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <Users size={16} />
              <span>Service Providers</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                {stats.vendors.topCount} Top
              </span>
            </button>

            <button
              onClick={() => handleTabChange("services")}
              className={`pb-3.5 px-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "services"
                  ? "border-[#16A34A] text-[#16A34A]"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <Sparkles size={16} />
              <span>Services</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                {stats.services.topCount} Top
              </span>
            </button>
          </div>

          {/* Quick Filter: Top Listed Only Toggle */}
          <div className="flex items-center gap-3 pb-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={topOnlyFilter}
                onChange={(e) => {
                  setTopOnlyFilter(e.target.checked);
                  setCurrentPage(1);
                }}
                className="w-4 h-4 rounded border-gray-300 text-[#16A34A] focus:ring-green-500 cursor-pointer"
              />
              <span className="inline-flex items-center gap-1">
                <Star size={13} className="text-amber-500 fill-amber-400" />
                Show Top Listed Only
              </span>
            </label>
          </div>
        </div>

        {/* Search & Actions Bar */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 focus:border-[#16A34A] transition-all"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          <div className="text-xs text-gray-500 font-medium">
            Found <span className="font-bold text-gray-800">{totalItems}</span> {activeTab}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto flex-1 min-h-[380px]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gray-100/80 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">
                <th className="p-4 text-center w-16">Sr.</th>
                <th className="p-4">Entity / Title</th>
                <th className="p-4">Category</th>
                {activeTab !== "services" && <th className="p-4">Location</th>}
                {activeTab !== "services" && <th className="p-4">Owner / Contact</th>}
                <th className="p-4 text-center">Top Listed</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-24 text-center">
                    <LoaderSpinner />
                    <p className="mt-3 text-xs text-gray-400">Loading {activeTab}...</p>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center text-gray-400">
                    <Star size={40} className="mx-auto mb-2 opacity-20 text-amber-500" />
                    <p className="text-base font-semibold text-gray-600">No {activeTab} found</p>
                    <p className="text-xs text-gray-400 mt-1">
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
                      className={`hover:bg-gray-50/70 transition-colors ${
                        isTop ? "bg-amber-50/20" : ""
                      }`}
                    >
                      {/* Sr */}
                      <td className="p-4 text-center text-xs text-gray-500 font-medium">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>

                      {/* Entity / Title */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-10 h-10 rounded-xl object-cover border border-gray-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-gray-600 shrink-0">
                              {(item.title || "E").charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-gray-900 truncate max-w-xs block" title={item.title}>
                                {item.title}
                              </span>
                              {isTop && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                  <Star size={10} className="fill-amber-500 text-amber-500" />
                                  Top
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-gray-400 block font-mono">
                              ID: {item.code}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-gray-800">
                            {item.category}
                          </span>
                          {item.subCategory && (
                            <span className="text-[11px] text-gray-400 truncate max-w-[150px]">
                              {item.subCategory}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Location */}
                      {activeTab !== "services" && (
                        <td className="p-4">
                          <span className="text-xs text-gray-600 block max-w-[160px] truncate" title={item.location}>
                            {item.location || "—"}
                          </span>
                        </td>
                      )}

                      {/* Owner / Contact */}
                      {activeTab !== "services" && (
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-800 truncate max-w-[150px]">
                              {item.owner}
                            </span>
                            <span className="text-[11px] text-gray-400 font-mono">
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
                              ? "bg-amber-100/80 text-amber-900 border border-amber-300 hover:bg-amber-200"
                              : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 hover:text-gray-900"
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={isTop ? "Click to remove from Top List" : "Click to Pin at Top everywhere"}
                        >
                          {isToggling ? (
                            <svg className="animate-spin h-3.5 w-3.5 text-amber-600" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                          ) : (
                            <Star
                              size={13}
                              className={isTop ? "text-amber-500 fill-amber-500" : "text-gray-400"}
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
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="View Business Listing Enquiries"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                        {activeTab === "vendors" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/vendor/${itemId}`)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="View Vendor Details"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                        {activeTab === "services" && (
                          <button
                            type="button"
                            onClick={() => navigate(`/service/view/${itemId}`)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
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
          <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <div>
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {(currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-gray-800">
                {Math.min(currentPage * pageSize, totalItems)}
              </span>{" "}
              of <span className="font-semibold text-gray-800">{totalItems}</span> entries
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-3 py-1 font-semibold text-gray-800">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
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

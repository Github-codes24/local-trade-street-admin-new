import React, { useEffect } from "react";
import { TrendingUp, TrendingDown, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardOverview } from "../../redux/slice/dashboard/dashboardSlice";

import RecentListings from "./Recent_Listing";
import TopLocations from "./TopLocations";
import RevenueOverview from "./RevenueOverview";
import BusinessCategories from "./BusinessCategories";

const Dashboard = () => {
  const dispatch = useDispatch();

  const {
    summary,
    loading: dashboardLoading,
    error: dashboardError,
    revenueOverview,
    top5Categories,
    recentListings,
    topLocations,
  } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardOverview());
  }, [dispatch]);

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-4 sm:p-6">
        {/* Header Section */}
        <div className="sticky top-0 z-20 bg-white px-1 pt-3 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard
            </h1>
          </div>
          <button
            onClick={() => dispatch(fetchDashboardOverview())}
            disabled={dashboardLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors cursor-pointer border-none disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${dashboardLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
        <div className="border-b border-gray-300 mt-4 mb-6"></div>

        {dashboardError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex justify-between items-center">
            <span>{dashboardError}</span>
            <button
              onClick={() => dispatch(fetchDashboardOverview())}
              className="text-red-700 font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="px-1 pb-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {/* Total Customers */}
            <div className="p-6 rounded-xl bg-[#E8431A] text-white flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Total Customers
                </h3>
                <div className="bg-white/20 p-1 rounded">
                  <TrendingUp className="w-6 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <h2 className="text-2xl font-bold">
                  {dashboardLoading ? "..." : (summary?.totalCustomers ?? "—")}
                </h2>
                <p className="text-xs opacity-90">Customers</p>
              </div>
            </div>

            {/* Active Businesses */}
            <div className="p-6 rounded-xl bg-[#EA740C] text-white flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Active Businesses
                </h3>
                <div className="bg-white/20 p-1 rounded">
                  <TrendingDown className="w-6 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <h2 className="text-2xl font-bold">
                  {dashboardLoading ? "..." : (summary?.activeBusinesses ?? "—")}
                </h2>
                <p className="text-xs opacity-90">Businesses</p>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="p-6 rounded-xl bg-[#E23E08] text-white flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Total Revenue
                </h3>
                <div className="bg-white/20 p-1 rounded">
                  <TrendingUp className="w-6 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <h2 className="text-2xl font-bold truncate">
                  {dashboardLoading
                    ? "..."
                    : summary?.totalRevenue == null
                      ? "—"
                      : `₹${summary.totalRevenue.toLocaleString("en-IN")}`}
                </h2>
                <p className="text-xs opacity-90">Revenue</p>
              </div>
            </div>

            {/* Payment Paid */}
            <div className="p-6 rounded-xl bg-[#10B981] text-white flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Payment Paid
                </h3>
                <div className="bg-white/20 p-1 rounded">
                  <CheckCircle className="w-6 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <h2 className="text-2xl font-bold">
                  {dashboardLoading ? "..." : (summary?.paymentPaid ?? "—")}
                </h2>
                <p className="text-xs opacity-90">Successful</p>
              </div>
            </div>

            {/* Payment Failed */}
            <div className="p-6 rounded-xl bg-[#EF4444] text-white flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Payment Failed
                </h3>
                <div className="bg-white/20 p-1 rounded">
                  <XCircle className="w-6 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-baseline mt-4">
                <h2 className="text-2xl font-bold">
                  {dashboardLoading ? "..." : (summary?.paymentFailed ?? "—")}
                </h2>
                <p className="text-xs opacity-90">Failed</p>
              </div>
            </div>
          </div>

          {/* Row 1 */}
          <div className="flex flex-col lg:flex-row gap-6 mb-6">
            <RevenueOverview data={revenueOverview} />
            <BusinessCategories data={top5Categories} />
          </div>

          {/* Row 2 */}
          <div className="flex flex-col lg:flex-row gap-6">
            <RecentListings data={recentListings} />
            <TopLocations data={topLocations} />
          </div>
        </div>
    </div>
  );
};

export default Dashboard;
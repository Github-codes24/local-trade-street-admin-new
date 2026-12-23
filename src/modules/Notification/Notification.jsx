import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, List, ClipboardList, AlertCircle, FolderPlus } from "lucide-react";
import axios from "axios";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { getAdminSocket } from "../../utils/socket";

const getTimestampFromObjectId = (objectIdStr) => {
  try {
    if (!objectIdStr || objectIdStr.length !== 24) return null;
    const timestampHex = objectIdStr.substring(0, 8);
    const timestampMs = parseInt(timestampHex, 16) * 1000;
    const date = new Date(timestampMs);
    return isNaN(date.getTime()) ? null : date.toISOString();
  } catch {
    return null;
  }
};

const getRelativeTime = (dateString) => {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
};

const Notification = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    localStorage.setItem("admin_last_notification_view", new Date().toISOString());

    const fetchAllData = async (silent = false) => {
      try {
        if (!silent) setLoading(true);
        setError(null);
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://e-talash-backend.onrender.com/api").replace(/\/admin\/?$/, "");

        // Fetch Enquiries, Vendors, Customers, Listings, Category Requests, Pending Business Listings concurrently
        const [enquiriesRes, vendorsRes, customersRes, servicesRes, categoryRequestsRes, pendingListingsRes] = await Promise.allSettled([
          axios.get(`${RAW_BASE}/admin/customerenquiry/getallenquiry?page=1&limit=50`, { headers }),
          axios.get(`${RAW_BASE}/admin/vendor/view?page=1&limit=50`, { headers }),
          axios.get(`${RAW_BASE}/admin/customermanagement/getallcustomer?page=1&limit=50`, { headers }),
          axios.get(`${RAW_BASE}/admin/service?page=1&limit=50`, { headers }),
          axios.get(`${RAW_BASE}/admin/category-request?page=1&limit=50`, { headers }),
          axios.get(`${RAW_BASE}/admin/vendor/business-listings/pending?limit=50`, { headers }),
        ]);

        const items = [];

        // 1. Process Enquiries
        if (enquiriesRes.status === "fulfilled" && enquiriesRes.value.data) {
          const enquiries = Array.isArray(enquiriesRes.value.data?.data)
            ? enquiriesRes.value.data.data
            : Array.isArray(enquiriesRes.value.data)
            ? enquiriesRes.value.data
            : [];
          enquiries.forEach((item) => {
            const custName = item.name?.trim() || "Customer";
            const contactInfo = item.phone || item.email || item.mobileNumber || item.mobile || "";
            const contactStr = contactInfo ? ` (${contactInfo})` : "";
            const rawEnquiry = (item.enquiry || item.description || item.message || "").trim();
            const cleanEnquiry = rawEnquiry.replace(/^["']+|["']+$/g, "").trim();
            const message = cleanEnquiry
              ? `Customer "${custName}"${contactStr} sent a new enquiry: "${cleanEnquiry}".`
              : `Customer "${custName}"${contactStr} sent a new enquiry.`;

            items.push({
              id: `enquiry-${item._id}`,
              title: "New Enquiry Received",
              message,
              time: item.createdAt || getTimestampFromObjectId(item._id),
              type: "enquiry",
            });
          });
        }

        // 2. Process Vendors
        if (vendorsRes.status === "fulfilled" && vendorsRes.value.data) {
          const vendors = Array.isArray(vendorsRes.value.data?.data)
            ? vendorsRes.value.data.data
            : Array.isArray(vendorsRes.value.data)
            ? vendorsRes.value.data
            : [];
          vendors.forEach((item) => {
            const vName = item.name?.trim() || "Service Provider";
            const contactInfo = item.phone || item.email || "";
            const contactStr = contactInfo ? ` (${contactInfo})` : "";
            const companyStr = item.companyName?.trim() ? ` under company "${item.companyName.trim()}"` : "";

            items.push({
              id: `vendor-${item._id}`,
              title: "New Service Provider Registered",
              message: `New service provider "${vName}"${contactStr} registered${companyStr}.`,
              time: item.createdAt || getTimestampFromObjectId(item._id),
              type: "vendor",
            });
          });
        }

        // 3. Process Customers
        if (customersRes.status === "fulfilled" && customersRes.value.data) {
          const customers = Array.isArray(customersRes.value.data?.data)
            ? customersRes.value.data.data
            : Array.isArray(customersRes.value.data)
            ? customersRes.value.data
            : [];
          customers.forEach((item) => {
            const cName = item.name?.trim() || "Customer";
            const contactInfo = item.phone || item.email || item.mobile || item.mobileNumber || "";
            const contactStr = contactInfo ? ` (${contactInfo})` : "";

            items.push({
              id: `customer-${item._id}`,
              title: "New Customer Registered",
              message: `New customer "${cName}"${contactStr} registered on the platform.`,
              time: item.createdAt || getTimestampFromObjectId(item._id),
              type: "customer",
            });
          });
        }

        // 4. Process Listings (Services)
        if (servicesRes.status === "fulfilled" && servicesRes.value.data) {
          const rawServices = servicesRes.value.data?.data || servicesRes.value.data?.services || servicesRes.value.data;
          const services = Array.isArray(rawServices)
            ? rawServices
            : Array.isArray(rawServices?.services)
            ? rawServices.services
            : [];
          services.forEach((item) => {
            const listingName = item.serviceName || item.name || item.title || item.businessName || "Business Listing";
            const vendorInfo = item.vendorName || item.vendorId?.name || item.companyName;
            const vendorStr = vendorInfo ? ` by "${vendorInfo}"` : "";

            items.push({
              id: `listing-${item._id}`,
              title: "New Business Listing Added",
              message: `New business listing "${listingName}" was added to the platform${vendorStr}.`,
              time: item.createdAt || getTimestampFromObjectId(item._id),
              type: "listing",
            });
          });
        }

        // 5. Process Category / Subcategory Requests
        if (categoryRequestsRes.status === "fulfilled" && categoryRequestsRes.value?.data) {
          const catRequests = Array.isArray(categoryRequestsRes.value.data?.data)
            ? categoryRequestsRes.value.data.data
            : [];
          catRequests.forEach((item) => {
            const reqBy = item.requesterName || "Service Provider / User";
            const contactInfo = item.requesterPhone || item.requesterEmail || "";
            const contactStr = contactInfo ? ` (${contactInfo})` : "";
            const catName = item.requestedCategoryName ? `"${item.requestedCategoryName}"` : "";
            const subName = item.requestedSubCategoryName ? `"${item.requestedSubCategoryName}"` : "";
            let details = "";
            if (item.type === "both" && catName && subName) {
              details = `Category ${catName} and Subcategory ${subName}`;
            } else if (item.type === "subcategory" || subName) {
              details = `Subcategory ${subName}${item.parentCategoryName ? ` under "${item.parentCategoryName}"` : ""}`;
            } else {
              details = `Category ${catName || "Other"}`;
            }

            items.push({
              id: `catreq-${item._id}`,
              title: "New Category / Subcategory Request",
              message: `${reqBy}${contactStr} requested a new ${details}.`,
              time: item.createdAt || getTimestampFromObjectId(item._id),
              type: "category_request",
              raw: item,
            });
          });
        }

        // 6. Process Pending Business Listings (New or Edited)
        if (pendingListingsRes.status === "fulfilled" && pendingListingsRes.value?.data) {
          const pendingListings = Array.isArray(pendingListingsRes.value.data?.data)
            ? pendingListingsRes.value.data.data
            : [];
          pendingListings.forEach((item) => {
            const actionLabel =
              item.title ||
              (item.isEditedForVerification
                ? "Business Listing Edited — Re-verification Required"
                : "New Business Listing Pending Verification");
            const vendorContact = item.vendorPhone ? ` (${item.vendorPhone})` : "";
            items.push({
              id: `biz-pending-${item._id}`,
              title: actionLabel,
              message:
                item.message ||
                `Vendor "${item.vendorName}"${vendorContact} submitted "${item.businessListingName}" (${item.listingId || "New"}) under ${item.categoryName} for verification.`,
              time: item.updatedAt || item.createdAt || getTimestampFromObjectId(item._id),
              type: "listing",
              link: item.link || (item.vendorId ? `/vendor/${item.vendorId}` : null),
            });
          });
        }

        // Sort items by time descending (most recent first)
        items.sort((a, b) => new Date(b.time) - new Date(a.time));

        setNotifications(items);
      } catch (err) {
        console.error("Failed to load notifications", err);
        setError("Failed to load notifications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData(false);
    const socket = getAdminSocket();
    const handleNewAdminNotif = () => {
      fetchAllData(true);
    };
    socket.on("admin:notification", handleNewAdminNotif);
    return () => {
      socket.off("admin:notification", handleNewAdminNotif);
    };
  }, []);

  const filteredNotifications = notifications.filter((item) => {
    if (filterType === "all") return true;
    return item.type === filterType;
  });

  const renderIcon = (type) => {
    switch (type) {
      case "enquiry":
        return <ClipboardList size={22} className="text-green-600" />;
      case "vendor":
        return <List size={22} className="text-blue-700" strokeWidth={2.8} />;
      case "customer":
        return <User size={22} className="text-pink-500" />;
      case "listing":
        return <List size={22} className="text-green-700" strokeWidth={2.8} />;
      case "category_request":
        return <FolderPlus size={22} className="text-amber-600" />;
      default:
        return <ClipboardList size={22} className="text-gray-500" />;
    }
  };

  const getCardStyle = (type) => {
    switch (type) {
      case "enquiry":
        return "bg-green-50/50 border-green-200";
      case "vendor":
        return "bg-[#F3FAFF] border-blue-200";
      case "customer":
        return "bg-pink-50/30 border-pink-200";
      case "listing":
        return "bg-green-50/30 border-green-200";
      case "category_request":
        return "bg-amber-50/40 border-amber-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case "enquiry":
        return "bg-green-100";
      case "vendor":
        return "bg-blue-100";
      case "customer":
        return "bg-pink-100";
      case "listing":
        return "bg-green-100";
      case "category_request":
        return "bg-amber-100";
      default:
        return "bg-gray-100";
    }
  };

  return (
    <div className="bg-[#F3F4F6] -m-6 h-[calc(100vh-64px)] p-6">
      <div className="bg-white h-full rounded shadow-sm p-6 flex flex-col">
        {/* Header with Filter Dropdown */}
        <div className="flex justify-between items-center">
          <h2 className="text-[20px] font-semibold text-gray-800">
            Notifications
          </h2>
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="h-10 px-4 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/30 shadow-sm transition-all cursor-pointer pr-10 appearance-none font-semibold"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%234B5563' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 12px center",
                backgroundSize: "14px",
              }}
            >
              <option value="all">All Notifications</option>
              <option value="category_request">Category Requests</option>
              <option value="vendor">New Service Provider</option>
              <option value="listing">New Business Listing</option>
              <option value="enquiry">New Enquiry</option>
              <option value="customer">New Customer</option>
            </select>
          </div>
        </div>
        <div className="border-b border-gray-300 mt-4 mb-6"></div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <LoaderSpinner />
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center text-red-500 gap-2">
            <AlertCircle size={40} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400">
            <ClipboardList size={48} className="opacity-20 mb-2" />
            <p className="text-base font-medium">No notifications for this filter.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-hide pr-2 space-y-6">
            {filteredNotifications.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between border rounded-2xl px-6 py-5 shadow-sm transition-all hover:shadow-md ${getCardStyle(
                  item.type
                )}`}
              >
                <div className="flex items-start gap-5 flex-1 min-w-0">
                  <div
                    className={`w-12 h-12 flex items-center justify-center rounded-xl flex-shrink-0 ${getIconBg(
                      item.type
                    )}`}
                  >
                    {renderIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[16px] font-semibold text-gray-800">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-2 break-words whitespace-pre-wrap leading-relaxed">
                      {item.message}
                    </p>
                    {item.link && (
                      <button
                        type="button"
                        onClick={() => navigate(item.link)}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#16A34A] hover:bg-[#15803D] text-white transition cursor-pointer"
                      >
                        View Vendor &amp; Verify →
                      </button>
                    )}
                  </div>
                </div>
                <span className="text-sm text-gray-400 whitespace-nowrap flex-shrink-0 ml-4 mt-1 font-medium">
                  {getRelativeTime(item.time)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notification;
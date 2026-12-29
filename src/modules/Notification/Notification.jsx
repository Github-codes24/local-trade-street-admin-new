import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ClipboardList,
  FolderPlus,
  List,
  User,
} from "lucide-react";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import { API_CONFIGURED } from "../../services/api";
import {
  fetchNotifications,
  getRelativeTime,
  getRequestErrorMessage,
  markNotificationsRead,
} from "../../services/notificationService";
import { getAdminSocket } from "../../utils/socket";

const FILTER_OPTIONS = [
  { value: "all", label: "All Notifications" },
  { value: "category_request", label: "Category Requests" },
  { value: "vendor", label: "New Service Provider" },
  { value: "listing", label: "New Business Listing" },
  { value: "enquiry", label: "New Enquiry" },
  { value: "customer", label: "New Customer" },
];

const Notification = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unavailableSources, setUnavailableSources] = useState([]);
  const [readStateError, setReadStateError] = useState(null);

  useEffect(() => {
    let isActive = true;

    try {
      markNotificationsRead();
    } catch (readError) {
      setReadStateError(
        readError?.message || "Unable to update notification read status."
      );
    }

    const loadNotifications = async (silent = false) => {
      if (!silent) setLoading(true);
      setError(null);

      try {
        const result = await fetchNotifications();
        if (isActive) {
          setNotifications(result.notifications);
          setUnavailableSources(result.unavailableSources);
        }
      } catch (requestError) {
        if (isActive) {
          setError(getRequestErrorMessage(requestError));
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadNotifications();

    let socket;
    let handleNewNotification;
    if (API_CONFIGURED) {
      try {
        socket = getAdminSocket();
        handleNewNotification = () => loadNotifications(true);
        socket.on("admin:notification", handleNewNotification);
      } catch {
        setUnavailableSources(["Live updates"]);
      }
    }

    return () => {
      isActive = false;
      if (socket && handleNewNotification) {
        socket.off("admin:notification", handleNewNotification);
      }
    };
  }, []);

  const filteredNotifications = notifications.filter(
    (item) => filterType === "all" || item.type === filterType
  );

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
      case "listing":
        return "bg-green-100";
      case "vendor":
        return "bg-blue-100";
      case "customer":
        return "bg-pink-100";
      case "category_request":
        return "bg-amber-100";
      default:
        return "bg-gray-100";
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-112px)] rounded-xl border border-[#E2E8F0] shadow-sm p-4 sm:p-6 flex flex-col">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-[20px] font-semibold text-gray-800">
            Notifications
          </h2>
          <label className="sr-only" htmlFor="notification-filter">
            Filter notifications
          </label>
          <select
            id="notification-filter"
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
            className="h-10 px-4 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-[#E8431A]/30 shadow-sm cursor-pointer pr-10"
          >
            {FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="border-b border-gray-300 mt-4 mb-6" />

        {readStateError && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            {readStateError}
          </p>
        )}

        {unavailableSources.length > 0 && !error && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            Could not load: {unavailableSources.join(", ")}.
          </p>
        )}

        {loading ? (
          <div
            className="flex-1 flex items-center justify-center"
            aria-label="Loading notifications"
            aria-busy="true"
          >
            <LoaderSpinner />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex-1 flex flex-col items-center justify-center text-red-600 gap-3"
          >
            <AlertCircle size={40} />
            <p className="text-sm font-medium">
              Failed to load notifications: {error}
            </p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400">
            <ClipboardList size={48} className="opacity-20 mb-2" />
            <p className="text-base font-medium">
              No notifications for this filter.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-hide pr-2 space-y-6">
            {filteredNotifications.map((item) => (
              <div
                key={item.id}
                className={`flex flex-wrap items-start justify-between gap-3 border rounded-2xl px-6 py-5 shadow-sm transition-all hover:shadow-md ${getCardStyle(item.type)}`}
              >
                <div className="flex items-start gap-5 flex-1 min-w-0">
                  <div
                    className={`w-12 h-12 flex items-center justify-center rounded-xl flex-shrink-0 ${getIconBg(item.type)}`}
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
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#E8431A] hover:bg-[#D03B15] text-white transition cursor-pointer"
                      >
                        View Vendor &amp; Verify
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
  );
};

export default Notification;

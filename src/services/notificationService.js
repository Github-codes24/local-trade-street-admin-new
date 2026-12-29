import { adminApiClient } from "./api";

const NOTIFICATIONS_VIEWED_KEY = "admin_last_notification_view";

const sourceDefinitions = [
  {
    key: "enquiries",
    label: "Enquiries",
    request: () =>
      adminApiClient.get("customerenquiry/getallenquiry?page=1&limit=50"),
  },
  {
    key: "vendors",
    label: "Service providers",
    request: () => adminApiClient.get("vendor/view?page=1&limit=50"),
  },
  {
    key: "customers",
    label: "Customers",
    request: () =>
      adminApiClient.get("customermanagement/getallcustomer?page=1&limit=50"),
  },
  {
    key: "services",
    label: "Business listings",
    request: () => adminApiClient.get("service?page=1&limit=50"),
  },
  {
    key: "categoryRequests",
    label: "Category requests",
    request: () => adminApiClient.get("category-request?page=1&limit=50"),
  },
  {
    key: "pendingListings",
    label: "Pending listings",
    request: () => adminApiClient.get("vendor/business-listings/pending?limit=50"),
  },
];

const toText = (value) => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
};

const getTimestampFromObjectId = (id) => {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) return null;

  const timestamp = Number.parseInt(id.slice(0, 8), 16) * 1000;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const getRecordTime = (item, preferUpdatedAt = false) =>
  (preferUpdatedAt && item.updatedAt) ||
  item.createdAt ||
  item.updatedAt ||
  getTimestampFromObjectId(item._id);

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "The request failed.";

const getRecords = (response, sourceKey) => {
  const payload = response?.data;
  if (payload?.success === false) {
    throw new Error(payload.message || "The notification request was not successful.");
  }
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  if (sourceKey === "services" && Array.isArray(payload?.services)) {
    return payload.services;
  }
  if (sourceKey === "services" && Array.isArray(payload?.data?.services)) {
    return payload.data.services;
  }
  throw new Error("The notification response did not contain a record list.");
};

const getVendorLink = (item) => {
  if (
    typeof item.link === "string" &&
    /^\/(?:vendor\/[^/?#]+(?:\/edit)?|BusinessUserDetailsPage\/[^/?#]+)$/.test(
      item.link
    )
  ) {
    return item.link;
  }

  const vendorId =
    typeof item.vendorId === "string"
      ? item.vendorId
      : item.vendorId?._id;
  return vendorId ? `/vendor/${encodeURIComponent(vendorId)}` : null;
};

const toNotifications = (sources) => {
  const items = [];

  sources.enquiries.forEach((item, index) => {
    const name = toText(item.name) || "Customer";
    const contact =
      toText(item.phone) ||
      toText(item.email) ||
      toText(item.mobileNumber) ||
      toText(item.mobile);
    const rawMessage = toText(item.enquiry || item.description || item.message);
    const messageText = rawMessage.replace(/^["']+|["']+$/g, "").trim();
    const contactText = contact ? ` (${contact})` : "";

    items.push({
      id: `enquiry-${item._id || index}`,
      title: "New Enquiry Received",
      message: messageText
        ? `Customer "${name}"${contactText} sent a new enquiry: "${messageText}".`
        : `Customer "${name}"${contactText} sent a new enquiry.`,
      time: getRecordTime(item),
      type: "enquiry",
    });
  });

  sources.vendors.forEach((item, index) => {
    const name = toText(item.name) || "Service Provider";
    const contact = toText(item.phone) || toText(item.email);
    const company = toText(item.companyName);

    items.push({
      id: `vendor-${item._id || index}`,
      title: "New Service Provider Registered",
      message: `New service provider "${name}"${contact ? ` (${contact})` : ""} registered${company ? ` under company "${company}"` : ""}.`,
      time: getRecordTime(item),
      type: "vendor",
    });
  });

  sources.customers.forEach((item, index) => {
    const name = toText(item.name) || "Customer";
    const contact =
      toText(item.phone) ||
      toText(item.email) ||
      toText(item.mobile) ||
      toText(item.mobileNumber);

    items.push({
      id: `customer-${item._id || index}`,
      title: "New Customer Registered",
      message: `New customer "${name}"${contact ? ` (${contact})` : ""} registered on the platform.`,
      time: getRecordTime(item),
      type: "customer",
    });
  });

  sources.services.forEach((item, index) => {
    const name =
      toText(item.serviceName) ||
      toText(item.name) ||
      toText(item.title) ||
      toText(item.businessName) ||
      "Business Listing";
    const vendor =
      toText(item.vendorName) ||
      toText(item.vendorId?.name) ||
      toText(item.companyName);

    items.push({
      id: `listing-${item._id || index}`,
      title: "New Business Listing Added",
      message: `New business listing "${name}" was added to the platform${vendor ? ` by "${vendor}"` : ""}.`,
      time: getRecordTime(item),
      type: "listing",
    });
  });

  sources.categoryRequests.forEach((item, index) => {
    const requester = toText(item.requesterName) || "Service Provider / User";
    const contact =
      toText(item.requesterPhone) || toText(item.requesterEmail);
    const category = toText(item.requestedCategoryName);
    const subcategory = toText(item.requestedSubCategoryName);
    let details;

    if (item.type === "both" && category && subcategory) {
      details = `Category "${category}" and Subcategory "${subcategory}"`;
    } else if (item.type === "subcategory" || subcategory) {
      const parent = toText(item.parentCategoryName);
      details = `Subcategory "${subcategory}"${parent ? ` under "${parent}"` : ""}`;
    } else {
      details = `Category "${category || "Other"}"`;
    }

    items.push({
      id: `catreq-${item._id || index}`,
      title: "New Category / Subcategory Request",
      message: `${requester}${contact ? ` (${contact})` : ""} requested a new ${details}.`,
      time: getRecordTime(item),
      type: "category_request",
    });
  });

  sources.pendingListings.forEach((item, index) => {
    const title =
      toText(item.title) ||
      (item.isEditedForVerification
        ? "Business Listing Edited — Re-verification Required"
        : "New Business Listing Pending Verification");
    const vendor = toText(item.vendorName) || "Service Provider";
    const vendorContact = toText(item.vendorPhone);
    const business = toText(item.businessListingName) || "Business Listing";
    const listingId = toText(item.listingId) || "New";
    const category = toText(item.categoryName);

    items.push({
      id: `biz-pending-${item._id || index}`,
      title,
      message:
        toText(item.message) ||
        `Vendor "${vendor}"${vendorContact ? ` (${vendorContact})` : ""} submitted "${business}" (${listingId})${category ? ` under ${category}` : ""} for verification.`,
      time: getRecordTime(item, true),
      type: "listing",
      link: getVendorLink(item),
    });
  });

  return items.sort((left, right) => {
    const leftTime = Date.parse(left.time || "");
    const rightTime = Date.parse(right.time || "");
    return (Number.isFinite(rightTime) ? rightTime : 0) -
      (Number.isFinite(leftTime) ? leftTime : 0);
  });
};

const fetchSources = async (definitions) => {
  const results = await Promise.allSettled(
    definitions.map((source) => source.request())
  );
  const sources = {};
  const failures = [];

  results.forEach((result, index) => {
    const source = definitions[index];
    if (result.status === "fulfilled") {
      try {
        sources[source.key] = getRecords(result.value, source.key);
      } catch (error) {
        failures.push({ label: source.label, message: getErrorMessage(error) });
      }
    } else {
      failures.push({
        label: source.label,
        message: getErrorMessage(result.reason),
      });
    }
  });

  if (failures.length === definitions.length) {
    const sourceList = failures.map((failure) => failure.label).join(", ");
    throw new Error(
      `Could not load notification sources (${sourceList}). ${failures[0].message}`
    );
  }

  return { sources, failures };
};

export const fetchNotifications = async () => {
  const { sources, failures } = await fetchSources(sourceDefinitions);
  return {
    notifications: toNotifications(sources),
    unavailableSources: failures.map((failure) => failure.label),
  };
};

export const getUnreadNotificationState = async () => {
  const unreadSources = sourceDefinitions.filter((source) =>
    ["enquiries", "pendingListings"].includes(source.key)
  );
  const { sources, failures } = await fetchSources(unreadSources);
  const timestamps = [
    ...sources.enquiries,
    ...sources.pendingListings,
  ]
    .map((item) => Date.parse(getRecordTime(item, true) || ""))
    .filter((timestamp) => Number.isFinite(timestamp) && timestamp > 0);
  const latestTimestamp = timestamps.length ? Math.max(...timestamps) : 0;
  const lastViewed = localStorage.getItem(NOTIFICATIONS_VIEWED_KEY);
  const parsedLastViewed = Date.parse(lastViewed || "");
  const lastViewedTimestamp = Number.isFinite(parsedLastViewed)
    ? parsedLastViewed
    : 0;

  return {
    hasUnread: latestTimestamp > lastViewedTimestamp,
    unavailableSources: failures.map((failure) => failure.label),
  };
};

export const markNotificationsRead = () => {
  localStorage.setItem(NOTIFICATIONS_VIEWED_KEY, new Date().toISOString());
  window.dispatchEvent(new Event("admin:notifications-read"));
};

export const getRelativeTime = (dateString) => {
  const timestamp = Date.parse(dateString || "");
  if (!Number.isFinite(timestamp)) return "—";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
};

export const getRequestErrorMessage = getErrorMessage;

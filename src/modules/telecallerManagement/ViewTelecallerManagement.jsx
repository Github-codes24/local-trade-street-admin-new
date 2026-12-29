import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Calendar,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  fetchTelecallerById,
  clearDetails,
} from "../../redux/slice/telecaller/viewCallerSlice";
import {
  fetchAssignedLeadsByTelecallerId,
  clearAssignedLeads,
} from "../../redux/slice/telecaller/telecallerAssignedLeadsSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const STATUS_OPTIONS = [
  "All Status",
  "Sale done",
  "Sale not connect",
  "Sale wrong number",
  "Sale not Interested",
  "Sale business close",
  "Sale call back",
];

const getFieldValue = (row, patterns) => {
  if (!row || typeof row !== "object") return "";
  const matchKey = Object.keys(row).find((k) =>
    patterns.some((p) => k.toLowerCase().includes(p.toLowerCase()))
  );
  return matchKey ? row[matchKey] : "";
};

const getLeadCustomerName = (lead) =>
  lead.customerName ||
  lead.name ||
  lead.clientName ||
  getFieldValue(lead, ["customer", "client", "name"]) ||
  "N/A";

const getLeadBusinessName = (lead) =>
  lead.businessName ||
  lead.companyName ||
  getFieldValue(lead, ["business", "company"]) ||
  "N/A";

const getLeadMobileNumber = (lead) =>
  lead.mobileNumber ||
  lead.phone ||
  lead.contact ||
  getFieldValue(lead, ["mobile", "phone", "number", "contact"]) ||
  "N/A";

const getLeadCreatedAt = (lead) => {
  const rawDate =
    lead.createdAt ||
    lead.date ||
    lead.createdDate ||
    getFieldValue(lead, ["created", "date", "time"]);
  if (!rawDate) return "N/A";
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return String(rawDate);
  }
};

const getLeadStatus = (lead) =>
  lead.status || getFieldValue(lead, ["status"]) || "Pending";

const ViewTelecallerManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  const {
    data: caller,
    loading,
    error,
  } = useSelector((state) => state.viewTelecaller || {});
  const { tableData } = useSelector((state) => state.telecallerDatabase || {});
  const {
    assignedLeads,
    loading: leadsLoading,
    error: leadsError,
  } = useSelector((state) => state.telecallerAssignedLeads || {});

  const [searchLeads, setSearchLeads] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All Status");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [openStatusDropdown, setOpenStatusDropdown] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;

  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingLead, setViewingLead] = useState(null);
  const dropdownRef = useRef(null);

  const cleanId = (id || "").toString().trim().replace(/\s+/g, "");

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (cleanId) {
      dispatch(fetchTelecallerById(cleanId));
      dispatch(fetchAssignedLeadsByTelecallerId(cleanId));
    }
    return () => {
      dispatch(clearDetails());
      dispatch(clearAssignedLeads());
    };
  }, [dispatch, cleanId]);

  useEffect(() => {
    if (leadsError) {
      toast.error(leadsError, { toastId: "telecaller-assigned-leads-error" });
    }
  }, [leadsError]);

  const handleResetFilters = () => {
    setSearchLeads("");
    setSelectedStatusFilter("All Status");
    setStartDateFilter("");
    setEndDateFilter("");
    setPageIndex(0);
  };

  const effectiveAssignedLeads = useMemo(() => {
    if (
      assignedLeads &&
      Array.isArray(assignedLeads) &&
      assignedLeads.length > 0
    ) {
      return assignedLeads;
    }
    if (caller && tableData && Array.isArray(tableData)) {
      const callerNameNormalized = (caller.name || "").toLowerCase().trim();
      return tableData.filter((row) => {
        const assignedKey = Object.keys(row).find(
          (k) =>
            k.toLowerCase().includes("assigned") ||
            k.toLowerCase().includes("assignee")
        );
        if (!assignedKey) return false;
        const val = String(row[assignedKey]).toLowerCase().trim();
        return callerNameNormalized && val === callerNameNormalized;
      });
    }
    return [];
  }, [assignedLeads, caller, tableData]);

  const filteredLeads = useMemo(() => {
    if (!Array.isArray(effectiveAssignedLeads)) return [];

    return effectiveAssignedLeads.filter((lead) => {
      if (searchLeads.trim()) {
        const query = searchLeads.toLowerCase().trim();
        const cName = getLeadCustomerName(lead).toLowerCase();
        const bName = getLeadBusinessName(lead).toLowerCase();
        const mNum = String(getLeadMobileNumber(lead)).toLowerCase();
        const st = String(getLeadStatus(lead)).toLowerCase();
        const city = String(lead.city || "").toLowerCase();
        const enq = String(lead.enquiry || "").toLowerCase();

        const matchSearch =
          cName.includes(query) ||
          bName.includes(query) ||
          mNum.includes(query) ||
          st.includes(query) ||
          city.includes(query) ||
          enq.includes(query);

        if (!matchSearch) return false;
      }

      if (selectedStatusFilter !== "All Status") {
        const st = String(getLeadStatus(lead)).toLowerCase();
        if (!st.includes(selectedStatusFilter.toLowerCase())) {
          return false;
        }
      }

      const rawDate =
        lead.createdAt ||
        lead.date ||
        lead.createdDate ||
        getFieldValue(lead, ["created", "date", "time"]);
      if (rawDate && (startDateFilter || endDateFilter)) {
        const leadDate = new Date(rawDate);
        if (!isNaN(leadDate.getTime())) {
          if (startDateFilter) {
            const start = new Date(startDateFilter);
            start.setHours(0, 0, 0, 0);
            if (leadDate < start) return false;
          }
          if (endDateFilter) {
            const end = new Date(endDateFilter);
            end.setHours(23, 59, 59, 999);
            if (leadDate > end) return false;
          }
        }
      }

      return true;
    });
  }, [
    effectiveAssignedLeads,
    searchLeads,
    selectedStatusFilter,
    startDateFilter,
    endDateFilter,
  ]);

  const totalPages = Math.max(Math.ceil(filteredLeads.length / pageSize), 1);
  const paginatedLeads = useMemo(() => {
    return filteredLeads.slice(
      pageIndex * pageSize,
      (pageIndex + 1) * pageSize
    );
  }, [filteredLeads, pageIndex]);

  const handleViewLead = (row, globalIndex) => {
    setViewingLead({ data: row, index: globalIndex });
    setShowViewModal(true);
  };

  return (
    <div className="bg-white p-6 rounded-lg min-h-screen">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          View Telecaller
        </h1>
      </div>

      <hr className="border-gray-200 mb-8" />

      {loading && !caller ? (
        <div className="flex justify-center items-center py-40">
          <LoaderSpinner />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-6 text-center text-red-700 bg-red-50 border border-red-200 rounded-xl"
        >
          <p className="font-semibold mb-4">Error: {error}</p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (cleanId) {
                  dispatch(fetchTelecallerById(cleanId));
                  dispatch(fetchAssignedLeadsByTelecallerId(cleanId));
                }
              }}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => navigate("/telecaller")}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Back to List
            </button>
          </div>
        </div>
      ) : caller ? (
        <>
          {/* Basic Details Section */}
          <div className="mb-8">
            <h2 className="text-[#E8431A] text-xl font-semibold mb-4">
              Telecaller Details
            </h2>
            <div className="border border-gray-200 rounded-xl p-6 shadow-sm bg-white">
              <h3 className="text-xl font-bold text-gray-900">{caller.name}</h3>
              <p className="text-gray-500 mt-2 font-medium">
                Contact Number:{" "}
                <span className="text-gray-900 ml-1 font-semibold">
                  {caller.mobileNumber || "N/A"}
                </span>
              </p>
            </div>
          </div>

          {/* Account Information Section */}
          <div className="mb-8">
            <h2 className="text-[#E8431A] text-xl font-semibold mb-4">
              Account Information
            </h2>
            <div className="border border-gray-200 rounded-xl p-6 shadow-sm bg-white">
              <div className="grid grid-cols-1 gap-y-6">
                <div className="flex flex-wrap items-center border-b border-gray-50 pb-4">
                  <span className="w-48 font-bold text-gray-700 text-base">
                    Email Address:
                  </span>
                  <span className="text-gray-600 font-medium">
                    {caller.email || "N/A"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center border-b border-gray-50 pb-4">
                  <span className="w-48 font-bold text-gray-700 text-base">
                    Status:
                  </span>
                  <span
                    className={`px-4 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                      caller.status === "Active"
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : "bg-red-100 text-red-700 border border-red-200"
                    }`}
                  >
                    {caller.status || "Unknown"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center border-b border-gray-50 pb-4">
                  <span className="w-48 font-bold text-gray-700 text-base">
                    Joined Date:
                  </span>
                  <span className="text-gray-600 font-medium">
                    {caller.createdAt
                      ? new Date(caller.createdAt).toLocaleDateString("en-GB")
                      : "N/A"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center">
                  <span className="w-48 font-bold text-gray-700 text-base">
                    Target:
                  </span>
                  <span className="text-gray-600 font-medium">
                    {caller.target || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-gray-200 my-8" />

          {/* Assigned Business Leads Section */}
          <div className="mt-8">
            <h2 className="text-[#E8431A] text-xl font-semibold mb-4">
              Assigned Business Leads
            </h2>

            {leadsError && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <span>{leadsError}</span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(fetchAssignedLeadsByTelecallerId(cleanId))
                  }
                  className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {leadsLoading ? (
              <div className="flex justify-center items-center py-20 border border-gray-200 rounded-2xl bg-white">
                <LoaderSpinner />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <div className="flex items-center border border-[#D3D3D3] rounded-lg px-4 bg-[#F7F8F9] w-64 h-11">
                    <Search
                      size={18}
                      className="text-[#E8431A] mr-2 flex-shrink-0"
                    />
                    <input
                      type="text"
                      aria-label="Search assigned leads"
                      placeholder="Search Name, Business, Phone..."
                      className="bg-transparent outline-none text-sm text-gray-700 w-full placeholder-gray-400"
                      value={searchLeads}
                      onChange={(e) => {
                        setSearchLeads(e.target.value);
                        setPageIndex(0);
                      }}
                    />
                  </div>

                  <div className="flex items-center border border-[#D3D3D3] rounded-lg px-3 bg-[#F7F8F9] h-11">
                    <Calendar
                      size={16}
                      className="text-gray-500 mr-2 flex-shrink-0"
                    />
                    <input
                      type="date"
                      aria-label="Start date"
                      value={startDateFilter}
                      onChange={(e) => {
                        setStartDateFilter(e.target.value);
                        setPageIndex(0);
                      }}
                      className="bg-transparent outline-none text-sm text-gray-700 cursor-pointer"
                      title="Start Date"
                    />
                  </div>

                  <div className="flex items-center border border-[#D3D3D3] rounded-lg px-3 bg-[#F7F8F9] h-11">
                    <Calendar
                      size={16}
                      className="text-gray-500 mr-2 flex-shrink-0"
                    />
                    <input
                      type="date"
                      aria-label="End date"
                      value={endDateFilter}
                      onChange={(e) => {
                        setEndDateFilter(e.target.value);
                        setPageIndex(0);
                      }}
                      className="bg-transparent outline-none text-sm text-gray-700 cursor-pointer"
                      title="End Date"
                    />
                  </div>

                  <button
                    type="button"
                    aria-label="Reset filters"
                    onClick={handleResetFilters}
                    title="Reset Filters"
                    className="flex items-center justify-center w-11 h-11 border border-[#D3D3D3] rounded-lg bg-[#F7F8F9] hover:bg-gray-100 text-[#E8431A] transition-all cursor-pointer"
                  >
                    <RotateCcw size={18} />
                  </button>

                  <div className="relative ml-auto" ref={dropdownRef}>
                    <button
                      type="button"
                      aria-label="Filter leads by status"
                      onClick={() => setOpenStatusDropdown((prev) => !prev)}
                      className="flex items-center justify-between border border-[#D3D3D3] rounded-lg px-4 h-11 w-52 bg-[#F7F8F9] cursor-pointer"
                    >
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {selectedStatusFilter}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-gray-500 transition-transform ${
                          openStatusDropdown ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openStatusDropdown && (
                      <div className="absolute right-0 mt-1 w-52 bg-white border border-[#D3D3D3] rounded-lg shadow-lg z-50 overflow-hidden py-1 max-h-60 overflow-y-auto">
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            type="button"
                            key={opt}
                            onClick={() => {
                              setSelectedStatusFilter(opt);
                              setOpenStatusDropdown(false);
                              setPageIndex(0);
                            }}
                            className={`w-full text-left px-4 py-2 text-sm cursor-pointer transition-colors ${
                              selectedStatusFilter === opt
                                ? "bg-green-50 text-[#E8431A] font-bold"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {filteredLeads.length === 0 ? (
                  <div className="text-center text-gray-500 py-12 border border-gray-200 rounded-xl bg-white shadow-sm font-medium">
                    No business leads found for the selected filter criteria.
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto border border-gray-100 rounded-2xl relative min-h-[250px]">
                      <table className="w-full border-collapse">
                        <thead className="bg-[#F1F2F4]">
                          <tr>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Sr.No.
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Customer Name
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Business Name
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Mobile Number
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Created Date & Time
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Status
                            </th>
                            <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedLeads.map((row, idx) => {
                            const customerName = getLeadCustomerName(row);
                            const businessName = getLeadBusinessName(row);
                            const mobileNumber = getLeadMobileNumber(row);
                            const createdDate = getLeadCreatedAt(row);
                            const status = getLeadStatus(row);
                            const globalIdx = pageIndex * pageSize + idx;

                            const statusLower = String(status).toLowerCase();
                            let statusStyle =
                              "bg-blue-100 text-blue-700 border border-blue-200";
                            if (
                              statusLower.includes("done") ||
                              statusLower.includes("success") ||
                              statusLower === "active"
                            ) {
                              statusStyle =
                                "bg-green-100 text-green-700 border border-green-200";
                            } else if (
                              statusLower.includes("call back") ||
                              statusLower.includes("pending") ||
                              statusLower.includes("follow")
                            ) {
                              statusStyle =
                                "bg-amber-100 text-amber-700 border border-amber-200";
                            } else if (
                              statusLower.includes("wrong") ||
                              statusLower.includes("interested") ||
                              statusLower.includes("close") ||
                              statusLower.includes("connect")
                            ) {
                              statusStyle =
                                "bg-red-100 text-red-700 border border-red-200";
                            }

                            return (
                              <tr
                                key={row._id || globalIdx}
                                className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                              >
                                <td className="p-4 text-center text-sm text-gray-700 whitespace-nowrap">
                                  {globalIdx + 1}
                                </td>
                                <td className="p-4 text-sm text-gray-700 font-medium">
                                  <div
                                    className="max-w-[160px] truncate mx-auto text-center"
                                    title={customerName}
                                  >
                                    {customerName}
                                  </div>
                                </td>
                                <td className="p-4 text-sm text-gray-700">
                                  <div
                                    className="max-w-[180px] truncate mx-auto text-center"
                                    title={businessName}
                                  >
                                    {businessName}
                                  </div>
                                </td>
                                <td className="p-4 text-center text-sm text-gray-700 whitespace-nowrap">
                                  {mobileNumber}
                                </td>
                                <td className="p-4 text-center text-sm text-gray-700 whitespace-nowrap">
                                  {createdDate}
                                </td>
                                <td className="p-4 text-center whitespace-nowrap">
                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle}`}
                                  >
                                    {status}
                                  </span>
                                </td>
                                <td className="p-4 text-center whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => handleViewLead(row, globalIdx)}
                                    aria-label={`View lead ${customerName}`}
                                    className="p-1.5 rounded-md text-blue-500 hover:bg-blue-50 cursor-pointer"
                                  >
                                    <Eye size={18} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-3 mt-6 text-sm">
                      <p className="text-slate-600 font-semibold">
                        Showing{" "}
                        {filteredLeads.length > 0
                          ? pageIndex * pageSize + 1
                          : 0}{" "}
                        to{" "}
                        {Math.min(
                          (pageIndex + 1) * pageSize,
                          filteredLeads.length
                        )}{" "}
                        of {filteredLeads.length} assigned records
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous page"
                          onClick={() => setPageIndex((p) => Math.max(p - 1, 0))}
                          disabled={pageIndex === 0}
                          className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        {Array.from({ length: totalPages }).map((_, i) => (
                          <button
                            type="button"
                            key={i}
                            onClick={() => setPageIndex(i)}
                            className={`w-10 h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                              pageIndex === i
                                ? "bg-[#E8431A] text-white shadow-lg shadow-blue-900/20"
                                : "text-gray-600 hover:bg-gray-100 border border-transparent"
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-label="Next page"
                          onClick={() =>
                            setPageIndex((p) => Math.min(p + 1, totalPages - 1))
                          }
                          disabled={pageIndex >= totalPages - 1}
                          className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <div className="text-center text-gray-500 py-10">No data found.</div>
      )}

      {/* View Lead Modal */}
      {showViewModal && viewingLead && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">
                View Lead Details
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(viewingLead.data).map(([key, val]) => (
                  <div
                    key={key}
                    className="border border-gray-100 rounded-xl p-4 bg-gray-50/50"
                  >
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                      {key}
                    </p>
                    <p className="text-sm font-semibold text-gray-700 break-words">
                      {val !== null && val !== undefined && String(val) !== ""
                        ? String(val)
                        : "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewTelecallerManagement;

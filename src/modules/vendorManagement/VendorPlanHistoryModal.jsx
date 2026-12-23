import React, { useState } from "react";
import {
  X,
  CreditCard,
  Calendar,
  Clock,
  IndianRupee,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  Tag,
  Hash,
  Copy,
  Check,
} from "lucide-react";
import LoaderSpinner from "../../components/common/LoaderSpinner";

function CopyButton({ text, label = "Copy", className = "" }) {
  const [copied, setCopied] = useState(false);

  if (!text || text === "N/A" || text === "—") return null;

  const handleCopy = (e) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(String(text).trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-all cursor-pointer ${className}`}
      title={copied ? "Copied!" : `Copy ${label}`}
    >
      {copied ? (
        <Check size={11} className="text-emerald-600 shrink-0" />
      ) : (
        <Copy size={11} className="shrink-0" />
      )}
    </button>
  );
}

const formatDate = (dateString) => {
  if (!dateString) return "—";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

const getDaysRemaining = (expiryDate) => {
  if (!expiryDate) return null;
  try {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diff = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
    return diff;
  } catch {
    return null;
  }
};

export default function VendorPlanHistoryModal({
  isOpen,
  onClose,
  vendor,
  planHistory = [],
  loading = false,
  error = null,
  onRefresh,
}) {
  if (!isOpen) return null;

  const vendorName = vendor?.name || "Service Provider";
  const businessName = vendor?.companyName || vendor?.business || "";
  const phone = vendor?.phone || "";

  // Identify the currently active plan if available
  const activePlan = planHistory.find(
    (p) => p.status === "Active" && p.paymentStatus === "paid"
  ) || planHistory.find((p) => p.status === "Active") || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* ── Modal Header ── */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900">
                  Subscription &amp; Payment History
                </h2>
                {activePlan ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 size={11} className="text-emerald-700" />
                    Active Plan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                    <XCircle size={11} className="text-rose-500" />
                    Inactive
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Service Provider:{" "}
                <span className="font-semibold text-slate-800">{vendorName}</span>
                {businessName && (
                  <span className="text-slate-400"> ({businessName})</span>
                )}
                {phone && (
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    • {phone}
                    <CopyButton text={phone} label="Phone Number" />
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Modal Body ── */}
        <div className="p-6 overflow-y-auto space-y-5 subtle-scrollbar">
          {/* Active Plan Highlight Card (if active plan exists) */}
          {activePlan && (
            <div className="bg-gradient-to-r from-emerald-50/90 via-emerald-50/40 to-teal-50/50 border border-emerald-200/90 rounded-2xl p-4.5">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    Current Active Subscription
                  </span>
                </div>
                {activePlan.isTrial && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Free Trial
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Plan Name
                  </p>
                  <p className="text-sm font-bold text-slate-900 truncate" title={activePlan.planName}>
                    {activePlan.planName || "Active Plan"}
                  </p>
                  {activePlan.subCategory && (
                    <span className="text-[10px] text-slate-500">{activePlan.subCategory}</span>
                  )}
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Amount Paid
                  </p>
                  <p className="text-sm font-bold text-emerald-700 flex items-center">
                    <IndianRupee size={13} />
                    {Number(activePlan.amount || 0).toLocaleString("en-IN")}
                  </p>
                  <p className="text-[10px] text-slate-400 capitalize">
                    {activePlan.paymentMethod || "Online"}
                  </p>
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Start Date
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {formatDate(activePlan.startDate || activePlan.purchaseDate)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {formatDate(activePlan.purchaseDate)}
                  </p>
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Expiry Date
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {formatDate(activePlan.expiryDate)}
                  </p>
                  {activePlan.expiryDate && (
                    <p className="text-[10px] font-semibold text-emerald-700">
                      {getDaysRemaining(activePlan.expiryDate) !== null &&
                        (getDaysRemaining(activePlan.expiryDate) > 0
                          ? `${getDaysRemaining(activePlan.expiryDate)} days left`
                          : "Expired today")}
                    </p>
                  )}
                </div>
              </div>

              {activePlan.utr && (
                <div className="mt-3 pt-2.5 border-t border-emerald-100 flex items-center justify-between text-xs flex-wrap gap-2">
                  <span className="text-[11px] font-semibold text-emerald-800">
                    Bank UTR / Transaction Reference:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-emerald-900 bg-white px-2.5 py-1 rounded border border-emerald-200 tracking-tight flex items-center gap-1">
                      <span className="text-emerald-700 font-bold">UTR:</span>
                      <span>{String(activePlan.utr).replace(/^UTR:?\s*/i, "")}</span>
                    </span>
                    <CopyButton
                      text={String(activePlan.utr).replace(/^UTR:?\s*/i, "")}
                      label="UTR"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Table Section Header ── */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-bold text-slate-800">
                Payment &amp; Subscription History
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {planHistory.length}
              </span>
            </div>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer disabled:opacity-50"
              >
                Refresh
              </button>
            )}
          </div>

          {/* ── Content States: Loading, Error, Empty, List ── */}
          {loading ? (
            <div className="py-16 text-center">
              <LoaderSpinner />
              <p className="text-xs font-medium text-slate-500 mt-2">
                Loading plan history...
              </p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <p className="font-semibold text-red-700">Failed to load plan history</p>
                <p className="text-red-500 mt-0.5">{error}</p>
              </div>
            </div>
          ) : planHistory.length === 0 ? (
            <div className="py-12 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                <CreditCard className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-700">
                No Subscription History Found
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                This service provider has not purchased or activated any subscription plans yet.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto subtle-scrollbar">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/90 text-slate-600 font-bold border-b border-slate-200">
                      <th className="py-3 px-3.5 text-center w-12">#</th>
                      <th className="py-3 px-3.5">Plan Name</th>
                      <th className="py-3 px-3.5 text-right">Amount</th>
                      <th className="py-3 px-3.5 text-center">Plan Status</th>
                      <th className="py-3 px-3.5 text-center">Payment Status</th>
                      <th className="py-3 px-3.5">Validity</th>
                      <th className="py-3 px-3.5">Purchase Date</th>
                      <th className="py-3 px-3.5">Transaction ID / UTR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {planHistory.map((item, idx) => {
                      const isActive = item.status === "Active";
                      const isExpired = item.status === "Expired";
                      const isPaid = item.paymentStatus === "paid";
                      const isPending = item.paymentStatus === "pending";

                      return (
                        <tr
                          key={item._id || idx}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          {/* S.No */}
                          <td className="py-3 px-3.5 text-center font-medium text-slate-400">
                            {idx + 1}
                          </td>

                          {/* Plan Name & Tier */}
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">
                                {item.planName || "Subscription Plan"}
                              </span>
                              {item.isTrial && (
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                                  Trial
                                </span>
                              )}
                            </div>
                            {item.subCategory && item.subCategory !== item.planName && (
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Tier: {item.subCategory}
                              </p>
                            )}
                          </td>

                          {/* Amount */}
                          <td className="py-3 px-3.5 text-right font-bold text-slate-900 whitespace-nowrap">
                            <span className="inline-flex items-center">
                              <IndianRupee size={12} className="text-slate-400" />
                              {Number(item.amount || 0).toLocaleString("en-IN")}
                            </span>
                          </td>

                          {/* Plan Status */}
                          <td className="py-3 px-3.5 text-center whitespace-nowrap">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 size={11} className="text-emerald-600" />
                                Active
                              </span>
                            ) : isExpired ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                <Clock size={11} className="text-amber-600" />
                                Expired
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                                <XCircle size={11} className="text-rose-500" />
                                Inactive
                              </span>
                            )}
                          </td>

                          {/* Payment Status */}
                          <td className="py-3 px-3.5 text-center whitespace-nowrap">
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                Paid
                              </span>
                            ) : isPending ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                Pending
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600">
                                {item.paymentStatus || "Failed"}
                              </span>
                            )}
                          </td>

                          {/* Validity Period */}
                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <div className="text-[11px]">
                              <span className="text-slate-600 font-medium">
                                {formatDate(item.startDate || item.purchaseDate)}
                              </span>
                              <span className="text-slate-400 mx-1">→</span>
                              <span className="text-slate-600 font-medium">
                                {formatDate(item.expiryDate)}
                              </span>
                            </div>
                            {item.expiryDate && isActive && (
                              <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                                {getDaysRemaining(item.expiryDate) !== null &&
                                  (getDaysRemaining(item.expiryDate) > 0
                                    ? `${getDaysRemaining(item.expiryDate)}d remaining`
                                    : "Expires today")}
                              </p>
                            )}
                          </td>

                          {/* Purchase Date */}
                          <td className="py-3 px-3.5 whitespace-nowrap text-slate-600">
                            {formatDate(item.purchaseDate || item.createdAt)}
                          </td>

                          {/* Transaction ID & UTR */}
                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <div className="flex flex-col gap-1 items-start">
                              <div className="inline-flex items-center gap-1">
                                <span
                                  className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200 tracking-tight inline-block whitespace-nowrap"
                                  title={`Payment ID: ${item.paymentId || item.orderId || "—"}`}
                                >
                                  {item.paymentId || item.orderId || "—"}
                                </span>
                                {(item.paymentId || item.orderId) && (
                                  <CopyButton
                                    text={item.paymentId || item.orderId}
                                    label="Transaction ID"
                                  />
                                )}
                              </div>
                              <div className="inline-flex items-center gap-1">
                                <span
                                  className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border tracking-tight inline-flex items-center gap-1 whitespace-nowrap ${
                                    item.utr
                                      ? "text-emerald-800 bg-emerald-50 border-emerald-200"
                                      : "text-slate-500 bg-slate-50 border-slate-200"
                                  }`}
                                  title={item.utr ? `Bank Unique Transaction Reference (UTR): ${item.utr}` : "No UTR recorded"}
                                >
                                  <span className={item.utr ? "font-bold text-emerald-700" : "font-bold text-slate-600"}>
                                    UTR:
                                  </span>
                                  <span>{item.utr ? String(item.utr).replace(/^UTR:?\s*/i, "") : "N/A"}</span>
                                </span>
                                {item.utr && (
                                  <CopyButton
                                    text={String(item.utr).replace(/^UTR:?\s*/i, "")}
                                    label="UTR"
                                  />
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ── Modal Footer ── */}
        <div className="px-6 py-3.5 border-t border-gray-100 bg-slate-50/70 flex items-center justify-between shrink-0">
          <p className="text-xs text-slate-500 font-medium">
            Total Records:{" "}
            <span className="font-bold text-slate-800">{planHistory.length}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

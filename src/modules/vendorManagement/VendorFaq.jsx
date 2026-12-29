import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  HelpCircle,
  MessageCircleQuestion,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
  AlertTriangle,
  Loader2,
  Send,
  Building2,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";
import { getVendorRecord } from "../../services/vendorService";
import {
  getVendorFaqs,
  createVendorFaq,
  updateVendorFaq,
  toggleVendorFaqStatus,
  deleteVendorFaq,
} from "../../services/vendorFaqService";

const VendorFaq = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [vendor, setVendor] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [filterTab, setFilterTab] = useState("all"); // 'all' | 'active' | 'pending'
  const [search, setSearch] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    answer: "",
    targetAudience: "general",
    order: 0,
  });
  const [formErrors, setFormErrors] = useState({ title: "", answer: "" });
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const [deleting, setDeleting] = useState(false);

  // Fetch Vendor & FAQs via centralized services
  const fetchData = useCallback(async () => {
    if (!id) {
      setLoadError("Service provider ID is missing.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setLoadError("");
      const [vendorRes, faqRes] = await Promise.all([
        getVendorRecord(id),
        getVendorFaqs(id),
      ]);

      if (vendorRes?.success === false) {
        throw new Error(vendorRes.message || "Failed to load provider details");
      }
      if (faqRes?.success === false) {
        throw new Error(faqRes.message || "Failed to load provider FAQs");
      }

      if (vendorRes?.data) {
        setVendor(vendorRes.data);
      }
      setFaqs(Array.isArray(faqRes?.data) ? faqRes.data : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load vendor FAQs";
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for new FAQ
  const handleOpenAdd = () => {
    setEditingFaq(null);
    setFormData({
      title: "",
      answer: "",
      targetAudience: "general",
      order: 0,
    });
    setFormErrors({ title: "", answer: "" });
    setIsModalOpen(true);
  };

  // Open modal to edit/answer existing FAQ
  const handleOpenEdit = (faq) => {
    setEditingFaq(faq);
    setFormData({
      title: faq.title || faq.description || "",
      answer: faq.answer || "",
      targetAudience: faq.targetAudience || "general",
      order: faq.order || 0,
    });
    setFormErrors({ title: "", answer: "" });
    setIsModalOpen(true);
  };

  // Save (Create or Update) with trimmed validation (PDF Row 124)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();
    const trimmedAnswer = formData.answer.trim();
    const nextErrors = {
      title: trimmedTitle ? "" : "Question is required.",
      answer: trimmedAnswer ? "" : "Answer is required.",
    };
    setFormErrors(nextErrors);
    if (nextErrors.title || nextErrors.answer) {
      return;
    }

    try {
      setSubmitting(true);
      if (editingFaq) {
        const res = await updateVendorFaq(editingFaq._id, {
          question: trimmedTitle,
          title: trimmedTitle,
          answer: trimmedAnswer,
          targetAudience: formData.targetAudience,
          order: formData.order,
          vendorId: id,
        });
        if (res?.success === false) {
          throw new Error(res.message || "Failed to update FAQ");
        }
        toast.success(
          editingFaq.status === "pending"
            ? "Answer published! FAQ is now active."
            : "FAQ updated successfully"
        );
      } else {
        const res = await createVendorFaq({
          question: trimmedTitle,
          title: trimmedTitle,
          description: trimmedTitle,
          answer: trimmedAnswer,
          targetAudience: formData.targetAudience,
          order: formData.order,
          vendorId: id,
          city: vendor?.addressInfo?.city || "",
        });
        if (res?.success === false) {
          throw new Error(res.message || "Failed to add FAQ");
        }
        toast.success("Business FAQ added successfully");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save FAQ");
    } finally {
      setSubmitting(false);
    }
  };

  // Status toggle
  const handleToggleStatus = async (faqId) => {
    try {
      const res = await toggleVendorFaqStatus(faqId);
      if (res?.success === false) {
        throw new Error(res.message || "Failed to update status");
      }
      toast.success("FAQ status updated");
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update status");
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteModal.id || deleting) return;
    try {
      setDeleting(true);
      const res = await deleteVendorFaq(deleteModal.id);
      if (res?.success === false) {
        throw new Error(res.message || "Failed to delete FAQ");
      }
      toast.success("FAQ deleted successfully");
      setDeleteModal({ isOpen: false, id: null });
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete FAQ");
    } finally {
      setDeleting(false);
    }
  };

  const pendingQuestions = faqs.filter((f) => f.status === "pending");
  const activeFaqs = faqs.filter((f) => f.status === "active");

  const filteredFaqs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return faqs.filter((f) => {
      if (filterTab === "active" && f.status !== "active") return false;
      if (filterTab === "pending" && f.status !== "pending") return false;
      if (!q) return true;
      return (
        (f.title || "").toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q) ||
        (f.answer || "").toLowerCase().includes(q) ||
        (f.targetAudience || "").toLowerCase().includes(q)
      );
    });
  }, [faqs, filterTab, search]);

  const businessName =
    vendor?.businessInfo?.companyName ||
    vendor?.name ||
    "Vendor";

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-16">
      {/* Top Banner / Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(`/vendor/${id}`)}
                className="cursor-pointer p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                title="Back to Vendor Details"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-800">
                    Business FAQs
                  </h1>
                  {vendor?.venId && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {vendor.venId}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                  <Building2 size={13} className="text-slate-400" />
                  <span>{businessName}</span>
                  {vendor?.addressInfo?.city && (
                    <>
                      <span>•</span>
                      <span>{vendor.addressInfo.city}</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleOpenAdd}
                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] shadow-sm transition-all"
              >
                <Plus size={16} />
                <span>Add Business FAQ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Pending Questions Alert Callout */}
        {pendingQuestions.length > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <MessageCircleQuestion size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-900">
                  {pendingQuestions.length} Customer Question
                  {pendingQuestions.length > 1 ? "s" : ""} Awaiting Response
                </h3>
                <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                  Customers asked questions on this business&apos;s live profile. Once answered, they will immediately appear live for visitors.
                </p>
              </div>
            </div>
            <button
              onClick={() => setFilterTab("pending")}
              className="cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shrink-0 transition-colors"
            >
              View Questions
            </button>
          </div>
        )}

        {/* Stats & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setFilterTab("all")}
              className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterTab === "all"
                  ? "bg-[#E8431A] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All FAQs ({faqs.length})
            </button>
            <button
              onClick={() => setFilterTab("active")}
              className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterTab === "active"
                  ? "bg-[#E8431A] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Active ({activeFaqs.length})
            </button>
            <button
              onClick={() => setFilterTab("pending")}
              className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                filterTab === "pending"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Pending Questions ({pendingQuestions.length})
              {pendingQuestions.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Search provider FAQs"
                placeholder="Search question or answer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 h-9 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#E8431A] w-56"
              />
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Showing {filteredFaqs.length} of {faqs.length} FAQs
            </p>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <Loader2 size={32} className="animate-spin text-[#E8431A] mb-3" />
            <p className="text-sm font-medium text-slate-500">
              Loading FAQs for {businessName}...
            </p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl border border-red-200 p-12 text-center shadow-xs flex flex-col items-center gap-3">
            <p role="alert" className="text-sm font-semibold text-red-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchData}
              className="rounded-xl bg-[#E8431A] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredFaqs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <HelpCircle size={28} />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              No FAQs Found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
              {filterTab === "pending"
                ? "There are no pending customer questions for this business right now."
                : "No FAQs have been added for this business yet. Add custom Q&As to help customers learn more."}
            </p>
            {filterTab !== "pending" && (
              <button
                onClick={handleOpenAdd}
                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors shadow-xs"
              >
                <Plus size={14} />
                <span>Add First FAQ</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredFaqs.map((faq, index) => {
              const isPending = faq.status === "pending";
              const isActive = faq.status === "active";

              return (
                <div
                  key={faq._id || index}
                  className={`bg-white rounded-2xl border transition-all p-5 shadow-xs hover:shadow-md ${
                    isPending
                      ? "border-amber-300 ring-2 ring-amber-100/80 bg-amber-50/20"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Top Badges */}
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                            <Clock size={12} />
                            Pending Customer Question
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-slate-400"
                              }`}
                            />
                            {isActive ? "Active on Website" : "Inactive / Hidden"}
                          </span>
                        )}

                        {faq.targetAudience && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 uppercase tracking-wider">
                            {faq.targetAudience}
                          </span>
                        )}

                        {faq.createdAt && (
                          <span className="text-xs text-slate-400">
                            Added {new Date(faq.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Question */}
                      <h3 className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                        {faq.title || faq.description}
                      </h3>

                      {/* Answer */}
                      <div className="mt-2.5">
                        {faq.answer ? (
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                            <span className="font-semibold text-emerald-700">
                              Answer:{" "}
                            </span>
                            {faq.answer}
                          </div>
                        ) : (
                          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-3">
                            <span>
                              No answer has been provided yet. Reply to publish this question on the website.
                            </span>
                            <button
                              onClick={() => handleOpenEdit(faq)}
                              className="cursor-pointer px-3 py-1 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shrink-0 transition-colors"
                            >
                              Answer Now
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Toggle status switch */}
                      {!isPending && (
                        <button
                          onClick={() => handleToggleStatus(faq._id)}
                          className={`cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            isActive
                              ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                              : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          }`}
                          title={isActive ? "Hide from website" : "Make active"}
                        >
                          <CheckCircle2 size={13} />
                          <span>{isActive ? "Deactivate" : "Activate"}</span>
                        </button>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(faq)}
                          className="cursor-pointer p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200 transition-colors"
                          title={isPending ? "Reply & Publish" : "Edit FAQ"}
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteModal({ isOpen: true, id: faq._id })
                          }
                          className="cursor-pointer p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 border border-red-200 transition-colors"
                          title="Delete FAQ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit FAQ Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {editingFaq
                      ? editingFaq.status === "pending"
                        ? "Reply & Publish Customer Question"
                        : "Edit Business FAQ"
                      : "Add Business FAQ"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    For {businessName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Question <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: "" }));
                  }}
                  aria-invalid={Boolean(formErrors.title)}
                  placeholder="e.g. Do you offer on-site consultation?"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-200 ${
                    formErrors.title ? "border-red-400" : "border-slate-200 focus:border-[#E8431A]"
                  }`}
                />
                {formErrors.title && (
                  <p role="alert" className="mt-1 text-xs text-red-600">{formErrors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Answer <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formData.answer}
                  onChange={(e) => {
                    setFormData({ ...formData, answer: e.target.value });
                    if (formErrors.answer) setFormErrors((prev) => ({ ...prev, answer: "" }));
                  }}
                  aria-invalid={Boolean(formErrors.answer)}
                  placeholder="Write clear and helpful information for customers..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none ${
                    formErrors.answer ? "border-red-400" : "border-slate-200 focus:border-[#E8431A]"
                  }`}
                />
                {formErrors.answer && (
                  <p role="alert" className="mt-1 text-xs text-red-600">{formErrors.answer}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Audience
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData({ ...formData, targetAudience: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A]"
                  >
                    <option value="general">General (Everyone)</option>
                    <option value="customer">Customers Only</option>
                    <option value="vendor">Vendor Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        order: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="cursor-pointer px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-all shadow-xs disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Send size={13} />
                      <span>
                        {editingFaq
                          ? editingFaq.status === "pending"
                            ? "Publish Answer"
                            : "Save Changes"
                          : "Add FAQ"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Delete FAQ?
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Are you sure you want to delete this FAQ? It will be permanently removed from this business profile.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                className="cursor-pointer px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-all shadow-xs disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorFaq;
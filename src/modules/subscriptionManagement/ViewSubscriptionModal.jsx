import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Edit,
  Eye,
  X,
  Sparkles,
  ShieldCheck,
  Award,
  TrendingUp,
  Image as ImageIcon,
  Layers,
  PhoneCall,
  Clock,
  Tag,
  CheckCircle2,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getPlanById,
  clearPlanById,
} from "../../redux/slice/subscription/viewPlanSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import PlanLivePreviewCard from "./PlanLivePreviewCard";

export default function ViewSubscriptions() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  const { plan, loading, error } = useSelector(
    (state) => state.getPlanById ?? {},
  );

  const [previewImageModal, setPreviewImageModal] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getPlanById(id));
    }
    return () => {
      dispatch(clearPlanById());
    };
  }, [dispatch, id]);

  const limits = plan?.limits || {};
  const toggles = plan?.featuresToggles || {};
  const features = Array.isArray(plan?.features) ? plan.features : [];
  const durations = Array.isArray(plan?.durations) ? plan.durations : [];
  const isTrial = Boolean(plan?.isTrial);

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-6 lg:p-10 font-sans">
      {/* Top Header Bar */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/subscription")}
            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 transition cursor-pointer shadow-xs"
            title="Back to Subscription List"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                {plan?.name || plan?.subCategory || "Plan Details"}
              </h1>
              {isTrial && (
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Free Trial ({plan?.trialDays || 7} Days)
                </span>
              )}
              {plan?.badge && (
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {plan.badge}
                </span>
              )}
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold border ${
                  plan?.status === "active"
                    ? "bg-green-100 text-green-800 border-green-300"
                    : "bg-gray-100 text-gray-700 border-gray-300"
                }`}
              >
                {plan?.status === "active" ? "Active (लाइव)" : "Inactive (अक्रिय)"}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              सर्विस प्रोवाइडर (Service Provider) लाइव प्रीव्यू और संपूर्ण प्लान कॉन्फ़िगरेशन विवरण।
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/subscription")}
            className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-sm text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition shadow-xs"
          >
            Back to List
          </button>

          {plan?._id && (
            <Link
              to={`/subscription/edit-subscriptions/${plan._id}`}
              className="px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-[#006838] hover:bg-[#00522c] shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <Edit size={16} />
              <span>Edit Plan</span>
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[450px]">
          <LoaderSpinner />
        </div>
      ) : error || !plan ? (
        <div className="max-w-xl mx-auto p-8 bg-white rounded-2xl border border-red-200 text-center shadow-xs my-12">
          <AlertCircle size={40} className="text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-gray-900 mb-1">Plan Not Found</h2>
          <p className="text-xs text-gray-500 mb-5">{error || "Could not load plan details."}</p>
          <button
            type="button"
            onClick={() => navigate("/subscription")}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#006838] text-white hover:bg-[#00522c]"
          >
            Return to Subscription Management
          </button>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ═════════════════════════════════════════════════════════════════
              LEFT COLUMN (5 cols): LIVE SERVICE PROVIDER PLAN CARD PREVIEW
              (Jaise Plan Service Provider ko dikhega, waisa hi live preview)
          ══════════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-emerald-950 uppercase tracking-wider block">
                  सर्विस प्रोवाइडर दृश्य (Live Plan Card)
                </span>
                <span className="text-[11px] text-emerald-800">
                  सर्विस प्रोवाइडर पैनल में यह कार्ड हूबहू ऐसा ही दिखाई देगा।
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-600 text-white shadow-2xs">
                Realtime UI
              </span>
            </div>

            {/* Live Interactive Plan Card Component */}
            <PlanLivePreviewCard plan={plan} />
          </div>

          {/* ═════════════════════════════════════════════════════════════════
              RIGHT COLUMN (7 cols): COMPREHENSIVE PLAN DATA & SETTINGS
          ══════════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-6">
            {/* Card 1: Basic Identity & Banner Image */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                  1. Plan Identity & Branding
                </h2>
                <span className="text-xs font-semibold text-gray-500">
                  Theme: <strong className="capitalize text-gray-800">{plan.colorTheme || "Emerald"}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-150">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Plan Name
                  </span>
                  <span className="text-sm font-extrabold text-gray-900 block">
                    {plan.name || plan.subCategory || "—"}
                  </span>
                </div>

                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-150">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Tagline
                  </span>
                  <span className="text-sm font-medium text-gray-700 block">
                    {plan.tagline || <span className="text-gray-400 italic">No tagline</span>}
                  </span>
                </div>

                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-150">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Badge Tag
                  </span>
                  <span className="text-sm font-bold text-emerald-800 block">
                    {plan.badge || <span className="text-gray-400 font-normal italic">None</span>}
                  </span>
                </div>

                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-150">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Plan Type
                  </span>
                  <span className="text-sm font-extrabold text-gray-900 block">
                    {isTrial ? `Free Trial (${plan.trialDays || 7} Days)` : "Paid Plan"}
                  </span>
                </div>
              </div>

              {/* Description */}
              {plan.description && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-150">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Plan Description
                  </span>
                  <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                    {plan.description}
                  </p>
                </div>
              )}

              {/* Banner Image with Clickable Enlargement */}
              {plan.image && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      onClick={() => setPreviewImageModal(true)}
                      className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 shrink-0 cursor-pointer shadow-xs hover:ring-2 hover:ring-emerald-500 transition-all relative group"
                      title="Click to view full image"
                    >
                      <img
                        src={plan.image}
                        alt={plan.name || "Plan Banner"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                        <Eye size={16} />
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-900 block">
                        Plan Banner Image
                      </span>
                      <span className="text-[11px] text-gray-500 block">
                        Click image to view in full resolution
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewImageModal(true)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 transition shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Eye size={14} />
                    <span>View Large Image</span>
                  </button>
                </div>
              )}
            </div>

            {/* Card 2: Durations & Pricing Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                  2. Pricing & Duration Matrix
                </h2>
                <span className="text-xs font-semibold text-gray-500">
                  {isTrial ? "Trial Mode" : `${durations.length} Duration(s) Configured`}
                </span>
              </div>

              {isTrial ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-lg bg-emerald-600 text-white font-bold text-xs">
                      FREE
                    </span>
                    <div>
                      <span className="text-sm font-bold block">1-Click Free Trial Activation</span>
                      <span className="text-xs text-emerald-800 block">
                        Validity: <strong>{plan.trialDays || 7} Days</strong> — No payment required.
                      </span>
                    </div>
                  </div>
                  <span className="text-base font-black text-emerald-700">₹0</span>
                </div>
              ) : durations.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200 text-xs uppercase tracking-wider">
                        <th className="p-3">Duration</th>
                        <th className="p-3">Selling Price</th>
                        <th className="p-3">Original MRP</th>
                        <th className="p-3">Discount</th>
                        <th className="p-3">GST %</th>
                        <th className="p-3">Total Payable</th>
                        <th className="p-3">Offer Text</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {durations.map((d, idx) => {
                        const price = Number(d.price) || 0;
                        const originalPrice = Number(d.originalPrice) || 0;
                        const gst = Number(d.gst !== undefined ? d.gst : 18);
                        const total = +(price * (1 + gst / 100)).toFixed(2);
                        const discount =
                          d.discountPercentage ||
                          (originalPrice > price && price > 0
                            ? Math.round(((originalPrice - price) / originalPrice) * 100)
                            : 0);

                        return (
                          <tr key={idx} className="hover:bg-gray-50/60 transition">
                            <td className="p-3 font-bold text-gray-900 whitespace-nowrap">
                              {d.label || `${d.duration} Days`}
                              <span className="text-[11px] text-gray-400 block font-normal">
                                ({d.duration} days)
                              </span>
                            </td>
                            <td className="p-3 font-extrabold text-emerald-700 whitespace-nowrap">
                              ₹{price.toLocaleString("en-IN")}
                            </td>
                            <td className="p-3 text-gray-400 line-through whitespace-nowrap">
                              {originalPrice > price ? `₹${originalPrice.toLocaleString("en-IN")}` : "—"}
                            </td>
                            <td className="p-3">
                              {discount > 0 ? (
                                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-600 border border-red-200 whitespace-nowrap">
                                  {discount}% OFF
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="p-3 text-gray-600">{gst}%</td>
                            <td className="p-3 font-black text-gray-900 whitespace-nowrap">
                              ₹{total.toLocaleString("en-IN")}
                            </td>
                            <td className="p-3 text-xs text-gray-500 italic max-w-xs truncate">
                              {d.offerText || "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-xl text-gray-400 text-xs italic text-center">
                  No duration pricing configured for this plan.
                </div>
              )}
            </div>

            {/* Card 3: Real Service Provider Platform Limits */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                  3. Service Provider Panel Limits (कंट्रोल सीमाएं)
                </h2>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Gated directly in Service Provider Panel
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Leads Limit */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Customer Leads Quota (लीड्स कोटा)
                  </span>
                  <span className="text-sm font-black text-gray-900 block">
                    {limits.isLeadsUnlimited ? "Unlimited Leads" : `${limits.leadsLimit ?? 50} Leads`}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    सर्विस प्रोवाइडर को मिलने वाली कुल कस्टमर इन्क्वायरीज़।
                  </span>
                </div>

                {/* Category Pool Access */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Category Leads Pool Access
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black border ${
                      limits.categoryPoolAccess !== false
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-gray-200 text-gray-700 border-gray-300"
                    }`}
                  >
                    {limits.categoryPoolAccess !== false ? "ON (पूल एक्सेस चालू)" : "OFF (बंद)"}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    {limits.categoryPoolAccess !== false
                      ? "सर्विस प्रोवाइडर कैटेगरी की सभी ओपन कस्टमर लीड्स देख सकता है।"
                      : "सर्विस प्रोवाइडर केवल अपने कार्ड पर आई डायरेक्ट बुकिंग्स देख सकता है।"}
                  </span>
                </div>

                {/* Max Listings */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Max Business Listings (दुकानें / शाखाएं)
                  </span>
                  <span className="text-sm font-black text-gray-900 block">
                    {limits.isListingsUnlimited ? "Unlimited Listings" : `${limits.maxListings ?? 1} Listing(s)`}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    सर्विस प्रोवाइडर अधिकतम कितने अलग-अलग बिजनेस या शाखाएं जोड़ सकता है।
                  </span>
                </div>

                {/* Services Per Listing */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Max Services per Listing
                  </span>
                  <span className="text-sm font-black text-gray-900 block">
                    {limits.isServicesUnlimited ? "Unlimited Services" : `${limits.maxServicesPerListing ?? 10} Services`}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    एक बिजनेस लिस्टिंग के अंदर कुल अनुमत सर्विसेज।
                  </span>
                </div>

                {/* Gallery Photos */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Max Gallery Photos (गैलरी तस्वीरें)
                  </span>
                  <span className="text-sm font-black text-gray-900 block">
                    {limits.isGalleryUnlimited ? "Unlimited Photos" : `${limits.maxGalleryPhotos ?? 10} Photos`}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    प्रोफाइल पर वर्क गैलरी में अधिकतम अपलोड होने वाली तस्वीरें।
                  </span>
                </div>

                {/* Banner Promotions */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Promotional Banners (विज्ञापन बैनर)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black border ${
                      toggles.allowBannerPromotion
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-gray-200 text-gray-700 border-gray-300"
                    }`}
                  >
                    {toggles.allowBannerPromotion ? `${limits.bannerCreditsLimit || 1} Banners Allowed (अनुमति प्राप्त)` : "Locked (बंद)"}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    वेबसाइट पर ऑफर और विज्ञापन बैनर अपलोड करने की सुविधा।
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Customer Website Badges & Search Priority */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                  4. Customer Website Badges & Ranking (वेबसाइट प्रभाव)
                </h2>
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-200">
                  Visible to All Website Visitors
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Verified Badge */}
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <ShieldCheck size={16} className="text-emerald-600" />
                      Verified Badge
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        toggles.verifiedBadge
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {toggles.verifiedBadge ? "ON" : "OFF"}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 block">
                    ग्रीन वेरिफाइड शील्ड चेकमार्क कार्ड पर चमकेगा।
                  </span>
                </div>

                {/* Top Provider */}
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <Award size={16} className="text-amber-600" />
                      Top Provider
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        toggles.topBadge
                          ? "bg-amber-100 text-amber-900"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {toggles.topBadge ? "ON" : "OFF"}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 block">
                    गोल्डन "Top Service Provider" बैज बाउंसिंग स्टार के साथ दिखेगा।
                  </span>
                </div>

                {/* Trusted Partner */}
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <ShieldCheck size={16} className="text-indigo-600" />
                      Trusted Partner
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        toggles.trustedBadge
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {toggles.trustedBadge ? "ON" : "OFF"}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 block">
                    रॉयल ब्लू "Trusted" शील्ड बैज कस्टमर कार्ड पर दिखेगा।
                  </span>
                </div>
              </div>

              {/* Search Priority Progress Indicator */}
              <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-purple-700" />
                    <span className="text-xs font-bold text-purple-950">
                      Search Ranking Priority Score
                    </span>
                  </div>
                  <span className="px-3 py-0.5 rounded-full text-xs font-black bg-purple-700 text-white shadow-xs">
                    Score: {toggles.searchPriority || 3} / 10
                  </span>
                </div>

                {/* Visual Bar */}
                <div className="w-full h-3 rounded-full bg-purple-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, ((toggles.searchPriority || 3) / 10) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] text-purple-800 block">
                  स्कोर 10 होने पर इस प्लान का सर्विस प्रोवाइडर कस्टमर सर्च रिजल्ट्स और कैटेगरी लिस्टिंग में सबसे ऊपर रैंक करेगा।
                </span>
              </div>
            </div>

            {/* Card 5: Included Features List */}
            {features.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                    5. Marketing Feature Highlights ({features.length} Items)
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {features.map((feat, fIdx) => (
                    <div
                      key={fIdx}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-150 text-xs text-gray-800 font-medium"
                    >
                      <CheckCircle2 size={16} className="text-[#006838] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full-Screen Image Lightbox Modal */}
      {previewImageModal && plan?.image && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn"
          onClick={() => setPreviewImageModal(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ImageIcon className="text-[#006838]" size={20} />
                <h3 className="font-bold text-gray-900 text-base">
                  {plan.name || "Plan Banner Image"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImageModal(false)}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-center bg-gray-50 rounded-2xl p-2 max-h-[75vh] overflow-hidden">
              <img
                src={plan.image}
                alt={plan.name || "Plan Full Banner"}
                className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-xs"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-gray-400">
                Plan ID: {plan._id}
              </span>
              <button
                type="button"
                onClick={() => setPreviewImageModal(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#006838] text-white hover:bg-[#00522c] transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

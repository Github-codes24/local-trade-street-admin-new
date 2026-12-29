import React, { useState } from "react";
import {
  Check,
  Sparkles,
  ShieldCheck,
  Award,
  TrendingUp,
  Image as ImageIcon,
  Briefcase,
  Wrench,
  MessageSquare,
  Megaphone,
  ArrowRight,
  Zap,
} from "lucide-react";

const THEME_STYLES = {
  emerald: {
    badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-200",
    primaryBg: "bg-[#E23E08] hover:bg-[#C43507] text-white",
    accentText: "text-[#E23E08]",
    borderHover: "hover:border-emerald-500",
    ring: "ring-emerald-500",
    gradient: "from-emerald-50 to-green-50/30",
    checkBg: "bg-emerald-100 text-emerald-700",
  },
  amber: {
    badgeBg: "bg-amber-100 text-amber-900 border-amber-200",
    primaryBg: "bg-[#EA740C] hover:bg-[#c95f05] text-white",
    accentText: "text-[#EA740C]",
    borderHover: "hover:border-amber-500",
    ring: "ring-amber-500",
    gradient: "from-amber-50 to-orange-50/30",
    checkBg: "bg-amber-100 text-amber-700",
  },
  blue: {
    badgeBg: "bg-blue-100 text-blue-900 border-blue-200",
    primaryBg: "bg-[#0284C7] hover:bg-[#0369a1] text-white",
    accentText: "text-[#0284C7]",
    borderHover: "hover:border-blue-500",
    ring: "ring-blue-500",
    gradient: "from-blue-50 to-cyan-50/30",
    checkBg: "bg-blue-100 text-blue-700",
  },
  purple: {
    badgeBg: "bg-purple-100 text-purple-900 border-purple-200",
    primaryBg: "bg-[#7C3AED] hover:bg-[#6D28D9] text-white",
    accentText: "text-[#7C3AED]",
    borderHover: "hover:border-purple-500",
    ring: "ring-purple-500",
    gradient: "from-purple-50 to-fuchsia-50/30",
    checkBg: "bg-purple-100 text-purple-700",
  },
  rose: {
    badgeBg: "bg-rose-100 text-rose-900 border-rose-200",
    primaryBg: "bg-[#E11D48] hover:bg-[#BE123C] text-white",
    accentText: "text-[#E11D48]",
    borderHover: "hover:border-rose-500",
    ring: "ring-rose-500",
    gradient: "from-rose-50 to-pink-50/30",
    checkBg: "bg-rose-100 text-rose-700",
  },
};

export default function PlanLivePreviewCard({ plan }) {
  const [activeDurationIndex, setActiveDurationIndex] = useState(0);

  const theme = THEME_STYLES[plan.colorTheme] || THEME_STYLES.emerald;
  const isTrial = Boolean(plan.isTrial);
  const durations = Array.isArray(plan.durations) && plan.durations.length > 0 ? plan.durations : [];
  const currentDuration = durations[activeDurationIndex] || durations[0] || {};

  const originalPrice = Number(currentDuration.originalPrice) || 0;
  const sellingPrice = isTrial ? 0 : Number(currentDuration.price) || 0;
  const gst = isTrial ? 0 : Number(currentDuration.gst !== undefined ? currentDuration.gst : 18);
  const gstAmount = +((sellingPrice * gst) / 100).toFixed(2);
  const totalPayable = isTrial ? 0 : +(sellingPrice + gstAmount).toFixed(2);
  const discount =
    currentDuration.discountPercentage ||
    (originalPrice > sellingPrice && sellingPrice > 0
      ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
      : 0);

  const limits = plan.limits || {};
  const toggles = plan.featuresToggles || {};
  const features = Array.isArray(plan.features) ? plan.features : [];

  return (
    <div className="sticky top-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Live Service Provider Preview
          </span>
        </div>
        <span className="text-[11px] font-semibold text-gray-500 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
          {plan.status === "inactive" ? "Inactive (अक्रिय)" : "Active (लाइव)"}
        </span>
      </div>

      <div
        className={`bg-white rounded-3xl border-2 border-gray-200/90 shadow-xl overflow-hidden transition-all duration-300 relative ${
          plan.badge ? "ring-2 ring-emerald-500/20" : ""
        }`}
      >
        {/* Plan Banner Image if uploaded */}
        {plan.image && (
          <div className="w-full h-36 bg-gray-100 overflow-hidden relative border-b border-gray-150">
            <img
              src={plan.image}
              alt={plan.name || "Plan Banner"}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.parentElement.style.display = "none";
              }}
            />
          </div>
        )}

        {/* Top Gradient Banner / Tag */}
        <div className={`p-6 pb-5 bg-gradient-to-br ${theme.gradient} border-b border-gray-100`}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
                {isTrial ? "Trial Package" : "Subscription Plan"}
              </span>
              <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                {plan.name || "Custom Plan Name"}
              </h3>
              {plan.tagline && (
                <p className="text-xs text-gray-600 font-medium mt-1">
                  {plan.tagline}
                </p>
              )}
            </div>

            {plan.badge && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide border shadow-xs shrink-0 flex items-center gap-1 ${theme.badgeBg}`}
              >
                <Sparkles size={12} />
                {plan.badge}
              </span>
            )}
          </div>

          {/* Durations tabs (if more than 1 duration or paid) */}
          {!isTrial && durations.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mt-4 p-1 bg-white/80 rounded-xl border border-gray-200/60 backdrop-blur-xs">
              {durations.map((d, idx) => {
                const label = d.label || (d.duration >= 30 ? `${Math.round(d.duration / 30)} Month` : `${d.duration} Days`);
                const isSelected = idx === activeDurationIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveDurationIndex(idx)}
                    className={`flex-1 min-w-[70px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                      isSelected
                        ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pricing Area */}
        <div className="p-6 pt-5 border-b border-gray-100">
          {isTrial ? (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-emerald-600">₹0</span>
                <span className="text-sm font-bold text-gray-500">
                  / {plan.trialDays || 7} Days Free Trial
                </span>
              </div>
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-lg px-3 py-1.5 font-medium flex items-center gap-1.5">
                <Zap size={14} className="shrink-0 text-emerald-600" />
                1-Click Instant Activation — No payment details required!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-4xl font-black text-gray-900">
                  ₹{sellingPrice.toLocaleString("en-IN")}
                </span>
                {originalPrice > sellingPrice && (
                  <span className="text-base text-gray-400 line-through font-semibold">
                    ₹{originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                {discount > 0 && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-red-100 text-red-700 border border-red-200">
                    {discount}% OFF
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                <span>+ {gst}% GST (₹{gstAmount})</span>
                <span>•</span>
                <span className="font-bold text-gray-800">
                  Total Payable: ₹{totalPayable.toLocaleString("en-IN")}
                </span>
              </div>

              {currentDuration.offerText && (
                <div className="mt-1 text-xs font-semibold text-emerald-700 bg-emerald-50/70 border border-emerald-200/50 rounded-lg px-2.5 py-1">
                  🎁 {currentDuration.offerText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100">
          <button
            type="button"
            className={`w-full py-3 px-4 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${theme.primaryBg}`}
          >
            {isTrial ? (
              <>
                <span>Start {plan.trialDays || 7}-Day Free Trial</span>
                <ArrowRight size={16} />
              </>
            ) : (
              <>
                <span>Subscribe Now</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

        {/* Real E-Talash Control Badges & System Limits */}
        <div className="p-6 space-y-5">
          {/* Badges preview */}
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
              Website Badges & Search Rank
            </span>
            <div className="flex flex-wrap gap-1.5">
              {toggles.verifiedBadge !== false && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  <ShieldCheck size={12} className="text-blue-600" />
                  Verified Badge
                </span>
              )}
              {toggles.topBadge && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Award size={12} className="text-amber-600" />
                  Top Service Provider
                </span>
              )}
              {toggles.trustedBadge && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  <ShieldCheck size={12} className="text-purple-600" />
                  Trusted Badge
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">
                <TrendingUp size={12} className="text-emerald-600" />
                Priority Rank #{toggles.searchPriority || 3}
              </span>
            </div>
          </div>

          {/* System Limits Grid */}
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
              System Limits & Access
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Leads Quota</span>
                <span className="font-extrabold text-gray-800">
                  {limits.isLeadsUnlimited ? "Unlimited Leads" : `${limits.leadsLimit ?? 50} Leads`}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Category Leads</span>
                <span className="font-extrabold text-gray-800">
                  {limits.categoryPoolAccess !== false ? "Category Pool ON" : "Direct Only"}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Business Listings</span>
                <span className="font-extrabold text-gray-800">
                  {limits.isListingsUnlimited ? "Unlimited" : `${limits.maxListings ?? 1} Listing(s)`}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Services per Listing</span>
                <span className="font-extrabold text-gray-800">
                  {limits.isServicesUnlimited ? "Unlimited" : `${limits.maxServicesPerListing ?? 10} Services`}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Gallery Photos</span>
                <span className="font-extrabold text-gray-800">
                  {limits.isGalleryUnlimited ? "Unlimited" : `${limits.maxGalleryPhotos ?? 10} Photos`}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-150">
                <span className="text-gray-500 text-[10px] block font-semibold">Banner Promotions</span>
                <span className="font-extrabold text-gray-800">
                  {toggles.allowBannerPromotion
                    ? `${limits.bannerCreditsLimit || 1} Banner(s) Allowed`
                    : "Locked"}
                </span>
              </div>
            </div>
          </div>

          {/* Marketing Bullets */}
          {features.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                Included Features
              </span>
              <ul className="space-y-2">
                {features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2 text-xs text-gray-700">
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${theme.checkBg}`}>
                      <Check size={10} strokeWidth={3} />
                    </span>
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Sparkles,
  Zap,
  ShieldCheck,
  Award,
  TrendingUp,
  Image as ImageIcon,
  Layers,
  HelpCircle,
  Eye,
  Clock,
  UploadCloud,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createPlan,
  resetCreatePlanState,
} from "../../redux/slice/subscription/addPlanSlice";
import { toast } from "react-toastify";
import PlanLivePreviewCard from "./PlanLivePreviewCard";
import PlanRulesGuide from "./PlanRulesGuide";

const COMMON_FEATURE_PRESETS = [
  "Verified Service Provider Badge",
  "High Priority Search Ranking",
  "Category Enquiries Access",
  "Direct Customer Call Leads",
  "Google Search Optimized Profile",
  "Promotional Banner Advertising",
  "Business Portfolio & Gallery Showcase",
  "Customer Review & Ratings Management",
  "Dedicated Business Support",
  "Instant SMS Lead Notifications",
];

const PRESET_DURATIONS = [
  { label: "15 Days", duration: 15 },
  { label: "1 Month", duration: 30 },
  { label: "2 Months", duration: 60 },
  { label: "3 Months", duration: 90 },
  { label: "4 Months", duration: 120 },
  { label: "6 Months", duration: 180 },
  { label: "9 Months", duration: 270 },
  { label: "1 Year", duration: 365 },
  { label: "2 Years", duration: 730 },
];

export default function AddSubscriptions() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const imageInputRef = useRef(null);

  const { loading: createLoading, success } = useSelector(
    (state) => state.createPlan || {},
  );

  // Form State
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [badge, setBadge] = useState("");
  const [colorTheme, setColorTheme] = useState("emerald");
  const [status, setStatus] = useState("active");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Trial Settings
  const [isTrial, setIsTrial] = useState(false);
  const [trialDays, setTrialDays] = useState(7);

  // Durations (for Paid plans)
  const [durations, setDurations] = useState([
    {
      duration: 30,
      label: "1 Month",
      originalPrice: 1999,
      price: 999,
      gst: 18,
      discountPercentage: 50,
      totalPayable: 1178.82,
      offerText: "50% OFF Launch Offer",
      leads: "50",
      features: [],
    },
  ]);
  const [customDurationVal, setCustomDurationVal] = useState("");
  const [customDurationUnit, setCustomDurationUnit] = useState("months"); // "months" | "days"

  // Real E-Talash Control Limits
  const [limits, setLimits] = useState({
    leadsLimit: 50,
    isLeadsUnlimited: false,
    categoryPoolAccess: true,
    maxListings: 1,
    isListingsUnlimited: false,
    maxServicesPerListing: 10,
    isServicesUnlimited: false,
    maxGalleryPhotos: 10,
    isGalleryUnlimited: false,
    bannerCreditsLimit: 1,
  });

  // Feature Toggles
  const [featuresToggles, setFeaturesToggles] = useState({
    allowBannerPromotion: false,
    reviewReplyAccess: true,
    verifiedBadge: true,
    topBadge: false,
    trustedBadge: false,
    searchPriority: 3,
  });

  // Marketing Bullet Points
  const [features, setFeatures] = useState([
    "Verified Service Provider Badge",
    "High Priority Search Ranking",
    "Category Enquiries Access",
    "Customer Review & Ratings Management",
  ]);
  const [customFeatureInput, setCustomFeatureInput] = useState("");

  useEffect(() => {
    if (success) {
      dispatch(resetCreatePlanState());
      navigate("/subscription");
    }
  }, [success, dispatch, navigate]);

  // Add / Remove Duration handlers
  const handleAddPresetDuration = (preset) => {
    if (durations.some((d) => Number(d.duration) === Number(preset.duration))) {
      toast.info(`${preset.label} is already added`);
      return;
    }
    const price =
      preset.duration >= 365
        ? 4999
        : preset.duration >= 180
        ? 2999
        : preset.duration >= 120
        ? 2499
        : preset.duration >= 90
        ? 1999
        : preset.duration >= 60
        ? 1499
        : 999;
    const originalPrice = price * 2;
    const gst = 18;
    const totalPayable = +(price * (1 + gst / 100)).toFixed(2);
    setDurations([
      ...durations,
      {
        duration: preset.duration,
        label: preset.label,
        originalPrice,
        price,
        gst,
        discountPercentage: 50,
        totalPayable,
        offerText: `${preset.label} Special Offer`,
        leads: preset.duration >= 365 ? "500" : "100",
        features: [],
      },
    ]);
  };

  const handleAddCustomDuration = () => {
    const num = parseInt(customDurationVal, 10);
    if (!num || num <= 0) {
      toast.error("कृपया मान्य संख्या दर्ज करें");
      return;
    }
    let days;
    let autoLabel;
    if (customDurationUnit === "years") {
      days = num * 365;
      autoLabel = num === 1 ? "1 Year" : `${num} Years`;
    } else if (customDurationUnit === "months") {
      days = num * 30;
      autoLabel = num === 1 ? "1 Month" : `${num} Months`;
    } else {
      days = num;
      autoLabel = num === 1 ? "1 Day" : `${num} Days`;
    }

    if (durations.some((d) => Number(d.duration) === days)) {
      toast.info(`${autoLabel} (${days} Days) पहले से ही लिस्ट में है`);
      return;
    }

    const price =
      days >= 365
        ? 4999
        : days >= 180
        ? 2999
        : days >= 120
        ? 2499
        : days >= 90
        ? 1999
        : days >= 60
        ? 1499
        : 999;
    const originalPrice = price * 2;
    const gst = 18;
    const totalPayable = +(price * (1 + gst / 100)).toFixed(2);

    setDurations([
      ...durations,
      {
        duration: days,
        label: autoLabel,
        originalPrice,
        price,
        gst,
        discountPercentage: 50,
        totalPayable,
        offerText: `${autoLabel} Special Offer`,
        leads: days >= 365 ? "500" : "100",
        features: [],
      },
    ]);
    setCustomDurationVal("");
    toast.success(`${autoLabel} (${days} Days) अवधि जोड़ी गई`);
  };

  const handleUpdateDurationField = (idx, field, value) => {
    setDurations((prev) => {
      const updated = [...prev];
      let val = value;
      if (field === "duration") {
        val = Math.max(1, parseInt(value, 10) || 1);
      }
      const item = { ...updated[idx], [field]: val };

      if (field === "price" || field === "originalPrice" || field === "gst") {
        const p = Number(field === "price" ? value : item.price) || 0;
        const orig =
          Number(field === "originalPrice" ? value : item.originalPrice) || 0;
        const g = Number(field === "gst" ? value : item.gst) || 0;
        item.totalPayable = +(p * (1 + g / 100)).toFixed(2);
        if (orig > p && p > 0) {
          item.discountPercentage = Math.round(((orig - p) / orig) * 100);
        }
      }
      updated[idx] = item;
      return updated;
    });
  };

  const handleRemoveDuration = (idx) => {
    if (durations.length === 1 && !isTrial) {
      toast.error("At least one duration is required for paid plans");
      return;
    }
    setDurations(durations.filter((_, i) => i !== idx));
  };

  // Bullet features handlers
  const handleAddFeature = (text) => {
    const clean = (text || customFeatureInput).trim();
    if (!clean) return;
    if (features.includes(clean)) {
      toast.info("Feature already added");
      return;
    }
    setFeatures([...features, clean]);
    setCustomFeatureInput("");
  };

  const handleRemoveFeature = (feat) => {
    setFeatures(features.filter((f) => f !== feat));
  };

  // Image Upload handler
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a Plan Name");
      return;
    }

    if (!isTrial && durations.length === 0) {
      toast.error("Please add at least one duration for paid plan");
      return;
    }

    const payload = {
      name: name.trim(),
      tagline: tagline.trim(),
      badge: badge.trim(),
      colorTheme,
      status,
      isTrial,
      trialDays: Number(trialDays) || 7,
      category: "PLAN",
      subCategory: name.trim(),
      description: description.trim(),
      durations: isTrial
        ? [
            {
              duration: Number(trialDays) || 7,
              label: `${trialDays || 7} Days Free Trial`,
              originalPrice: 0,
              price: 0,
              gst: 0,
              discountPercentage: 0,
              totalPayable: 0,
              offerText: "Free Trial",
              leads: String(limits.leadsLimit || "25"),
              features: [],
            },
          ]
        : durations,
      limits,
      featuresToggles,
      features,
      image: imageFile,
    };

    dispatch(createPlan(payload));
  };

  // Prepare Live Preview Object
  const previewPlanObject = {
    name: name.trim() || "Diamond Booster",
    tagline: tagline.trim(),
    badge: badge.trim(),
    colorTheme,
    status,
    isTrial,
    trialDays: Number(trialDays) || 7,
    durations: isTrial
      ? [
          {
            duration: Number(trialDays) || 7,
            label: `${trialDays || 7} Days Free Trial`,
            originalPrice: 0,
            price: 0,
            gst: 0,
            discountPercentage: 0,
            totalPayable: 0,
            offerText: "Free Trial",
          },
        ]
      : durations,
    limits,
    featuresToggles,
    features,
    image: imagePreview || null,
    description: description.trim(),
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-6 lg:p-10 font-sans">
      {/* Top Header */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/subscription")}
            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 transition cursor-pointer"
            title="Back to Subscription List"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <span>Create Dynamic Plan</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                100% Customizable
              </span>
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              सर्विस प्रोवाइडर (Service Provider) के लिए कस्टम प्लान, फ्री ट्रायल, प्राइसिंग और वेबसाइट कंट्रोल सेट करें।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/subscription")}
            className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-sm text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={createLoading}
            className="px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-[#006838] hover:bg-[#00522c] shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {createLoading ? (
              <span>Saving Plan...</span>
            ) : (
              <>
                <Check size={18} />
                <span>Save & Publish Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Plan Rules & Guide for Client / Admin */}
      <div className="max-w-7xl mx-auto">
        <PlanRulesGuide defaultOpen={true} />
      </div>

      {/* Main 2-Column Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Form Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Plan Identity */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                1. Plan Identity & Branding
              </h2>
              {/* Active / Inactive switch */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500">Status:</span>
                <button
                  type="button"
                  onClick={() => setStatus(status === "active" ? "inactive" : "active")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    status === "active" ? "bg-emerald-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      status === "active" ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className={`text-xs font-bold ${status === "active" ? "text-emerald-700" : "text-gray-400"}`}>
                  {status === "active" ? "Active (Visible)" : "Inactive (Hidden)"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Plan Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Diamond Partner, Gold Starter, 7-Day Express Trial"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006838] text-gray-800 bg-gray-50/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Best for growing home service professionals"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006838] text-gray-800 bg-gray-50/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Card Badge / Tag (Optional)
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Popular, Best Value, Special Offer"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006838] text-gray-800 bg-gray-50/30"
                />
              </div>

              {/* Theme Selector */}
              <div className="sm:col-span-2 space-y-2">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Card Theme Accent
                </label>
                <div className="flex items-center gap-3">
                  {[
                    { id: "emerald", label: "Emerald Green", color: "bg-emerald-600" },
                    { id: "amber", label: "Amber Gold", color: "bg-amber-500" },
                    { id: "blue", label: "Royal Blue", color: "bg-blue-600" },
                    { id: "purple", label: "Violet Purple", color: "bg-purple-600" },
                    { id: "rose", label: "Rose Crimson", color: "bg-rose-600" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setColorTheme(t.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        colorTheme === t.id
                          ? "border-gray-900 bg-gray-900 text-white shadow-sm"
                          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${t.color}`} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Banner Image Upload */}
              <div className="sm:col-span-2 space-y-2 pt-2 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide flex items-center justify-between">
                  <span>योजना का बैनर इमेज (Plan Banner Image)</span>
                  <span className="text-[11px] text-gray-400 font-normal">वैकल्पिक (Optional)</span>
                </label>

                <input
                  type="file"
                  ref={imageInputRef}
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-4 flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative w-full sm:w-48 h-28 rounded-xl overflow-hidden border border-gray-200 bg-white shrink-0 shadow-xs">
                      <img
                        src={imagePreview}
                        alt="Plan Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-1.5 text-center sm:text-left">
                      <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-emerald-800">
                        <Check size={15} className="text-emerald-600" />
                        <span>इमेज चुनी गई (Image Selected)</span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        यह बैनर सर्विस प्रोवाइडर के प्लान कार्ड और व्यवस्थापक टेबल में दिखाई देगा।
                      </p>
                      <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          className="px-3.5 py-1.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-white bg-white/90 transition cursor-pointer shadow-2xs"
                        >
                          इमेज बदलें (Change)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                            if (imageInputRef.current) imageInputRef.current.value = "";
                          }}
                          className="px-3.5 py-1.5 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 bg-white transition cursor-pointer"
                        >
                          हटाएं (Remove)
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => imageInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-gray-50/50 hover:bg-emerald-50/30 transition-all cursor-pointer group flex flex-col items-center justify-center gap-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 group-hover:border-emerald-300 flex items-center justify-center text-gray-400 group-hover:text-emerald-600 transition shadow-2xs">
                      <UploadCloud size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-800 group-hover:text-emerald-900">
                        इमेज अपलोड करने के लिए यहाँ क्लिक करें (Click to upload Banner)
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        PNG, JPG, WEBP (अधिकतम आकार 5MB)
                      </p>
                    </div>
                    <button
                      type="button"
                      className="mt-1 px-4 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition shadow-2xs pointer-events-none"
                    >
                      फ़ाइल चुनें (Browse File)
                    </button>
                  </div>
                )}
              </div>

              {/* Plan Description */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wide flex items-center justify-between">
                  <span>योजना का विवरण (Plan Description)</span>
                  <span className="text-[11px] text-gray-400 font-normal">वैकल्पिक (Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="योजना के बारे में संक्षिप्त विवरण लिखें (उदा. यह प्लान तेज़ी से बढ़ते सर्विस प्रोवाइडर्स के लिए श्रेष्ठ है)..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006838] text-gray-800 bg-gray-50/30 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Plan Type & Pricing / Trial Settings */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                2. Plan Type, Free Trial & Pricing
              </h2>

              {/* Free Trial Toggle Switch */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-700">Free Trial Plan?</span>
                <button
                  type="button"
                  onClick={() => setIsTrial(!isTrial)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    isTrial ? "bg-emerald-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isTrial ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className={`text-xs font-bold ${isTrial ? "text-emerald-700" : "text-gray-400"}`}>
                  {isTrial ? "YES (Free ₹0)" : "NO (Paid)"}
                </span>
              </div>
            </div>

            {isTrial ? (
              /* Free Trial Configuration */
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <Zap size={18} className="text-emerald-600" />
                  Free Trial Setup (Instant 1-Click Activation)
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  सर्विस प्रोवाइडर (Service Provider) यह ट्रायल बिना किसी पेमेंट के 1-क्लिक में शुरू कर सकता है।
                  सिस्टम में सुरक्षा है: एक सर्विस प्रोवाइडर केवल एक बार ही ट्रायल का लाभ ले सकता है।
                </p>

                <div className="space-y-1.5 max-w-xs">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Trial Validity (Days)
                  </label>
                  <div className="flex items-center gap-2">
                    {[7, 14, 30].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setTrialDays(days)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                          trialDays === days
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {days} Days
                      </button>
                    ))}
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={trialDays}
                      onChange={(e) => setTrialDays(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-20 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs text-center font-bold bg-white"
                      placeholder="Custom"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Paid Plan Multi-Durations & Offers */
              <div className="space-y-5">
                {/* Duration Header, Quick Presets & Custom Duration Adder */}
                <div className="space-y-3 pb-2 border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wide block">
                        Configure Durations & Offers (अवधि और मूल्य निर्धारण)
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Add 4 Months, 2 Months, 15 Days or any custom duration (4 महीने, 2 महीने या कोई भी कस्टम अवधि जोड़ें)
                      </span>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-gray-400 font-bold mr-0.5">Quick Add:</span>
                      {PRESET_DURATIONS.map((preset) => (
                        <button
                          key={preset.duration}
                          type="button"
                          onClick={() => handleAddPresetDuration(preset)}
                          className="px-2 py-1 rounded-md text-[11px] font-bold bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 border border-gray-200 transition cursor-pointer flex items-center gap-0.5 shadow-2xs"
                          title={`Add ${preset.label} (${preset.duration} days)`}
                        >
                          <Plus size={11} />
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Duration Adder Bar */}
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-dashed border-emerald-300 flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                      <Clock size={15} className="text-emerald-600" />
                      <span>कस्टम अवधि (Custom Duration):</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={customDurationVal}
                        onChange={(e) => setCustomDurationVal(e.target.value)}
                        placeholder="e.g. 4"
                        className="w-20 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white text-center shadow-2xs"
                      />

                      <select
                        value={customDurationUnit}
                        onChange={(e) => setCustomDurationUnit(e.target.value)}
                        className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white cursor-pointer shadow-2xs"
                      >
                        <option value="months">Months (महीने)</option>
                        <option value="years">Years (वर्ष / साल)</option>
                        <option value="days">Days (दिन)</option>
                      </select>

                      <button
                        type="button"
                        onClick={handleAddCustomDuration}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                      >
                        <Plus size={13} />
                        <span>+ Add Duration</span>
                      </button>
                    </div>

                    <span className="text-[11px] text-gray-500 italic ml-auto">
                      {customDurationVal && Number(customDurationVal) > 0 ? (
                        <span className="text-emerald-700 font-semibold not-italic">
                          पूर्वावलोकन: {customDurationVal}{" "}
                          {customDurationUnit === "years"
                            ? `वर्ष = ${Number(customDurationVal) * 365} दिन की वैधता`
                            : customDurationUnit === "months"
                            ? `महीने = ${Number(customDurationVal) * 30} दिन की वैधता`
                            : "दिन की वैधता"}
                        </span>
                      ) : (
                        "सुझाव: 1 वर्ष के लिए '1' या 4 महीने के लिए '4' दर्ज करें और '+ Add Duration' पर क्लिक करें"
                      )}
                    </span>
                  </div>
                </div>

                {/* Duration rows */}
                <div className="space-y-4">
                  {durations.map((dur, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-2xl p-4 bg-gray-50/50 space-y-3 relative group"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {dur.label || `${dur.duration} Days`}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">
                            ({dur.duration} Days Validity)
                          </span>
                        </div>
                        {durations.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDuration(idx)}
                            className="p-1 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                            title="Remove duration"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {/* Validity in Days (Editable) */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-700 uppercase flex items-center justify-between">
                            <span>Validity (Days) *</span>
                            <span className="text-emerald-700 font-extrabold normal-case text-[10px]">
                              {dur.duration >= 30
                                ? `~${Math.round(dur.duration / 30)} Mo`
                                : `${dur.duration}d`}
                            </span>
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              min={1}
                              value={dur.duration}
                              onChange={(e) =>
                                handleUpdateDurationField(
                                  idx,
                                  "duration",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. 120"
                              className="w-full px-3 py-1.5 border border-emerald-300 rounded-lg text-xs font-black text-gray-900 bg-white"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 pointer-events-none">
                              Days
                            </span>
                          </div>
                        </div>

                        {/* Duration Label (Editable) */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase">
                            Duration Label
                          </label>
                          <input
                            type="text"
                            value={dur.label || ""}
                            onChange={(e) =>
                              handleUpdateDurationField(
                                idx,
                                "label",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 4 Months, 1 Year"
                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase">
                            Original MRP (₹)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={dur.originalPrice || ""}
                            onChange={(e) =>
                              handleUpdateDurationField(
                                idx,
                                "originalPrice",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 2999"
                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-emerald-800 uppercase">
                            Offer Price (₹) *
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={dur.price}
                            onChange={(e) =>
                              handleUpdateDurationField(
                                idx,
                                "price",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 1499"
                            className="w-full px-3 py-1.5 border border-emerald-300 rounded-lg text-xs font-black text-emerald-700 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase">
                            GST (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={dur.gst}
                            onChange={(e) =>
                              handleUpdateDurationField(
                                idx,
                                "gst",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase">
                            Total with GST
                          </label>
                          <div className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-black text-gray-800 bg-gray-100 flex items-center justify-between">
                            <span>₹{dur.totalPayable}</span>
                            {dur.discountPercentage > 0 && (
                              <span className="text-[10px] text-red-600 font-extrabold">
                                {dur.discountPercentage}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="col-span-2 space-y-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase">
                            Offer Highlight Text
                          </label>
                          <input
                            type="text"
                            value={dur.offerText || ""}
                            onChange={(e) =>
                              handleUpdateDurationField(
                                idx,
                                "offerText",
                                e.target.value
                              )
                            }
                            placeholder="e.g. Save ₹1,500 on 4-Month Special Pack!"
                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-800 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Real E-Talash Control Limits & Permissions */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                3. Service Provider Panel Limits & Controls (सर्विस प्रोवाइडर सीमा)
              </h2>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Gated directly in Service Provider Panel
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Leads Limit */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Customer Leads Quota (लीड्स कोटा)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={limits.isLeadsUnlimited}
                      onChange={(e) =>
                        setLimits({ ...limits, isLeadsUnlimited: e.target.checked })
                      }
                      className="rounded text-[#006838]"
                    />
                    Unlimited
                  </label>
                </div>
                {!limits.isLeadsUnlimited && (
                  <input
                    type="number"
                    min={0}
                    value={limits.leadsLimit}
                    onChange={(e) =>
                      setLimits({ ...limits, leadsLimit: Math.max(0, parseInt(e.target.value, 10) || 0) })
                    }
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                    placeholder="e.g. 50 leads"
                  />
                )}
                <span className="text-[10px] text-gray-500 block">
                  सर्विस प्रोवाइडर को मिलने वाली कुल कस्टमर इन्क्वायरीज़ (Direct Leads).
                </span>
              </div>

              {/* Category Leads Access */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Category Leads Pool Access
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setLimits({ ...limits, categoryPoolAccess: !limits.categoryPoolAccess })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                      limits.categoryPoolAccess ? "bg-emerald-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        limits.categoryPoolAccess ? "translate-x-4" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
                <span className="text-[10px] text-gray-500 block leading-tight">
                  ON: सर्विस प्रोवाइडर को कैटेगरी की सभी ओपन कस्टमर इन्क्वायरीज़ दिखेंगी।<br />
                  OFF: सर्विस प्रोवाइडर को केवल अपने कार्ड पर आई डायरेक्ट बुकिंग्स दिखेंगी।
                </span>
              </div>

              {/* Business Listings Limit */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Max Business Listings (दुकानें / शाखाएं)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={limits.isListingsUnlimited}
                      onChange={(e) =>
                        setLimits({ ...limits, isListingsUnlimited: e.target.checked })
                      }
                      className="rounded text-[#006838]"
                    />
                    Unlimited
                  </label>
                </div>
                {!limits.isListingsUnlimited && (
                  <input
                    type="number"
                    min={1}
                    value={limits.maxListings}
                    onChange={(e) =>
                      setLimits({ ...limits, maxListings: Math.max(1, parseInt(e.target.value, 10) || 1) })
                    }
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                  />
                )}
                <span className="text-[10px] text-gray-500 block">
                  सर्विस प्रोवाइडर अधिकतम कितने अलग-अलग बिजनेस या शाखाएं जोड़ सकता है।
                </span>
              </div>

              {/* Services per listing */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Max Services per Listing
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={limits.isServicesUnlimited}
                      onChange={(e) =>
                        setLimits({ ...limits, isServicesUnlimited: e.target.checked })
                      }
                      className="rounded text-[#006838]"
                    />
                    Unlimited
                  </label>
                </div>
                {!limits.isServicesUnlimited && (
                  <input
                    type="number"
                    min={1}
                    value={limits.maxServicesPerListing}
                    onChange={(e) =>
                      setLimits({ ...limits, maxServicesPerListing: Math.max(1, parseInt(e.target.value, 10) || 1) })
                    }
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                  />
                )}
                <span className="text-[10px] text-gray-500 block">
                  सर्विस प्रोवाइडर एक लिस्टिंग के अंदर कितनी सर्विसेज जोड़ सकता है।
                </span>
              </div>

              {/* Gallery Photos */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Max Gallery Photos (गैलरी तस्वीरें)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={limits.isGalleryUnlimited}
                      onChange={(e) =>
                        setLimits({ ...limits, isGalleryUnlimited: e.target.checked })
                      }
                      className="rounded text-[#006838]"
                    />
                    Unlimited
                  </label>
                </div>
                {!limits.isGalleryUnlimited && (
                  <input
                    type="number"
                    min={1}
                    value={limits.maxGalleryPhotos}
                    onChange={(e) =>
                      setLimits({ ...limits, maxGalleryPhotos: Math.max(1, parseInt(e.target.value, 10) || 1) })
                    }
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                  />
                )}
                <span className="text-[10px] text-gray-500 block">
                  सर्विस प्रोवाइडर के बिजनेस प्रोफाइल पर अधिकतम अपलोड होने वाली तस्वीरें।
                </span>
              </div>

              {/* Banner Promotions Permission */}
              <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Promotional Banners (विज्ञापन बैनर)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFeaturesToggles({
                        ...featuresToggles,
                        allowBannerPromotion: !featuresToggles.allowBannerPromotion,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                      featuresToggles.allowBannerPromotion ? "bg-emerald-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        featuresToggles.allowBannerPromotion ? "translate-x-4" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
                <span className="text-[10px] text-gray-500 block">
                  सर्विस प्रोवाइडर को वेबसाइट पर अपने ऑफर और प्रोमोशनल बैनर अपलोड करने की अनुमति दें।
                </span>

                {featuresToggles.allowBannerPromotion && (
                  <div className="pt-2 border-t border-gray-200/60 mt-2">
                    <label className="text-[11px] font-semibold text-gray-700 block mb-1">
                      Allowed Banner Quantity (क्रेडिट्स संख्या)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={limits.bannerCreditsLimit || 1}
                      onChange={(e) =>
                        setLimits({
                          ...limits,
                          bannerCreditsLimit: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-800 bg-white"
                      placeholder="e.g. 1, 2, 5"
                    />
                    <span className="text-[10px] text-gray-500 block mt-1">
                      इस प्लान के तहत वेंडर अधिकतम कितने प्रमोशनल बैनर अपलोड कर सकता है।
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 4: Customer Website Badges & Search Priority */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                4. Customer Website Badges & Search Priority
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Verified Badge */}
              <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-blue-600" />
                    Verified Badge
                  </span>
                  <input
                    type="checkbox"
                    checked={featuresToggles.verifiedBadge}
                    onChange={(e) =>
                      setFeaturesToggles({ ...featuresToggles, verifiedBadge: e.target.checked })
                    }
                    className="rounded text-[#006838] cursor-pointer"
                  />
                </div>
                <span className="text-[10px] text-gray-500 block">
                  Blue/Green verification tick on customer search cards.
                </span>
              </div>

              {/* Top Service Provider */}
              <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <Award size={14} className="text-amber-600" />
                    Top Provider
                  </span>
                  <input
                    type="checkbox"
                    checked={featuresToggles.topBadge}
                    onChange={(e) =>
                      setFeaturesToggles({ ...featuresToggles, topBadge: e.target.checked })
                    }
                    className="rounded text-[#006838] cursor-pointer"
                  />
                </div>
                <span className="text-[10px] text-gray-500 block">
                  Orange 'Top Service Provider' tag on card.
                </span>
              </div>

              {/* Trusted Partner */}
              <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-purple-600" />
                    Trusted Partner
                  </span>
                  <input
                    type="checkbox"
                    checked={featuresToggles.trustedBadge}
                    onChange={(e) =>
                      setFeaturesToggles({ ...featuresToggles, trustedBadge: e.target.checked })
                    }
                    className="rounded text-[#006838] cursor-pointer"
                  />
                </div>
                <span className="text-[10px] text-gray-500 block">
                  Purple 'Trusted' badge displayed on website.
                </span>
              </div>
            </div>

            {/* Search Priority Slider */}
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-emerald-700" />
                  Search Ranking Priority Weight (1 - 10)
                </label>
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-emerald-700 text-white">
                  Score: {featuresToggles.searchPriority || 3}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={featuresToggles.searchPriority || 3}
                onChange={(e) =>
                  setFeaturesToggles({
                    ...featuresToggles,
                    searchPriority: parseInt(e.target.value, 10) || 3,
                  })
                }
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <span className="text-[11px] text-gray-500 block">
                स्कोर 10 होने पर सर्विस प्रोवाइडर (Service Provider) कस्टमर सर्च रिजल्ट्स और कैटेगरी लिस्टिंग में सबसे ऊपर दिखेगा।
              </span>
            </div>
          </div>

          {/* Card 5: Marketing Feature Highlights */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-5 bg-[#006838] rounded-full inline-block" />
                5. Marketing Feature Bullets (UI Display)
              </h2>
            </div>

            {/* Quick preset buttons */}
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                Quick Add Recommended Points:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_FEATURE_PRESETS.map((preset, pIdx) => {
                  const isAdded = features.includes(preset);
                  return (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => (isAdded ? handleRemoveFeature(preset) : handleAddFeature(preset))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border flex items-center gap-1 ${
                        isAdded
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {isAdded ? <Check size={12} strokeWidth={3} /> : <Plus size={12} />}
                      <span>{preset}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Feature Add Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customFeatureInput}
                onChange={(e) => setCustomFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="Type any custom feature and hit Enter..."
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#006838] text-gray-800 bg-gray-50/30"
              />
              <button
                type="button"
                onClick={() => handleAddFeature()}
                className="px-4 py-2 bg-[#006838] hover:bg-[#00522c] text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                Add Bullet
              </button>
            </div>

            {/* Current Features List */}
            <div className="space-y-1.5 pt-2">
              {features.map((feat, fIdx) => (
                <div
                  key={fIdx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200/70 text-xs font-medium text-gray-800"
                >
                  <span className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-600" />
                    {feat}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(feat)}
                    className="text-red-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE PREVIEW CARD (5 cols) */}
        <div className="lg:col-span-5">
          <PlanLivePreviewCard plan={previewPlanObject} />
        </div>
      </div>
    </div>
  );
}

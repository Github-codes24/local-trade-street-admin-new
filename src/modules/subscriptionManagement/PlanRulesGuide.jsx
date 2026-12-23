import React, { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  Award,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  Image as ImageIcon,
  PhoneCall,
  Search,
} from "lucide-react";

export default function PlanRulesGuide({ defaultOpen = true }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState("steps"); // 'steps' | 'features' | 'rules'

  return (
    <div className="bg-gradient-to-br from-white to-emerald-50/40 rounded-2xl border-2 border-emerald-200/80 shadow-sm overflow-hidden mb-8 transition-all duration-300">
      {/* Banner Header (Always visible, click to toggle) */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 sm:p-6 bg-gradient-to-r from-emerald-800 via-[#006838] to-teal-800 text-white flex items-center justify-between cursor-pointer select-none transition hover:brightness-105"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
            <BookOpen className="text-white" size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                📘 प्लान निर्माण नियम व संपूर्ण गाइड (Plan Creation Rules & Guide)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-amber-950 shadow-xs uppercase tracking-wider">
                क्लाइंट / एडमिन गाइड
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-0.5 font-medium">
              यहाँ समझें: प्लान कैसे बनाएं, हर फ़ीचर का क्या काम है और सर्विस प्रोवाइडर (Service Provider) व कस्टमर वेबसाइट पर इसका क्या असर होगा।
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Toggle Guide"
          className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition shrink-0 ml-3 cursor-pointer"
        >
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {/* Expandable Body */}
      {isOpen && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-emerald-100 pb-3 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("steps")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === "steps"
                  ? "bg-[#006838] text-white shadow-sm"
                  : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
              }`}
            >
              <CheckCircle2 size={16} />
              <span>1. प्लान कैसे बनाएं? (Step-by-Step)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("features")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === "features"
                  ? "bg-[#006838] text-white shadow-sm"
                  : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
              }`}
            >
              <Sliders size={16} />
              <span>2. हर फ़ीचर का काम और असर (Features & Impact)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("rules")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === "rules"
                  ? "bg-[#006838] text-white shadow-sm"
                  : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
              }`}
            >
              <AlertCircle size={16} />
              <span>3. मुख्य नियम और सावधानियां (Important Rules)</span>
            </button>
          </div>

          {/* TAB 1: Step by Step Guide */}
          {activeTab === "steps" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Step 1 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        1
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        प्लान का नाम और ब्रांडिंग
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      प्लान का आकर्षक नाम डालें (जैसे <strong>"Gold Growth"</strong>, <strong>"Starter"</strong>, या <strong>"Diamond Pro"</strong>), टैगलाइन लिखें, थीम का कलर चुनें और यदि चाहें तो "Popular" या "Recommended" का बैज लगाएं।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> सर्विस प्रोवाइडर के डैशबोर्ड और पेमेंट कार्ड पर यही ब्रांडिंग दिखेगी।
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        2
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        फ्री ट्रायल या पेड प्लान चुनें
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      अगर यह <strong>फ्री ट्रायल (Free Trial)</strong> है, तो टॉगल ऑन करें और ट्रायल के दिन (जैसे 7 या 14 दिन) सेट करें। फ्री ट्रायल में पेमेंट गेटवे नहीं खुलेगा और सर्विस प्रोवाइडर ₹0 में 1-क्लिक से एक्टिवेट कर लेगा।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> सर्विस प्रोवाइडर 1-क्लिक में ट्रायल शुरू कर तुरंत अपनी सर्विस लाइव कर सकेगा।
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        3
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        ड्यूरेशन और प्राइसिंग सेट करें
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      पेड प्लान के लिए 1 महीना, 2 महीने, 3 महीने, 4 महीने, 6 महीने, 1 साल या <strong>कोई भी कस्टम ड्यूरेशन (जैसे 4 Months = 120 Days)</strong> जोड़ें। ओरिजिनल MRP, डिस्काउंट % और GST डालें। सिस्टम कुल देय राशि (Total Payable) ऑटोमैटिक कैलकुलेट कर लेगा।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> सर्विस प्रोवाइडर अपनी पसंद की अवधि चुनकर ऑनलाइन Razorpay से भुगतान करेगा।
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        4
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        सर्विस प्रोवाइडर लिमिट्स तय करें
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      तय करें कि सर्विस प्रोवाइडर कितने <strong>बिजनेस लिस्ट (Max Listings)</strong> कर सकता है, कितनी <strong>फोटो गैलरी (Max Photos)</strong> अपलोड कर सकता है और महीने में कितने <strong>कस्टमर लीड्स</strong> मिलेंगे।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> तय सीमा पूरी होने पर सिस्टम सर्विस प्रोवाइडर को नया बिजनेस या फोटो डालने से रोकेगा।
                  </div>
                </div>

                {/* Step 5 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        5
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        बैज व वेबसाइट विजिबिलिटी फीचर्स
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      <strong>सर्च प्रायोरिटी (1-10)</strong> चुनें (10 = सबसे ऊपर दिखेगा)। साथ ही <strong>Verified</strong>, <strong>Top Service Provider</strong> और <strong>Trusted</strong> बैज ऑन करें और बैनर विज्ञापन की अनुमति दें।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> कस्टमर वेबसाइट पर सर्विस प्रोवाइडर सबसे ऊपर दिखेगा और उसपर शानदार बैज चमकेंगे।
                  </div>
                </div>

                {/* Step 6 */}
                <div className="bg-white rounded-xl p-4 border border-emerald-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        6
                      </span>
                      <h3 className="font-bold text-gray-900 text-sm">
                        लाइव प्रीव्यू देखें और सेव करें
                      </h3>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      दाएं हाथ (Right side) पर बने <strong>Live Preview</strong> कार्ड में देखें कि सर्विस प्रोवाइडर को यह प्लान कैसा दिखेगा। सब कुछ सही होने पर ऊपर स्थित <strong>"Save & Publish Plan"</strong> बटन दबाएं।
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-lg">
                    🎯 <strong>असर:</strong> प्लान तुरंत सर्विस प्रोवाइडर पैनल में खरीदने के लिए लाइव हो जाएगा।
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Features & Impact Breakdown */}
          {activeTab === "features" && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-emerald-100 bg-white shadow-xs">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-emerald-50/80 text-emerald-950 font-black border-b border-emerald-100">
                      <th className="p-3 sm:p-3.5 w-1/4">फ़ीचर का नाम (Feature)</th>
                      <th className="p-3 sm:p-3.5 w-1/4">फ़ीचर का काम क्या है? (What it does)</th>
                      <th className="p-3 sm:p-3.5 w-1/4">सर्विस प्रोवाइडर (Service Provider) पर असर</th>
                      <th className="p-3 sm:p-3.5 w-1/4">कस्टमर वेबसाइट (Customer Website) पर असर</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {/* Feature 1 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <Layers size={16} className="text-emerald-700 shrink-0" />
                          <span>मैक्स बिजनेस लिस्टिंग (Max Listings)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        यह तय करता है कि सर्विस प्रोवाइडर अपने अकाउंट से अधिकतम कितनी दुकानें या बिजनेस शाखाएं (Branches) जोड़ सकता है।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        यदि लिमिट 1 है, तो सर्विस प्रोवाइडर केवल 1 बिजनेस चला सकेगा। दूसरा बिजनेस जोड़ने पर प्लान अपग्रेड का अलर्ट आएगा।
                      </td>
                      <td className="p-3 sm:p-3.5">
                        कस्टमर को वेबसाइट पर सर्विस प्रोवाइडर के उतने ही अलग-अलग लोकेशन्स और बिजनेस प्रोफाइल दिखेंगे।
                      </td>
                    </tr>

                    {/* Feature 2 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <ImageIcon size={16} className="text-blue-700 shrink-0" />
                          <span>फोटो गैलरी लिमिट (Max Gallery Photos)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        सर्विस प्रोवाइडर अपने काम, ऑफिस, वर्कशॉप या प्रोडक्ट्स की कितनी तस्वीरें अपलोड कर सकता है।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        तय सीमा (जैसे 10 या 50) तक तस्वीरें अपलोड कर सकेगा; सीमा पूरी होने पर और फोटो नहीं डाल पाएगा।
                      </td>
                      <td className="p-3 sm:p-3.5">
                        कस्टमर जब वेबसाइट पर सर्विस प्रोवाइडर की प्रोफाइल खोलेगा तो उसे वर्क गैलरी में वही तस्वीरें दिखाई देंगी।
                      </td>
                    </tr>

                    {/* Feature 3 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <Search size={16} className="text-purple-700 shrink-0" />
                          <span>सर्च प्रायोरिटी (Search Priority 1-10)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        वेबसाइट के सर्च एल्गोरिदम में सर्विस प्रोवाइडर को ऊपर दिखाने का स्कोर (1 सबसे सामान्य, 10 सबसे प्रीमियम)।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        हाई प्रायोरिटी (जैसे 8 या 10) वाले प्रोवाइडर को ज्यादा कस्टमर कॉल्स और बिजनेस इन्क्वायरी मिलती हैं।
                      </td>
                      <td className="p-3 sm:p-3.5 font-bold text-purple-900">
                        कस्टमर जब भी कोई सर्विस या शहर सर्च करेगा, प्रायोरिटी 10 वाला प्रोवाइडर लिस्ट में सबसे ऊपर आएगा!
                      </td>
                    </tr>

                    {/* Feature 4 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                          <span>वेरिफाइड बैज (Verified Badge)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        सर्विस प्रोवाइडर को प्रामाणिक व विश्वसनीय घोषित करने वाला हरा चेकमार्क बैज।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        प्रोवाइडर के पैनल में "Verified Partner" का प्रतिष्ठित स्टेटस एक्टिवेट हो जाता है।
                      </td>
                      <td className="p-3 sm:p-3.5 font-bold text-emerald-700">
                        कस्टमर वेबसाइट पर कार्ड और प्रोफाइल पर ग्रीन एनिमेटेड "Verified" बैज दिखता है जिससे कस्टमर का भरोसा 100% बढ़ जाता है।
                      </td>
                    </tr>

                    {/* Feature 5 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <Award size={16} className="text-amber-600 shrink-0" />
                          <span>टॉप सर्विस प्रोवाइडर (Top Provider Badge)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        सर्वश्रेष्ठ और प्रमुख सर्विस प्रोवाइडर्स के लिए गोल्डन स्टार वाला प्रीमियम बैज।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        सर्विस प्रोवाइडर अपने शहर का प्रमुख लीडर कहलाता है।
                      </td>
                      <td className="p-3 sm:p-3.5 font-bold text-amber-700">
                        वेबसाइट पर नाम के आगे बाउंसिंग स्टार के साथ गोल्डन "Top Service Provider" का शानदार बैज चमकता है।
                      </td>
                    </tr>

                    {/* Feature 6 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={16} className="text-indigo-600 shrink-0" />
                          <span>ट्रस्टेड बैज (Trusted Badge)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        सुरक्षा और गुणवत्ता का प्रमाण देने वाला रॉयल ब्लू शील्ड बैज।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        सर्विस प्रोवाइडर को कस्टमर की ओर से ज्यादा प्राथमिकता और भरोसेमंद पहचान मिलती है।
                      </td>
                      <td className="p-3 sm:p-3.5 font-bold text-indigo-700">
                        वेबसाइट पर प्रोफाइल और लिस्टिंग कार्ड पर "Trusted" शील्ड बैज चमकता है।
                      </td>
                    </tr>

                    {/* Feature 7 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} className="text-rose-600 shrink-0" />
                          <span>बैनर प्रमोशन (Banner Promotion)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        सर्विस प्रोवाइडर को वेबसाइट पर अपने विज्ञापनी बैनर लगाने का अधिकार देना।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        अगर यह OFF है, तो सर्विस प्रोवाइडर बैनर अपलोड नहीं कर सकेगा। ON होने पर वह अपने ऑफर बैनर अपलोड कर सकेगा।
                      </td>
                      <td className="p-3 sm:p-3.5">
                        वेबसाइट की संबंधित कैटेगरी और सर्विस प्रोवाइडर के पेज पर उसके बैनर कस्टमर्स को दिखाई देंगे।
                      </td>
                    </tr>

                    {/* Feature 8 */}
                    <tr className="hover:bg-emerald-50/30 transition">
                      <td className="p-3 sm:p-3.5 font-bold text-gray-900">
                        <div className="flex items-center gap-2">
                          <PhoneCall size={16} className="text-teal-600 shrink-0" />
                          <span>कैटेगरी पूल एक्सेस (Category Pool Access)</span>
                        </div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        कस्टमर्स द्वारा वेबसाइट पर डाली गई सभी सामान्य इन्क्वायरीज़ (Open Leads) तक पहुंच प्रदान करना।
                      </td>
                      <td className="p-3 sm:p-3.5 text-emerald-900 font-medium">
                        सर्विस प्रोवाइडर अपने पैनल में जाकर अपनी कैटेगरी की सभी नई कस्टमर इन्क्वायरी देखकर तुरंत कस्टमर से संपर्क कर सकेगा।
                      </td>
                      <td className="p-3 sm:p-3.5">
                        कस्टमर को कई सर्विस प्रोवाइडर्स से जल्दी रिप्लाई और बेहतरीन कोट्स मिलेंगे।
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Important Rules & Precautions */}
          {activeTab === "rules" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-50/80 rounded-xl p-4 border border-amber-200">
                  <div className="flex items-start gap-3">
                    <span className="p-2 rounded-lg bg-amber-500 text-white shrink-0 mt-0.5">
                      <AlertCircle size={18} />
                    </span>
                    <div>
                      <h4 className="font-bold text-amber-950 text-sm mb-1">
                        1. फ्री ट्रायल का नियम (Fraud Prevention Rule)
                      </h4>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        सिस्टम में इन-बिल्ट सुरक्षा है: <strong>एक सर्विस प्रोवाइडर केवल एक बार ही फ्री ट्रायल एक्टिवेट कर सकता है।</strong> ट्रायल अवधि समाप्त होने के बाद वह दोबारा फ्री ट्रायल नहीं ले सकेगा, उसे पेड प्लान ही लेना पड़ेगा।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50/80 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-start gap-3">
                    <span className="p-2 rounded-lg bg-blue-500 text-white shrink-0 mt-0.5">
                      <CheckCircle2 size={18} />
                    </span>
                    <div>
                      <h4 className="font-bold text-blue-950 text-sm mb-1">
                        2. एक्टिव / इनएक्टिव स्थिति (Active vs Inactive)
                      </h4>
                      <p className="text-xs text-blue-900 leading-relaxed">
                        यदि आप किसी प्लान को <strong>Inactive</strong> कर देते हैं, तो वह नए सर्विस प्रोवाइडर्स को दिखना बंद हो जाएगा। लेकिन जिन सर्विस प्रोवाइडर्स ने पहले इसे खरीद लिया था, उनका प्लान उनकी एक्सपायरी डेट तक सामान्य रूप से चलता रहेगा।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50/80 rounded-xl p-4 border border-emerald-200">
                  <div className="flex items-start gap-3">
                    <span className="p-2 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5">
                      <Sparkles size={18} />
                    </span>
                    <div>
                      <h4 className="font-bold text-emerald-950 text-sm mb-1">
                        3. वेबसाइट पर तुरंत लाइव असर (Real-time Reflection)
                      </h4>
                      <p className="text-xs text-emerald-900 leading-relaxed">
                        जैसे ही सर्विस प्रोवाइडर कोई प्लान खरीदता है, सिस्टम तुरंत उस प्लान का एक <strong>Snapshot</strong> सुरक्षित कर लेता है। उसी क्षण से कस्टमर वेबसाइट पर सर्विस प्रोवाइडर के बैज, सर्च रैंकिंग और बैनर लाइव हो जाते हैं।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50/80 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-start gap-3">
                    <span className="p-2 rounded-lg bg-purple-600 text-white shrink-0 mt-0.5">
                      <HelpCircle size={18} />
                    </span>
                    <div>
                      <h4 className="font-bold text-purple-950 text-sm mb-1">
                        4. प्लान एडिट करने पर क्या होगा? (Plan Edit Impact)
                      </h4>
                      <p className="text-xs text-purple-900 leading-relaxed">
                        यदि आप किसी मौजूदा प्लान की कीमत या लिमिट बदलते हैं, तो यह बदलाव <strong>भविष्य में खरीदने वाले सर्विस प्रोवाइडर्स पर लागू होगा।</strong> पुराने खरीदारों का मौजूदा प्लान उनकी अवधि पूरी होने तक अपरिवर्तित रहेगा।
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


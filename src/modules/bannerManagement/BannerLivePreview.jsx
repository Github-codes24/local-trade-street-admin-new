import React, { useState } from "react";
import {
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";

const BannerLivePreview = ({
  image,
  pageLocation = "home",
  title = "",
  subtitle = "",
  buttons = [],
  categoryName = "",
  subcategoryName = "",
  targetScope = "all-india",
  stateName = "",
  cityName = "",
  subdistrictName = "",
  villageName = "",
}) => {
  const [deviceView, setDeviceView] = useState("desktop"); // "desktop" | "tablet" | "mobile"
  const [activeTooltip, setActiveTooltip] = useState(null);

  const normalizedPage = (pageLocation || "home").toLowerCase();
  const isHomePage = normalizedPage === "home";

  const effectiveLocationText =
    targetScope === "all-india"
      ? "All India (Pan-India)"
      : targetScope === "state"
      ? `${stateName || "State"} (State-Wide)`
      : targetScope === "village"
      ? `${villageName || "Village"}, ${subdistrictName || cityName || ""}, ${stateName || ""}`
      : targetScope === "subdistrict"
      ? `${subdistrictName || "Taluka"}, ${cityName || ""}, ${stateName || ""}`
      : `${cityName || "City"}, ${stateName || "State"}`;

  // Default placeholders for Home banner as requested
  const effectiveTitle =
    title && title.trim() ? title.trim() : "Your Title Will Be Here";

  const effectiveSubtitle =
    subtitle && subtitle.trim()
      ? subtitle.trim()
      : "Your Subtitle Will Be Here";

  const hasConfiguredButtons = Array.isArray(buttons) && buttons.length > 0;

  // Default buttons for preview when none configured yet
  const defaultPreviewButtons = [
    {
      text: "Button 1",
      link: "#",
      bgColor: "#0e9a64",
      textColor: "#ffffff",
    },
    {
      text: "Button 2",
      link: "#",
      bgColor: "#ffffff",
      textColor: "#1e293b",
    },
  ];

  const displayButtons = hasConfiguredButtons
    ? buttons
    : defaultPreviewButtons;

  return (
    <div className="bg-white text-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-sm mt-8 mb-6">
      {/* Top Header Bar (Light Colors) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shadow-2xs">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                Live Banner Preview
              </h3>
              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                {normalizedPage.toUpperCase()}
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              {isHomePage
                ? "Real-time preview of headline, subtitle, buttons, and contrast shadow"
                : "Image-only banner preview without text overlay"}
            </p>
          </div>
        </div>

        {/* Device Viewport Toggle Buttons (Light Theme) */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setDeviceView("desktop")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              deviceView === "desktop"
                ? "bg-white text-emerald-700 shadow-xs border border-slate-200/60"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Desktop View"
          >
            <Monitor size={14} />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceView("tablet")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              deviceView === "tablet"
                ? "bg-white text-emerald-700 shadow-xs border border-slate-200/60"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Tablet View"
          >
            <Tablet size={14} />
            <span className="hidden sm:inline">Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceView("mobile")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              deviceView === "mobile"
                ? "bg-white text-emerald-700 shadow-xs border border-slate-200/60"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Mobile View"
          >
            <Smartphone size={14} />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas Container */}
      <div className="w-full flex justify-center items-center py-2 bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-4">
        <div
          className={`relative rounded-xl overflow-hidden border border-slate-200 shadow-md transition-all duration-300 bg-slate-100 ${
            deviceView === "desktop"
              ? "w-full aspect-[16/5]"
              : deviceView === "tablet"
              ? "w-[92%] sm:w-[580px] h-[220px] sm:h-[240px]"
              : "w-[90%] sm:w-[360px] h-[220px]"
          }`}
        >
          {/* Banner Image or Light Placeholder */}
          {image ? (
            <img
              src={image}
              alt="Banner preview"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-slate-100 p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 mb-2 border border-slate-200 shadow-2xs">
                <ImageIcon size={22} />
              </div>
              <p className="text-xs font-semibold text-slate-700">
                Banner Image Preview Area
              </p>
              <p className="text-[11px] text-slate-400 max-w-xs mt-0.5">
                Upload a 1920×600px landscape image to preview
              </p>
            </div>
          )}

          {/* Conditional Vignette & Contrast Overlay: ONLY on Home when text/buttons are displayed */}
          {isHomePage && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/30 pointer-events-none" />
          )}

          {/* HOME LAYOUT: Centered Title, Subtitle, Buttons with Drop Shadows */}
          {isHomePage ? (
            <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 sm:px-6 text-center select-none">
              {/* Title with strong drop-shadow */}
              <h2 className="text-white font-extrabold leading-tight text-sm sm:text-lg md:text-2xl lg:text-3xl max-w-[95%] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] transition-all">
                {effectiveTitle}
              </h2>

              {/* Subtitle with soft drop-shadow */}
              <p className="text-emerald-200 font-medium text-[11px] sm:text-xs md:text-sm lg:text-base max-w-[90%] mt-1 sm:mt-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-all">
                {effectiveSubtitle}
              </p>

              {/* Action Buttons with box shadow */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-3 sm:mt-4">
                {displayButtons.map((btn, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setActiveTooltip(
                        `${btn.text || `Button ${idx + 1}`}: ${btn.link || "No link"}`
                      )
                    }
                    className="font-bold tracking-wider uppercase transition-all rounded-full text-[10px] sm:text-xs px-3.5 sm:px-5 py-1.5 sm:py-2.5 shadow-xl hover:scale-105 active:scale-95 cursor-pointer inline-flex items-center gap-1 border border-white/20"
                    style={{
                      backgroundColor: btn.bgColor || "#0e9a64",
                      color: btn.textColor || "#ffffff",
                    }}
                    title={`Target: ${btn.link || "Not configured"}`}
                  >
                    <span>{btn.text || `Button ${idx + 1}`}</span>
                    <ExternalLink size={11} className="opacity-70" />
                  </button>
                ))}
              </div>

              {/* Home Slide Indicators Mockup */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/40 px-2.5 py-0.5 rounded-full border border-white/10">
                <span className="w-4 h-1.5 rounded-full bg-[#0e9a64]" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
              </div>
            </div>
          ) : (
            /* CATEGORY & SUBCATEGORY LAYOUT: Pure Image Only without any layer/text */
            <div className="absolute inset-0 pointer-events-none" />
          )}

          {/* Click Tooltip Toast */}
          {activeTooltip && (
            <div className="absolute top-3 right-3 bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg z-30 animate-fade-in flex items-center gap-2">
              <span>{activeTooltip}</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(null)}
                className="text-white/80 hover:text-white font-bold ml-1 cursor-pointer"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Summary Tags Bar (Light Theme) */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 text-[12px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            <strong className="text-slate-700">Target:</strong>{" "}
            {effectiveLocationText}
          </span>
          <span>&bull;</span>
          <span>
            <strong className="text-slate-700">Display Type:</strong>{" "}
            {isHomePage ? "Customizable CTA Banner" : "Pure Image Banner"}
          </span>
          {isHomePage && (
            <>
              <span>&bull;</span>
              <span>
                <strong className="text-slate-700">Buttons:</strong>{" "}
                {buttons.length} of 3 configured
              </span>
            </>
          )}
        </div>
        <div className="text-slate-400 italic">
          {isHomePage
            ? "Live preview updates dynamically as you type"
            : "Category & Subcategory display full-bleed image only"}
        </div>
      </div>
    </div>
  );
};

export default BannerLivePreview;

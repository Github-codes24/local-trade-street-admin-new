import React, { useEffect } from "react";
import { Plus, Trash2, Link as LinkIcon, Palette, AlertCircle, ExternalLink } from "lucide-react";

const PRESET_BG_COLORS = [
  { name: "Brand Green", value: "#0e9a64" },
  { name: "Pure White", value: "#ffffff" },
  { name: "Dark Slate", value: "#1e293b" },
  { name: "Vibrant Orange", value: "#f97316" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Crimson Red", value: "#dc2626" },
];

const PRESET_TEXT_COLORS = [
  { name: "Pure White", value: "#ffffff" },
  { name: "Dark Charcoal", value: "#1e293b" },
  { name: "Brand Green", value: "#0e9a64" },
];

const DEFAULT_BUTTON_CONFIGS = [
  { text: "", link: "", bgColor: "#0e9a64", textColor: "#ffffff" },
  { text: "", link: "", bgColor: "#ffffff", textColor: "#1e293b" },
  { text: "", link: "", bgColor: "#1e293b", textColor: "#ffffff" },
];

const LINK_TYPE_PRESETS = [
  { label: "Website URL", prefix: "https://", placeholder: "https://etalash.com/categories" },
  { label: "WhatsApp", prefix: "https://wa.me/91", placeholder: "https://wa.me/919876543210" },
  { label: "Phone Call", prefix: "tel:+91", placeholder: "tel:+919876543210" },
];

const BannerButtonBuilder = ({ buttons = [], setButtons, buttonErrors = [] }) => {
  useEffect(() => {
    if (Array.isArray(buttonErrors) && buttonErrors.some((e) => e?.textError || e?.linkError)) {
      setTimeout(() => {
        const el = document.querySelector(".border-red-500");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus?.();
        }
      }, 50);
    }
  }, [buttonErrors]);
  const handleAddButton = () => {
    if (buttons.length >= 3) return;
    const defaultTemplate = DEFAULT_BUTTON_CONFIGS[buttons.length] || {
      text: "",
      link: "",
      bgColor: "#0e9a64",
      textColor: "#ffffff",
    };
    setButtons([...buttons, { ...defaultTemplate }]);
  };

  const handleRemoveButton = (index) => {
    setButtons(buttons.filter((_, idx) => idx !== index));
  };

  const handleButtonChange = (index, field, value) => {
    const updated = buttons.map((btn, idx) => {
      if (idx === index) {
        return { ...btn, [field]: value };
      }
      return btn;
    });
    setButtons(updated);
  };

  return (
    <div className="mt-8 pt-6 border-t border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              Custom CTA Action Buttons
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
              {buttons.length} / 3 Configured
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Add up to 3 interactive Call-To-Action buttons with custom text, target link, and styling. (Optional)
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddButton}
          disabled={buttons.length >= 3}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
        >
          <Plus size={15} />
          <span>Add Button</span>
        </button>
      </div>

      {buttons.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-5 text-center bg-slate-50/70">
          <p className="text-xs font-medium text-slate-600">
            No custom buttons configured for this banner.
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Home banners will use the default system buttons, or you can add custom actions above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {buttons.map((btn, idx) => {
            const err = buttonErrors[idx] || {};
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all"
              >
                {/* Button Item Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Button #{idx + 1} Configuration
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveButton(idx)}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-semibold p-1 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    title="Remove button"
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>
                </div>

                {/* Form Fields: Text & Link */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Button Label / Text <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Explore Now, Book Now"
                      value={btn.text}
                      maxLength={30}
                      onChange={(e) => handleButtonChange(idx, "text", e.target.value)}
                      className={`w-full h-10 px-3 border rounded-lg text-xs outline-none bg-slate-50 focus:bg-white transition-colors ${
                        err.textError ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-[#16A34A]"
                      }`}
                    />
                    {err.textError ? (
                      <p className="text-red-500 text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {err.textError}
                      </p>
                    ) : (
                      <span className="text-[10px] text-gray-400 mt-0.5 block text-right">
                        {(btn.text || "").length}/30
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                        Target Link / URL <span className="text-red-500">* (Compulsory)</span>
                      </label>
                      <div className="flex items-center gap-1">
                        {LINK_TYPE_PRESETS.map((preset) => {
                          const linkVal = (btn.link || "").toLowerCase();
                          const isActive =
                            preset.label === "Phone Call"
                              ? linkVal.startsWith("tel:")
                              : preset.label === "WhatsApp"
                              ? linkVal.includes("wa.me")
                              : !linkVal.startsWith("tel:") && !linkVal.includes("wa.me");
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => handleButtonChange(idx, "link", preset.prefix)}
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-[#0e9a64] text-white shadow-2xs"
                                  : "bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#0e9a64]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <LinkIcon size={13} />
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. https://etalash.com/categories"
                        value={btn.link}
                        onChange={(e) => handleButtonChange(idx, "link", e.target.value)}
                        className={`w-full h-10 pl-8 pr-20 border rounded-lg text-xs outline-none bg-slate-50 focus:bg-white transition-colors ${
                          err.linkError ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-[#16A34A]"
                        }`}
                      />
                      {btn.link && btn.link.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            const raw = btn.link.trim();
                            const url = /^(https?:\/\/|tel:|mailto:|\/)/i.test(raw) ? raw : `https://${raw}`;
                            window.open(url, "_blank", "noopener,noreferrer");
                          }}
                          title="Preview / Test Link"
                          className="absolute inset-y-1 right-1 px-2 flex items-center gap-1 rounded-md bg-emerald-50 text-[#0e9a64] hover:bg-emerald-100 text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          <ExternalLink size={11} />
                          <span>Test</span>
                        </button>
                      )}
                    </div>
                    {err.linkError ? (
                      <p className="text-red-500 text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {err.linkError}
                      </p>
                    ) : (
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        {(btn.link || "").startsWith("tel:")
                          ? "Enter phone number (e.g. tel:+919876543210)"
                          : (btn.link || "").includes("wa.me")
                          ? "Enter WhatsApp number after 91 (e.g. https://wa.me/919876543210)"
                          : "Enter full URL (e.g. https://etalash.com/categories)"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Color Styling: Background Color & Text Color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  {/* Background Color */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Palette size={13} className="text-slate-500" />
                      <span>Background Color</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex items-center">
                        <input
                          type="color"
                          value={btn.bgColor || "#0e9a64"}
                          onChange={(e) => handleButtonChange(idx, "bgColor", e.target.value)}
                          className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer bg-white"
                          title="Choose custom background color"
                        />
                      </div>
                      <input
                        type="text"
                        value={btn.bgColor || "#0e9a64"}
                        maxLength={7}
                        onChange={(e) => handleButtonChange(idx, "bgColor", e.target.value)}
                        className="w-24 h-9 px-2.5 border border-slate-300 rounded-lg text-xs font-mono font-medium outline-none uppercase focus:border-[#16A34A]"
                      />
                      {/* Presets */}
                      <div className="flex items-center gap-1">
                        {PRESET_BG_COLORS.map((preset) => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => handleButtonChange(idx, "bgColor", preset.value)}
                            className="w-6 h-6 rounded-md border border-slate-300 hover:scale-110 transition-transform shadow-2xs cursor-pointer"
                            style={{ backgroundColor: preset.value }}
                            title={preset.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Text Color */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Palette size={13} className="text-slate-500" />
                      <span>Text Color</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex items-center">
                        <input
                          type="color"
                          value={btn.textColor || "#ffffff"}
                          onChange={(e) => handleButtonChange(idx, "textColor", e.target.value)}
                          className="w-9 h-9 p-0.5 rounded-lg border border-slate-300 cursor-pointer bg-white"
                          title="Choose custom text color"
                        />
                      </div>
                      <input
                        type="text"
                        value={btn.textColor || "#ffffff"}
                        maxLength={7}
                        onChange={(e) => handleButtonChange(idx, "textColor", e.target.value)}
                        className="w-24 h-9 px-2.5 border border-slate-300 rounded-lg text-xs font-mono font-medium outline-none uppercase focus:border-[#16A34A]"
                      />
                      {/* Presets */}
                      <div className="flex items-center gap-1">
                        {PRESET_TEXT_COLORS.map((preset) => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => handleButtonChange(idx, "textColor", preset.value)}
                            className="w-6 h-6 rounded-md border border-slate-300 hover:scale-110 transition-transform shadow-2xs cursor-pointer"
                            style={{ backgroundColor: preset.value }}
                            title={preset.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BannerButtonBuilder;

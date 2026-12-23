import React, { useState, useEffect, useRef, useMemo } from "react";
import { Search, ChevronDown, Check, X, Loader2 } from "lucide-react";

/**
 * Modern, accessible, searchable dropdown selector component.
 *
 * @param {Array} options - List of options. Can be strings ["Item 1"] or objects [{ value, label, badge, sublabel }]
 * @param {string} value - Currently selected value
 * @param {function} onChange - Callback function returning the selected value
 * @param {string} placeholder - Default text when no option is selected
 * @param {string} searchPlaceholder - Placeholder for the search input
 * @param {string} disabledPlaceholder - Text displayed when the dropdown is disabled
 * @param {boolean} disabled - Whether the selector is disabled
 * @param {boolean} loading - Whether options are currently being loaded
 * @param {string} className - Additional CSS classes for the container
 * @param {string} accentColor - Emerald/green accent color class (default: "#0e9a64")
 * @param {boolean} allowClear - Whether a clear 'X' button is shown on the trigger when an option is selected
 */
export default function SearchableSelect({
  options = [],
  value = "",
  onChange,
  onSearch,
  initialLabel = "",
  placeholder = "Select an option...",
  searchPlaceholder = "Type to search...",
  disabledPlaceholder,
  disabled = false,
  loading = false,
  className = "",
  accentColor = "#0e9a64",
  allowClear = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);

  // Normalize options into a uniform format [{ value, label, badge, sublabel }]
  const normalizedOptions = useMemo(() => {
    if (!Array.isArray(options)) return [];
    return options.map((opt) => {
      if (typeof opt === "object" && opt !== null) {
        return {
          value: opt.value !== undefined ? opt.value : opt.name || opt.label,
          label: opt.label || opt.name || String(opt.value || ""),
          badge: opt.badge || opt.officeCount || opt.pincode || null,
          sublabel: opt.sublabel || null,
          raw: opt,
        };
      }
      return {
        value: String(opt),
        label: String(opt),
        badge: null,
        sublabel: null,
        raw: opt,
      };
    });
  }, [options]);

  // Find currently selected option object (supports pre-population fallback)
  const selectedOption = useMemo(() => {
    if (!value && !initialLabel) return null;
    if (value) {
      const found = normalizedOptions.find(
        (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
      );
      if (found) return found;
    }
    return {
      value: value || initialLabel,
      label: initialLabel || String(value),
      badge: null,
      sublabel: null,
      raw: null,
    };
  }, [normalizedOptions, value, initialLabel]);

  // Store latest onSearch callback in ref to prevent infinite loops from unstable parent function references
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  // Filter options based on user search term
  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) => {
      const matchLabel = opt.label.toLowerCase().includes(q);
      const matchVal = String(opt.value).toLowerCase().includes(q);
      const matchBadge = opt.badge ? String(opt.badge).toLowerCase().includes(q) : false;
      const matchSub = opt.sublabel ? String(opt.sublabel).toLowerCase().includes(q) : false;
      return matchLabel || matchVal || matchBadge || matchSub;
    });
  }, [normalizedOptions, searchTerm]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (onSearchRef.current) {
      onSearchRef.current(val);
    }
  };

  const handleInputClear = () => {
    setSearchTerm("");
    if (onSearchRef.current) {
      onSearchRef.current("");
    }
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        if (searchTerm) {
          setSearchTerm("");
          if (onSearchRef.current) onSearchRef.current("");
        }
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, searchTerm]);

  // Auto-focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Close on Escape key
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      if (searchTerm) {
        setSearchTerm("");
        if (onSearchRef.current) onSearchRef.current("");
      }
    }
  };

  const handleSelect = (option) => {
    onChange && onChange(option.value, option.raw);
    setIsOpen(false);
    if (searchTerm) {
      setSearchTerm("");
      if (onSearchRef.current) onSearchRef.current("");
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange && onChange("");
    if (searchTerm) {
      setSearchTerm("");
      if (onSearchRef.current) onSearchRef.current("");
    }
  };

  const displayPlaceholder = disabled
    ? disabledPlaceholder || placeholder
    : placeholder;

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`relative w-full text-left font-sans ${className}`}
    >
      {/* ── Dropdown Trigger ── */}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 border transition-all cursor-pointer outline-none select-none ${
          disabled
            ? "bg-slate-100/80 border-slate-200 text-slate-400 cursor-not-allowed opacity-75"
            : isOpen
            ? "bg-white border-[#0e9a64] ring-2 ring-emerald-500/15 shadow-sm text-slate-800"
            : selectedOption
            ? "bg-white border-slate-200 text-slate-900 hover:border-slate-300 shadow-2xs"
            : "bg-[#F8FAFC] border-slate-200 text-slate-500 hover:bg-white hover:border-slate-300"
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {loading ? (
            <div className="flex items-center gap-2 text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0e9a64]" />
              <span className="truncate">Loading options...</span>
            </div>
          ) : selectedOption ? (
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span
                className="font-semibold text-slate-900 truncate block w-full text-left"
                title={selectedOption.label}
              >
                {selectedOption.label}
              </span>
            </div>
          ) : (
            <span className="truncate text-slate-400 font-medium">
              {displayPlaceholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {allowClear && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleClear(e);
              }}
              title="Clear selection"
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#0e9a64]" : ""
            }`}
          />
        </div>
      </button>

      {/* ── Dropdown Menu Popover ── */}
      {isOpen && !disabled && (
        <div
          className="absolute z-50 mt-1.5 w-full min-w-[240px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top"
          role="listbox"
        >
          {/* Search Box Header */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={handleInputChange}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-[#0e9a64] focus:ring-1 focus:ring-emerald-500/30 transition-all font-medium"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleInputClear}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Match Counter */}
            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-1 font-semibold uppercase tracking-wider">
              <span>Matches</span>
              <span>
                {filteredOptions.length} of {normalizedOptions.length}
              </span>
            </div>
          </div>

          {/* Options List */}
          <div
            ref={listRef}
            className="max-h-56 overflow-y-auto divide-y divide-slate-50 p-1 overscroll-contain"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => {
                const isSelected =
                  selectedOption &&
                  String(selectedOption.value).toLowerCase() ===
                    String(opt.value).toLowerCase();

                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    onClick={() => handleSelect(opt)}
                    className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-all cursor-pointer text-xs ${
                      isSelected
                        ? "bg-emerald-50/90 text-[#0e9a64] font-bold"
                        : "text-slate-700 hover:bg-slate-100/80 font-medium"
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="truncate">{opt.label}</span>
                      {opt.sublabel && (
                        <span className="text-[10px] text-slate-400 font-normal truncate">
                          {opt.sublabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {opt.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                            isSelected
                              ? "bg-[#0e9a64] text-white"
                              : "bg-slate-100 text-slate-600 border border-slate-200/80"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#0e9a64] stroke-[2.5]" />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="py-6 px-3 text-center text-slate-400 space-y-1">
                <Search className="w-5 h-5 mx-auto text-slate-300" />
                <p className="text-xs font-semibold text-slate-500">
                  No matches found
                </p>
                <p className="text-[11px] text-slate-400">
                  Try typing a different keyword or location name
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


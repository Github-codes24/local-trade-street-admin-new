import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { ChevronDown, Check, X, Search } from "lucide-react";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://e-talash-backend.onrender.com/api"
).replace(/\/admin$/, "");

const ServiceMultiSelect = ({
  categoryId = "",
  subCategoryIds = [],
  selected = [],
  onChange,
  disabled = false,
  placeholder = "Select Services (optional)",
  label = "",
}) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);

  const subIdsKey = Array.isArray(subCategoryIds)
    ? subCategoryIds.filter(Boolean).join(",")
    : String(subCategoryIds || "");

  useEffect(() => {
    if (!categoryId) {
      setOptions([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const params = { categoryId };
    if (subIdsKey) params.subCategoryIds = subIdsKey;

    axios
      .get(`${BASE_URL}/vendor/dropdown/services`, { params })
      .then((res) => {
        if (!cancelled) {
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          setOptions(list.map((d) => d.value || d.label).filter(Boolean));
        }
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId, subIdsKey]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleService = (serviceName) => {
    const exists = selected.includes(serviceName);
    const next = exists
      ? selected.filter((s) => s !== serviceName)
      : [...selected, serviceName];
    onChange(next);
  };

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={disabled || !categoryId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm border rounded-lg bg-white text-left transition-all ${
          disabled || !categoryId
            ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
            : "border-gray-300 text-gray-700 hover:border-green-500 cursor-pointer"
        }`}
      >
        <span className="truncate">
          {!categoryId
            ? "Select Category first"
            : loading
              ? "Loading services..."
              : selected.length > 0
                ? `${selected.length} service(s) selected`
                : options.length === 0
                  ? "No services found for this category/subcategory"
                  : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {selected.map((svc) => (
            <span
              key={svc}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              {svc}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => toggleService(svc)}
                  className="hover:text-red-600 cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {isOpen && !disabled && categoryId && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 flex flex-col overflow-hidden">
          <div className="p-2 border-b border-gray-100 flex items-center gap-2">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services..."
              className="w-full text-xs outline-none text-gray-700"
            />
          </div>
          <div className="overflow-y-auto flex-1 p-1">
            {filteredOptions.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-3">
                No matching services
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selected.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleService(opt)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-md text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-emerald-50 text-emerald-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check size={14} className="text-emerald-600 flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceMultiSelect;

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  MapPin,
  Building2,
  Navigation,
  Home,
  Layers,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Crosshair,
} from "lucide-react";
import SearchableSelect from "./SearchableSelect";
import fallbackStates from "../../data/lgd/states.json";
import fallbackDistricts from "../../data/lgd/districts.json";
import fallbackSubdistricts from "../../data/lgd/subdistricts.json";
import fallbackVillages from "../../data/lgd/sample_villages.json";
import {
  getLgdStates,
  getLgdDistricts,
  getLgdSubdistricts,
  getLgdBlocks,
  getLgdVillages,
  reverseGeocodeToLgd,
} from "../../services/lgdLocationService";

/**
 * Cascading Government of India Local Government Directory (LGD) Selector
 * Hierarchy: State/UT ➔ District ➔ Sub-district (Taluka / Tehsil) ➔ Village (+ optional Block)
 */
export default function LgdLocationSelector({
  value = {},
  onChange,
  showBlock = false,
  showGps = true,
  disabled = false,
  layout = "grid", // "grid" | "stacked"
  errors = {},
  touched = {},
  className = "",
}) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(null);
  // ── States State ──
  const [states, setStates] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [statesError, setStatesError] = useState(null);

  // ── Districts State ──
  const [districts, setDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(false);

  // ── Sub-districts (Talukas / Tehsils) State ──
  const [subdistricts, setSubdistricts] = useState([]);
  const [subdistrictsLoading, setSubdistrictsLoading] = useState(false);

  // ── Blocks State (Optional) ──
  const [blocks, setBlocks] = useState([]);
  const [blocksLoading, setBlocksLoading] = useState(false);

  // ── Villages State ──
  const [villages, setVillages] = useState([]);
  const [villagesLoading, setVillagesLoading] = useState(false);
  const [villageSearch, setVillageSearch] = useState("");
  const villageSearchTimer = useRef(null);

  // Resilient derivation of effective codes & names (supports both code and plain name interchangeably)
  const currentStateCode = useMemo(() => {
    const raw = value.stateCode || value.stateLgdCode || "";
    if (raw && /^\d+$/.test(String(raw).trim())) {
      return String(raw).trim();
    }
    const nameToMatch = (value.state || value.stateName || raw || "").trim().toLowerCase();
    if (!nameToMatch) return "";
    const list = states.length > 0 ? states : fallbackStates;
    const found = list.find(
      (s) =>
        s.name.toLowerCase() === nameToMatch ||
        String(s.stateCode || s.code).toLowerCase() === nameToMatch
    );
    return found ? String(found.stateCode || found.code) : String(raw).trim();
  }, [value.stateCode, value.stateLgdCode, value.state, value.stateName, states]);

  const currentStateName = useMemo(() => {
    if (value.state) return value.state;
    if (value.stateName) return value.stateName;
    const list = states.length > 0 ? states : fallbackStates;
    const found = list.find((s) => String(s.stateCode || s.code) === String(currentStateCode));
    return found ? found.name : "";
  }, [value.state, value.stateName, currentStateCode, states]);

  const currentDistrictCode = useMemo(() => {
    const raw = value.districtCode || value.districtLgdCode || "";
    if (raw && /^\d+$/.test(String(raw).trim())) {
      return String(raw).trim();
    }
    const nameToMatch = (value.district || value.districtName || value.city || raw || "").trim().toLowerCase();
    if (!nameToMatch) return "";
    const list = districts.length > 0 ? districts : fallbackDistricts;
    const found = list.find(
      (d) =>
        d.name.toLowerCase() === nameToMatch ||
        String(d.districtCode || d.code).toLowerCase() === nameToMatch
    );
    return found ? String(found.districtCode || found.code) : String(raw).trim();
  }, [value.districtCode, value.districtLgdCode, value.district, value.districtName, value.city, districts]);

  const currentDistrictName = useMemo(() => {
    if (value.district) return value.district;
    if (value.districtName) return value.districtName;
    if (value.city) return value.city;
    const list = districts.length > 0 ? districts : fallbackDistricts;
    const found = list.find((d) => String(d.districtCode || d.code) === String(currentDistrictCode));
    return found ? found.name : "";
  }, [value.district, value.districtName, value.city, currentDistrictCode, districts]);

  const currentSubdistrictCode = useMemo(() => {
    const raw = value.subdistrictCode || value.subdistrictLgdCode || "";
    if (raw && /^\d+$/.test(String(raw).trim())) {
      return String(raw).trim();
    }
    const nameToMatch = (value.subdistrict || value.subdistrictName || value.taluka || value.tehsil || raw || "").trim().toLowerCase();
    if (!nameToMatch) return "";
    const list = subdistricts.length > 0 ? subdistricts : fallbackSubdistricts;
    const found = list.find(
      (sd) =>
        sd.name.toLowerCase() === nameToMatch ||
        String(sd.subdistrictCode || sd.code).toLowerCase() === nameToMatch
    );
    return found ? String(found.subdistrictCode || found.code) : String(raw).trim();
  }, [value.subdistrictCode, value.subdistrictLgdCode, value.subdistrict, value.subdistrictName, value.taluka, value.tehsil, subdistricts]);

  const currentSubdistrictName = useMemo(() => {
    if (value.subdistrict) return value.subdistrict;
    if (value.subdistrictName) return value.subdistrictName;
    if (value.taluka) return value.taluka;
    if (value.tehsil) return value.tehsil;
    const list = subdistricts.length > 0 ? subdistricts : fallbackSubdistricts;
    const found = list.find((sd) => String(sd.subdistrictCode || sd.code) === String(currentSubdistrictCode));
    return found ? found.name : "";
  }, [value.subdistrict, value.subdistrictName, value.taluka, value.tehsil, currentSubdistrictCode, subdistricts]);

  const currentVillageCode = value.villageCode || value.villageLgdCode || "";
  const currentVillageName = value.village || value.villageName || "";
  const currentBlockCode = value.blockCode || "";
  const currentBlockName = value.block || "";

  // 1. Fetch States on Mount
  useEffect(() => {
    let isMounted = true;
    const fetchStates = async () => {
      setStatesLoading(true);
      setStatesError(null);
      try {
        const data = await getLgdStates();
        if (isMounted) {
          setStates(data);
        }
      } catch (err) {
        if (isMounted) {
          setStatesError("Failed to load states directory.");
        }
      } finally {
        if (isMounted) setStatesLoading(false);
      }
    };
    fetchStates();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Districts when State changes (using effective code or name)
  useEffect(() => {
    const targetState = currentStateCode || value.state || "";
    if (!targetState) {
      setDistricts([]);
      return;
    }
    let isMounted = true;
    const fetchDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const data = await getLgdDistricts(targetState);
        if (isMounted) {
          setDistricts(data);
        }
      } catch (err) {
        console.error("Error loading districts:", err);
      } finally {
        if (isMounted) setDistrictsLoading(false);
      }
    };
    fetchDistricts();
    return () => {
      isMounted = false;
    };
  }, [currentStateCode, value.state]);

  // 3. Fetch Sub-districts (and Blocks) when District changes
  useEffect(() => {
    const targetDistrict = currentDistrictCode || value.district || value.city || "";
    if (!targetDistrict) {
      setSubdistricts([]);
      setBlocks([]);
      return;
    }
    let isMounted = true;
    const fetchSubs = async () => {
      setSubdistrictsLoading(true);
      if (showBlock) setBlocksLoading(true);

      try {
        const [subsData, blocksData] = await Promise.all([
          getLgdSubdistricts(targetDistrict, { stateCode: currentStateCode }),
          showBlock ? getLgdBlocks(targetDistrict) : Promise.resolve([]),
        ]);
        if (isMounted) {
          setSubdistricts(subsData);
          if (showBlock) setBlocks(blocksData);
        }
      } catch (err) {
        console.error("Error loading sub-districts/blocks:", err);
      } finally {
        if (isMounted) {
          setSubdistrictsLoading(false);
          if (showBlock) setBlocksLoading(false);
        }
      }
    };
    fetchSubs();
    return () => {
      isMounted = false;
    };
  }, [currentDistrictCode, value.district, value.city, currentStateCode, showBlock]);

  // 4. Fetch Villages when Sub-district changes or when searching
  const loadVillages = useCallback(
    async (subdistrictCode, search = "") => {
      if (!subdistrictCode) {
        setVillages([]);
        return;
      }
      setVillagesLoading(true);
      try {
        const res = await getLgdVillages({
          subdistrictCode,
          districtCode: currentDistrictCode,
          search,
          page: 1,
          limit: 250,
        });
        setVillages(res.data || res.villages || []);
      } catch (err) {
        console.error("Error loading villages:", err);
      } finally {
        setVillagesLoading(false);
      }
    },
    [currentDistrictCode]
  );

  useEffect(() => {
    const targetSub = currentSubdistrictCode || value.subdistrict || value.taluka || "";
    if (targetSub) {
      loadVillages(targetSub, "");
    } else {
      setVillages([]);
    }
  }, [currentSubdistrictCode, value.subdistrict, value.taluka, loadVillages]);

  // Debounced Village Search
  const handleVillageSearch = useCallback(
    (q) => {
      setVillageSearch(q);
      const targetSub = currentSubdistrictCode || value.subdistrict || value.taluka || "";
      if (!targetSub) return;
      if (villageSearchTimer.current) {
        clearTimeout(villageSearchTimer.current);
      }
      villageSearchTimer.current = setTimeout(() => {
        loadVillages(targetSub, q);
      }, 350);
    },
    [currentSubdistrictCode, value.subdistrict, value.taluka, loadVillages]
  );

  useEffect(() => {
    return () => {
      if (villageSearchTimer.current) clearTimeout(villageSearchTimer.current);
    };
  }, []);

  // ── Change Handlers with Comprehensive Field Population ──

  const handleStateChange = (code, raw) => {
    const list = states.length > 0 ? states : fallbackStates;
    const selected = list.find((s) => String(s.stateCode || s.code) === String(code) || s.name === code) || raw;
    const sName = selected?.name || raw?.label || (typeof raw === "string" ? raw : "") || "";
    const sCode = selected?.stateCode || selected?.code || code || "";
    onChange &&
      onChange({
        ...value,
        state: sName,
        stateName: sName,
        stateCode: sCode,
        stateLgdCode: sCode,
        district: "",
        districtName: "",
        city: "",
        districtCode: "",
        districtLgdCode: "",
        subdistrict: "",
        subdistrictName: "",
        taluka: "",
        tehsil: "",
        subdistrictCode: "",
        subdistrictLgdCode: "",
        village: "",
        villageName: "",
        villageCode: "",
        villageLgdCode: "",
        block: "",
        blockCode: "",
      });
  };

  const handleDistrictChange = (code, raw) => {
    const list = districts.length > 0 ? districts : fallbackDistricts;
    const selected = list.find((d) => String(d.districtCode || d.code) === String(code) || d.name === code) || raw;
    const dName = selected?.name || raw?.label || (typeof raw === "string" ? raw : "") || "";
    const dCode = selected?.districtCode || selected?.code || code || "";
    onChange &&
      onChange({
        ...value,
        district: dName,
        districtName: dName,
        city: dName,
        districtCode: dCode,
        districtLgdCode: dCode,
        subdistrict: "",
        subdistrictName: "",
        taluka: "",
        tehsil: "",
        subdistrictCode: "",
        subdistrictLgdCode: "",
        village: "",
        villageName: "",
        villageCode: "",
        villageLgdCode: "",
        block: "",
        blockCode: "",
      });
  };

  const handleSubdistrictChange = (code, raw) => {
    const list = subdistricts.length > 0 ? subdistricts : fallbackSubdistricts;
    const selected = list.find((sd) => String(sd.subdistrictCode || sd.code) === String(code) || sd.name === code) || raw;
    const subName = selected?.name || raw?.label || (typeof raw === "string" ? raw : "") || "";
    const subCode = selected?.subdistrictCode || selected?.code || code || "";
    onChange &&
      onChange({
        ...value,
        subdistrict: subName,
        subdistrictName: subName,
        taluka: subName,
        tehsil: subName,
        subdistrictCode: subCode,
        subdistrictLgdCode: subCode,
        village: "",
        villageName: "",
        villageCode: "",
        villageLgdCode: "",
      });
  };

  const handleVillageChange = (code, raw) => {
    const list = villages.length > 0 ? villages : fallbackVillages;
    const selected = list.find((v) => String(v.villageCode || v.code) === String(code) || v.name === code) || raw;
    const vName = selected?.name || raw?.label || (typeof raw === "string" ? raw : "") || "";
    const vCode = selected?.villageCode || selected?.code || code || "";
    onChange &&
      onChange({
        ...value,
        village: vName,
        villageName: vName,
        villageCode: vCode,
        villageLgdCode: vCode,
      });
  };

  const handleBlockChange = (code, raw) => {
    const selected = blocks.find((b) => b.blockCode === code) || raw;
    onChange &&
      onChange({
        ...value,
        block: selected?.name || "",
        blockCode: code || "",
      });
  };

  // ── Format Options for Selectors ──
  const stateOptions = useMemo(
    () =>
      states.map((s) => ({
        value: s.stateCode,
        label: s.name,
        badge: s.type === "UT" ? "UT" : null,
        sublabel: s.nameLocal && s.nameLocal !== s.name ? s.nameLocal : null,
      })),
    [states]
  );

  const districtOptions = useMemo(
    () =>
      districts.map((d) => ({
        value: d.districtCode,
        label: d.name,
        badge: "District",
        sublabel: d.nameLocal && d.nameLocal !== d.name ? d.nameLocal : null,
      })),
    [districts]
  );

  const subdistrictOptions = useMemo(
    () =>
      subdistricts.map((sd) => ({
        value: sd.subdistrictCode,
        label: sd.name,
        badge: "Taluka/Tehsil",
        sublabel: sd.nameLocal && sd.nameLocal !== sd.name ? sd.nameLocal : null,
      })),
    [subdistricts]
  );

  const villageOptions = useMemo(
    () =>
      villages.map((v) => ({
        value: v.villageCode,
        label: v.name,
        badge: v.status || "Village",
        sublabel: v.nameLocal && v.nameLocal !== v.name ? v.nameLocal : null,
      })),
    [villages]
  );

  const blockOptions = useMemo(
    () =>
      blocks.map((b) => ({
        value: b.blockCode,
        label: b.name,
        badge: "Block",
      })),
    [blocks]
  );

  const gridClass =
    layout === "grid"
      ? showBlock
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5"
        : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      : "flex flex-col gap-3.5";

  const handleDetectGps = () => {
    if (disabled || gpsLoading) return;
    if (!navigator?.geolocation) {
      setGpsStatus({ type: "error", message: "Geolocation is not supported by your browser." });
      return;
    }

    setGpsLoading(true);
    setGpsStatus(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const d = await reverseGeocodeToLgd(latitude, longitude);
          const sName = d.state || "";
          const sCode = d.stateCode || "";
          const dName = d.district || d.city || "";
          const dCode = d.districtCode || "";
          const sdName = d.subdistrict || "";
          const sdCode = d.subdistrictCode || "";
          const vName = d.village || "";
          const vCode = d.villageCode || "";

          onChange &&
            onChange({
              ...value,
              state: sName,
              stateName: sName,
              stateCode: sCode,
              stateLgdCode: sCode,
              district: dName,
              districtName: dName,
              city: dName,
              districtCode: dCode,
              districtLgdCode: dCode,
              subdistrict: sdName,
              subdistrictName: sdName,
              taluka: sdName,
              tehsil: sdName,
              subdistrictCode: sdCode,
              subdistrictLgdCode: sdCode,
              village: vName,
              villageName: vName,
              villageCode: vCode,
              villageLgdCode: vCode,
              pincode: d.pincode || value.pincode || "",
              block: "",
              blockCode: "",
            });

          setGpsStatus({
            type: "success",
            message: "Location auto-filled via GPS — you can adjust Taluka or Village below if needed.",
          });
        } catch (err) {
          setGpsStatus({
            type: "error",
            message: err?.message || "Could not resolve GPS coordinates to LGD hierarchy.",
          });
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsStatus({
          type: "error",
          message:
            err.code === 1
              ? "Location permission denied. Please allow location access or select manually."
              : "Location request timed out. Please select manually.",
        });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className={`w-full ${className}`}>
      {showGps && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={disabled || gpsLoading}
            onClick={handleDetectGps}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 bg-emerald-50/70 text-[#0e9a64] hover:bg-emerald-100/80 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {gpsLoading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Crosshair size={13} />
            )}
            <span>{gpsLoading ? "Detecting GPS Location..." : "Auto-Fill via GPS"}</span>
          </button>

          {gpsStatus && (
            <div
              className={`flex items-center gap-1.5 text-[11px] font-medium ${
                gpsStatus.type === "error" ? "text-red-600" : "text-[#0e9a64]"
              }`}
            >
              {gpsStatus.type === "error" ? (
                <AlertCircle size={13} />
              ) : (
                <CheckCircle2 size={13} />
              )}
              <span>{gpsStatus.message}</span>
            </div>
          )}
        </div>
      )}

      {statesError && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-600">
          <AlertCircle size={14} />
          <span>{statesError}</span>
        </div>
      )}

      <div className={gridClass}>
        {/* ── 1. State / UT ── */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#0e9a64]" />
              State / UT <span className="text-red-500">*</span>
            </span>
            {currentStateCode && (
              <span className="text-[10px] text-slate-400 font-mono">
                LGD: {currentStateCode}
              </span>
            )}
          </label>
          <SearchableSelect
            options={stateOptions}
            value={currentStateCode}
            initialLabel={currentStateName}
            onChange={handleStateChange}
            placeholder="Search & select state..."
            searchPlaceholder="Type state name..."
            loading={statesLoading}
            disabled={disabled || statesLoading}
            className="w-full text-xs"
          />
          {touched.state && errors.state && (
            <p className="text-[11px] text-red-500 mt-1">{errors.state}</p>
          )}
        </div>

        {/* ── 2. District ── */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Building2 size={13} className="text-[#0e9a64]" />
              District <span className="text-red-500">*</span>
            </span>
            {currentDistrictCode && (
              <span className="text-[10px] text-slate-400 font-mono">
                LGD: {currentDistrictCode}
              </span>
            )}
          </label>
          <SearchableSelect
            options={districtOptions}
            value={currentDistrictCode}
            initialLabel={currentDistrictName}
            onChange={handleDistrictChange}
            placeholder={
              currentStateCode ? "Search & select district..." : "Select state first"
            }
            searchPlaceholder="Type district name..."
            disabledPlaceholder="Select state first"
            loading={districtsLoading}
            disabled={disabled || !currentStateCode || districtsLoading}
            className="w-full text-xs"
          />
          {touched.district && errors.district && (
            <p className="text-[11px] text-red-500 mt-1">{errors.district}</p>
          )}
        </div>

        {/* ── 3. Sub-district / Taluka / Tehsil ── */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Navigation size={13} className="text-[#0e9a64]" />
              Sub-district / Taluka <span className="text-red-500">*</span>
            </span>
            {currentSubdistrictCode && (
              <span className="text-[10px] text-slate-400 font-mono">
                LGD: {currentSubdistrictCode}
              </span>
            )}
          </label>
          <SearchableSelect
            options={subdistrictOptions}
            value={currentSubdistrictCode}
            initialLabel={currentSubdistrictName}
            onChange={handleSubdistrictChange}
            placeholder={
              currentDistrictCode
                ? "Search & select taluka..."
                : "Select district first"
            }
            searchPlaceholder="Type taluka/tehsil..."
            disabledPlaceholder="Select district first"
            loading={subdistrictsLoading}
            disabled={disabled || !currentDistrictCode || subdistrictsLoading}
            className="w-full text-xs"
          />
          {touched.subdistrict && errors.subdistrict && (
            <p className="text-[11px] text-red-500 mt-1">{errors.subdistrict}</p>
          )}
        </div>

        {/* ── 4. Village (Searchable & Debounced) ── */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Home size={13} className="text-[#0e9a64]" />
              Village / Town
            </span>
            {currentVillageCode && (
              <span className="text-[10px] text-slate-400 font-mono">
                LGD: {currentVillageCode}
              </span>
            )}
          </label>
          <SearchableSelect
            options={villageOptions}
            value={currentVillageCode}
            initialLabel={currentVillageName}
            onChange={handleVillageChange}
            onSearch={handleVillageSearch}
            placeholder={
              currentSubdistrictCode
                ? "Search & select village..."
                : "Select taluka first"
            }
            searchPlaceholder="Search village name..."
            disabledPlaceholder="Select taluka first"
            loading={villagesLoading}
            disabled={disabled || !currentSubdistrictCode}
            className="w-full text-xs"
          />
          {touched.village && errors.village && (
            <p className="text-[11px] text-red-500 mt-1">{errors.village}</p>
          )}
        </div>

        {/* ── 5. Optional Development Block ── */}
        {showBlock && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers size={13} className="text-[#0e9a64]" />
                Block (Optional)
              </span>
              {currentBlockCode && (
                <span className="text-[10px] text-slate-400 font-mono">
                  LGD: {currentBlockCode}
                </span>
              )}
            </label>
            <SearchableSelect
              options={blockOptions}
              value={currentBlockCode}
              initialLabel={currentBlockName}
              onChange={handleBlockChange}
              placeholder={
                currentDistrictCode
                  ? "Select block..."
                  : "Select district first"
              }
              searchPlaceholder="Type block name..."
              disabledPlaceholder="Select district first"
              loading={blocksLoading}
              disabled={disabled || !currentDistrictCode || blocksLoading}
              className="w-full text-xs"
            />
          </div>
        )}
      </div>
    </div>
  );
}

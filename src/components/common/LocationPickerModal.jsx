import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  MapPin,
  Search,
  X,
  Sparkles,
  Building2,
  Landmark,
  Compass,
  Check,
  Loader2,
  Globe,
  ArrowRight,
  LocateFixed,
  AlertCircle,
  RotateCw,
  Navigation,
  Home,
  CheckCircle2,
  Zap,
  ExternalLink,
  Filter,
} from "lucide-react";
import SearchableSelect from "./SearchableSelect";
import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001/api"
).replace(/\/admin$/, "");
import { POPULAR_CITIES } from "../../utils/locationData";
import {
  getLgdStates,
  getLgdDistricts,
  getLgdSubdistricts,
  getLgdVillages,
  searchLgdLocations,
  reverseGeocodeToLgd,
  resolveStateCode,
  resolveDistrictCode,
  resolveSubdistrictCode,
} from "../../services/lgdLocationService";
import { lookupPincodeApi } from "../../services/indiaPincodeService";

const SEARCH_TABS = [
  {
    id: "dropdown",
    label: "🏛️ 4-Tier Directory",
    sublabel: "State ➔ District ➔ Taluka ➔ Village",
    icon: Building2,
    placeholder: "Select State, District, Taluka and Village...",
  },
  {
    id: "all",
    label: "⚡ Fast Search",
    sublabel: "Name or 6-digit PIN",
    icon: Compass,
    placeholder: "Search village, taluka, district, city or 6-digit PIN...",
  },
  {
    id: "pincode",
    label: "📌 PIN Code Directory",
    sublabel: "Administrative Taluka & Village",
    icon: Landmark,
    placeholder: "Enter 6-digit PIN code (e.g. 442703, 342001)...",
  },
  {
    id: "state",
    label: "🇮🇳 Browse States",
    sublabel: "All 36 States & UTs",
    icon: Globe,
    placeholder: "Browse Indian States & UTs...",
  },
];

// Quick suggestion chips for Fast Search
const FAST_SEARCH_SUGGESTIONS = [
  { label: "📌 PIN 442703 (Aheri)", query: "442703" },
  { label: "🏡 Mosam (s)", query: "Mosam" },
  { label: "🌾 Aheri", query: "Aheri" },
  { label: "🏙️ Gadchiroli", query: "Gadchiroli" },
  { label: "🏙️ Nagpur", query: "Nagpur" },
  { label: "🏙️ Mumbai", query: "Mumbai" },
  { label: "📌 PIN 342001 (Jodhpur)", query: "342001" },
  { label: "🏙️ Pune", query: "Pune" },
];

// Popular PIN chips for PIN Lookup
const POPULAR_PINS = [
  { pin: "442703", label: "442703 (Aheri, Gadchiroli)" },
  { pin: "440001", label: "440001 (Nagpur)" },
  { pin: "400001", label: "400001 (Mumbai)" },
  { pin: "110001", label: "110001 (New Delhi)" },
  { pin: "342001", label: "342001 (Jodhpur)" },
  { pin: "560001", label: "560001 (Bengaluru)" },
];

export default function LocationPickerModal({
  isOpen,
  onClose,
  onSelect,
  currentLocation = null,
}) {
  const [activeTab, setActiveTab] = useState("dropdown");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fastSearchFilter, setFastSearchFilter] = useState("all");
  const searchInputRef = useRef(null);

  // ── GPS Geolocation ──
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionError, setDetectionError] = useState("");

  // ── Official LGD Cascading States ──
  const [statesList, setStatesList] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);

  const [selectedStateCode, setSelectedStateCode] = useState("");
  const [selectedStateName, setSelectedStateName] = useState("");

  const [districtsList, setDistrictsList] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [selectedDistrictCode, setSelectedDistrictCode] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");

  const [subdistrictsList, setSubdistrictsList] = useState([]);
  const [subdistrictsLoading, setSubdistrictsLoading] = useState(false);
  const [selectedSubdistrictCode, setSelectedSubdistrictCode] = useState("");
  const [selectedSubdistrictName, setSelectedSubdistrictName] = useState("");

  const [villagesList, setVillagesList] = useState([]);
  const [villagesLoading, setVillagesLoading] = useState(false);
  const [selectedVillageCode, setSelectedVillageCode] = useState("");
  const [selectedVillageName, setSelectedVillageName] = useState("");
  const villageSearchTimer = useRef(null);

  // ── Quick PIN Auto-Fill inside Directory Tab ──
  const [quickPinInput, setQuickPinInput] = useState("");
  const [quickPinLoading, setQuickPinLoading] = useState(false);
  const [quickPinSuccess, setQuickPinSuccess] = useState("");
  const [quickPinError, setQuickPinError] = useState("");

  // ── Dedicated PIN Code Lookup Tab (Administrative) ──
  const [pinInput, setPinInput] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinResolvedData, setPinResolvedData] = useState(null);
  const [pinSelectedVillageCode, setPinSelectedVillageCode] = useState("");
  const [pinSelectedVillageName, setPinSelectedVillageName] = useState("");
  const [pinError, setPinError] = useState("");
  const preserveVillageRef = useRef(false);

  // Pre-fill state/city if available
  useEffect(() => {
    if (isOpen && currentLocation?.state) {
      setSelectedStateName(currentLocation.state);
    }
  }, [isOpen, currentLocation?.state]);

  // Focus search input when modal opens on search tabs
  useEffect(() => {
    if (isOpen) {
      if (activeTab === "all" || activeTab === "pincode") {
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
    } else {
      setQuery("");
      setResults([]);
      setPinError("");
      setDetectionError("");
      setQuickPinError("");
      setQuickPinSuccess("");
    }
  }, [isOpen, activeTab]);

  // 1. Load All Indian States from official LGD once
  useEffect(() => {
    let isMounted = true;
    const loadStates = async () => {
      setStatesLoading(true);
      try {
        const list = await getLgdStates();
        if (isMounted) {
          setStatesList(list);
          if (currentLocation?.state) {
            const found = list.find(
              (s) => s.name?.toLowerCase() === currentLocation.state.toLowerCase()
            );
            if (found) {
              setSelectedStateCode(found.stateCode);
              setSelectedStateName(found.name);
            }
          }
        }
      } catch (err) {
        console.warn("Failed to fetch official LGD states:", err);
      } finally {
        if (isMounted) setStatesLoading(false);
      }
    };
    loadStates();
    return () => {
      isMounted = false;
    };
  }, [currentLocation?.state]);

  // 2. When State changes: fetch official LGD Districts
  useEffect(() => {
    if (!selectedStateCode) {
      setDistrictsList([]);
      setSelectedDistrictCode("");
      setSelectedDistrictName("");
      setSubdistrictsList([]);
      setSelectedSubdistrictCode("");
      setSelectedSubdistrictName("");
      setVillagesList([]);
      setSelectedVillageCode("");
      setSelectedVillageName("");
      return;
    }

    let isMounted = true;
    const loadDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const districts = await getLgdDistricts(selectedStateCode);
        if (isMounted) {
          setDistrictsList(districts);
        }
      } catch (err) {
        console.warn("Failed to fetch official LGD districts:", err);
        if (isMounted) setDistrictsList([]);
      } finally {
        if (isMounted) setDistrictsLoading(false);
      }
    };
    loadDistricts();
    return () => {
      isMounted = false;
    };
  }, [selectedStateCode]);

  // 3. When District changes: fetch official LGD Sub-districts (Talukas / Tehsils)
  useEffect(() => {
    if (!selectedDistrictCode) {
      setSubdistrictsList([]);
      setSelectedSubdistrictCode("");
      setSelectedSubdistrictName("");
      setVillagesList([]);
      setSelectedVillageCode("");
      setSelectedVillageName("");
      return;
    }

    let isMounted = true;
    const loadSubs = async () => {
      setSubdistrictsLoading(true);
      try {
        const subs = await getLgdSubdistricts(selectedDistrictCode);
        if (isMounted) {
          setSubdistrictsList(subs);
        }
      } catch (err) {
        console.warn("Failed to fetch official LGD sub-districts:", err);
        if (isMounted) setSubdistrictsList([]);
      } finally {
        if (isMounted) setSubdistrictsLoading(false);
      }
    };
    loadSubs();
    return () => {
      isMounted = false;
    };
  }, [selectedDistrictCode]);

  // 4. When Sub-district changes: fetch official Villages
  const loadVillages = useCallback(
    async (subdistrictCode, search = "") => {
      if (!subdistrictCode) {
        setVillagesList([]);
        return;
      }
      setVillagesLoading(true);
      try {
        const res = await getLgdVillages({
          subdistrictCode,
          search,
          page: 1,
          limit: 250,
        });
        setVillagesList(res.data || res.villages || []);
      } catch (err) {
        console.warn("Failed to fetch official LGD villages:", err);
        setVillagesList([]);
      } finally {
        setVillagesLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (selectedSubdistrictCode) {
      if (preserveVillageRef.current) {
        preserveVillageRef.current = false;
      } else {
        setSelectedVillageCode("");
        setSelectedVillageName("");
      }
      loadVillages(selectedSubdistrictCode, "");
    } else {
      setVillagesList([]);
      setSelectedVillageCode("");
      setSelectedVillageName("");
    }
  }, [selectedSubdistrictCode, loadVillages]);

  // Debounced search for Village dropdown
  const handleVillageSearch = useCallback(
    (term) => {
      if (!selectedSubdistrictCode) return;
      if (villageSearchTimer.current) clearTimeout(villageSearchTimer.current);
      villageSearchTimer.current = setTimeout(() => {
        loadVillages(selectedSubdistrictCode, term);
      }, 350);
    },
    [selectedSubdistrictCode, loadVillages]
  );

  useEffect(() => {
    return () => {
      if (villageSearchTimer.current) clearTimeout(villageSearchTimer.current);
    };
  }, []);

  // ── Auto-Fill 4-Tier Directory from PIN Code ──
  const handleAutoFillFromPin = async (pinInputVal) => {
    const cleanPin = String(pinInputVal || quickPinInput || "").trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setQuickPinError("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setQuickPinLoading(true);
    setQuickPinError("");
    setQuickPinSuccess("");

    try {
      const pinData = await lookupPincodeApi(cleanPin);
      if (!pinData || !pinData.state) {
        throw new Error(`No official details found for PIN ${cleanPin}`);
      }

      // 1. Match State
      let matchedState = statesList.find(
        (s) => s.name?.toLowerCase() === pinData.state?.toLowerCase()
      );
      if (!matchedState && statesList.length > 0) {
        matchedState = statesList.find(
          (s) =>
            pinData.state?.toLowerCase().includes(s.name?.toLowerCase()) ||
            s.name?.toLowerCase().includes(pinData.state?.toLowerCase())
        );
      }

      if (!matchedState) {
        throw new Error(`State "${pinData.state}" could not be matched to LGD Directory.`);
      }

      setSelectedStateCode(matchedState.stateCode);
      setSelectedStateName(matchedState.name);

      // 2. Fetch and Match District
      const districts = await getLgdDistricts(matchedState.stateCode);
      setDistrictsList(districts);

      const targetDistrict = String(pinData.district || "").toLowerCase();
      let matchedDistrict = districts.find(
        (d) => d.name?.toLowerCase() === targetDistrict
      );
      if (!matchedDistrict && targetDistrict) {
        matchedDistrict = districts.find(
          (d) =>
            targetDistrict.includes(d.name?.toLowerCase()) ||
            d.name?.toLowerCase().includes(targetDistrict)
        );
      }

      if (!matchedDistrict) {
        setQuickPinSuccess(`Auto-filled: ${matchedState.name}. Please choose District below.`);
        setQuickPinLoading(false);
        return;
      }

      setSelectedDistrictCode(matchedDistrict.districtCode);
      setSelectedDistrictName(matchedDistrict.name);

      // 3. Fetch and Match Sub-district / Taluka
      const subs = await getLgdSubdistricts(matchedDistrict.districtCode);
      setSubdistrictsList(subs);

      const targetTaluk = String(pinData.subdistrict || "").toLowerCase();
      let matchedSub = null;
      if (targetTaluk) {
        matchedSub = subs.find(
          (sd) =>
            sd.name?.toLowerCase() === targetTaluk ||
            targetTaluk.includes(sd.name?.toLowerCase()) ||
            sd.name?.toLowerCase().includes(targetTaluk)
        );
      }

      if (matchedSub) {
        setSelectedSubdistrictCode(matchedSub.subdistrictCode);
        setSelectedSubdistrictName(matchedSub.name);
        await loadVillages(matchedSub.subdistrictCode, "");
        setQuickPinSuccess(
          `✨ Auto-filled from PIN ${cleanPin}: ${matchedState.name} ➔ ${matchedDistrict.name} ➔ ${matchedSub.name}. Villages loaded below!`
        );
      } else {
        setQuickPinSuccess(
          `✨ Auto-filled from PIN ${cleanPin}: ${matchedState.name} ➔ ${matchedDistrict.name}. Choose your Taluka below.`
        );
      }

      setActiveTab("dropdown");
    } catch (err) {
      setQuickPinError(err.message || "Failed to auto-fill location from PIN code.");
    } finally {
      setQuickPinLoading(false);
    }
  };

  // ── GPS Geolocation Detection ──
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setDetectionError("Geolocation is not supported by your browser.");
      return;
    }

    setIsDetecting(true);
    setDetectionError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          let matchedArea = "Current Location";
          let matchedCity = "Nearby City";
          let matchedDistrict = "";
          let matchedSubdistrict = "";
          let matchedVillage = "";
          let matchedState = "";
          let matchedStateCode = "";
          let matchedDistrictCode = "";
          let matchedSubdistrictCode = "";
          let matchedVillageCode = "";
          let matchedPincode = "";
          let matchedDisplayName = "";

          try {
            const d = await reverseGeocodeToLgd(latitude, longitude);
            if (d) {
              matchedArea = d.area || d.village || d.suburb || matchedArea;
              matchedCity = d.city || d.district || matchedCity;
              matchedDistrict = d.district || matchedCity;
              matchedSubdistrict = d.subdistrict || "";
              matchedVillage = d.village || d.area || "";
              matchedState = d.state || matchedState;
              matchedStateCode = d.stateCode || "";
              matchedDistrictCode = d.districtCode || "";
              matchedSubdistrictCode = d.subdistrictCode || "";
              matchedVillageCode = d.villageCode || "";
              matchedPincode = d.pincode || "";
              matchedDisplayName = d.displayName || "";
            }
          } catch {
            // Geocode fallback
          }

          const detectedLoc = {
            type: "gps",
            name: matchedVillage || matchedSubdistrict || `${matchedCity}, ${matchedState}`,
            city: matchedCity,
            district: matchedDistrict || matchedCity,
            subdistrict: matchedSubdistrict,
            village: matchedVillage,
            state: matchedState,
            stateCode: matchedStateCode,
            districtCode: matchedDistrictCode,
            subdistrictCode: matchedSubdistrictCode,
            villageCode: matchedVillageCode,
            nearestArea: matchedArea,
            pincode: matchedPincode,
            latitude,
            longitude,
            displayName:
              matchedDisplayName ||
              [matchedVillage || matchedArea, matchedSubdistrict, matchedDistrict || matchedCity, matchedState]
                .filter(Boolean)
                .join(", "),
          };

          if (matchedStateCode || matchedDistrictCode) {
            handleOpenInDirectory(detectedLoc);
          } else {
            handleSelectLocation(detectedLoc);
          }
        } catch (err) {
          setDetectionError("Could not determine your city from GPS coordinates.");
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        setIsDetecting(false);
        setDetectionError(
          err.code === 1
            ? "Location permission was denied. Please select your city manually."
            : "Location request timed out. Please select your city manually."
        );
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // ── Dedicated PIN Code Lookup Handler (100% Administrative) ──
  const handlePinLookup = async (e) => {
    e?.preventDefault();
    const clean = pinInput.trim();
    if (!/^\d{6}$/.test(clean)) {
      setPinError("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setPinLoading(true);
    setPinError("");
    setPinSelectedVillageCode("");
    setPinSelectedVillageName("");

    try {
      const data = await lookupPincodeApi(clean);
      setPinResolvedData(data);
      if (Array.isArray(data.villages) && data.villages.length > 0) {
        setPinSelectedVillageCode(data.villages[0].villageCode || "");
        setPinSelectedVillageName(data.villages[0].name || "");
      }
    } catch (err) {
      setPinResolvedData(null);
      setPinError(err.message || `No administrative details found for PIN code ${clean}`);
    } finally {
      setPinLoading(false);
    }
  };

  // ── Fast Search in 'all' tab: Handles text AND 6-digit PIN ──
  useEffect(() => {
    if (activeTab !== "all") return;
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    // Direct PIN code resolution to Administrative Hierarchy
    if (/^\d{6}$/.test(trimmed)) {
      setLoading(true);
      const timer = setTimeout(async () => {
        try {
          const d = await lookupPincodeApi(trimmed);
          const items = [];
          if (d && d.state) {
            // Add Taluka/Administrative level match
            items.push({
              type: "subdistrict",
              name: d.subdistrict || d.district,
              subdistrict: d.subdistrict || "",
              subdistrictCode: d.subdistrictCode || "",
              district: d.district,
              districtCode: d.districtCode || "",
              state: d.state,
              stateCode: d.stateCode || "",
              city: d.district,
              pincode: d.pincode || trimmed,
              displayName: `${d.subdistrict ? `${d.subdistrict} (Taluka), ` : ""}${d.district}, ${d.state} (${d.pincode || trimmed})`,
            });

            // Include official LGD villages
            if (Array.isArray(d.villages) && d.villages.length > 0) {
              d.villages.slice(0, 20).forEach((v) => {
                items.push({
                  type: "village",
                  name: v.name,
                  nameLocal: v.nameLocal,
                  village: v.name,
                  villageCode: v.villageCode,
                  subdistrict: d.subdistrict || v.subdistrictName,
                  subdistrictCode: d.subdistrictCode || v.subdistrictCode,
                  district: d.district || v.districtName,
                  districtCode: d.districtCode || v.districtCode,
                  state: d.state || v.stateName,
                  stateCode: d.stateCode || v.stateCode,
                  city: d.district,
                  pincode: d.pincode || trimmed,
                  displayName: `${v.name}, ${d.subdistrict || v.subdistrictName}, ${d.district}, ${d.state}`,
                });
              });
            }
          }
          setResults(items);
        } catch {
          setResults([]);
        } finally {
          setLoading(false);
        }
      }, 200);
      return () => clearTimeout(timer);
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const searchRes = await searchLgdLocations(trimmed, { level: "all", limit: 30 });
        const aggregated = [];

        // Add Villages
        if (Array.isArray(searchRes.villages)) {
          searchRes.villages.forEach((v) => {
            aggregated.push({
              type: "village",
              name: v.name,
              nameLocal: v.nameLocal,
              village: v.name,
              villageCode: v.villageCode,
              subdistrict: v.subdistrictName,
              subdistrictCode: v.subdistrictCode,
              district: v.districtName,
              districtCode: v.districtCode,
              state: v.stateName,
              stateCode: v.stateCode,
              city: v.districtName,
              displayName: `${v.name}, ${v.subdistrictName}, ${v.districtName}, ${v.stateName}`,
            });
          });
        }

        // Add Sub-districts
        if (Array.isArray(searchRes.subdistricts)) {
          searchRes.subdistricts.forEach((sd) => {
            aggregated.push({
              type: "subdistrict",
              name: sd.name,
              nameLocal: sd.nameLocal,
              subdistrict: sd.name,
              subdistrictCode: sd.subdistrictCode,
              district: sd.districtName,
              districtCode: sd.districtCode,
              state: sd.stateName,
              stateCode: sd.stateCode,
              city: sd.districtName,
              displayName: `${sd.name} (Taluka), ${sd.districtName}, ${sd.stateName}`,
            });
          });
        }

        // Add Districts
        if (Array.isArray(searchRes.districts)) {
          searchRes.districts.forEach((d) => {
            aggregated.push({
              type: "district",
              name: d.name,
              nameLocal: d.nameLocal,
              district: d.name,
              districtCode: d.districtCode,
              state: d.stateName,
              stateCode: d.stateCode,
              city: d.name,
              displayName: `${d.name} (District), ${d.stateName}`,
            });
          });
        }

        // Add States
        if (Array.isArray(searchRes.states)) {
          searchRes.states.forEach((s) => {
            aggregated.push({
              type: "state",
              name: s.name,
              nameLocal: s.nameLocal,
              state: s.name,
              stateCode: s.stateCode,
              city: s.name,
              displayName: `${s.name} (${s.type || "State"})`,
            });
          });
        }

        setResults(aggregated);
      } catch (err) {
        console.warn("Location search error:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query, activeTab]);

  // Filtered Fast Search results
  const filteredResults = useMemo(() => {
    if (fastSearchFilter === "all") return results;
    return results.filter((r) => r.type === fastSearchFilter);
  }, [results, fastSearchFilter]);

  // Counts for fast search pills
  const counts = useMemo(() => {
    const res = { all: results.length, village: 0, subdistrict: 0, district: 0 };
    results.forEach((r) => {
      if (res[r.type] !== undefined) res[r.type]++;
    });
    return res;
  }, [results]);

  // ── Memoized options for SearchableSelect ──
  const stateOptions = useMemo(() => {
    return statesList.map((st) => ({
      value: st.stateCode,
      label: st.name,
      badge: st.type === "UT" ? "UT" : null,
      sublabel: st.nameLocal && st.nameLocal !== st.name ? st.nameLocal : null,
    }));
  }, [statesList]);

  const districtOptions = useMemo(() => {
    return districtsList.map((d) => ({
      value: d.districtCode,
      label: d.name,
      badge: "District",
      sublabel: d.nameLocal && d.nameLocal !== d.name ? d.nameLocal : null,
    }));
  }, [districtsList]);

  const subdistrictOptions = useMemo(() => {
    return subdistrictsList.map((sd) => ({
      value: sd.subdistrictCode,
      label: sd.name,
      badge: "Taluka/Tehsil",
      sublabel: sd.nameLocal && sd.nameLocal !== sd.name ? sd.nameLocal : null,
    }));
  }, [subdistrictsList]);

  const villageOptions = useMemo(() => {
    return villagesList.map((v) => ({
      value: v.villageCode,
      label: v.name,
      badge: v.status || "Village",
      sublabel: v.nameLocal && v.nameLocal !== v.name ? v.nameLocal : null,
    }));
  }, [villagesList]);

  const pinVillageOptions = useMemo(() => {
    if (!Array.isArray(pinResolvedData?.villages)) return [];
    return pinResolvedData.villages.map((v) => ({
      value: v.villageCode,
      label: v.name,
      badge: "Village",
      sublabel: v.nameLocal && v.nameLocal !== v.name ? v.nameLocal : null,
    }));
  }, [pinResolvedData]);

  // ── Unified Location Selected Handler ──
  const handleSelectLocation = (loc) => {
    const state = loc.state || "";
    const city = loc.city || loc.district || "";
    const district = loc.district || loc.city || "";
    const nearestArea =
      loc.nearestArea ||
      loc.village ||
      loc.name ||
      "";
    const pincode = loc.pincode || "";

    const parts = [nearestArea, city, state].filter(Boolean);
    const fullAddress = pincode
      ? `${parts.join(", ")} - ${pincode}`
      : parts.join(", ");

    const displayName =
      loc.displayName ||
      (nearestArea && nearestArea !== city
        ? `${nearestArea}, ${city}, ${state}`
        : `${city}, ${state}`);

    if (onSelect) {
      onSelect({
        ...loc,
        state,
        city,
        district,
        subdistrict: loc.subdistrict || "",
        village: loc.village || "",
        stateLgdCode: loc.stateCode || "",
        districtLgdCode: loc.districtCode || "",
        subdistrictLgdCode: loc.subdistrictCode || "",
        villageLgdCode: loc.villageCode || "",
        nearestArea,
        pincode,
        fullAddress,
        displayName,
      });
    }
    onClose();
  };

  // Open in directory
  const handleOpenInDirectory = (loc) => {
    const rawState = loc.stateCode || (loc.state ? resolveStateCode(loc.state) : "");
    const stateCode = /^\d+$/.test(String(rawState)) ? String(rawState) : "";
    const rawDistrict =
      loc.districtCode ||
      (stateCode && (loc.district || loc.city)
        ? resolveDistrictCode(loc.district || loc.city, stateCode)
        : "");
    const districtCode = /^\d+$/.test(String(rawDistrict)) ? String(rawDistrict) : "";
    const rawSub =
      loc.subdistrictCode ||
      (districtCode && loc.subdistrict
        ? resolveSubdistrictCode(loc.subdistrict, districtCode)
        : "");
    const subdistrictCode = /^\d+$/.test(String(rawSub)) ? String(rawSub) : "";

    const hasVerifiedVillage = Boolean(
      loc.villageCode && /^\d+$/.test(String(loc.villageCode))
    );
    preserveVillageRef.current = hasVerifiedVillage;

    if (stateCode) {
      setSelectedStateCode(stateCode);
      setSelectedStateName(loc.state || "");
    }
    if (districtCode) {
      setSelectedDistrictCode(districtCode);
      setSelectedDistrictName(loc.district || loc.city || "");
    }
    if (subdistrictCode) {
      setSelectedSubdistrictCode(subdistrictCode);
      setSelectedSubdistrictName(loc.subdistrict || "");
      loadVillages(subdistrictCode, "");
    }
    if (hasVerifiedVillage) {
      setSelectedVillageCode(String(loc.villageCode));
      setSelectedVillageName(loc.village || loc.name || "");
    } else {
      setSelectedVillageCode("");
      setSelectedVillageName("");
    }
    setActiveTab("dropdown");
  };

  // Handle Cascading dropdown submission
  const handleApplyDropdownLocation = () => {
    if (!selectedDistrictName) return;

    const locItem = {
      type: selectedVillageName
        ? "village"
        : selectedSubdistrictName
        ? "taluka"
        : "district",
      name:
        selectedVillageName ||
        selectedSubdistrictName ||
        selectedDistrictName,
      village: selectedVillageName || "",
      villageCode: selectedVillageCode || "",
      subdistrict: selectedSubdistrictName || "",
      subdistrictCode: selectedSubdistrictCode || "",
      district: selectedDistrictName,
      districtCode: selectedDistrictCode || "",
      state: selectedStateName,
      stateCode: selectedStateCode || "",
      city: selectedDistrictName,
      displayName: [
        selectedVillageName,
        selectedSubdistrictName,
        selectedDistrictName,
        selectedStateName,
      ]
        .filter(Boolean)
        .join(", "),
    };

    handleSelectLocation(locItem);
  };

  // Handle PIN tab submission (100% Administrative Hierarchy)
  const handleApplyPinLocation = () => {
    if (!pinResolvedData) return;
    const cleanPin = pinInput.trim();

    const locItem = {
      type: pinSelectedVillageName ? "village" : "taluka",
      name:
        pinSelectedVillageName ||
        pinResolvedData.subdistrict ||
        pinResolvedData.district,
      village: pinSelectedVillageName || "",
      villageCode: pinSelectedVillageCode || "",
      subdistrict: pinResolvedData.subdistrict || "",
      subdistrictCode: pinResolvedData.subdistrictCode || "",
      city: pinResolvedData.district,
      district: pinResolvedData.district,
      districtCode: pinResolvedData.districtCode || "",
      state: pinResolvedData.state,
      stateCode: pinResolvedData.stateCode || "",
      pincode: cleanPin,
      displayName: [
        pinSelectedVillageName,
        pinResolvedData.subdistrict ? `${pinResolvedData.subdistrict} (Taluka)` : "",
        pinResolvedData.district,
        pinResolvedData.state,
      ]
        .filter(Boolean)
        .join(", ") + ` (${cleanPin})`,
    };

    handleSelectLocation(locItem);
  };

  const currentTabObj =
    SEARCH_TABS.find((t) => t.id === activeTab) || SEARCH_TABS[0];

  const filteredStates = useMemo(() => {
    if (!query.trim()) return statesList;
    return statesList.filter((s) => {
      const name = typeof s === "object" ? s.name : s;
      return name.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [statesList, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] overflow-hidden z-10 animate-in zoom-in-95 fade-in duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/50 via-white to-white">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#0e9a64]/10 text-[#0e9a64] flex items-center justify-center flex-shrink-0">
              <MapPin size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
                  Choose Business Location
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#0e9a64] uppercase tracking-wider">
                  India LGD Directory
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Official Administrative Hierarchy: State ➔ District ➔ Taluka ➔ Village
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 border-b border-gray-100 overflow-x-auto no-scrollbar">
          {SEARCH_TABS.map((tab) => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setQuery("");
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isTabActive
                    ? "bg-[#0e9a64] text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-200/70"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {/* ── Auto-Detect Location Button ── */}
          <button
            type="button"
            disabled={isDetecting}
            onClick={handleDetectGPS}
            className="w-full p-3.5 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-white hover:from-emerald-100/70 hover:to-emerald-50 text-left flex items-center justify-between transition-all cursor-pointer shadow-xs group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0e9a64] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                {isDetecting ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <LocateFixed size={20} className="stroke-[2.5]" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-gray-900 group-hover:text-[#0e9a64] transition-colors">
                    {isDetecting ? "Detecting Your GPS Location..." : "Use Current GPS Location"}
                  </p>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#0e9a64] uppercase tracking-wider">
                    GPS Auto-Detect
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {isDetecting
                    ? "Identifying coordinates and matching local administrative area..."
                    : "Detect exact coordinates of your business / workplace"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              {isDetecting ? (
                <span>Detecting...</span>
              ) : (
                <>
                  <span className="hidden sm:inline">Detect GPS</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </div>
          </button>

          {/* Inline Detection Error Alert */}
          {detectionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5 text-red-500" />
              <div className="flex-1">
                <span className="font-bold">GPS Error: </span>
                <span>{detectionError}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetectionError("")}
                className="text-red-400 hover:text-red-700 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              TAB 1: OFFICIAL 4-TIER CASCADING DIRECTORY
              (State/UT ➔ District ➔ Sub-district/Taluka ➔ Village/Town)
              WITH QUICK PIN AUTO-FILL FEATURE!
              ───────────────────────────────────────────────────────────── */}
          {activeTab === "dropdown" && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0e9a64] uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>Official India Administrative Directory (LGD)</span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  State ➔ District ➔ Taluka ➔ Village
                </span>
              </div>

              {/* ⚡ Quick Auto-Fill with PIN Code Banner */}
              <div className="p-3 bg-gradient-to-r from-amber-50/80 via-emerald-50/50 to-white rounded-xl border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Zap size={14} className="text-amber-600 fill-amber-500" />
                    <span>Quick Auto-Fill with PIN Code (Optional)</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium hidden sm:inline">
                    Type 6 digits to jump straight to your Taluka &amp; Villages
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      maxLength={6}
                      value={quickPinInput}
                      onChange={(e) => {
                        setQuickPinInput(e.target.value.replace(/\D/g, ""));
                        setQuickPinError("");
                        setQuickPinSuccess("");
                      }}
                      placeholder="Enter 6-digit PIN (e.g. 442703)..."
                      className="w-full pl-3 pr-8 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:border-[#0e9a64] focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                    />
                    {quickPinInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPinInput("");
                          setQuickPinError("");
                          setQuickPinSuccess("");
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={quickPinLoading || quickPinInput.trim().length !== 6}
                    onClick={() => handleAutoFillFromPin(quickPinInput)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0e9a64] hover:bg-[#0a7d54] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 shadow-2xs"
                  >
                    {quickPinLoading ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Filling...</span>
                      </>
                    ) : (
                      <>
                        <Zap size={13} />
                        <span>Auto-Fill</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick PIN Chips */}
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <span className="text-[10px] font-semibold text-gray-500 mr-1">Quick:</span>
                  {POPULAR_PINS.slice(0, 4).map((p) => (
                    <button
                      key={p.pin}
                      type="button"
                      onClick={() => {
                        setQuickPinInput(p.pin);
                        handleAutoFillFromPin(p.pin);
                      }}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white hover:bg-amber-100 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {quickPinSuccess && (
                  <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-100/70 p-2 rounded-lg border border-emerald-200">
                    <CheckCircle2 size={14} className="text-[#0e9a64] shrink-0" />
                    <span>{quickPinSuccess}</span>
                  </p>
                )}
                {quickPinError && (
                  <p className="text-xs text-red-600 font-semibold flex items-center gap-1 bg-red-50 p-2 rounded-lg border border-red-200">
                    <AlertCircle size={14} className="text-red-500 shrink-0" />
                    <span>{quickPinError}</span>
                  </p>
                )}
              </div>

              {/* 4 Cascading Dropdowns Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. State / UT Dropdown */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                    <MapPin size={12} className="text-[#0e9a64]" />
                    <span>1. State / UT</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={stateOptions}
                    value={selectedStateCode}
                    initialLabel={selectedStateName}
                    onChange={(val, raw) => {
                      setSelectedStateCode(val);
                      setSelectedStateName(raw?.label || raw?.name || "");
                    }}
                    placeholder={statesLoading ? "Loading States..." : "Select State..."}
                    searchPlaceholder="Type state name..."
                    disabled={statesLoading}
                    loading={statesLoading}
                  />
                </div>

                {/* 2. District Dropdown */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Building2 size={12} className="text-[#0e9a64]" />
                    <span>2. District</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={districtOptions}
                    value={selectedDistrictCode}
                    initialLabel={selectedDistrictName}
                    onChange={(val, raw) => {
                      setSelectedDistrictCode(val);
                      setSelectedDistrictName(raw?.label || raw?.name || "");
                    }}
                    placeholder={
                      districtsLoading
                        ? "Loading Districts..."
                        : selectedStateCode
                        ? "Select District..."
                        : "Select State First"
                    }
                    disabledPlaceholder="Select State First"
                    searchPlaceholder="Type district name..."
                    disabled={!selectedStateCode || districtsLoading}
                    loading={districtsLoading}
                  />
                </div>

                {/* 3. Sub-district / Taluka / Tehsil Dropdown */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Navigation size={12} className="text-[#0e9a64]" />
                    <span>3. Taluka / Tehsil</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={subdistrictOptions}
                    value={selectedSubdistrictCode}
                    initialLabel={selectedSubdistrictName}
                    onChange={(val, raw) => {
                      setSelectedSubdistrictCode(val);
                      setSelectedSubdistrictName(raw?.label || raw?.name || "");
                    }}
                    placeholder={
                      subdistrictsLoading
                        ? "Loading Talukas..."
                        : selectedDistrictCode
                        ? "Select Taluka..."
                        : "Select District First"
                    }
                    disabledPlaceholder="Select District First"
                    searchPlaceholder="Type taluka name..."
                    disabled={!selectedDistrictCode || subdistrictsLoading}
                    loading={subdistrictsLoading}
                  />
                </div>

                {/* 4. Village / Town Dropdown (Searchable & Debounced) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Home size={12} className="text-[#0e9a64]" />
                    <span>4. Village / Town</span>
                  </label>
                  <SearchableSelect
                    options={villageOptions}
                    value={selectedVillageCode}
                    initialLabel={selectedVillageName}
                    onChange={(val, raw) => {
                      setSelectedVillageCode(val);
                      setSelectedVillageName(raw?.label || raw?.name || "");
                    }}
                    onSearch={handleVillageSearch}
                    placeholder={
                      villagesLoading
                        ? "Loading Villages..."
                        : selectedSubdistrictCode
                        ? "Search Village..."
                        : "Select Taluka First"
                    }
                    disabledPlaceholder="Select Taluka First"
                    searchPlaceholder="Type village name..."
                    disabled={!selectedSubdistrictCode}
                    loading={villagesLoading}
                  />
                </div>
              </div>

              {/* Selection Summary & Apply Button */}
              {selectedDistrictName && (
                <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100">
                  <div className="text-xs text-gray-600 flex items-center gap-1.5 truncate">
                    <MapPin size={15} className="text-[#0e9a64] shrink-0" />
                    <span className="truncate">
                      Selected:{" "}
                      <strong className="text-gray-900 font-bold">
                        {selectedVillageName ? `${selectedVillageName}, ` : ""}
                        {selectedSubdistrictName ? `${selectedSubdistrictName}, ` : ""}
                        {selectedDistrictName}, {selectedStateName}
                      </strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleApplyDropdownLocation}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0e9a64] hover:bg-[#0a7d54] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
                  >
                    <span>Apply Location</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              TAB 2: FAST TEXT & PIN SEARCH (Official LGD Administrative)
              ───────────────────────────────────────────────────────────── */}
          {activeTab === "all" && (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative flex items-center">
                <Search
                  size={18}
                  className="absolute left-3.5 text-gray-400 pointer-events-none"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFastSearchFilter("all");
                  }}
                  placeholder={currentTabObj.placeholder}
                  className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:border-[#0e9a64] focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setResults([]);
                    }}
                    className="absolute right-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                ) : loading ? (
                  <Loader2
                    size={16}
                    className="absolute right-3.5 text-[#0e9a64] animate-spin"
                  />
                ) : null}
              </div>

              {/* Suggestions when query is empty */}
              {!query.trim() && (
                <div className="p-4 bg-slate-50/70 rounded-2xl border border-gray-100 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                    <Sparkles size={14} className="text-[#0e9a64]" />
                    <span>Try Quick Search by PIN or Location Name:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FAST_SEARCH_SUGGESTIONS.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setQuery(item.query)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-emerald-50 text-gray-700 hover:text-[#0e9a64] border border-gray-200 hover:border-emerald-300 transition-all cursor-pointer shadow-2xs"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-400">
                    💡 Tip: Enter any 6-digit PIN code (e.g. 442703) to see its administrative Taluka and Villages, or search any village/taluka name.
                  </p>
                </div>
              )}

              {/* Search Results */}
              {query.trim().length >= 2 && (
                <div>
                  {/* Category Filter Pills */}
                  {results.length > 0 && (
                    <div className="flex items-center gap-1.5 mb-2.5 overflow-x-auto no-scrollbar py-1">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1 mr-1">
                        <Filter size={12} />
                        Filter:
                      </span>
                      <button
                        type="button"
                        onClick={() => setFastSearchFilter("all")}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                          fastSearchFilter === "all"
                            ? "bg-[#0e9a64] text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        All ({counts.all})
                      </button>
                      {counts.village > 0 && (
                        <button
                          type="button"
                          onClick={() => setFastSearchFilter("village")}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                            fastSearchFilter === "village"
                              ? "bg-emerald-600 text-white"
                              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                          }`}
                        >
                          🏡 Villages ({counts.village})
                        </button>
                      )}
                      {counts.subdistrict > 0 && (
                        <button
                          type="button"
                          onClick={() => setFastSearchFilter("subdistrict")}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                            fastSearchFilter === "subdistrict"
                              ? "bg-blue-600 text-white"
                              : "bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200"
                          }`}
                        >
                          🌾 Talukas ({counts.subdistrict})
                        </button>
                      )}
                      {counts.district > 0 && (
                        <button
                          type="button"
                          onClick={() => setFastSearchFilter("district")}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                            fastSearchFilter === "district"
                              ? "bg-purple-600 text-white"
                              : "bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200"
                          }`}
                        >
                          🏙️ Districts ({counts.district})
                        </button>
                      )}
                    </div>
                  )}

                  {loading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                      <Loader2 className="w-6 h-6 animate-spin text-[#0e9a64] mb-2" />
                      <span className="text-xs font-medium">Searching Official Administrative Directory...</span>
                    </div>
                  ) : filteredResults.length > 0 ? (
                    <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 overflow-hidden bg-white max-h-72 overflow-y-auto">
                      {filteredResults.map((loc, idx) => {
                        const isVillage = loc.type === "village";
                        const isTaluka = loc.type === "subdistrict";
                        const isDistrict = loc.type === "district";

                        return (
                          <div
                            key={idx}
                            className="p-3 text-left hover:bg-emerald-50/50 flex items-center justify-between gap-3 transition-colors group border-b border-gray-50 last:border-b-0"
                          >
                            <div
                              onClick={() => handleSelectLocation(loc)}
                              className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                            >
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  isVillage
                                    ? "bg-emerald-100 text-emerald-700"
                                    : isTaluka
                                    ? "bg-blue-100 text-blue-700"
                                    : isDistrict
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {isVillage ? (
                                  <Home size={18} />
                                ) : isTaluka ? (
                                  <Navigation size={18} />
                                ) : isDistrict ? (
                                  <Building2 size={18} />
                                ) : (
                                  <MapPin size={18} />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-gray-900 group-hover:text-[#0e9a64] transition-colors truncate">
                                    {loc.name || loc.village || loc.city || loc.district}
                                  </span>
                                  {loc.nameLocal && loc.nameLocal !== loc.name && (
                                    <span className="text-xs text-gray-500 font-medium">
                                      ({loc.nameLocal})
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                      isVillage
                                        ? "bg-emerald-100 text-[#0e9a64]"
                                        : isTaluka
                                        ? "bg-blue-100 text-blue-800"
                                        : isDistrict
                                        ? "bg-purple-100 text-purple-800"
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {isVillage
                                      ? "Village"
                                      : isTaluka
                                      ? loc.pincode
                                        ? `Taluka • PIN: ${loc.pincode}`
                                        : "Taluka"
                                      : isDistrict
                                      ? "District"
                                      : loc.type}
                                  </span>
                                </div>

                                <p className="text-xs text-gray-500 truncate mt-0.5">
                                  {loc.subdistrict ? `${loc.subdistrict} (Taluka) • ` : ""}
                                  {loc.district ? `${loc.district} (District) • ` : ""}
                                  {loc.state}
                                  {loc.villageCode ? ` • LGD: ${loc.villageCode}` : ""}
                                </p>
                              </div>
                            </div>

                            {/* Actions: Apply or View in Directory */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              {(loc.stateCode || loc.pincode) && (
                                <button
                                  type="button"
                                  title="Open in 4-Tier Directory dropdowns"
                                  onClick={() => {
                                    if (loc.pincode && !loc.villageCode) {
                                      handleAutoFillFromPin(loc.pincode);
                                    } else {
                                      handleOpenInDirectory(loc);
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                                >
                                  <ExternalLink size={12} />
                                  <span className="hidden sm:inline">Directory</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleSelectLocation(loc)}
                                className="px-3 py-1.5 rounded-lg bg-[#0e9a64] hover:bg-[#0a7d54] text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                              >
                                <span>Select</span>
                                <Check size={12} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <MapPin size={24} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-gray-700">
                        No exact match found for "{query}"
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Try entering a 6-digit PIN code or searching by village / taluka name.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              TAB 3: DEDICATED PIN CODE SEARCH (Administrative Taluka & Village)
              ───────────────────────────────────────────────────────────── */}
          {activeTab === "pincode" && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0e9a64] uppercase tracking-wider">
                  <Landmark className="w-4 h-4" />
                  <span>Administrative PIN Code Directory Lookup</span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Maps PIN ➔ Taluka &amp; Villages
                </span>
              </div>

              {/* Quick Popular PIN chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-gray-500 font-semibold mr-1">Popular PINs:</span>
                {POPULAR_PINS.map((p) => (
                  <button
                    key={p.pin}
                    type="button"
                    onClick={() => {
                      setPinInput(p.pin);
                      lookupPincodeApi(p.pin).then((data) => {
                        setPinResolvedData(data);
                        if (data.villages && data.villages.length > 0) {
                          setPinSelectedVillageCode(data.villages[0].villageCode || "");
                          setPinSelectedVillageName(data.villages[0].name || "");
                        } else {
                          setPinSelectedVillageCode("");
                          setPinSelectedVillageName("");
                        }
                        setPinError("");
                      }).catch((err) => {
                        setPinResolvedData(null);
                        setPinError(err.message);
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-[#0e9a64] border border-gray-200 transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handlePinLookup}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="relative flex-1">
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, ""));
                      setPinError("");
                    }}
                    placeholder="Enter 6-digit PIN code (e.g. 442703, 342001, 110001)..."
                    className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:border-[#0e9a64] focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-mono"
                  />
                  {pinInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setPinInput("");
                        setPinResolvedData(null);
                        setPinError("");
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={pinLoading || pinInput.trim().length !== 6}
                  className="px-5 py-2.5 rounded-xl bg-[#0e9a64] text-white text-xs font-bold hover:bg-[#0a7d54] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs shrink-0"
                >
                  {pinLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Resolving...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Find Location</span>
                    </>
                  )}
                </button>
              </form>

              {pinError && (
                <p className="text-xs text-red-500 font-semibold">{pinError}</p>
              )}

              {pinResolvedData && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white border border-emerald-200 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                    <div>
                      <span className="text-gray-500 font-medium">Administrative Hierarchy: </span>
                      <strong className="text-gray-900 font-bold text-sm">
                        {pinResolvedData.state} ➔ {pinResolvedData.district} {pinResolvedData.subdistrict ? `➔ ${pinResolvedData.subdistrict} (Taluka)` : ""}
                      </strong>
                    </div>
                    <span className="px-3 py-1 bg-[#0e9a64] text-white text-xs font-bold rounded-lg shadow-2xs">
                      PIN: {pinResolvedData.pincode}
                    </span>
                  </div>

                  {/* Village / Town Selector */}
                  {Array.isArray(pinResolvedData.villages) &&
                    pinResolvedData.villages.length > 0 && (
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wider">
                          Choose Village / Town in {pinResolvedData.subdistrict || pinResolvedData.district} ({pinResolvedData.villages.length} available):
                        </label>
                        <SearchableSelect
                          options={pinVillageOptions}
                          value={pinSelectedVillageCode}
                          initialLabel={pinSelectedVillageName}
                          onChange={(val, raw) => {
                            setPinSelectedVillageCode(val);
                            setPinSelectedVillageName(raw?.label || raw?.name || "");
                          }}
                          placeholder="Select Village / Town (or apply Taluka directly)"
                          searchPlaceholder="Type village name..."
                        />
                      </div>
                    )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleApplyPinLocation}
                      className="py-2.5 px-4 rounded-xl bg-[#0e9a64] hover:bg-[#0a7d54] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <span>
                        Apply {pinSelectedVillageName ? `${pinSelectedVillageName}, ` : ""}{pinResolvedData.subdistrict || pinResolvedData.district}
                      </span>
                      <Check size={14} strokeWidth={2.5} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAutoFillFromPin(pinResolvedData.pincode)}
                      className="py-2.5 px-4 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <Building2 size={14} />
                      <span>Open in 4-Tier Directory</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              TAB 4: BROWSE STATES
              ───────────────────────────────────────────────────────────── */}
          {activeTab === "state" && (
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5 px-1">
                Indian States &amp; Union Territories ({filteredStates.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredStates.map((st, i) => {
                  const name = typeof st === "object" ? st.name : st;
                  const code = typeof st === "object" ? st.stateCode : "";
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setSelectedStateCode(code);
                        setSelectedStateName(name);
                        setActiveTab("dropdown");
                      }}
                      className="p-2.5 text-left rounded-xl border border-gray-200 hover:border-[#0e9a64] hover:bg-emerald-50/40 text-xs font-semibold text-gray-800 transition-all cursor-pointer truncate flex items-center justify-between"
                    >
                      <span className="truncate">{name}</span>
                      {st.type === "UT" && (
                        <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono shrink-0">
                          UT
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              POPULAR CITIES QUICK CHIPS
              ───────────────────────────────────────────────────────────── */}
          <div className="pt-2 border-t border-gray-100">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#0e9a64]" />
              <span>Popular Cities</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_CITIES.map((city, idx) => {
                const cityName = typeof city === "object" ? city.name : city;
                const stateName = typeof city === "object" ? city.state : "";
                const displayName =
                  typeof city === "object"
                    ? city.displayName
                    : `${cityName}, India`;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleSelectLocation({
                        type: "city",
                        name: cityName,
                        city: cityName,
                        district: cityName,
                        state: stateName,
                        displayName,
                      })
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-medium border bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 transition-all cursor-pointer"
                  >
                    {cityName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import axios from "axios";
import fallbackStates from "../data/lgd/states.json";
import fallbackDistricts from "../data/lgd/districts.json";
import fallbackSubdistricts from "../data/lgd/subdistricts.json";
import fallbackVillages from "../data/lgd/sample_villages.json";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001/api"
).replace(/\/admin$/, "");

// Client-side cache for high performance and zero redundant requests
const clientCache = {
  states: null,
  districtsByState: new Map(),
  subdistrictsByDistrict: new Map(),
  blocksByDistrict: new Map(),
};

/**
 * 1. Fetch all Indian States & Union Territories
 */
export const getLgdStates = async ({ type = "", search = "" } = {}) => {
  if (!search && !type && clientCache.states && clientCache.states.length > 0) {
    return clientCache.states;
  }

  try {
    const params = {};
    if (type) params.type = type;
    if (search) params.search = search;

    const res = await axios.get(`${API_BASE}/location/lgd/states`, {
      params,
      timeout: 3500,
    });
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      if (!search && !type) {
        clientCache.states = res.data.data;
      }
      return res.data.data;
    }
  } catch (error) {
    console.warn(
      "LGD States API unavailable, falling back to official bundled dataset:",
      error.message
    );
  }

  // Robust Fallback: Bundled official LGD dataset
  let results = fallbackStates;
  if (type) {
    results = results.filter((s) => s.type === type);
  }
  if (search) {
    const q = search.trim().toLowerCase();
    results = results.filter((s) => s.name.toLowerCase().includes(q));
  }
  if (!search && !type) {
    clientCache.states = results;
  }
  return results;
};

// Resolvers for dual code/name lookup
export const resolveStateCode = (stateInput) => {
  if (!stateInput) return "";
  const str = String(stateInput).trim();
  const byCode = fallbackStates.find((s) => String(s.stateCode).trim() === str);
  if (byCode) return String(byCode.stateCode).trim();
  const lower = str.toLowerCase();
  const byName = fallbackStates.find(
    (s) =>
      s.name.toLowerCase() === lower ||
      (s.nameLocal && s.nameLocal.toLowerCase() === lower)
  );
  return byName ? String(byName.stateCode).trim() : str;
};

export const resolveDistrictCode = (districtInput, stateInput = "") => {
  if (!districtInput) return "";
  const str = String(districtInput).trim();
  const byCode = fallbackDistricts.find((d) => String(d.districtCode).trim() === str);
  if (byCode) return String(byCode.districtCode).trim();
  const lower = str.toLowerCase();
  const byName = fallbackDistricts.filter(
    (d) =>
      d.name.toLowerCase() === lower ||
      (d.nameLocal && d.nameLocal.toLowerCase() === lower)
  );
  if (byName.length === 1) return String(byName[0].districtCode).trim();
  if (byName.length > 1 && stateInput) {
    const sCode = resolveStateCode(stateInput);
    const inState = byName.find((d) => String(d.stateCode).trim() === sCode);
    if (inState) return String(inState.districtCode).trim();
  }
  return byName[0] ? String(byName[0].districtCode).trim() : str;
};

export const resolveSubdistrictCode = (subdistrictInput, districtInput = "") => {
  if (!subdistrictInput) return "";
  const str = String(subdistrictInput).trim();
  const byCode = fallbackSubdistricts.find((sd) => String(sd.subdistrictCode).trim() === str);
  if (byCode) return String(byCode.subdistrictCode).trim();
  const lower = str.toLowerCase();
  const byName = fallbackSubdistricts.filter(
    (sd) =>
      sd.name.toLowerCase() === lower ||
      (sd.nameLocal && sd.nameLocal.toLowerCase() === lower)
  );
  if (byName.length === 1) return String(byName[0].subdistrictCode).trim();
  if (byName.length > 1 && districtInput) {
    const dCode = resolveDistrictCode(districtInput);
    const inDist = byName.find((sd) => String(sd.districtCode).trim() === dCode);
    if (inDist) return String(inDist.subdistrictCode).trim();
  }
  return byName[0] ? String(byName[0].subdistrictCode).trim() : str;
};

/**
 * 2. Fetch Districts for a given State LGD code or name
 */
export const getLgdDistricts = async (stateCode, { search = "" } = {}) => {
  if (!stateCode) return [];
  const rawInput = String(stateCode).trim();
  const sCode = resolveStateCode(rawInput);

  if (!search && clientCache.districtsByState.has(sCode)) {
    return clientCache.districtsByState.get(sCode);
  }

  try {
    const res = await axios.get(`${API_BASE}/location/lgd/districts/${encodeURIComponent(sCode)}`, {
      params: search ? { search } : {},
      timeout: 3500,
    });
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      if (!search) {
        clientCache.districtsByState.set(sCode, res.data.data);
      }
      return res.data.data;
    }
  } catch (error) {
    console.warn(
      `LGD Districts API failed for stateCode=${sCode}, using official fallback:`,
      error.message
    );
  }

  // Fallback: Bundled official districts
  const rawLower = rawInput.toLowerCase();
  let list = fallbackDistricts.filter(
    (d) =>
      String(d.stateCode).trim() === sCode ||
      String(d.stateCode).trim() === rawInput ||
      (d.stateName && d.stateName.toLowerCase() === rawLower)
  );
  if (search) {
    const q = search.trim().toLowerCase();
    list = list.filter((d) => d.name.toLowerCase().includes(q));
  }
  if (!search && list.length > 0) {
    clientCache.districtsByState.set(sCode, list);
  }
  return list;
};

/**
 * 3. Fetch Sub-districts (Talukas / Tehsils) for a given District LGD code or name
 */
export const getLgdSubdistricts = async (districtCode, { search = "", stateCode = "" } = {}) => {
  if (!districtCode) return [];
  const rawInput = String(districtCode).trim();
  const dCode = resolveDistrictCode(rawInput, stateCode);

  if (!search && clientCache.subdistrictsByDistrict.has(dCode)) {
    return clientCache.subdistrictsByDistrict.get(dCode);
  }

  try {
    const res = await axios.get(`${API_BASE}/location/lgd/subdistricts/${encodeURIComponent(dCode)}`, {
      params: search ? { search } : {},
      timeout: 3500,
    });
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      if (!search) {
        clientCache.subdistrictsByDistrict.set(dCode, res.data.data);
      }
      return res.data.data;
    }
  } catch (error) {
    console.warn(
      `LGD Subdistricts API failed for districtCode=${dCode}, using official fallback:`,
      error.message
    );
  }

  // Fallback: Bundled official subdistricts
  const rawLower = rawInput.toLowerCase();
  let list = fallbackSubdistricts.filter(
    (s) =>
      String(s.districtCode).trim() === dCode ||
      String(s.districtCode).trim() === rawInput ||
      (s.districtName && s.districtName.toLowerCase() === rawLower)
  );
  if (search) {
    const q = search.trim().toLowerCase();
    list = list.filter((s) => s.name.toLowerCase().includes(q));
  }
  if (!search && list.length > 0) {
    clientCache.subdistrictsByDistrict.set(dCode, list);
  }
  return list;
};

/**
 * 4. Fetch Development Blocks for a given District LGD code
 */
export const getLgdBlocks = async (districtCode, { search = "" } = {}) => {
  if (!districtCode) return [];
  const dCode = String(districtCode).trim();

  if (!search && clientCache.blocksByDistrict.has(dCode)) {
    return clientCache.blocksByDistrict.get(dCode);
  }

  try {
    const res = await axios.get(`${API_BASE}/location/lgd/blocks/${encodeURIComponent(dCode)}`, {
      params: search ? { search } : {},
      timeout: 3500,
    });
    if (res.data?.success && Array.isArray(res.data.data)) {
      if (!search) {
        clientCache.blocksByDistrict.set(dCode, res.data.data);
      }
      return res.data.data;
    }
  } catch (error) {
    console.warn(`LGD Blocks API call failed for districtCode=${dCode}:`, error.message);
  }

  return [];
};

/**
 * 5. Fetch Villages for a given Sub-district LGD code or name (Paginated & Searchable)
 * Supports both getLgdVillages(options) and getLgdVillages(subdistrictCode, options)
 */
export const getLgdVillages = async (arg1 = {}, arg2 = {}) => {
  let opts = {};
  if (typeof arg1 === "string" || typeof arg1 === "number") {
    opts = {
      subdistrictCode: String(arg1).trim(),
      ...(typeof arg2 === "object" && arg2 !== null ? arg2 : {}),
    };
  } else if (typeof arg1 === "object" && arg1 !== null) {
    opts = arg1;
  }

  const {
    subdistrictCode = "",
    districtCode = "",
    search = "",
    page = 1,
    limit = 1000,
  } = opts;
  const subCode = resolveSubdistrictCode(subdistrictCode, districtCode);
  const distCode = resolveDistrictCode(districtCode);

  try {
    const params = { page, limit };
    if (subCode) params.subdistrictCode = subCode;
    if (distCode) params.districtCode = distCode;
    if (search) params.search = search;

    const res = await axios.get(`${API_BASE}/location/lgd/villages`, {
      params,
      timeout: 5000,
    });
    if (res.data?.success && Array.isArray(res.data.data)) {
      return {
        data: res.data.data,
        villages: res.data.data,
        pagination: res.data.pagination || {
          total: res.data.data.length,
          page,
          limit,
          totalPages: 1,
        },
      };
    }
  } catch (error) {
    console.warn(
      `LGD Villages API call failed for subdistrictCode=${subCode}, using local sample dataset:`,
      error.message
    );
  }

  // Fallback: Local sample villages dataset
  let filtered = fallbackVillages;
  if (subCode) {
    const rawSubLower = String(subdistrictCode || "").toLowerCase();
    filtered = filtered.filter(
      (v) =>
        String(v.subdistrictCode).trim() === subCode ||
        String(v.subdistrictCode).trim() === String(subdistrictCode).trim() ||
        (v.subdistrictName && v.subdistrictName.toLowerCase() === rawSubLower)
    );
  } else if (distCode) {
    const rawDistLower = String(districtCode || "").toLowerCase();
    filtered = filtered.filter(
      (v) =>
        String(v.districtCode).trim() === distCode ||
        String(v.districtCode).trim() === String(districtCode).trim() ||
        (v.districtName && v.districtName.toLowerCase() === rawDistLower)
    );
  }

  if (search) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        (v.nameLocal && v.nameLocal.toLowerCase().includes(q)) ||
        (v.localName && v.localName.toLowerCase().includes(q))
    );
  }

  const offset = (page - 1) * limit;
  const paginated = filtered.slice(offset, offset + limit);

  return {
    data: paginated,
    villages: paginated,
    pagination: {
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit) || 1,
    },
  };
};

/**
 * 6. Global Search Locations across Hierarchy (States, Districts, Sub-districts, Villages)
 */
export const searchLgdLocations = async (query, { level = "all", limit = 20 } = {}) => {
  if (!query || query.trim().length < 2) return [];

  try {
    const res = await axios.get(`${API_BASE}/location/lgd/search`, {
      params: { q: query.trim(), query: query.trim(), level, limit },
      timeout: 4000,
    });
    if (res.data?.success && res.data.data) {
      const d = res.data.data;
      if (Array.isArray(d)) return d;
      const combined = [
        ...(d.villages || []),
        ...(d.subdistricts || []),
        ...(d.districts || []),
        ...(d.states || []),
      ];
      if (combined.length > 0) return combined.slice(0, limit);
    }
  } catch (error) {
    console.warn("LGD Global Search API failed, using bundled dataset search:", error.message);
  }

  // Client-side fallback search
  const q = query.trim().toLowerCase();
  const results = [];

  // Search villages
  if (level === "all" || level === "village") {
    fallbackVillages.forEach((v) => {
      if (
        v.name.toLowerCase().includes(q) ||
        (v.nameLocal && v.nameLocal.toLowerCase().includes(q))
      ) {
        results.push({
          level: "village",
          name: v.name,
          code: v.villageCode,
          villageName: v.name,
          villageCode: v.villageCode,
          subdistrictName: v.subdistrictName,
          subdistrictCode: v.subdistrictCode,
          districtName: v.districtName,
          districtCode: v.districtCode,
          stateName: v.stateName,
          stateCode: v.stateCode,
          displayName: `${v.name}, ${v.subdistrictName}, ${v.districtName}, ${v.stateName}`,
        });
      }
    });
  }

  // Search subdistricts
  if (level === "all" || level === "subdistrict") {
    fallbackSubdistricts.forEach((sd) => {
      if (
        sd.name.toLowerCase().includes(q) ||
        (sd.nameLocal && sd.nameLocal.toLowerCase().includes(q))
      ) {
        results.push({
          level: "subdistrict",
          name: sd.name,
          code: sd.subdistrictCode,
          subdistrictName: sd.name,
          subdistrictCode: sd.subdistrictCode,
          districtName: sd.districtName,
          districtCode: sd.districtCode,
          stateName: sd.stateName,
          stateCode: sd.stateCode,
          displayName: `${sd.name} (Taluka), ${sd.districtName}, ${sd.stateName}`,
        });
      }
    });
  }

  // Search districts
  if (level === "all" || level === "district") {
    fallbackDistricts.forEach((d) => {
      if (d.name.toLowerCase().includes(q)) {
        results.push({
          level: "district",
          name: d.name,
          code: d.districtCode,
          districtName: d.name,
          districtCode: d.districtCode,
          stateName: d.stateName,
          stateCode: d.stateCode,
          displayName: `${d.name}, ${d.stateName}`,
        });
      }
    });
  }

  // Search states
  if (level === "all" || level === "state") {
    fallbackStates.forEach((s) => {
      if (s.name.toLowerCase().includes(q)) {
        results.push({
          level: "state",
          name: s.name,
          code: s.code,
          stateName: s.name,
          stateCode: s.code,
          displayName: `${s.name} (${s.type})`,
        });
      }
    });
  }

  return results.slice(0, limit);
};

/**
 * 7. Get Location Details by Official LGD Code
 */
export const getLgdLocationDetails = async (code, level = null) => {
  if (!code) return null;
  const cleanCode = String(code).trim();

  try {
    const params = {};
    if (level) params.level = level;

    const res = await axios.get(`${API_BASE}/location/lgd/details/${encodeURIComponent(cleanCode)}`, {
      params,
      timeout: 3500,
    });
    if (res.data?.success && res.data.data) {
      return res.data.data;
    }
  } catch (error) {
    console.warn(`LGD Details API failed for code=${cleanCode}:`, error.message);
  }

  return null;
};

/**
 * 8. Validate Administrative Hierarchy
 */
export const validateLgdHierarchy = async (hierarchyObj) => {
  try {
    const res = await axios.post(`${API_BASE}/location/lgd/validate`, hierarchyObj, {
      timeout: 3500,
    });
    return res.data;
  } catch (error) {
    return {
      success: false,
      valid: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

/**
 * 9. Reverse geocode GPS coordinates to 4-Tier LGD hierarchy
 */
export const reverseGeocodeToLgd = async (latitude, longitude) => {
  let d = null;
  try {
    const res = await axios.get(
      `${API_BASE}/location/reverse-geocode?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`,
      { timeout: 8000 }
    );
    if (res.data?.success && res.data.data) {
      d = res.data.data;
    }
  } catch {}

  if (!d) {
    try {
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&zoom=14&addressdetails=1`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (nomRes.ok) {
        const n = await nomRes.json();
        const addr = n?.address || {};
        if (addr.state || addr.state_district || addr.county || addr.village) {
          d = {
            state: addr.state || "",
            district: addr.state_district || addr.district || "",
            subdistrict: addr.county || addr.subdistrict || "",
            city: addr.city || addr.town || addr.village || addr.state_district || "",
            area: addr.suburb || addr.neighbourhood || addr.village || addr.town || "",
            village: addr.village || addr.town || addr.suburb || addr.hamlet || "",
            pincode: /^\d{6}$/.test(addr.postcode) ? addr.postcode : "",
          };
        }
      }
    } catch {}
  }

  if (!d) {
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (bdcRes.ok) {
      const b = await bdcRes.json();
      const admins = Array.isArray(b.localityInfo?.administrative)
        ? b.localityInfo.administrative
        : [];
      const adminDist = admins.find(
        (a) => a.adminLevel === 5 || /\bdistrict\b/i.test(a.name || "")
      );
      const adminSub = admins.find(
        (a) =>
          (a.adminLevel === 6 && /\b(taluka|tehsil|block|mandal)\b/i.test(a.name || "")) ||
          /\b(taluka|tehsil)\b/i.test(a.name || "")
      );
      d = {
        state: b.principalSubdivision || "",
        district: adminDist?.name || b.city || b.locality || "",
        subdistrict: adminSub?.name || "",
        city: b.city || b.locality || "",
        area: b.locality || "",
        village: b.locality || "",
        pincode: /^\d{6}$/.test(b.postcode) ? b.postcode : "",
      };
    }
  }

  if (!d) {
    throw new Error("Failed to resolve location from GPS.");
  }

  const rawStateCode = d.stateCode || resolveStateCode(d.state) || "";
  const stateCode = /^\d+$/.test(String(rawStateCode)) ? String(rawStateCode) : "";
  const stateObj = fallbackStates.find((s) => String(s.stateCode) === stateCode);
  const state = stateObj?.name || d.state || "";

  const rawDistrictCode =
    d.districtCode || resolveDistrictCode(d.district || d.city, stateCode || state) || "";
  const districtCode = /^\d+$/.test(String(rawDistrictCode)) ? String(rawDistrictCode) : "";
  const distObj = fallbackDistricts.find((dt) => String(dt.districtCode) === districtCode);
  const district = distObj?.name || d.district || d.city || "";

  let rawSubdistrictCode = d.subdistrictCode || "";
  if (!rawSubdistrictCode && districtCode) {
    for (const cand of [d.subdistrict, d.area, d.city, d.district]) {
      if (!cand) continue;
      const resolved = resolveSubdistrictCode(cand, districtCode);
      if (/^\d+$/.test(String(resolved))) {
        rawSubdistrictCode = String(resolved);
        break;
      }
    }
  }
  const subdistrictCode = /^\d+$/.test(String(rawSubdistrictCode))
    ? String(rawSubdistrictCode)
    : "";
  const subObj = fallbackSubdistricts.find(
    (sd) => String(sd.subdistrictCode) === subdistrictCode
  );
  const subdistrict = subObj?.name || d.subdistrict || "";

  let village = "";
  let villageCode = "";
  if (d.villageCode && /^\d+$/.test(String(d.villageCode))) {
    village = d.village || "";
    villageCode = String(d.villageCode);
  } else if (subdistrictCode && (d.village || d.area)) {
    const candidate = String(d.village || d.area).trim();
    const candidateLower = candidate.toLowerCase();
    if (
      candidate &&
      candidateLower !== subdistrict.toLowerCase() &&
      candidateLower !== district.toLowerCase()
    ) {
      try {
        const vRes = await getLgdVillages({
          subdistrictCode,
          search: candidate,
          limit: 25,
        });
        const list = vRes?.data || vRes?.villages || [];
        const exact = list.find(
          (v) => v.name && v.name.trim().toLowerCase() === candidateLower
        );
        if (exact) {
          village = exact.name;
          villageCode = String(exact.villageCode || "");
        }
      } catch {}
    }
  }

  return {
    ...d,
    state,
    stateCode,
    district,
    districtCode,
    city: district || d.city || "",
    subdistrict,
    subdistrictCode,
    village,
    villageCode,
  };
};

/**
 * Clear cached LGD items
 */
export const clearClientLgdCache = () => {
  clientCache.states = null;
  clientCache.districtsByState.clear();
  clientCache.subdistrictsByDistrict.clear();
  clientCache.blocksByDistrict.clear();
};

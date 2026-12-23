import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001/api"
).replace(/\/admin$/, "");

const FALLBACK_API_BASE = "https://aniket-thapa.github.io/india-pincode-api";

export const toSlug = (value) => {
  if (!value || typeof value !== "string") return "";
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

/**
 * 1. Fetch all Indian States & Union Territories
 */
export const fetchStatesApi = async () => {
  try {
    const res = await axios.get(`${API_BASE}/location/states`);
    if (res.data?.success && Array.isArray(res.data.data)) {
      return res.data.data;
    }
  } catch (err) {
    console.warn("Backend /location/states failed, attempting direct India Pincode API fallback:", err.message);
  }

  const resp = await fetch(`${FALLBACK_API_BASE}/states.json`);
  if (!resp.ok) throw new Error("Failed to load Indian states");
  const list = await resp.json();
  return Array.isArray(list) ? list : [];
};

/**
 * 2. Fetch Cities / Districts for a State
 */
export const fetchDistrictsApi = async (stateInput) => {
  const slug = toSlug(stateInput);
  if (!slug) return [];

  try {
    const res = await axios.get(`${API_BASE}/location/states/${encodeURIComponent(slug)}`);
    const list = res.data?.data?.districts || res.data?.districts;
    if (res.data?.success && Array.isArray(list)) {
      return list;
    }
  } catch (err) {
    console.warn("Backend /location/states/:slug failed, attempting direct India Pincode API fallback:", err.message);
  }

  const resp = await fetch(`${FALLBACK_API_BASE}/states/${encodeURIComponent(slug)}.json`);
  if (!resp.ok) throw new Error(`Failed to load districts for state: ${stateInput}`);
  const json = await resp.json();
  return Array.isArray(json.districts) ? json.districts : [];
};

/**
 * 3. Fetch Areas / Post Offices for a City / District
 */
export const fetchOfficesApi = async (stateInput, districtInput) => {
  const stateSlug = toSlug(stateInput);
  const districtSlug = toSlug(districtInput);
  if (!stateSlug || !districtSlug) return [];

  try {
    const res = await axios.get(
      `${API_BASE}/location/districts/${encodeURIComponent(stateSlug)}/${encodeURIComponent(districtSlug)}`
    );
    const offices = res.data?.data?.offices || res.data?.offices;
    if (res.data?.success && Array.isArray(offices)) {
      return offices;
    }
  } catch (err) {
    console.warn("Backend /location/districts failed, attempting direct India Pincode API fallback:", err.message);
  }

  const resp = await fetch(
    `${FALLBACK_API_BASE}/districts/${encodeURIComponent(stateSlug)}/${encodeURIComponent(districtSlug)}.json`
  );
  if (!resp.ok) throw new Error(`Failed to load offices for: ${districtInput}`);
  const json = await resp.json();
  return Array.isArray(json.offices) ? json.offices : [];
};

/**
 * 4. Lookup by 6-digit PIN code
 */
export const lookupPincodeApi = async (pincode) => {
  const cleanPin = String(pincode || "").trim();
  if (!/^\d{6}$/.test(cleanPin)) {
    throw new Error("PIN code must be exactly 6 digits.");
  }

  // 1. Try Official LGD Administrative PIN Resolution
  try {
    const lgdRes = await axios.get(`${API_BASE}/location/lgd/pincode/${cleanPin}`);
    if (lgdRes.data?.success && lgdRes.data.data) {
      return lgdRes.data.data;
    }
  } catch (lgdErr) {
    // Fallback to legacy endpoint if LGD resolution fails
  }

  // 2. Standard location pincode endpoint
  try {
    const res = await axios.get(`${API_BASE}/location/pincode/${cleanPin}`);
    if (res.data?.success && res.data.data) {
      return res.data.data;
    }
  } catch (err) {
    console.warn("Backend /location/pincode failed:", err.message);
  }

  throw new Error(`No administrative location found for PIN code: ${cleanPin}`);
};

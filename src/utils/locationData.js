import fallbackStates from "../data/lgd/states.json";
import fallbackDistricts from "../data/lgd/districts.json";

// Popular metro & commercial hubs for quick 1-tap access
export const POPULAR_CITIES = [
  { name: "Nagpur", state: "Maharashtra", displayName: "Nagpur, Maharashtra", isPopular: true },
  { name: "Mumbai", state: "Maharashtra", displayName: "Mumbai, Maharashtra", isPopular: true },
  { name: "Delhi", state: "Delhi (NCT)", displayName: "Delhi (NCT / NCR)", isUT: true, isPopular: true },
  { name: "Bengaluru", state: "Karnataka", displayName: "Bengaluru, Karnataka", isPopular: true },
  { name: "Hyderabad", state: "Telangana", displayName: "Hyderabad, Telangana", isPopular: true },
  { name: "Pune", state: "Maharashtra", displayName: "Pune, Maharashtra", isPopular: true },
  { name: "Ahmedabad", state: "Gujarat", displayName: "Ahmedabad, Gujarat", isPopular: true },
  { name: "Kolkata", state: "West Bengal", displayName: "Kolkata, West Bengal", isPopular: true },
  { name: "Chennai", state: "Tamil Nadu", displayName: "Chennai, Tamil Nadu", isPopular: true },
  { name: "Jaipur", state: "Rajasthan", displayName: "Jaipur, Rajasthan", isPopular: true },
  { name: "Lucknow", state: "Uttar Pradesh", displayName: "Lucknow, Uttar Pradesh", isPopular: true },
  { name: "Chandigarh", state: "Chandigarh (UT)", displayName: "Chandigarh (UT)", isUT: true, isPopular: true },
  { name: "Indore", state: "Madhya Pradesh", displayName: "Indore, Madhya Pradesh", isPopular: true },
  { name: "Bhopal", state: "Madhya Pradesh", displayName: "Bhopal, Madhya Pradesh", isPopular: true },
  { name: "Surat", state: "Gujarat", displayName: "Surat, Gujarat", isPopular: true },
  { name: "Patna", state: "Bihar", displayName: "Patna, Bihar", isPopular: true },
  { name: "Kochi", state: "Kerala", displayName: "Kochi, Kerala", isPopular: true },
  { name: "Bhubaneswar", state: "Odisha", displayName: "Bhubaneswar, Odisha", isPopular: true },
  { name: "Coimbatore", state: "Tamil Nadu", displayName: "Coimbatore, Tamil Nadu", isPopular: true },
  { name: "Guwahati", state: "Assam", displayName: "Guwahati, Assam", isPopular: true },
];

// Union Territories and Special Regions
export const UNION_TERRITORIES = [
  { name: "Delhi", state: "Delhi", displayName: "Delhi (National Capital Territory)", isUT: true },
  { name: "New Delhi", state: "Delhi", displayName: "New Delhi (Central / Capital Zone)", isUT: true },
  { name: "Chandigarh", state: "Chandigarh", displayName: "Chandigarh (Union Territory)", isUT: true },
  { name: "Puducherry", state: "Puducherry", displayName: "Puducherry (Pondicherry)", isUT: true },
  { name: "Jammu and Kashmir", state: "Jammu & Kashmir", displayName: "Jammu & Kashmir (UT)", isUT: true },
  { name: "Srinagar", state: "Jammu & Kashmir", displayName: "Srinagar, Jammu & Kashmir", isUT: true },
  { name: "Jammu", state: "Jammu & Kashmir", displayName: "Jammu, Jammu & Kashmir", isUT: true },
  { name: "Ladakh", state: "Ladakh", displayName: "Leh & Ladakh (UT)", isUT: true },
  { name: "Daman and Diu", state: "Dadra & Nagar Haveli and Daman & Diu", displayName: "Daman and Diu", isUT: true },
  { name: "Dadra and Nagar Haveli", state: "Dadra & Nagar Haveli and Daman & Diu", displayName: "Dadra and Nagar Haveli (Silvassa)", isUT: true },
  { name: "Andaman and Nicobar Islands", state: "Andaman & Nicobar", displayName: "Port Blair, Andaman & Nicobar", isUT: true },
  { name: "Lakshadweep", state: "Lakshadweep", displayName: "Kavaratti, Lakshadweep", isUT: true },
];

// Known disambiguations and unified entries (BUG-4)
const SPECIAL_DISAMBIGUATIONS = {
  "hubballi": { name: "Hubballi-Dharwad", state: "Karnataka", displayName: "Hubballi-Dharwad, Karnataka" },
  "dharwad": { name: "Hubballi-Dharwad", state: "Karnataka", displayName: "Hubballi-Dharwad, Karnataka" },
  "daman": { name: "Daman and Diu", state: "Daman and Diu", displayName: "Daman and Diu (UT)" },
  "diu": { name: "Daman and Diu", state: "Daman and Diu", displayName: "Daman and Diu (UT)" },
  "aurangabad (maharashtra)": { name: "Aurangabad", state: "Maharashtra", displayName: "Aurangabad (Chhatrapati Sambhajinagar), MH" },
  "aurangabad (bihar)": { name: "Aurangabad", state: "Bihar", displayName: "Aurangabad, Bihar" },
  "bilaspur (chhattisgarh)": { name: "Bilaspur", state: "Chhattisgarh", displayName: "Bilaspur, Chhattisgarh" },
  "bilaspur (himachal pradesh)": { name: "Bilaspur", state: "Himachal Pradesh", displayName: "Bilaspur, Himachal Pradesh" },
  "pratapgarh (uttar pradesh)": { name: "Pratapgarh", state: "Uttar Pradesh", displayName: "Pratapgarh, Uttar Pradesh" },
  "pratapgarh (rajasthan)": { name: "Pratapgarh", state: "Rajasthan", displayName: "Pratapgarh, Rajasthan" },
  "hamirpur (himachal pradesh)": { name: "Hamirpur", state: "Himachal Pradesh", displayName: "Hamirpur, Himachal Pradesh" },
  "hamirpur (uttar pradesh)": { name: "Hamirpur", state: "Uttar Pradesh", displayName: "Hamirpur, Uttar Pradesh" },
};

// Build all cities/districts with full state disambiguation from official LGD
export function buildComprehensiveLocations(backendCities = []) {
  const rawCities = (fallbackDistricts || []).map((d) => ({
    name: d.name,
    pureName: d.name,
    districtCode: d.districtCode,
    stateCode: d.stateCode,
    state: d.stateName,
    displayName: `${d.name}, ${d.stateName}`,
  }));

  // Count occurrences of each city name to detect duplicates
  const nameCounts = {};
  rawCities.forEach((c) => {
    const key = c.name.toLowerCase();
    nameCounts[key] = (nameCounts[key] || 0) + 1;
  });

  // Disambiguate duplicate city names with state labels (BUG-4)
  const disambiguated = rawCities.map((c) => {
    const key = c.name.toLowerCase();
    const isDuplicate = (nameCounts[key] || 0) > 1;
    return {
      name: isDuplicate ? `${c.name} (${c.state})` : c.name,
      pureName: c.name,
      state: c.state,
      displayName: `${c.name}, ${c.state}`,
    };
  });

  // Merge backend cities if available
  const mergedMap = new Map();

  // Add popular cities first
  POPULAR_CITIES.forEach((c) => {
    mergedMap.set(c.displayName.toLowerCase(), c);
  });

  // Add UTs
  UNION_TERRITORIES.forEach((c) => {
    mergedMap.set(c.displayName.toLowerCase(), c);
  });

  // Add disambiguated package cities
  disambiguated.forEach((c) => {
    if (!mergedMap.has(c.displayName.toLowerCase())) {
      mergedMap.set(c.displayName.toLowerCase(), c);
    }
  });

  // Add backend cities if any custom ones exist
  if (Array.isArray(backendCities)) {
    backendCities.forEach((bc) => {
      const bName = typeof bc === "string" ? bc : bc?.name;
      if (bName && bName.trim()) {
        const trimmed = bName.trim();
        const key = trimmed.toLowerCase();
        if (!mergedMap.has(key)) {
          mergedMap.set(key, {
            name: trimmed,
            pureName: trimmed,
            state: bc?.state || "India",
            displayName: bc?.state ? `${trimmed}, ${bc.state}` : trimmed,
          });
        }
      }
    });
  }

  return Array.from(mergedMap.values());
}

// Normalize user query by trimming leading/trailing spaces and collapsing internal spaces (BUG-5, BUG-6)
export function normalizeLocationQuery(query = "") {
  if (!query) return "";
  return query.trim().replace(/\s+/g, " ").toLowerCase();
}

// Filter and search locations with strict fuzzy & substring logic (BUG-1, BUG-5, BUG-6)
export function searchLocations(query, allLocations = []) {
  const q = normalizeLocationQuery(query);
  if (!q) return allLocations;

  return allLocations.filter((loc) => {
    const name = (loc.name || "").toLowerCase();
    const pureName = (loc.pureName || "").toLowerCase();
    const state = (loc.state || "").toLowerCase();
    const display = (loc.displayName || "").toLowerCase();

    // Exact or prefix or substring match
    return (
      name.includes(q) ||
      pureName.includes(q) ||
      state.includes(q) ||
      display.includes(q)
    );
  });
}

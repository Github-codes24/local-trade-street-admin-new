import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  getLgdStates,
  getLgdDistricts,
  getLgdSubdistricts,
  getLgdVillages,
} from '../../../services/lgdLocationService';

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/admin/bannermanagement`;

const getToken = () => localStorage.getItem('token');

// ---- THUNKS ----

export const fetchStates = createAsyncThunk(
  'stateandcity/fetchStates',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${BASE_URL}/getallstate`, {
        headers: { Authorization: `Bearer ${getToken()}` },
        timeout: 4000,
      });
      if (response.data?.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch (err) {
      console.warn("fetchStates API fallback to LGD service:", err.message);
    }
    try {
      const fallback = await getLgdStates();
      return fallback.map((st) => ({
        name: st.name,
        code: st.stateCode || st.code,
        isoCode: st.stateCode || st.code,
      }));
    } catch (err2) {
      return rejectWithValue(err2.message || 'Failed to fetch states');
    }
  }
);

export const fetchCities = createAsyncThunk(
  'stateandcity/fetchCities',
  async (stateParam, { rejectWithValue }) => {
    if (!stateParam) return [];
    try {
      const response = await axios.get(`${BASE_URL}/getallcity`, {
        params: { state: stateParam },
        headers: { Authorization: `Bearer ${getToken()}` },
        timeout: 4000,
      });
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch (err) {
      console.warn("fetchCities API fallback to LGD service:", err.message);
    }
    try {
      const districts = await getLgdDistricts(stateParam);
      return districts.map((d) => ({
        name: d.name,
        code: d.districtCode || d.code,
        districtCode: d.districtCode || d.code,
      }));
    } catch (err2) {
      return rejectWithValue(err2.message || 'Failed to fetch cities/districts');
    }
  }
);

export const fetchSubdistricts = createAsyncThunk(
  'stateandcity/fetchSubdistricts',
  async (districtParam, { rejectWithValue }) => {
    if (!districtParam) return [];
    try {
      const response = await axios.get(`${BASE_URL}/getallsubdistrict`, {
        params: { district: districtParam },
        headers: { Authorization: `Bearer ${getToken()}` },
        timeout: 4000,
      });
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch (err) {
      console.warn("fetchSubdistricts API fallback to LGD service:", err.message);
    }
    try {
      const subs = await getLgdSubdistricts(districtParam);
      return subs.map((sd) => ({
        name: sd.name,
        code: sd.subdistrictCode || sd.code,
        subdistrictCode: sd.subdistrictCode || sd.code,
      }));
    } catch (err2) {
      return rejectWithValue(err2.message || 'Failed to fetch subdistricts/talukas');
    }
  }
);

export const fetchVillages = createAsyncThunk(
  'stateandcity/fetchVillages',
  async (arg, { rejectWithValue }) => {
    const subdistrict = typeof arg === "object" && arg !== null ? arg.subdistrict : arg;
    const search = typeof arg === "object" && arg !== null ? (arg.search || "") : "";
    const limit = typeof arg === "object" && arg !== null ? (arg.limit || 1000) : 1000;
    if (!subdistrict) return [];
    try {
      const response = await axios.get(`${BASE_URL}/getallvillage`, {
        params: { subdistrict, search, limit },
        headers: { Authorization: `Bearer ${getToken()}` },
        timeout: 4000,
      });
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch (err) {
      console.warn("fetchVillages API fallback to LGD service:", err.message);
    }
    try {
      const vRes = await getLgdVillages(subdistrict, { search, limit });
      const list = Array.isArray(vRes) ? vRes : (vRes.villages || vRes.data || []);
      return list.map((v) => ({
        name: v.name,
        code: v.villageCode || v.code,
        villageCode: v.villageCode || v.code,
      }));
    } catch (err2) {
      return rejectWithValue(err2.message || 'Failed to fetch villages');
    }
  }
);

// ---- SLICE ----

const stateAndCitySlice = createSlice({
  name: 'stateandcity',
  initialState: {
    states: [],
    statesLoading: false,
    statesError: null,

    cities: [],
    citiesLoading: false,
    citiesError: null,

    subdistricts: [],
    subdistrictsLoading: false,
    subdistrictsError: null,

    villages: [],
    villagesLoading: false,
    villagesError: null,
  },
  reducers: {
    clearCities(state) {
      state.cities = [];
      state.citiesError = null;
    },
    clearSubdistricts(state) {
      state.subdistricts = [];
      state.subdistrictsError = null;
    },
    clearVillages(state) {
      state.villages = [];
      state.villagesError = null;
    },
  },
  extraReducers: (builder) => {
    // fetchStates
    builder
      .addCase(fetchStates.pending, (state) => {
        state.statesLoading = true;
        state.statesError = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.statesLoading = false;
        state.states = action.payload || [];
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.statesLoading = false;
        state.statesError = action.payload;
      });

    // fetchCities
    builder
      .addCase(fetchCities.pending, (state) => {
        state.citiesLoading = true;
        state.citiesError = null;
        state.cities = [];
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.citiesLoading = false;
        state.cities = action.payload || [];
      })
      .addCase(fetchCities.rejected, (state, action) => {
        state.citiesLoading = false;
        state.citiesError = action.payload;
      });

    // fetchSubdistricts
    builder
      .addCase(fetchSubdistricts.pending, (state) => {
        state.subdistrictsLoading = true;
        state.subdistrictsError = null;
        state.subdistricts = [];
      })
      .addCase(fetchSubdistricts.fulfilled, (state, action) => {
        state.subdistrictsLoading = false;
        state.subdistricts = action.payload || [];
      })
      .addCase(fetchSubdistricts.rejected, (state, action) => {
        state.subdistrictsLoading = false;
        state.subdistrictsError = action.payload;
      });

    // fetchVillages
    builder
      .addCase(fetchVillages.pending, (state) => {
        state.villagesLoading = true;
        state.villagesError = null;
        state.villages = [];
      })
      .addCase(fetchVillages.fulfilled, (state, action) => {
        state.villagesLoading = false;
        state.villages = action.payload || [];
      })
      .addCase(fetchVillages.rejected, (state, action) => {
        state.villagesLoading = false;
        state.villagesError = action.payload;
      });
  },
});

export const { clearCities, clearSubdistricts, clearVillages } = stateAndCitySlice.actions;
export default stateAndCitySlice.reducer;
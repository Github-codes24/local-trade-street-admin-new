import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/admin/faq/answer`;

export const createFaq = createAsyncThunk(
  "faq/createFaq",
  async (faqData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      // Headers configuration
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };

      console.log("Sending Payload to API:", faqData); // DEBUG LOG

      const response = await axios.post(API_URL, faqData, config);
      return response.data;
    } catch (error) {
      console.error("API Error:", error.response?.data); // DEBUG LOG

      // Error handling: backend se jo message aaye wahi return karein
      const errorMessage = error.response?.data?.message || "Failed to add FAQ";
      return rejectWithValue(errorMessage);
    }
  },
);

const faqSlice = createSlice({
  name: "faq",
  initialState: {
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    resetFaqState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createFaq.pending, (state) => {
        state.loading = true;
        state.error = null; // Purana error clear kar dega
      })
      .addCase(createFaq.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createFaq.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false; // Error aane par success false rahe
      });
  },
});

export const { resetFaqState } = faqSlice.actions;
export default faqSlice.reducer;

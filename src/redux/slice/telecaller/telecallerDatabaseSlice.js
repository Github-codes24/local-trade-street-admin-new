import { createSlice } from "@reduxjs/toolkit";

const safeReadArray = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const telecallerDatabaseSlice = createSlice({
  name: "telecallerDatabase",
  initialState: {
    tableData: safeReadArray("telecaller_table_data"),
    tableHeaders: safeReadArray("telecaller_table_headers"),
  },
  reducers: {
    setImportedData: (state, action) => {
      state.tableData = action.payload.tableData;
      state.tableHeaders = action.payload.tableHeaders;
      localStorage.setItem(
        "telecaller_table_data",
        JSON.stringify(action.payload.tableData)
      );
      localStorage.setItem(
        "telecaller_table_headers",
        JSON.stringify(action.payload.tableHeaders)
      );
    },
    clearImportedData: (state) => {
      state.tableData = [];
      state.tableHeaders = [];
      localStorage.removeItem("telecaller_table_data");
      localStorage.removeItem("telecaller_table_headers");
    },
  },
});

export const { setImportedData, clearImportedData } =
  telecallerDatabaseSlice.actions;
export default telecallerDatabaseSlice.reducer;

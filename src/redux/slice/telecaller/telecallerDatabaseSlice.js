import { createSlice } from "@reduxjs/toolkit";

const telecallerDatabaseSlice = createSlice({
  name: "telecallerDatabase",
  initialState: {
    tableData: JSON.parse(localStorage.getItem("telecaller_table_data")) || [],
    tableHeaders: JSON.parse(localStorage.getItem("telecaller_table_headers")) || [],
  },
  reducers: {
    setImportedData: (state, action) => {
      state.tableData = action.payload.tableData;
      state.tableHeaders = action.payload.tableHeaders;
      localStorage.setItem("telecaller_table_data", JSON.stringify(action.payload.tableData));
      localStorage.setItem("telecaller_table_headers", JSON.stringify(action.payload.tableHeaders));
    },
    clearImportedData: (state) => {
      state.tableData = [];
      state.tableHeaders = [];
      localStorage.removeItem("telecaller_table_data");
      localStorage.removeItem("telecaller_table_headers");
    },
  },
});

export const { setImportedData, clearImportedData } = telecallerDatabaseSlice.actions;
export default telecallerDatabaseSlice.reducer;

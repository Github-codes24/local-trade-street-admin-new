import { useState, useRef, useEffect } from "react";
import { Search, Upload, FileSpreadsheet, X, CheckCircle, ChevronLeft, ChevronRight, Eye, Edit } from "lucide-react";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import { setImportedData } from "../../redux/slice/telecaller/telecallerDatabaseSlice";

const TeleCallerDatabase = () => {
  const [search, setSearch] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingRow, setViewingRow] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  // Main table data (after import or from API)
  const dispatch = useDispatch();
  const { tableData, tableHeaders } = useSelector((state) => state.telecallerDatabase);

  // Normalize existing data to ensure "Created Date" is always present
  useEffect(() => {
    if (tableData.length > 0) {
      const hasDateHeader = tableHeaders.includes("Created Date");
      let needsUpdate = !hasDateHeader;

      const todayString = new Date().toLocaleDateString("en-IN");
      const updatedData = tableData.map((row) => {
        if (!row["Created Date"]) {
          needsUpdate = true;
          const existingDateKey = Object.keys(row).find((k) =>
            ["created", "date"].some((p) => k.toLowerCase().includes(p.toLowerCase()))
          );
          return {
            ...row,
            "Created Date": existingDateKey ? row[existingDateKey] : todayString,
          };
        }
        return row;
      });

      if (needsUpdate) {
        const finalHeaders = hasDateHeader ? tableHeaders : [...tableHeaders, "Created Date"];
        dispatch(setImportedData({ tableData: updatedData, tableHeaders: finalHeaders }));
      }
    }
  }, [tableData, tableHeaders, dispatch]);

  // Pagination
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;

  const fileInputRef = useRef(null);

  const parseExcel = (selectedFile) => {
    setLoading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        if (json.length === 0) {
          toast.error("Excel file is empty or unreadable.");
          setLoading(false);
          return;
        }

        setHeaders(Object.keys(json[0]));
        setPreviewData(json);
        setFile(selectedFile);
        setLoading(false);
      } catch {
        toast.error("Failed to parse Excel file.");
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) validateAndParse(selected);
  };

  const validateAndParse = (selected) => {
    const allowed = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowed.includes(selected.type)) {
      toast.error("Only .xlsx or .xls files are allowed.");
      return;
    }
    parseExcel(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndParse(dropped);
  };

  const handleImport = () => {
    if (!file || previewData.length === 0) return;
    setLoading(true);
    setTimeout(() => {
      // Find keys for mobile and email dynamically
      const phonePatterns = ["mobile", "phone", "number", "contact"];
      const emailPatterns = ["email", "mail"];

      const findKey = (obj, patterns) => {
        if (!obj) return null;
        const keys = Object.keys(obj);
        return keys.find((k) =>
          patterns.some((p) => k.toLowerCase().includes(p.toLowerCase()))
        );
      };

      const existingPhoneKey = tableData.length > 0 ? findKey(tableData[0], phonePatterns) : null;
      const existingEmailKey = tableData.length > 0 ? findKey(tableData[0], emailPatterns) : null;

      const newPhoneKey = findKey(previewData[0], phonePatterns);
      const newEmailKey = findKey(previewData[0], emailPatterns);

      const newUniqueRows = [];
      let duplicateCount = 0;

      previewData.forEach((newRow) => {
        const newPhone = newPhoneKey ? String(newRow[newPhoneKey] || "").trim() : "";
        const newEmail = newEmailKey ? String(newRow[newEmailKey] || "").toLowerCase().trim() : "";

        // Check if there is a duplicate in existing tableData
        const isDuplicate = tableData.some((existingRow) => {
          const existingPhone = existingPhoneKey ? String(existingRow[existingPhoneKey] || "").trim() : "";
          const existingEmail = existingEmailKey ? String(existingRow[existingEmailKey] || "").toLowerCase().trim() : "";

          const phoneMatch = newPhone && existingPhone && newPhone === existingPhone;
          const emailMatch = newEmail && existingEmail && newEmail === existingEmail;

          return phoneMatch || emailMatch;
        });

        if (!isDuplicate) {
          newUniqueRows.push(newRow);
        } else {
          duplicateCount++;
        }
      });

      if (newUniqueRows.length === 0) {
        toast.info("All records in this file are duplicates. No new records added.");
        setLoading(false);
        return;
      }

      const todayString = new Date().toLocaleDateString("en-IN");
      const processedNewRows = newUniqueRows.map((row) => {
        const existingDateKey = Object.keys(row).find((k) =>
          ["created", "date"].some((p) => k.toLowerCase().includes(p.toLowerCase()))
        );
        if (existingDateKey) {
          return {
            ...row,
            "Created Date": row[existingDateKey]
          };
        } else {
          return {
            ...row,
            "Created Date": todayString
          };
        }
      });

      const hasDateHeader = headers.some((h) =>
        ["created", "date"].some((p) => h.toLowerCase().includes(p.toLowerCase()))
      );
      const finalHeaders = hasDateHeader ? headers : [...headers, "Created Date"];
      const mergedHeaders = Array.from(new Set([...tableHeaders, ...finalHeaders]));
      const updatedTableData = [...tableData, ...processedNewRows];

      dispatch(setImportedData({ tableData: updatedTableData, tableHeaders: mergedHeaders }));
      
      setLoading(false);
      setShowUploadModal(false);
      setFile(null);
      setPreviewData([]);
      setHeaders([]);
      setPageIndex(0);

      toast.success(
        `${newUniqueRows.length} new records imported successfully! ${
          duplicateCount > 0 ? `(${duplicateCount} duplicates skipped)` : ""
        }`
      );

      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 1500);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreviewData([]);
    setHeaders([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCloseModal = () => {
    setShowUploadModal(false);
    handleRemoveFile();
  };

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast.info("No data available to export.");
      return;
    }

    setExporting(true);

    setTimeout(() => {
      try {
        const mappedData = filteredData.map((row) => {
          const findVal = (patterns) => {
            const matchKey = Object.keys(row).find((k) =>
              patterns.some((p) => k.toLowerCase().includes(p.toLowerCase()))
            );
            return matchKey ? row[matchKey] : "—";
          };

          return {
            "Name": findVal(["name"]),
            "Mobile Number": findVal(["mobile", "phone", "number", "contact"]),
            "Email": findVal(["email", "mail"]),
            "City": findVal(["city", "town"]),
            "State": findVal(["state", "region"]),
            "Status": findVal(["status"]),
            "Assigned To": findVal(["assigned", "assignee"]),
            "Created Date": findVal(["created", "date"]),
          };
        });

        const worksheet = XLSX.utils.json_to_sheet(mappedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Telecaller Database");

        XLSX.writeFile(workbook, "Telecaller_Database.xlsx");
        toast.success("Excel exported successfully!");
      } catch {
        toast.error("Failed to export Excel file.");
      } finally {
        setExporting(false);
      }
    }, 1000);
  };

  const handleViewRow = (row, globalIndex) => {
    setViewingRow({ data: row, index: globalIndex });
    setShowViewModal(true);
  };

  const handleEditRow = (row, globalIndex) => {
    setEditingRow({ data: { ...row }, index: globalIndex });
    setShowEditModal(true);
  };

  const handleSaveChanges = () => {
    // Find keys for mobile and email dynamically
    const phonePatterns = ["mobile", "phone", "number", "contact"];
    const emailPatterns = ["email", "mail"];

    const findKey = (obj, patterns) => {
      if (!obj) return null;
      const keys = Object.keys(obj);
      return keys.find((k) =>
        patterns.some((p) => k.toLowerCase().includes(p.toLowerCase()))
      );
    };

    const phoneKey = findKey(editingRow.data, phonePatterns);
    const emailKey = findKey(editingRow.data, emailPatterns);

    const editedPhone = phoneKey ? String(editingRow.data[phoneKey] || "").trim() : "";
    const editedEmail = emailKey ? String(editingRow.data[emailKey] || "").toLowerCase().trim() : "";

    // Check duplicate check excluding current row index
    const isDuplicate = tableData.some((row, idx) => {
      if (idx === editingRow.index) return false;

      const rowPhone = phoneKey ? String(row[phoneKey] || "").trim() : "";
      const rowEmail = emailKey ? String(row[emailKey] || "").toLowerCase().trim() : "";

      const phoneMatch = editedPhone && rowPhone && editedPhone === rowPhone;
      const emailMatch = editedEmail && rowEmail && editedEmail === rowEmail;

      return phoneMatch || emailMatch;
    });

    if (isDuplicate) {
      toast.error("A record with this Mobile Number or Email already exists in the database.");
      return;
    }

    // Clone and update array
    const updatedTableData = [...tableData];
    updatedTableData[editingRow.index] = editingRow.data;

    dispatch(setImportedData({ tableData: updatedTableData, tableHeaders }));
    setShowEditModal(false);
    toast.success("Record updated successfully!");
  };

  // Filtered + paginated main table
  const filteredData = tableData.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  const totalPages = Math.max(Math.ceil(filteredData.length / pageSize), 1);
  const paginatedData = filteredData.slice(
    pageIndex * pageSize,
    (pageIndex + 1) * pageSize
  );

  return (
    <div className="bg-white p-6 rounded-lg">

      <h1 className="text-2xl font-bold">Telecaller Database</h1>
      <hr className="border-gray-300 mt-4 py-2" />

      {/* Top Bar */}
      <div className="flex justify-between mb-4">
        <div className="flex items-center border border-[#D3D3D3] rounded-lg px-4 bg-[#F7F8F9] w-72 h-11">
          <Search size={18} className="text-[#666666] mr-2" />
          <input
            type="text"
            placeholder="Search "
            className="bg-transparent outline-none text-sm text-[#666666] w-full"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPageIndex(0); }}
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            disabled={exporting || tableData.length === 0}
            className={`flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm select-none
              ${tableData.length === 0
                ? "bg-green-400 cursor-not-allowed opacity-60"
                : "bg-green-600 hover:bg-green-700 cursor-pointer active:scale-95"
              }`}
          >
            <FileSpreadsheet size={16} />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-[#16A34A] hover:bg-green-700 active:scale-95 transition-all cursor-pointer text-white text-sm font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm"
          >
            <Upload size={16} />
            Add Excel
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto border border-gray-100 rounded-2xl relative min-h-[400px]">
        <table className="w-full border-collapse">
          <thead className="bg-[#F1F2F4]">
            <tr>
              <th className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                Sr.No.
              </th>
              {tableHeaders.length > 0 ? (
                tableHeaders.map((h) => (
                  <th
                    key={h}
                    className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))
              ) : (
                // Default placeholder headers when no data
                ["Name", "Mobile Number", "Email Address", "City"].map((h) => (
                  <th
                    key={h}
                    className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={(tableHeaders.length || 4) + 1}
                  className="py-24 text-center"
                >
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    <FileSpreadsheet size={48} className="text-gray-200" />
                    <p className="text-sm font-medium">No data available</p>
                    
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={idx}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  <td className="p-3 text-sm text-center text-gray-700">
                    {pageIndex * pageSize + idx + 1}
                  </td>
                  {tableHeaders.map((h) => (
                    <td
                      key={h}
                      className="p-3 text-sm text-center text-gray-700 whitespace-nowrap"
                    >
                      {row[h] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4 text-sm">
        <p className="text-[#EA740C] font-semibold">
          Showing{" "}
          {filteredData.length > 0 ? pageIndex * pageSize + 1 : 0} to{" "}
          {Math.min((pageIndex + 1) * pageSize, filteredData.length)} of{" "}
          {filteredData.length} Entries
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPageIndex((p) => Math.max(p - 1, 0))}
            disabled={pageIndex === 0}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPageIndex(i)}
              className={`w-10 h-10 rounded-full text-sm font-semibold transition-all ${
                pageIndex === i
                  ? "bg-[#1D2144] text-white shadow-lg"
                  : "text-gray-600 hover:bg-gray-100 border border-transparent"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setPageIndex((p) => Math.min(p + 1, totalPages - 1))}
            disabled={pageIndex >= totalPages - 1}
            className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Import Excel File</h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">
              {/* Upload Area — shown when no file selected */}
              {!file && (
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-all min-h-[280px]
                    ${isDragging
                      ? "border-[#16A34A] bg-green-50"
                      : "border-gray-300 bg-[#F7F8F9] hover:border-[#16A34A] hover:bg-green-50"
                    }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                    <FileSpreadsheet size={40} className="text-[#16A34A]" />
                  </div>
                  <div className="text-center">
                    <p className="text-gray-800 font-semibold text-base">
                      Drag & Drop your Excel file here
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      or click to browse — supports{" "}
                      <span className="font-medium">.xlsx</span> and{" "}
                      <span className="font-medium">.xls</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-[#16A34A] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                    <Upload size={16} />
                    Browse File
                  </div>
                  <p className="text-xs text-gray-400">Max file size: 10MB</p>
                </div>
              )}

              {/* Parsing spinner */}
              {loading && !file && (
                <div className="flex justify-center items-center py-10">
                  <div className="w-8 h-8 border-4 border-[#16A34A] border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {/* File selected — preview */}
              {file && (
                <div>
                  {/* File info strip */}
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-4">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet size={22} className="text-[#16A34A]" />
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {previewData.length} rows · {headers.length} columns ·{" "}
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveFile}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Import loading */}
                  {loading ? (
                    <div className="flex justify-center items-center py-8">
                      <div className="w-8 h-8 border-4 border-[#16A34A] border-t-transparent rounded-full animate-spin" />
                      <span className="ml-3 text-sm text-gray-500 font-medium">
                        Importing data...
                      </span>
                    </div>
                  ) : (
                    /* Preview table inside modal */
                    <div className="overflow-x-auto border border-gray-100 rounded-2xl max-h-[280px] overflow-y-auto">
                      <table className="w-full border-collapse">
                        <thead className="bg-[#F1F2F4] sticky top-0">
                          <tr>
                            <th className="p-3 text-center text-sm font-semibold text-gray-900 whitespace-nowrap">
                              Sr.No.
                            </th>
                            {headers.map((h) => (
                              <th
                                key={h}
                                className="p-3 text-center text-sm font-semibold text-gray-900 whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.map((row, idx) => (
                            <tr
                              key={idx}
                              className="border-t border-gray-200 hover:bg-gray-50"
                            >
                              <td className="p-3 text-sm text-center text-gray-700">
                                {idx + 1}
                              </td>
                              {headers.map((h) => (
                                <td
                                  key={h}
                                  className="p-3 text-sm text-center text-gray-700 whitespace-nowrap"
                                >
                                  {row[h] ?? "—"}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {file && !loading && (
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
                <button
                  onClick={handleCloseModal}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImport}
                  className="px-5 py-2 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-green-700 transition-all"
                >
                  Import Data
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && viewingRow && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Record Details</h2>
                <p className="text-xs text-gray-500 mt-0.5">Row #{viewingRow.index + 1}</p>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tableHeaders.map((h) => (
                  <div key={h} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</span>
                    <span className="block text-sm font-medium text-gray-800 mt-1 whitespace-pre-wrap">{viewingRow.data[h] ?? "—"}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowViewModal(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingRow && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Edit Record</h2>
                <p className="text-xs text-gray-500 mt-0.5">Modifying row #{editingRow.index + 1}</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tableHeaders.map((h) => (
                  <div key={h} className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</label>
                    <input
                      type="text"
                      className="border border-[#D3D3D3] rounded-xl px-4 py-2.5 bg-[#F7F8F9] outline-none text-sm text-gray-700 focus:border-green-600 transition-all focus:bg-white"
                      value={editingRow.data[h] ?? ""}
                      onChange={(e) => {
                        const updatedData = { ...editingRow.data, [h]: e.target.value };
                        setEditingRow({ ...editingRow, data: updatedData });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                className="bg-[#16A34A] hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer active:scale-95 shadow-md shadow-green-600/20"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeleCallerDatabase;
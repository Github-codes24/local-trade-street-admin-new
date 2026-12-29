// import { useState, useMemo, useEffect, useRef } from "react";
// import {
//   useReactTable,
//   getCoreRowModel,
//   flexRender,
// } from "@tanstack/react-table";
// import {
//   Eye,
//   Edit,
//   Search,
//   ChevronLeft,
//   ChevronRight,
//   Plus,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   fetchVendors,
//   toggleVendorStatus,
//   clearToggleError,
// } from "../../redux/slice/vendor/getVendorSlice";
// import LoaderSpinner from "../../components/common/LoaderSpinner";

// function useDebounce(value, delay = 400) {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delay);
//     return () => clearTimeout(timer);
//   }, [value, delay]);
//   return debounced;
// }

// function StatusCell({ vendorId, status, isToggling, onStatusChange }) {
//   const [open, setOpen] = useState(false);
//   const ref = useRef(null);

//   useEffect(() => {
//     if (!open) return;
//     const handler = (e) => {
//       if (ref.current && !ref.current.contains(e.target)) setOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, [open]);

//   if (isToggling) {
//     return (
//       <div className="flex items-center justify-center">
//         <svg
//           className="animate-spin h-4 w-4 text-[#E8431A]"
//           xmlns="http://www.w3.org/2000/svg"
//           fill="none"
//           viewBox="0 0 24 24"
//         >
//           <circle
//             className="opacity-25"
//             cx="12"
//             cy="12"
//             r="10"
//             stroke="currentColor"
//             strokeWidth="4"
//           />
//           <path
//             className="opacity-75"
//             fill="currentColor"
//             d="M4 12a8 8 0 018-8v8z"
//           />
//         </svg>
//       </div>
//     );
//   }

//   const badgeClass =
//     status === "verified"
//       ? "text-green-600 bg-green-50 border-green-200"
//       : status === "rejected"
//         ? "text-red-500 bg-red-50 border-red-200"
//         : "text-yellow-600 bg-yellow-50 border-yellow-200";

//   const label =
//     status === "verified"
//       ? "Verified"
//       : status === "rejected"
//         ? "Rejected"
//         : "Pending";

//   return (
//     <div className="flex items-center justify-center relative" ref={ref}>
//       <button
//         onClick={() => setOpen((o) => !o)}
//         className={`text-xs font-semibold px-3 py-1 rounded-lg border cursor-pointer transition-colors hover:opacity-80 ${badgeClass}`}
//       >
//         {label} ▾
//       </button>

//       {open && (
//         <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-[120px]">
//           {["verified", "rejected"].map((opt) => (
//             <button
//               key={opt}
//               onClick={() => {
//                 setOpen(false);
//                 if (opt !== status) onStatusChange(vendorId, opt);
//               }}
//               className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors hover:bg-gray-50 ${
//                 opt === status ? "opacity-40 cursor-default" : "cursor-pointer"
//               } ${opt === "verified" ? "text-green-600" : "text-red-500"}`}
//             >
//               {opt === "verified" ? "✓ Verified" : "✕ Rejected"}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default function VendorManagement() {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const {
//     vendors,
//     loading,
//     pagination: apiPagination,
//     toggleLoading,
//     toggleError,
//   } = useSelector((state) => state.vendorList);

//   const [searchInput, setSearchInput] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const pageSize = 10;

//   const debouncedSearch = useDebounce(searchInput, 400);
//   const prevSearchRef = useRef(debouncedSearch);

//   useEffect(() => {
//     if (!toggleError) return;
//     const t = setTimeout(() => dispatch(clearToggleError()), 4000);
//     return () => clearTimeout(t);
//   }, [toggleError, dispatch]);

//   useEffect(() => {
//     let pageToFetch = currentPage;
//     if (prevSearchRef.current !== debouncedSearch) {
//       pageToFetch = 1;
//       prevSearchRef.current = debouncedSearch;
//       setCurrentPage(1);
//     }
//     dispatch(
//       fetchVendors({
//         page: pageToFetch,
//         limit: pageSize,
//         search: debouncedSearch,
//       }),
//     );
//   }, [dispatch, currentPage, debouncedSearch]);

//   useEffect(() => {
//     if (!loading && vendors.length === 0 && currentPage > 1) {
//       setCurrentPage((prev) => prev - 1);
//     }
//   }, [vendors, loading, currentPage]);

//   const actualPage = apiPagination?.currentPage ?? currentPage;

//   const tableData = useMemo(
//     () =>
//       vendors.map((v, index) => ({
//         id: (actualPage - 1) * pageSize + index + 1,
//         _id: v._id,
//         name: v.name,
//         business: v.companyName,
//         phone: v.phone,
//         address: v.addressInfo?.officeAddress || "—",
//         status: v.verificationStatus,
//       })),
//     [vendors, actualPage],
//   );

//   const handleStatusChange = (vendorId, newStatus) => {
//     dispatch(toggleVendorStatus({ vendorId, status: newStatus }));
//   };

//   const columns = useMemo(
//     () => [
//       {
//         accessorKey: "id",
//         header: "Sr. No.",
//         cell: (info) => (
//           <div className="text-center text-sm">{info.getValue()}</div>
//         ),
//       },
//       {
//         accessorKey: "name",
//         header: "Name",
//         cell: (info) => (
//           <div className="text-center text-sm">{info.getValue()}</div>
//         ),
//       },
//       {
//         accessorKey: "business",
//         header: "Business Name",
//         cell: (info) => (
//           <div className="text-center text-sm">{info.getValue()}</div>
//         ),
//       },
//       {
//         accessorKey: "phone",
//         header: "Phone Number",
//         cell: (info) => (
//           <div className="text-center text-sm">{info.getValue()}</div>
//         ),
//       },
//       {
//         accessorKey: "address",
//         header: "Address",
//         cell: (info) => (
//           <div className="text-center text-sm">{info.getValue()}</div>
//         ),
//       },
//       {
//         accessorKey: "status",
//         header: "Account Status",
//         cell: ({ row }) => (
//           <StatusCell
//             vendorId={row.original._id}
//             status={row.original.status}
//             isToggling={!!toggleLoading?.[row.original._id]}
//             onStatusChange={handleStatusChange}
//           />
//         ),
//       },
//       {
//         id: "actions",
//         header: "Action",
//         cell: ({ row }) => (
//           <div className="flex items-center justify-center gap-1">
//             <button
//               onClick={() => navigate(`/vendor/${row.original._id}`)}
//               className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#007AFF] transition-all"
//             >
//               <Eye size={20} />
//             </button>
//             <button
//               onClick={() => navigate(`/vendor/${row.original._id}/edit`)}
//               className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#00CFFF] transition-all"
//             >
//               <Edit size={18} />
//             </button>
//           </div>
//         ),
//       },
//     ],
//     [navigate, toggleLoading],
//   );

//   const table = useReactTable({
//     data: tableData,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//     manualPagination: true,
//     manualFiltering: true,
//   });

//   const totalPages = apiPagination?.totalPages || 1;
//   const totalEntries = apiPagination?.total || 0;
//   const showingFrom = totalEntries === 0 ? 0 : (actualPage - 1) * pageSize + 1;
//   const showingTo = Math.min(actualPage * pageSize, totalEntries);

//   const pageNumbers = useMemo(() => {
//     if (totalPages <= 7)
//       return Array.from({ length: totalPages }, (_, i) => i + 1);
//     const pages = new Set([1, totalPages, currentPage]);
//     for (let i = currentPage - 1; i <= currentPage + 1; i++) {
//       if (i > 0 && i <= totalPages) pages.add(i);
//     }
//     return [...pages].sort((a, b) => a - b);
//   }, [totalPages, currentPage]);

//   return (
//     <div className="min-h-screen bg-white p-6 rounded-lg font-sans">
//       <div className="w-full mx-auto">
//         <h1 className="text-2xl font-bold text-gray-900">Vendor Management</h1>
//         <hr className="border-gray-200 mt-2 mb-6" />

//         <div className="flex items-center justify-between mb-6">
//           <div className="relative">
//             <Search
//               size={18}
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E8431A]"
//             />
//             <input
//               type="text"
//               placeholder="Search Vendor"
//               value={searchInput}
//               onChange={(e) => setSearchInput(e.target.value)}
//               className="pl-10 h-11 pr-4 bg-gray-50 border border-gray-300 rounded-lg text-sm w-72 focus:outline-none focus:ring-1 focus:ring-orange-200 text-gray-700"
//             />
//           </div>
//           <button
//             onClick={() => navigate("/addvendor")}
//             className="flex items-center cursor-pointer gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm"
//           >
//             <Plus size={16} />
//             Add Vendor
//           </button>
//         </div>

//         {/* ✅ Fixed: min-h-[450px] flex flex-col added */}
//         <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm min-h-[450px] flex flex-col">
//           <div className="overflow-x-auto flex-1">
//             <table className="w-full">
//               <thead>
//                 {table.getHeaderGroups().map((hg) => (
//                   <tr key={hg.id} className="bg-gray-100">
//                     {hg.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         className="p-4 text-center text-sm font-semibold text-gray-900"
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext(),
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>
//               <tbody className="divide-y divide-gray-100">
//                 {loading ? (
//                   <tr>
//                     {/* ✅ Fixed: py-20 text-center */}
//                     <td colSpan={columns.length} className="py-20 text-center">
//                       <LoaderSpinner />
//                     </td>
//                   </tr>
//                 ) : tableData.length > 0 ? (
//                   table.getRowModel().rows.map((row) => (
//                     <tr
//                       key={row.id}
//                       className="hover:bg-gray-50 transition-colors"
//                     >
//                       {row.getVisibleCells().map((cell) => (
//                         <td key={cell.id} className="px-5 py-4">
//                           {flexRender(
//                             cell.column.columnDef.cell,
//                             cell.getContext(),
//                           )}
//                         </td>
//                       ))}
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="text-center py-20 text-gray-400"
//                     >
//                       <Search size={48} className="mx-auto mb-2 opacity-20" />
//                       <p className="text-lg font-medium">No vendors found</p>
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {!loading && totalEntries > 0 && (
//           <div className="mt-6 flex justify-between items-center">
//             <p className="text-[#E8431A] text-sm font-medium">
//               Showing {showingFrom} to {showingTo} of {totalEntries} Entries
//             </p>

//             <div className="flex items-center gap-2">
//               <button
//                 onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
//                 disabled={currentPage === 1}
//                 className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
//               >
//                 <ChevronLeft size={20} />
//               </button>

//               {pageNumbers.map((page, idx) => {
//                 const prevPage = pageNumbers[idx - 1];
//                 const showEllipsis = prevPage && page - prevPage > 1;
//                 return (
//                   <div key={page} className="flex items-center gap-2">
//                     {showEllipsis && (
//                       <span className="text-gray-400 text-xs">...</span>
//                     )}
//                     <button
//                       onClick={() => setCurrentPage(page)}
//                       className={`w-10 h-10 rounded-full text-sm font-bold transition-all ${
//                         currentPage === page
//                           ? "bg-[#E8431A] text-white shadow-md"
//                           : "text-gray-500 border border-gray-300 hover:bg-gray-50"
//                       }`}
//                     >
//                       {page}
//                     </button>
//                   </div>
//                 );
//               })}

//               <button
//                 onClick={() =>
//                   setCurrentPage((p) => Math.min(p + 1, totalPages))
//                 }
//                 disabled={currentPage === totalPages}
//                 className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
//               >
//                 <ChevronRight size={20} />
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { getLgdStates, getLgdDistricts } from "../../services/lgdLocationService";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Eye,
  Edit,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  FileDown,
  X,
  ChevronDown,
  Upload,
  AlertCircle,
  Trash2,
  CheckSquare,
  CreditCard,
  History,
  Star,
  Power,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import { toggleVendorTopRating } from "../../services/vendorService";
import {
  fetchVendors,
  toggleVendorStatus,
  toggleVendorActiveStatus,
  toggleVendorListingStatus,
  clearToggleError,
  deleteVendor,
  fetchVendorPlanHistory,
  clearPlanHistory,
} from "../../redux/slice/vendor/getVendorSlice";
import ConfirmModal from "../../components/common/ConfirmModal";
import VendorPlanHistoryModal from "./VendorPlanHistoryModal";
import {
  fetchCategories,
  fetchSubCategories,
  clearSubCategories,
} from "../../redux/slice/categoryandsubcategory/getBothSlice";
import {
  previewVendorExcel,
  confirmVendorImport,
  resetUploadState,
} from "../../redux/slice/vendor/uploadVendorSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import ServiceMultiSelect from "../../components/common/ServiceMultiSelect";

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function StatusCell({ vendorId, status, isToggling, onStatusChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  if (!status) return <span className="text-xs text-slate-500">—</span>;

  if (isToggling) {
    return (
      <div className="flex items-center justify-center">
        <svg
          className="animate-spin h-4 w-4 text-[#E8431A]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8z"
          />
        </svg>
      </div>
    );
  }

  const badgeClass =
    status === "verified"
      ? "text-green-600 bg-green-50 border-green-200"
      : status === "rejected"
        ? "text-red-500 bg-red-50 border-red-200"
        : "text-yellow-600 bg-yellow-50 border-yellow-200";

  const label =
    status === "verified"
      ? "Verified"
      : status === "rejected"
        ? "Rejected"
        : "Pending";

  const isVerified = status === "verified";

  return (
    <div className="flex items-center justify-center relative" ref={ref}>
      <button
        onClick={() => !isVerified && setOpen((o) => !o)}
        disabled={isVerified}
        className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-colors ${isVerified ? "cursor-default opacity-90" : "cursor-pointer hover:opacity-80"
          } ${badgeClass}`}
      >
        {label} {!isVerified && "▾"}
      </button>

      {open && (
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-[120px]">
          {["verified", "rejected"].map((opt) => (
            <button
              key={opt}
              onClick={() => {
                setOpen(false);
                if (opt !== status) onStatusChange(vendorId, opt);
              }}
              className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors hover:bg-gray-50 ${opt === status ? "opacity-40 cursor-default" : "cursor-pointer"
                } ${opt === "verified" ? "text-green-600" : "text-red-500"}`}
            >
              {opt === "verified" ? "✓ Verified" : "✕ Rejected"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function VendorActiveToggle({ vendorId, status, isToggling, onToggle }) {
  const normalizedStatus = String(status || "").toLowerCase();
  const hasStatus = normalizedStatus === "active" || normalizedStatus === "inactive";
  const isActive = normalizedStatus === "active";

  if (!hasStatus) {
    return <span className="text-xs text-slate-500">—</span>;
  }

  const handleClick = (e) => {
    e.stopPropagation();
    if (!isToggling) {
      onToggle(vendorId);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <label
        onClick={handleClick}
        className={`relative inline-flex items-center ${
          isToggling ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        } transition-opacity duration-200`}
        title={isActive ? "Click to deactivate vendor" : "Click to activate vendor"}
      >
        <input
          type="checkbox"
          className="sr-only peer"
          checked={isActive}
          readOnly
        />
        <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all duration-300 peer-checked:bg-green-600"></div>
      </label>
      <span
        className={`text-[10px] font-bold uppercase tracking-wider ${
          isActive ? "text-green-700" : "text-rose-600"
        }`}
      >
        {isActive ? "Active" : "Inactive"}
      </span>
    </div>
  );
}

// ─── Indian States Data ───────────────────────────────────────────────
const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh"
];

const SubCategoryMultiSelect = ({
  options,
  value,
  onChange,
  loading,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const safeOptions = Array.isArray(options) ? options : [];
  const safeValue = Array.isArray(value) ? value : [];

  const allSelected = safeOptions.length > 0 && safeOptions.every((o) => {
    const optionId = o.id || o._id || o.value;
    return safeValue.includes(optionId);
  });

  const toggleSelectAll = () => {
    if (disabled) return;
    if (allSelected) {
      onChange([]);
    } else {
      const allIds = safeOptions.map((o) => o.id || o._id || o.value);
      onChange(allIds);
    }
    setOpen(false);
  };

  const toggle = (id) => {
    if (disabled) return;
    const updated = safeValue.includes(id)
      ? safeValue.filter((v) => v !== id)
      : [...safeValue, id];
    onChange(updated);
  };

  const remove = (id, e) => {
    e.stopPropagation();
    if (disabled) return;
    onChange(safeValue.filter((v) => v !== id));
  };

  const selectedLabels = safeOptions.filter((o) => {
    const optionId = o.id || o._id || o.value;
    return safeValue.includes(optionId);
  });

  return (
    <div ref={ref} className="relative">
      <div
        onClick={() => {
          if (!disabled) setOpen(!open);
        }}
        className={`min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border bg-gray-50 text-sm text-gray-700 outline-none flex flex-wrap gap-1.5 items-center transition-all ${disabled
            ? "opacity-50 cursor-not-allowed bg-gray-100"
            : "cursor-pointer"
          } ${open
            ? "border-green-500 ring-2 ring-green-50 bg-white"
            : "border-gray-200 hover:border-green-300"
          }`}
      >
        {loading ? (
          <span className="text-gray-400 text-sm">
            Loading subcategories...
          </span>
        ) : disabled ? (
          <span className="text-gray-400 text-sm">
            Select category first
          </span>
        ) : selectedLabels.length === 0 ? (
          <span className="text-gray-400 text-sm">Select Sub-Categories</span>
        ) : (
          selectedLabels.map((opt) => {
            const optionId = opt.id || opt._id || opt.value;
            return (
              <span
                key={optionId}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-[#E8431A] border border-green-200"
              >
                {opt.name || opt.label}
                <button
                  type="button"
                  onClick={(e) => remove(optionId, e)}
                  className="hover:text-red-600 ml-1"
                >
                  <X size={10} />
                </button>
              </span>
            );
          })
        )}
        <ChevronDown
          size={14}
          className={`ml-auto text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
          {safeOptions.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">
              No subcategories found
            </p>
          ) : (
            <>
              {/* Select All Option */}
              <div
                onClick={toggleSelectAll}
                className={`flex items-center gap-2.5 px-4 py-2.5 text-sm cursor-pointer transition-colors border-b border-gray-100 ${allSelected
                    ? "bg-green-50/50 text-[#E8431A] font-semibold"
                    : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${allSelected ? "bg-[#E8431A] border-[#E8431A]" : "border-gray-300"}`}
                >
                  {allSelected && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path
                        d="M1 3L3.5 5.5L8 1"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                Select All
              </div>

              {/* Individual Options */}
              {safeOptions.map((opt) => {
                const optionId = opt.id || opt._id || opt.value;
                const isSelected = safeValue.includes(optionId);
                return (
                  <div
                    key={optionId}
                    onClick={() => toggle(optionId)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm cursor-pointer transition-colors ${isSelected
                        ? "bg-green-50 text-[#E8431A] font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${isSelected ? "bg-[#E8431A] border-[#E8431A]" : "border-gray-300"}`}
                    >
                      {isSelected && (
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                          <path
                            d="M1 3L3.5 5.5L8 1"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    {opt.name || opt.label}
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Excel Upload Card ────────────────────────────────────────────────
function ExcelUploadCard({ onClose, onSuccess }) {
  const dispatch = useDispatch();
  const { categories: rawCategories, subCategories: rawSubCategories, catLoading, subLoading } = useSelector(
    (state) => state.categoryboth
  );
  const categories = Array.isArray(rawCategories)
    ? rawCategories.filter((cat) => cat.isActive !== false && cat.isActive !== "inactive" && cat.status !== "inactive" && cat.status !== false)
    : [];
  const subCategories = Array.isArray(rawSubCategories)
    ? rawSubCategories.filter((sub) => sub.isActive !== false && sub.isActive !== "inactive" && sub.status !== "inactive" && sub.status !== false)
    : [];

  const { loading: uploading, confirmLoading, success, previewData, confirmResult, error: uploadError } = useSelector(
    (state) => state.uploadVendor
  );

  const [emailRequirementSource, setEmailRequirementSource] = useState("");
  const [selectedCatId, setSelectedCatId] = useState("");
  const [selectedSubCatIds, setSelectedSubCatIds] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [checking, setChecking] = useState(false);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const categoryDropdownRef = useRef(null);

  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [stateSearch, setStateSearch] = useState("");
  const stateDropdownRef = useRef(null);

  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const cityDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (stateDropdownRef.current && !stateDropdownRef.current.contains(e.target)) {
        setStateDropdownOpen(false);
      }
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
    return () => {
      dispatch(clearSubCategories());
      dispatch(resetUploadState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (selectedCatId) {
      dispatch(fetchSubCategories(selectedCatId));
      setSelectedSubCatIds([]);
    } else {
      dispatch(clearSubCategories());
      setSelectedSubCatIds([]);
    }
  }, [selectedCatId, dispatch]);

  useEffect(() => {
    let isMounted = true;
    if (selectedState) {
      setCitiesLoading(true);
      (async () => {
        try {
          const allStates = await getLgdStates();
          const stateObj = allStates.find(
            (s) => s.name?.toLowerCase() === selectedState.toLowerCase()
          );
          if (stateObj) {
            const stateCodeToUse = stateObj.stateCode || stateObj.code || stateObj.name;
            const districts = await getLgdDistricts(stateCodeToUse);
            if (isMounted) {
              setCities(districts.map((d) => ({ name: d.name })));
            }
          } else {
            if (isMounted) setCities([]);
          }
        } catch {
          if (isMounted) setCities([]);
        } finally {
          if (isMounted) setCitiesLoading(false);
        }
      })();
    } else {
      setCities([]);
    }
    return () => {
      isMounted = false;
    };
  }, [selectedState]);

  // Handle automatic close and refresh on final confirm success
  useEffect(() => {
    if (success && confirmResult) {
      if (onSuccess) onSuccess();
      onClose();
    }
  }, [success, confirmResult, onSuccess, onClose]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setChecking(true);
    setErrorMsg("");
    setFile(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        if (json.length === 0) {
          setErrorMsg("Excel file is empty.");
          setChecking(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
          return;
        }

        const firstRow = json[0];
        const keys = Object.keys(firstRow);

        const phonePatterns = [/phone/i, /mobile/i, /contact/i, /number/i, /ph/i];
        const emailPatterns = [/email/i, /mail/i];

        const phoneKey = keys.find((k) => phonePatterns.some((p) => p.test(k)));
        const emailKey = keys.find((k) => emailPatterns.some((p) => p.test(k)));

        if (!phoneKey && !emailKey) {
          setErrorMsg("Excel must contain at least a Phone or Email column.");
          setChecking(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
          return;
        }

        setFile(selected);
      } catch (err) {
        setErrorMsg(err.message || "Failed to read Excel file.");
        if (fileInputRef.current) fileInputRef.current.value = "";
      } finally {
        setChecking(false);
      }
    };
    reader.readAsArrayBuffer(selected);
  };

  const handleUploadPreview = () => {
    if (!emailRequirementSource) {
      setErrorMsg("Choose the source system before importing service providers.");
      return;
    }
    if (!selectedCatId || selectedSubCatIds.length === 0 || !file) {
      setErrorMsg("Select a category, at least one sub-category, and an Excel file.");
      return;
    }
    setErrorMsg("");
    dispatch(
      previewVendorExcel({
        file,
        serviceCategory: selectedCatId,
        serviceSubcategories: selectedSubCatIds,
        state: selectedState,
        city: selectedCity,
      })
    );
  };

  const handleConfirmImport = () => {
    if (!Array.isArray(previewData?.records)) {
      setErrorMsg("The import preview did not contain valid records.");
      return;
    }
    if (
      emailRequirementSource === "local-trade-street" &&
      previewData.records.some(
        (record) => !String(record.email || record.Email || "").trim()
      )
    ) {
      setErrorMsg("Email is required for every Local Trade Street service provider.");
      return;
    }
    setErrorMsg("");
    dispatch(
      confirmVendorImport({
        category: selectedCatId,
        serviceSubcategories: selectedSubCatIds,
        services: selectedServices,
        state: selectedState,
        city: selectedCity,
        records: previewData.records,
        emailRequirementSource,
      })
    );
  };

  const handleDecline = () => {
    dispatch(resetUploadState());
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClose();
  };

  const isDisabled =
    !emailRequirementSource ||
    !selectedCatId ||
    selectedSubCatIds.length === 0 ||
    !file ||
    uploading ||
    checking;

  if (previewData) {
    const totalRecords = previewData.totalRecords ?? 0;
    const newRecords = previewData.newRecords ?? 0;
    const duplicateRecords = previewData.duplicateRecords ?? 0;
    const invalidRecords = previewData.invalidRecords ?? 0;
    const records = previewData.records || [];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl mx-4 p-6 relative flex flex-col max-h-[85vh]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center text-green-600 font-bold">
                ℹ
              </div>
              <h2 className="text-xl font-bold text-gray-900">Import Review & Preview</h2>
            </div>
          </div>

          {/* Summary stats */}
          {uploadError && (
            <p role="alert" className="mb-3 text-sm font-medium text-red-600">
              {uploadError}
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="mb-3 text-sm font-medium text-red-600">
              {errorMsg}
            </p>
          )}
          <div className="mb-4 p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between flex-wrap gap-2 shrink-0">
            <span className="text-sm font-semibold text-gray-700">
              Total Records: <span className="font-bold text-gray-900">{totalRecords}</span>
            </span>
            <span className="text-sm font-semibold text-green-700">
              New: <span className="font-bold text-green-800">{newRecords}</span>
            </span>
            <span className="text-sm font-semibold text-green-700">
              Duplicate: <span className="font-bold text-green-800">{duplicateRecords}</span>
            </span>
            <span className="text-sm font-semibold text-red-700">
              Invalid: <span className="font-bold text-red-800">{invalidRecords}</span>
            </span>
          </div>

          {/* Preview Table */}
          <div className="overflow-auto border border-gray-200 rounded-xl mb-6 flex-grow max-h-[50vh]">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Sr. No.</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Name</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Business Name</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Category</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Phone Number</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Address</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Created Date</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Account Status</th>
                  <th className="p-3 text-xs font-bold text-gray-600 uppercase tracking-wider">Import Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-4 text-center text-sm text-gray-400">
                      No records to display.
                    </td>
                  </tr>
                ) : (
                  records.map((item, idx) => {
                    const statusText = String(item.importStatus || "NEW").toUpperCase();
                    let badgeClass = "bg-green-50 text-green-700 border-green-200";
                    let badgeDot = "bg-green-500";

                    if (statusText === "DUPLICATE") {
                      badgeClass = "bg-green-50 text-green-700 border-green-200";
                      badgeDot = "bg-green-600";
                    } else if (statusText === "INVALID") {
                      badgeClass = "bg-red-50 text-red-700 border-red-200";
                      badgeDot = "bg-red-500";
                    }

                    // Format created date
                    let displayDate = "—";
                    if (item.createdAt || item.createdDate) {
                      try {
                        displayDate = new Date(item.createdAt || item.createdDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        });
                      } catch {
                        displayDate = item.createdAt || item.createdDate || "—";
                      }
                    }

                    return (
                      <tr key={idx} className="hover:bg-gray-50/55 transition-colors">
                        <td className="p-3 text-sm text-gray-500 font-medium">{idx + 1}</td>
                        <td className="p-3 text-sm font-semibold text-gray-800">{item.name || item.Name || "—"}</td>
                        <td className="p-3 text-sm text-gray-600">{item.businessName || item.business_name || item.companyName || "—"}</td>
                        <td className="p-3 text-sm text-gray-600">{item.category || item.serviceCategory || "—"}</td>
                        <td className="p-3 text-sm text-gray-600">{item.phone || item.phoneNumber || item.mobile || "—"}</td>
                        <td className="p-3 text-sm text-gray-600 max-w-[200px] truncate">
                          {typeof item.addressInfo === "object" && item.addressInfo !== null
                            ? item.addressInfo.officeAddress || item.addressInfo.address || "—"
                            : item.address || item.officeAddress || item.location || "—"}
                        </td>
                        <td className="p-3 text-sm text-gray-500">{displayDate}</td>
                        <td className="p-3 text-sm text-gray-600 font-medium">
                          <span className="capitalize">{item.status || item.accountStatus || "active"}</span>
                        </td>
                        <td className="p-3 text-sm">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badgeDot}`}></span>
                            {statusText}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 shrink-0">
            <button
              onClick={handleDecline}
              disabled={confirmLoading}
              className="px-6 h-11 border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-xl transition-all cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={confirmLoading || newRecords === 0}
              className="px-6 h-11 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {confirmLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Importing...
                </>
              ) : (
                <>Accept & Import</>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 p-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center">
              <Upload size={18} className="text-green-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Upload Service Providers via Excel</h2>
          </div>
          <button
            onClick={() => !uploading && onClose()}
            disabled={uploading}
            className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-200 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-5">
          Select category, sub-category, state, city and upload your Excel file to bulk add service providers.
        </p>

        {uploadError && (
          <p role="alert" className="mb-4 text-sm font-medium text-red-600">
            {uploadError}
          </p>
        )}

        <div className="mb-4">
          <label htmlFor="provider-email-source" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Source-specific email rule <span className="text-red-500">*</span>
          </label>
          <select
            id="provider-email-source"
            value={emailRequirementSource}
            onChange={(event) => {
              setEmailRequirementSource(event.target.value);
              setErrorMsg("");
            }}
            disabled={uploading || confirmLoading}
            className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-700 focus:border-[#E8431A] focus:outline-none"
          >
            <option value="">Select source system</option>
            <option value="e-talash">E-Talash (email optional)</option>
            <option value="local-trade-street">Local Trade Street (email required)</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">
            This selection applies validation only and is not sent to the API.
          </p>
        </div>

        {/* Category Dropdown */}
        <div className="mb-4">
          <label className="block text-base font-semibold text-gray-600 mb-1.5 ">
            Category
          </label>
          <div className="relative" ref={categoryDropdownRef}>
            <button
              type="button"
              onClick={() => !uploading && setDropdownOpen(!dropdownOpen)}
              disabled={catLoading || uploading}
              className="w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A] transition-all disabled:opacity-60 cursor-pointer flex items-center justify-between text-left"
            >
              <span>
                {selectedCatId
                  ? categories.find((cat) => (cat.id || cat._id) === selectedCatId)?.name || "Select Category"
                  : catLoading ? "Loading..." : "Select Category"}
              </span>
              <ChevronDown
                size={16}
                className={`text-gray-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 p-2 flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Search category..."
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-orange-200"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="max-h-48 overflow-y-auto flex flex-col">
                  {categories
                    .filter((cat) => cat && cat.name && String(cat.name).toLowerCase().includes(categorySearch.toLowerCase()))
                    .map((cat) => {
                      const catId = cat.id || cat._id;
                      return (
                        <button
                          key={catId}
                          type="button"
                          onClick={() => {
                            setSelectedCatId(catId);
                            setDropdownOpen(false);
                            setCategorySearch("");
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[#F3F4F6] transition-colors ${selectedCatId === catId ? "bg-green-50 font-semibold text-[#E8431A]" : "text-gray-700"
                            }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  {categories.filter((cat) =>
                    cat && cat.name && String(cat.name).toLowerCase().includes(categorySearch.toLowerCase())
                  ).length === 0 && (
                      <div className="text-gray-400 text-xs text-center py-3">
                        No categories found
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sub-Category Dropdown */}
        <div className="mb-4">
          <label className="block text-base font-semibold text-gray-600 mb-1.5 ">
            Sub-Category
          </label>
          <SubCategoryMultiSelect
            options={subCategories}
            value={selectedSubCatIds}
            onChange={(val) => {
              setSelectedSubCatIds(val);
              setSelectedServices([]);
            }}
            loading={subLoading}
            disabled={!selectedCatId || uploading}
          />
        </div>

        {/* Services Dropdown */}
        <div className="mb-4">
          <label className="block text-base font-semibold text-gray-600 mb-1.5">
            Services (Optional)
          </label>
          <ServiceMultiSelect
            categoryId={selectedCatId}
            subCategoryIds={selectedSubCatIds}
            selected={selectedServices}
            onChange={setSelectedServices}
            disabled={!selectedCatId || uploading}
            placeholder="Select one or more services..."
          />
        </div>

        {/* State & City Dropdowns */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* State Dropdown */}
          <div>
            <label className="block text-base font-semibold text-gray-600 mb-1.5">
              State
            </label>
            <div className="relative" ref={stateDropdownRef}>
              <button
                type="button"
                onClick={() => !uploading && setStateDropdownOpen(!stateDropdownOpen)}
                disabled={uploading}
                className="w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A] transition-all disabled:opacity-60 cursor-pointer flex items-center justify-between text-left"
              >
                <span>{selectedState || "Select State"}</span>
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform duration-200 ${stateDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {stateDropdownOpen && (
                <div className="absolute top-full left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 p-2 flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Search state..."
                    value={stateSearch}
                    onChange={(e) => setStateSearch(e.target.value)}
                    className="w-full h-9 px-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-orange-200"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="max-h-48 overflow-y-auto flex flex-col">
                    {indianStates
                      .filter((state) => state.toLowerCase().includes(stateSearch.toLowerCase()))
                      .map((state) => (
                        <button
                          key={state}
                          type="button"
                          onClick={() => {
                            setSelectedState(state);
                            setSelectedCity("");
                            setStateDropdownOpen(false);
                            setStateSearch("");
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[#F3F4F6] transition-colors ${selectedState === state ? "bg-green-50 font-semibold text-[#E8431A]" : "text-gray-700"
                            }`}
                        >
                          {state}
                        </button>
                      ))}
                    {indianStates.filter((state) =>
                      state.toLowerCase().includes(stateSearch.toLowerCase())
                    ).length === 0 && (
                        <div className="text-gray-400 text-xs text-center py-3">
                          No states found
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* City Dropdown */}
          <div>
            <label className="block text-base font-semibold text-gray-600 mb-1.5">
              City
            </label>
            <div className="relative" ref={cityDropdownRef}>
              <button
                type="button"
                onClick={() => !uploading && selectedState && !citiesLoading && setCityDropdownOpen(!cityDropdownOpen)}
                disabled={!selectedState || uploading || citiesLoading}
                className="w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#E8431A] transition-all disabled:opacity-60 cursor-pointer flex items-center justify-between text-left"
              >
                <span>
                  {citiesLoading
                    ? "Loading cities..."
                    : !selectedState
                      ? "Select state first"
                      : selectedCity || "Select City"}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform duration-200 ${cityDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {cityDropdownOpen && selectedState && (
                <div className="absolute top-full left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 p-2 flex flex-col gap-2">
                  <input
                    type="text"
                    placeholder="Search city..."
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    className="w-full h-9 px-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-orange-200"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="max-h-48 overflow-y-auto flex flex-col">
                    {cities
                      .filter((city) => city.name.toLowerCase().includes(citySearch.toLowerCase()))
                      .map((city) => (
                        <button
                          key={city.id || city._id || city.name}
                          type="button"
                          onClick={() => {
                            setSelectedCity(city.name);
                            setCityDropdownOpen(false);
                            setCitySearch("");
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[#F3F4F6] transition-colors ${selectedCity === city.name ? "bg-green-50 font-semibold text-[#E8431A]" : "text-gray-700"
                            }`}
                        >
                          {city.name}
                        </button>
                      ))}
                    {cities.filter((city) =>
                      city.name.toLowerCase().includes(citySearch.toLowerCase())
                    ).length === 0 && (
                        <div className="text-gray-400 text-xs text-center py-3">
                          No cities found
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div className="mb-6">
          <label className="block text-base font-semibold text-gray-600 mb-1.5 ">
            Excel File (.xlsx)
          </label>
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`w-full h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all
              ${file ? "border-green-400 bg-orange-50" : "border-gray-200 bg-gray-50 hover:border-green-300 hover:bg-orange-50"}
              ${uploading ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            <FileDown size={22} className={file ? "text-green-600" : "text-gray-400"} />
            <p className="text-xs font-medium text-gray-600">
              {file ? file.name : "Click to choose Excel file"}
            </p>
            {file && (
              <p className="text-xs text-gray-400">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </div>

        {checking && (
          <p className="text-xs text-green-600 mb-4 animate-pulse">
            Verifying Excel file structure...
          </p>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm font-bold text-red-600 mb-1 flex items-center gap-1.5">
              <AlertCircle size={16} className="shrink-0" />
              {errorMsg}
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => !uploading && onClose()}
            disabled={uploading}
            className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={handleUploadPreview}
            disabled={isDisabled}
            className="flex-1 h-11 rounded-xl bg-[#E8431A] hover:bg-[#D03B15] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            {uploading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Uploading...
              </>
            ) : (
              <>
                <Upload size={16} />
                Upload Excel
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────
export default function VendorManagement() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    vendors = [],
    loading,
    error: fetchError,
    toggleLoading,
    toggleListingLoading = {},
    toggleError,
    planHistory = [],
    planHistoryLoading = false,
    planHistoryError = null,
  } = useSelector((state) => state.vendorList);

  const { categories = [] } = useSelector((state) => state.categoryboth);

  const getCategoryName = useCallback((catId) => {
    if (!catId) return "—";
    if (typeof catId === "object" && catId !== null) {
      return catId.name || catId.label || "—";
    }
    const foundById = categories.find((c) => c._id === catId || c.id === catId);
    if (foundById) return foundById.name;

    const foundByName = categories.find(
      (c) => c.name?.toLowerCase() === String(catId).toLowerCase()
    );
    if (foundByName) return foundByName.name;

    return String(catId);
  }, [categories]);

  const resolveCurrentPlanName = (v) => {
    if (!v) return null;
    if (v.currentPlanName) return v.currentPlanName;
    if (v.subscription && (v.subscription.status === "Active" || !v.subscription.status)) {
      return (
        v.subscription.planSnapshot?.name ||
        v.subscription.plan?.name ||
        v.subscription.planSnapshot?.title ||
        v.subscription.planSnapshot?.subCategory ||
        null
      );
    }
    return null;
  };

  const [searchInput, setSearchInput] = useState("");
  const [accountStatusFilter, setAccountStatusFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showExcelCard, setShowExcelCard] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exportLoading, setExportLoading] = useState(false);
  const pageSize = 10;
  const refreshVendorRecords = useCallback(
    () => dispatch(fetchVendors({ page: 1, limit: 1000, search: "" })),
    [dispatch]
  );

  const [vendorToDelete, setVendorToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);

  const [selectedVendorIds, setSelectedVendorIds] = useState([]);
  const [bulkVerifying, setBulkVerifying] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [selectedVendorForPlan, setSelectedVendorForPlan] = useState(null);
  const [showPlanHistoryModal, setShowPlanHistoryModal] = useState(false);

  const [togglingTopVendorId, setTogglingTopVendorId] = useState(null);
  const [localTopVendorStatus, setLocalTopVendorStatus] = useState({});

  const handleToggleTopRated = useCallback(async (vendorId) => {
    if (togglingTopVendorId) return;
    setTogglingTopVendorId(vendorId);
    try {
      const response = await toggleVendorTopRating(vendorId);
      if (response?.success === false) {
        throw new Error(response.message || "Failed to update Top Listed status");
      }
      const serverStatus = response?.data?.topRated ?? response?.topRated;
      if (typeof serverStatus === "boolean") {
        setLocalTopVendorStatus((prev) => ({ ...prev, [vendorId]: serverStatus }));
      } else {
        await dispatch(fetchVendors({ page: 1, limit: 1000, search: "" })).unwrap();
      }
      toast.success(response?.message || "Top Listed status updated");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to update Top Listed status"
      );
    } finally {
      setTogglingTopVendorId(null);
    }
  }, [togglingTopVendorId, dispatch]);

  const handleOpenPlanHistory = useCallback((vendor) => {
    setSelectedVendorForPlan(vendor);
    setShowPlanHistoryModal(true);
    if (vendor?._id) {
      dispatch(fetchVendorPlanHistory(vendor._id));
    }
  }, [dispatch]);

  const handleClosePlanHistory = () => {
    setShowPlanHistoryModal(false);
    setSelectedVendorForPlan(null);
    dispatch(clearPlanHistory());
  };

  const debouncedSearch = useDebounce(searchInput, 400);

  const handleFromDateChange = (e) => {
    const val = e.target.value;
    if (!val) {
      setFromDate("");
      setCurrentPage(1);
      return;
    }
    const parsedDate = new Date(val);
    if (isNaN(parsedDate.getTime())) {
      toast.error("Please enter a valid date", { toastId: "vendor-date-invalid" });
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    if (val > today) {
      toast.error("Future dates are not allowed", { toastId: "vendor-date-future" });
      return;
    }
    if (toDate && val > toDate) {
      toast.error("From Date cannot be later than To Date", { toastId: "vendor-date-range" });
      return;
    }
    setFromDate(val);
    setCurrentPage(1);
  };

  const handleToDateChange = (e) => {
    const val = e.target.value;
    if (!val) {
      setToDate("");
      setCurrentPage(1);
      return;
    }
    const parsedDate = new Date(val);
    if (isNaN(parsedDate.getTime())) {
      toast.error("Please enter a valid date", { toastId: "vendor-date-invalid" });
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    if (val > today) {
      toast.error("Future dates are not allowed", { toastId: "vendor-date-future" });
      return;
    }
    if (fromDate && val < fromDate) {
      toast.error("To Date cannot be earlier than From Date", { toastId: "vendor-date-range" });
      return;
    }
    setToDate(val);
    setCurrentPage(1);
  };

  const handleClearDates = () => {
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  useEffect(() => {
    if (!toggleError) return;
    const t = setTimeout(() => dispatch(clearToggleError()), 4000);
    return () => clearTimeout(t);
  }, [toggleError, dispatch]);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(
      fetchVendors({
        page: 1,
        limit: 1000,
        search: "",
      })
    );
  }, [dispatch]);

  // Automatically remove any selected vendors that become verified (or are verified)
  useEffect(() => {
    if (!vendors || selectedVendorIds.length === 0) return;
    setSelectedVendorIds((prev) => {
      const filtered = prev.filter((id) => {
        const v = vendors.find((vendor) => vendor._id === id);
        return !v || v.verificationStatus !== "verified";
      });
      if (filtered.length !== prev.length) {
        return filtered;
      }
      return prev;
    });
  }, [vendors, selectedVendorIds]);

  const filteredVendors = useMemo(() => {
    if (!vendors) return [];
    const lowerSearch = debouncedSearch.toLowerCase().trim();
    let result = vendors.filter((v) => {
      const matchName = !lowerSearch || v.name?.toLowerCase().includes(lowerSearch);
      const matchBusiness = !lowerSearch || v.companyName?.toLowerCase().includes(lowerSearch);
      const matchPhone = !lowerSearch || String(v.phone || "").toLowerCase().includes(lowerSearch);
      const matchEmail = !lowerSearch || v.email?.toLowerCase().includes(lowerSearch);
      return matchName || matchBusiness || matchPhone || matchEmail;
    });

    if (fromDate) {
      const from = new Date(fromDate);
      from.setHours(0, 0, 0, 0);
      result = result.filter((item) => {
        if (!item.createdAt) return false;
        const regDate = new Date(item.createdAt);
        return regDate >= from;
      });
    }

    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      result = result.filter((item) => {
        if (!item.createdAt) return false;
        const regDate = new Date(item.createdAt);
        return regDate <= to;
      });
    }

    if (accountStatusFilter !== "all") {
      result = result.filter(
        (vendor) => String(vendor.status || "").toLowerCase() === accountStatusFilter
      );
    }
    if (verificationFilter !== "all") {
      result = result.filter(
        (vendor) =>
          String(vendor.verificationStatus || "").toLowerCase() === verificationFilter
      );
    }

    return result;
  }, [vendors, debouncedSearch, fromDate, toDate, accountStatusFilter, verificationFilter]);

  const totalEntries = filteredVendors.length;
  const totalPages = Math.ceil(totalEntries / pageSize) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedVendors = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredVendors.slice(start, end);
  }, [filteredVendors, currentPage, pageSize]);

  const tableData = useMemo(
    () =>
      paginatedVendors.map((v, index) => ({
        id: (currentPage - 1) * pageSize + index + 1,
        _id: v._id,
        name: v.name,
        business: v.companyName,
        businessCount:
          typeof v.businessCount === "number"
            ? v.businessCount
            : Array.isArray(v.businessListingsData)
              ? v.businessListingsData.length
              : null,
        businessListingsData: Array.isArray(v.businessListingsData)
          ? v.businessListingsData
          : [],
        category: getCategoryName(v.serviceCategory),
        currentPlan: resolveCurrentPlanName(v),
        rawVendor: v,
        phone: v.phone,
        address: v.addressInfo?.officeAddress || "—",
        verificationStatus: v.verificationStatus,
        status: v.status,
        listingStatus: v.listingStatus,
        importStatus: v.importStatus,
        topRated:
          typeof v.topRated === "boolean"
            ? v.topRated
            : typeof v.isTopListed === "boolean"
              ? v.isTopListed
              : null,
        isTopListed:
          typeof v.isTopListed === "boolean"
            ? v.isTopListed
            : typeof v.topRated === "boolean"
              ? v.topRated
              : null,
        topPriority: v.topPriority || 0,
        createdAt: v.createdAt,
      })),
    [paginatedVendors, currentPage, getCategoryName]
  );

  const handleDeleteConfirm = async () => {
    if (isDeleting || isDeletingRef.current || !vendorToDelete) return;
    setIsDeleting(true);
    isDeletingRef.current = true;

    try {
      await dispatch(deleteVendor(vendorToDelete._id)).unwrap();
      toast.success("Service Provider deleted successfully", { toastId: "delete-vendor-success" });
      setVendorToDelete(null);
      dispatch(
        fetchVendors({
          page: 1,
          limit: 1000,
          search: "",
        })
      );
    } catch (err) {
      toast.error(err || "Failed to delete service provider", { toastId: "delete-vendor-error" });
    } finally {
      setIsDeleting(false);
      isDeletingRef.current = false;
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      if (filteredVendors.length === 0) {
        toast.warn("No service provider data available to export based on current search/filters");
        setExportLoading(false);
        return;
      }

      let dateRangeSuffix = "";
      if (fromDate && toDate) {
        const from = new Date(fromDate);
        from.setHours(0, 0, 0, 0);
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);

        if (from > to) {
          toast.error("From Date cannot be after To Date", { toastId: "vendor-export-date-invalid" });
          setExportLoading(false);
          return;
        }

        const formattedFrom = from.toISOString().split('T')[0];
        const formattedTo = to.toISOString().split('T')[0];
        dateRangeSuffix = `_${formattedFrom}_to_${formattedTo}`;
      }

      // Format only currently filtered vendors data for Excel sheet
      const excelData = filteredVendors.map((item, index) => ({
        "S.No.": index + 1,
        "Service Provider Name": item.name ? item.name.charAt(0).toUpperCase() + item.name.slice(1) : "-",
        "Business Name": item.companyName || "-",
        "Category": getCategoryName(item.serviceCategory),
        "Current Plan": resolveCurrentPlanName(item) || "N/A",
        "Mobile Number": item.phone || "-",
        "Address": item.addressInfo?.officeAddress || "-",
        "Verification": item.verificationStatus ? item.verificationStatus.charAt(0).toUpperCase() + item.verificationStatus.slice(1) : "-",
        "Status": item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : "Active",
        "Created Date": item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "-",
      }));

      // Create workbook and worksheet
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Service Providers");

      // Adjust column widths automatically
      const max_width = excelData.reduce((w, r) => Math.max(w, (r["Service Provider Name"] || "").length), 15);
      worksheet["!cols"] = [
        { wch: 8 },  // S.No.
        { wch: Math.max(max_width, 15) }, // Service Provider Name
        { wch: 20 }, // Business Name
        { wch: 20 }, // Category
        { wch: 18 }, // Current Plan
        { wch: 15 }, // Mobile Number
        { wch: 25 }, // Address
        { wch: 14 }, // Verification
        { wch: 12 }, // Status
        { wch: 15 }  // Created Date
      ];

      // Download the file
      XLSX.writeFile(workbook, `Service_Providers_Export${dateRangeSuffix}.xlsx`);
      toast.success("Excel sheet downloaded successfully!");
    } catch (error) {
      toast.error(error?.message || "Failed to download service provider list.");
    } finally {
      setExportLoading(false);
    }
  };

  const handleStatusChange = useCallback(async (vendorId, newStatus) => {
    try {
      await dispatch(toggleVendorStatus({ vendorId, status: newStatus })).unwrap();
    } catch (error) {
      toast.error(error || "Failed to update verification status");
      return;
    }
    toast.success("Service-provider verification updated");
    try {
      await refreshVendorRecords().unwrap();
    } catch {
      toast.error("Verification updated, but the service-provider list could not be refreshed.");
    }
  }, [dispatch, refreshVendorRecords]);

  const handleActiveStatusToggle = useCallback(async (vendorId) => {
    let response;
    try {
      response = await dispatch(toggleVendorActiveStatus(vendorId)).unwrap();
    } catch (err) {
      toast.error(err || "Failed to update service provider status", {
        toastId: `vendor-active-status-${vendorId}`,
      });
      return;
    }
    const status = response?.status || response?.data?.status;
    toast.success(status
      ? `Service provider ${status === "active" ? "activated" : "deactivated"}`
      : "Service-provider account status updated");
    try {
      await refreshVendorRecords().unwrap();
    } catch {
      toast.error("Account status updated, but the service-provider list could not be refreshed.", {
        toastId: `vendor-active-refresh-${vendorId}`,
      });
    }
  }, [dispatch, refreshVendorRecords]);

  const handleToggleVendorListing = useCallback(async (vendorId) => {
    let response;
    try {
      response = await dispatch(toggleVendorListingStatus(vendorId)).unwrap();
    } catch (err) {
      toast.error(err || "Failed to update listing status", {
        toastId: `vendor-listing-status-${vendorId}`,
      });
      return;
    }
    const newStatus = response?.listingStatus || response?.data?.listingStatus;
    toast.success(newStatus
      ? `Listing ${newStatus === "active" ? "activated" : "deactivated"}`
      : "Listing status updated");
    try {
      await refreshVendorRecords().unwrap();
    } catch {
      toast.error("Listing status updated, but the service-provider list could not be refreshed.", {
        toastId: `vendor-listing-refresh-${vendorId}`,
      });
    }
  }, [dispatch, refreshVendorRecords]);

  const handleBulkVerify = () => {
    if (selectedVendorIds.length === 0) return;
    setShowConfirmModal(true);
  };

  const columns = useMemo(
    () => [
      {
        id: "select",
        header: () => {
          const pageVendorIds = tableData
            .filter((v) => v.verificationStatus !== "verified")
            .map((v) => v._id)
            .filter(Boolean);
          const isAllPageSelected = pageVendorIds.length > 0 && pageVendorIds.every(id => selectedVendorIds.includes(id));
          const handleSelectAll = (e) => {
            if (e.target.checked) {
              setSelectedVendorIds((prev) => {
                const combined = [...prev, ...pageVendorIds];
                return [...new Set(combined)];
              });
            } else {
              setSelectedVendorIds((prev) => prev.filter(id => !pageVendorIds.includes(id)));
            }
          };
          return (
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                checked={isAllPageSelected}
                onChange={handleSelectAll}
                className="w-4 h-4 rounded border-gray-300 text-[#E8431A] focus:ring-orange-200 cursor-pointer"
              />
            </div>
          );
        },
        cell: ({ row }) => {
          const vendorId = row.original._id;
          const isVerified = row.original.verificationStatus === "verified";
          const isSelected = selectedVendorIds.includes(vendorId);
          const handleSelectRow = (e) => {
            if (isVerified) return;
            if (e.target.checked) {
              setSelectedVendorIds((prev) => [...prev, vendorId]);
            } else {
              setSelectedVendorIds((prev) => prev.filter((id) => id !== vendorId));
            }
          };
          return (
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                checked={isSelected}
                disabled={isVerified}
                onChange={handleSelectRow}
                className="w-4 h-4 rounded border-gray-300 text-[#E8431A] focus:ring-orange-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>
          );
        },
      },
      {
        accessorKey: "id",
        header: "Sr. No.",
        cell: (info) => (
          <div className="text-center text-sm">{info.getValue()}</div>
        ),
      },
      {
        accessorKey: "name",
        header: "Name",
        cell: (info) => (
          <div className="text-center text-sm max-w-[150px] truncate mx-auto block" title={info.getValue() || ""}>
            {info.getValue()}
          </div>
        ),
      },
      {
        accessorKey: "business",
        header: "Business Name",
        cell: (info) => (
          <div className="text-center text-sm max-w-[180px] truncate mx-auto block" title={info.getValue() || ""}>
            {info.getValue()}
          </div>
        ),
      },
      {
        accessorKey: "businessCount",
        header: "Added Businesses",
        cell: ({ row }) => {
          const count = row.original.businessCount;
          if (typeof count !== "number") {
            return <span className="text-xs text-slate-500">—</span>;
          }
          const listings = row.original.businessListingsData || [];
          const tooltipText =
            listings.length > 0
              ? listings
                  .map((b) => b.businessListingName || b.listingId)
                  .filter(Boolean)
                  .join(", ")
              : "No business added yet";
          return (
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => navigate(`/vendor/${row.original._id}`)}
                title={tooltipText}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  count > 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"
                }`}
              >
                <span>{count}</span>
                <span>{count === 1 ? "Business" : "Businesses"}</span>
              </button>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: (info) => (
          <div className="text-center text-sm max-w-[150px] truncate mx-auto block" title={info.getValue() || ""}>
            {info.getValue()}
          </div>
        ),
      },
      {
        id: "services",
        header: "Services",
        cell: ({ row }) => {
          const raw = row.original.rawVendor || row.original;
          const svcs = Array.isArray(raw?.businessInfo?.servicesOffered)
            ? raw.businessInfo.servicesOffered
            : [];
          if (svcs.length === 0) return <span className="text-gray-400 text-xs">—</span>;
          return (
            <div className="flex flex-wrap justify-center gap-1 max-w-[180px] mx-auto">
              {svcs.slice(0, 2).map((s, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full truncate max-w-[120px]"
                >
                  {s}
                </span>
              ))}
              {svcs.length > 2 && (
                <span className="text-[11px] text-emerald-700 font-semibold">
                  +{svcs.length - 2}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "currentPlan",
        header: "Current Plan",
        cell: ({ row }) => {
          const planName = row.original.currentPlan;
          const targetVendor = row.original.rawVendor || row.original;
          if (planName) {
            return (
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => handleOpenPlanHistory(targetVendor)}
                  className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 transition-all cursor-pointer shadow-xs max-w-[170px]"
                  title={`Current Plan: ${planName}. Click to view subscription history`}
                >
                  <CreditCard size={12} className="text-emerald-600 shrink-0" />
                  <span className="truncate">{planName}</span>
                  <History size={11} className="text-emerald-500 opacity-60 group-hover:opacity-100 shrink-0 transition-opacity" />
                </button>
              </div>
            );
          }
          return (
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => handleOpenPlanHistory(targetVendor)}
                className="group inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200 hover:text-gray-700 transition-all cursor-pointer"
                title="No active plan. Click to view subscription history"
              >
                <span>N/A</span>
                <History size={10} className="text-gray-400 opacity-60 group-hover:opacity-100 shrink-0 transition-opacity" />
              </button>
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: "Phone Number",
        cell: (info) => (
          <div className="text-center text-sm">{info.getValue()}</div>
        ),
      },
      {
        accessorKey: "address",
        header: "Address",
        cell: (info) => (
          <div className="text-center text-sm max-w-[200px] truncate mx-auto block" title={info.getValue() || ""}>
            {info.getValue()}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created Date",
        cell: (info) => (
          <div className="text-center text-sm">
            {info.getValue() ? new Date(info.getValue()).toLocaleDateString("en-IN") : "—"}
          </div>
        ),
      },
      {
        accessorKey: "topRated",
        header: "Top Listed",
        cell: ({ row }) => {
          const vId = row.original._id;
          const isTop = localTopVendorStatus[vId] ?? row.original.isTopListed;
          if (typeof isTop !== "boolean") {
            return <span className="text-xs text-slate-500">—</span>;
          }
          const isToggling = togglingTopVendorId === vId;

          return (
            <div className="flex items-center justify-center">
              <button
                type="button"
                disabled={isToggling}
                onClick={() => handleToggleTopRated(vId)}
                className={`group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
                  isTop
                    ? "bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100"
                    : "bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100 hover:text-gray-700"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title={isTop ? "Currently Top Listed. Click to remove" : "Click to mark as Top Listed"}
              >
                {isToggling ? (
                  <svg className="animate-spin h-3.5 w-3.5 text-amber-600" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : (
                  <Star
                    size={13}
                    className={isTop ? "text-amber-500 fill-amber-400" : "text-gray-400 group-hover:text-amber-500"}
                  />
                )}
                <span>{isTop ? "Top Listed" : "Normal"}</span>
              </button>
            </div>
          );
        },
      },
      {
        accessorKey: "verificationStatus",
        header: "Verification",
        cell: ({ row }) => (
          <StatusCell
            vendorId={row.original._id}
            status={row.original.verificationStatus}
            isToggling={!!toggleLoading?.[row.original._id]}
            onStatusChange={handleStatusChange}
          />
        ),
      },
      {
        accessorKey: "importStatus",
        header: "Import Status",
        cell: ({ row }) =>
          row.original.importStatus ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              {String(row.original.importStatus)}
            </span>
          ) : (
            <span className="text-xs text-slate-500">—</span>
          ),
      },
      {
        accessorKey: "listingStatus",
        header: "Listing Status",
        cell: ({ row }) => {
          const normalizedStatus = String(row.original.listingStatus || "").toLowerCase();
          if (normalizedStatus !== "active" && normalizedStatus !== "inactive") {
            return <span className="text-xs text-slate-500">—</span>;
          }
          const isListingActive = normalizedStatus === "active";
          const isToggling = !!toggleListingLoading?.[row.original._id];
          return (
            <div className="flex flex-col items-center justify-center gap-1">
              <button
                type="button"
                disabled={isToggling}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleVendorListing(row.original._id);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
                  isListingActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                    : "bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100"
                } disabled:opacity-50`}
                title={
                  isListingActive
                    ? "Listing is Active on website. Click to deactivate listing"
                    : "Listing is Deactivated. Click to activate listing"
                }
              >
                <Power size={11} className={isToggling ? "animate-spin" : ""} />
                <span>{isListingActive ? "Active" : "Deactivated"}</span>
              </button>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Account Status",
        cell: ({ row }) => (
          <VendorActiveToggle
            vendorId={row.original._id}
            status={row.original.status}
            isToggling={!!toggleLoading?.[row.original._id]}
            onToggle={handleActiveStatusToggle}
          />
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-1">
            <button
              onClick={() => navigate(`/vendor/${row.original._id}`)}
              title="View Service Provider"
              aria-label="View service provider"
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#007AFF] transition-all"
            >
              <Eye size={20} />
            </button>
            <button
              onClick={() => navigate(`/vendor/${row.original._id}/edit`)}
              title="Edit Service Provider"
              aria-label="Edit service provider"
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#00CFFF] transition-all"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => setVendorToDelete(row.original)}
              title="Delete Service Provider"
              aria-label="Delete service provider"
              className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#E8431A] transition-all"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ),
      },
    ],
    [
      navigate,
      toggleLoading,
      toggleListingLoading,
      selectedVendorIds,
      tableData,
      localTopVendorStatus,
      togglingTopVendorId,
      handleActiveStatusToggle,
      handleOpenPlanHistory,
      handleStatusChange,
      handleToggleTopRated,
      handleToggleVendorListing,
    ]
  );

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  const showingFrom =
    totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalEntries);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = new Set([1, totalPages, currentPage]);
    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
      if (i > 0 && i <= totalPages) pages.add(i);
    }
    return [...pages].sort((a, b) => a - b);
  }, [totalPages, currentPage]);

  return (
    <div className="min-h-screen bg-white p-6 rounded-lg font-sans">
      <div className="w-full mx-auto">
        <h1 className="text-2xl font-bold text-gray-900">Service Provider Management</h1>
        <hr className="border-gray-200 mt-4 py-2" />

        {/* Search + Date Filters + Action Buttons */}
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-6">

          {/* Left Side: Search + Date Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E8431A]"
              />
              <input
                type="text"
                placeholder="Search by Service Provider Name and Phone"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10 h-11 pr-4 bg-gray-50 border border-gray-300 rounded-lg text-sm w-full focus:outline-none focus:ring-1 focus:ring-orange-200 text-gray-700"
              />
            </div>

            {/* From Date */}
            <div className="flex items-center border border-gray-300 rounded-lg px-3 bg-gray-50 h-11 w-full sm:w-44 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
              <span className="text-xs text-gray-400 mr-2 font-medium">From:</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || new Date().toISOString().split("T")[0]}
                onChange={handleFromDateChange}
                className="bg-transparent outline-none text-sm w-full text-gray-700 cursor-pointer"
              />
            </div>

            {/* To Date */}
            <div className="flex items-center border border-gray-300 rounded-lg px-3 bg-gray-50 h-11 w-full sm:w-44 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
              <span className="text-xs text-gray-400 mr-2 font-medium">To:</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                max={new Date().toISOString().split("T")[0]}
                onChange={handleToDateChange}
                className="bg-transparent outline-none text-sm w-full text-gray-700 cursor-pointer"
              />
            </div>

            {(fromDate || toDate) && (
              <button
                type="button"
                onClick={handleClearDates}
                className="flex items-center justify-center p-2.5 h-11 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 hover:text-red-500 text-gray-400 transition-all cursor-pointer"
                title="Clear Dates"
              >
                <X size={16} />
              </button>
            )}
            <select
              aria-label="Filter service providers by account status"
              value={accountStatusFilter}
              onChange={(event) => {
                setAccountStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="h-11 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-700"
            >
              <option value="all">All account statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              aria-label="Filter service providers by verification status"
              value={verificationFilter}
              onChange={(event) => {
                setVerificationFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="h-11 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-700"
            >
              <option value="all">All verification statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setAccountStatusFilter("all");
                setVerificationFilter("all");
                handleClearDates();
              }}
              disabled={!searchInput && accountStatusFilter === "all" && verificationFilter === "all" && !fromDate && !toDate}
              className="h-11 rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear filters
            </button>
          </div>

          {/* Right Side: Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
            <button
              type="button"
              onClick={refreshVendorRecords}
              disabled={loading}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            {/* Verify Selected Button */}
            <button
              onClick={handleBulkVerify}
              disabled={selectedVendorIds.length === 0 || bulkVerifying}
              className="flex items-center justify-center gap-2 bg-[#007AFF] hover:bg-[#0051D5] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-white text-xs font-semibold px-4 h-11 rounded-lg transition-all shadow-sm cursor-pointer w-full sm:w-auto"
            >
              {bulkVerifying ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <CheckSquare size={14} />
                  <span>Verify Selected ({selectedVendorIds.length})</span>
                </>
              )}
            </button>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={exportLoading}
              className="flex items-center justify-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] active:scale-[0.98] text-white text-xs font-semibold px-4 h-11 rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-60 w-full sm:w-auto"
            >
              {exportLoading ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <FileDown size={14} />
                  <span>Export</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowExcelCard(true)}
              className="flex items-center justify-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] active:scale-[0.98] text-white text-xs font-semibold px-4 h-11 rounded-lg transition-all shadow-sm cursor-pointer w-full sm:w-auto"
            >
              <Upload size={14} />
              <span>Import Excel</span>
            </button>

            <button
              onClick={() => navigate("/addvendor")}
              className="flex items-center justify-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] active:scale-[0.98] text-white text-xs font-semibold px-4 h-11 rounded-lg transition-all shadow-sm cursor-pointer w-full sm:w-auto"
            >
              <Plus size={14} />
              <span>Add Service Provider</span>
            </button>
          </div>
        </div>

        {fetchError && vendors.length > 0 && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>Could not refresh service providers: {fetchError}. Showing the last loaded records.</span>
            <button
              type="button"
              onClick={refreshVendorRecords}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm min-h-[450px] flex flex-col">
          <div className="overflow-x-auto flex-1">
            <table className="w-full min-w-[1200px] border-collapse">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="bg-gray-100">
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="p-4 text-center text-sm font-semibold text-gray-900 whitespace-nowrap"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={columns.length} className="py-20 text-center">
                      <LoaderSpinner />
                    </td>
                  </tr>
                ) : fetchError && vendors.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="py-16 text-center">
                      <p role="alert" className="mb-3 text-sm font-medium text-red-600">
                        {fetchError}
                      </p>
                      <button
                        type="button"
                        onClick={refreshVendorRecords}
                        className="rounded-lg bg-[#E8431A] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : tableData.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-4 whitespace-nowrap">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="text-center py-20 text-gray-400"
                    >
                      <Search size={48} className="mx-auto mb-2 opacity-20" />
                      <p className="text-lg font-medium">No service providers found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {!loading && totalEntries > 0 && (
          <div className="mt-6 flex justify-between items-center">
            <p className="text-[#E8431A] text-sm font-medium">
              Showing {showingFrom} to {showingTo} of {totalEntries} Entries
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
              >
                <ChevronLeft size={20} />
              </button>

              {pageNumbers.map((page, idx) => {
                const prevPage = pageNumbers[idx - 1];
                const showEllipsis = prevPage && page - prevPage > 1;
                return (
                  <div key={page} className="flex items-center gap-2">
                    {showEllipsis && (
                      <span className="text-gray-400 text-xs">...</span>
                    )}
                    <button
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-full text-sm font-bold transition-all ${currentPage === page
                        ? "bg-[#E8431A] text-white shadow-md"
                        : "text-gray-500 border border-gray-300 hover:bg-gray-50"
                        }`}
                    >
                      {page}
                    </button>
                  </div>
                );
              })}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-30 transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {showExcelCard && (
        <ExcelUploadCard
          onClose={() => setShowExcelCard(false)}
          onSuccess={() => {
            dispatch(
              fetchVendors({
                page: 1,
                limit: 1000,
                search: "",
              })
            );
          }}
        />
      )}

      <ConfirmModal
        isOpen={!!vendorToDelete}
        onCancel={() => !isDeleting && setVendorToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Service Provider"
        message={`Are you sure you want to delete service provider "${vendorToDelete?.name || ""}"?`}
        loading={isDeleting}
      />

      <ConfirmModal
        isOpen={showConfirmModal}
        onCancel={() => !bulkVerifying && setShowConfirmModal(false)}
        onConfirm={async () => {
          const eligibleIds = selectedVendorIds.filter((id) => {
            const v = vendors.find((vendor) => vendor._id === id);
            return v && v.verificationStatus !== "verified";
          });

          if (eligibleIds.length === 0) {
            toast.info("No eligible (unverified) service providers selected.");
            setSelectedVendorIds([]);
            setShowConfirmModal(false);
            return;
          }

          setBulkVerifying(true);
          try {
            const results = await Promise.allSettled(
              eligibleIds.map((id) =>
                dispatch(toggleVendorStatus({ vendorId: id, status: "verified" })).unwrap()
              )
            );
            const succeededCount = results.filter((r) => r.status === "fulfilled").length;
            const failedIds = eligibleIds.filter((_, idx) => results[idx].status === "rejected");

            await refreshVendorRecords().unwrap().catch(() => {});

            if (failedIds.length === 0) {
              toast.success(`Successfully verified ${succeededCount} service provider${succeededCount === 1 ? "" : "s"}!`);
              setSelectedVendorIds([]);
              setShowConfirmModal(false);
            } else if (succeededCount > 0) {
              toast.warn(`Verified ${succeededCount} service provider${succeededCount === 1 ? "" : "s"}; ${failedIds.length} failed.`);
              setSelectedVendorIds(failedIds);
              setShowConfirmModal(false);
            } else {
              const firstError = results.find((r) => r.status === "rejected")?.reason;
              toast.error(typeof firstError === "string" ? firstError : "Failed to verify selected service providers.");
            }
          } finally {
            setBulkVerifying(false);
          }
        }}
        title="Confirm Verification"
        message={`Are you sure you want to verify the ${selectedVendorIds.length} selected service providers?`}
        confirmText="Verify"
        confirmLoadingText="Verifying..."
        loading={bulkVerifying}
      />

      <VendorPlanHistoryModal
        isOpen={showPlanHistoryModal}
        onClose={handleClosePlanHistory}
        vendor={selectedVendorForPlan}
        planHistory={planHistory}
        loading={planHistoryLoading}
        error={planHistoryError}
        onRefresh={() => {
          if (selectedVendorForPlan?._id) {
            dispatch(fetchVendorPlanHistory(selectedVendorForPlan._id));
          }
        }}
      />
    </div>
  );
}
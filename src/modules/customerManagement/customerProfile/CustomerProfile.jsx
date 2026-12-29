import { useState, useMemo, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  fetchCustomerProfileData,
  resetProfile,
} from "../../../redux/slice/customer/viewCustomerSlice";
import { getAllCategories } from "../../../redux/slice/subcategory/getAllCategory";
import { getAllSubCategories } from "../../../redux/slice/subcategory/getSubCategory";

import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";

// Loader Spinner Component
const LoaderSpinner = () => (
  <div className="flex justify-center items-center h-64 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

function CustomerProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { profileList, loading, error } = useSelector(
    (state) => state.customerprofile,
  );

  const categories = useSelector(
    (state) => state.getAllCategories?.categories || state.categoryList?.categories || [],
  );
  const subCategories = useSelector(
    (state) => state.getSubCategory?.subCategories || [],
  );

  const searchParams = new URLSearchParams(location.search);
  const queryPhone = searchParams.get("phone");
  const storedCustomer = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("active_customer_profile") || "null");
    } catch {
      return null;
    }
  })();

  const customerFromList = location.state || storedCustomer;
  const phone = customerFromList?.phone || customerFromList?.mobile || queryPhone;

  useEffect(() => {
    if (location.state) {
      try {
        sessionStorage.setItem("active_customer_profile", JSON.stringify(location.state));
      } catch (e) {
        console.warn("Could not cache customer profile:", e);
      }
    }
  }, [location.state]);

  // Profile photo state (browser-local only; sync when active phone changes)
  const [imagePreview, setImagePreview] = useState(() => {
    return phone ? localStorage.getItem(`customer_photo_${phone}`) || null : null;
  });

  useEffect(() => {
    setImagePreview(phone ? localStorage.getItem(`customer_photo_${phone}`) || null : null);
  }, [phone]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!phone) {
      toast.error("Customer phone number is unavailable for saving a local photo.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      try {
        localStorage.setItem(`customer_photo_${phone}`, base64String);
        setImagePreview(base64String);
        toast.success("Profile photo saved in this browser.");
      } catch (storageError) {
        toast.error(storageError.message || "Could not save the profile photo in this browser.");
      }
    };
    reader.onerror = () => toast.error("Could not read the selected profile photo.");
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    if (phone) {
      localStorage.removeItem(`customer_photo_${phone}`);
    }
    setImagePreview(null);
    toast.success("Profile photo removed successfully!");
  };

  // Pagination State
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 3,
  });

  useEffect(() => {
    if (phone) {
      dispatch(fetchCustomerProfileData(phone));
    }
    dispatch(getAllCategories());
    dispatch(getAllSubCategories({ page: 1, limit: 1000 }));
    return () => dispatch(resetProfile());
  }, [dispatch, phone]);

  const getCategoryName = useCallback((row) => {
    if (!row) return "N/A";
    if (row.categoryId && typeof row.categoryId === "object" && row.categoryId.name) return row.categoryId.name;
    if (row.category && typeof row.category === "object" && row.category.name) return row.category.name;
    if (row.category_id && typeof row.category_id === "object" && row.category_id.name) return row.category_id.name;
    if (row.categoryName && typeof row.categoryName === "string") return row.categoryName;
    if (row.category_name && typeof row.category_name === "string") return row.category_name;
    if (row.categoryTitle && typeof row.categoryTitle === "string") return row.categoryTitle;

    const catId = typeof row.categoryId === "string" ? row.categoryId.trim() : typeof row.category === "string" ? row.category.trim() : typeof row.category_id === "string" ? row.category_id.trim() : "";
    if (catId) {
      const found = (categories || []).find(
        (c) => c._id === catId || c.id === catId || c.name?.toLowerCase() === catId.toLowerCase()
      );
      if (found?.name) return found.name;
      if (!catId.match(/^[0-9a-fA-F]{24}$/)) return catId;
    }
    return "N/A";
  }, [categories]);

  const getSubCategoryName = useCallback((row) => {
    if (!row) return "N/A";
    if (row.subcategoryId && typeof row.subcategoryId === "object" && row.subcategoryId.name) return row.subcategoryId.name;
    if (row.subCategory && typeof row.subCategory === "object" && row.subCategory.name) return row.subCategory.name;
    if (row.subcategory && typeof row.subcategory === "object" && row.subcategory.name) return row.subcategory.name;
    if (row.subcategory_id && typeof row.subcategory_id === "object" && row.subcategory_id.name) return row.subcategory_id.name;
    if (row.subCategoryName && typeof row.subCategoryName === "string") return row.subCategoryName;
    if (row.subcategoryName && typeof row.subcategoryName === "string") return row.subcategoryName;
    if (row.sub_category_name && typeof row.sub_category_name === "string") return row.sub_category_name;
    if (row.subCategoryTitle && typeof row.subCategoryTitle === "string") return row.subCategoryTitle;

    const subId = typeof row.subcategoryId === "string" ? row.subcategoryId.trim() : typeof row.subCategory === "string" ? row.subCategory.trim() : typeof row.subcategory === "string" ? row.subcategory.trim() : typeof row.subcategory_id === "string" ? row.subcategory_id.trim() : "";
    if (subId) {
      const found = (subCategories || []).find(
        (s) => s._id === subId || s.id === subId || s.name?.toLowerCase() === subId.toLowerCase()
      );
      if (found?.name) return found.name;
      if (!subId.match(/^[0-9a-fA-F]{24}$/)) return subId;
    }
    return "N/A";
  }, [subCategories]);

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        cell: (info) =>
          pagination.pageIndex * pagination.pageSize + info.row.index + 1,
      },
      {
        header: "Category",
        cell: (info) => getCategoryName(info.row.original),
      },
      {
        header: "Sub Category",
        cell: (info) => getSubCategoryName(info.row.original),
      },
      {
        header: "Enquiry Date",
        cell: (info) => {
          const dateStr = info.row.original.createdAt;
          if (!dateStr) return "N/A";
          const date = new Date(dateStr);
          return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "2-digit",
          });
        },
      },
      {
        header: "Action",
        cell: (info) => (
          <div className="flex justify-center">
            <button
              type="button"
              aria-label="View customer enquiry"
              title="View Enquiry"
              onClick={() =>
                navigate("/customer/view-enquiry", {
                  state: {
                    customer: customerFromList,
                    enquiry: info.row.original,
                  },
                })
              }
              className="p-1.5 rounded-full hover:bg-blue-50 text-blue-500 cursor-pointer"
            >
              <Eye size={20} />
            </button>
          </div>
        ),
      },
    ],
    [navigate, customerFromList, getCategoryName, getSubCategoryName, pagination],
  );

  const table = useReactTable({
    data: profileList || [],
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex items-center gap-3">
       <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Customer Profile
        </h1>
      </div>

      <hr className="border-gray-300 my-6" />

      <div className="relative overflow-hidden bg-gradient-to-r from-slate-50 to-green-50/30 border border-slate-100 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        {/* Decorative background shape */}
        <div className="absolute right-0 top-0 w-32 h-32 bg-orange-100/30 rounded-full blur-2xl pointer-events-none" />

        {/* Photo Upload Section */}
        <div className="relative group flex-shrink-0">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white bg-slate-100 flex items-center justify-center shadow-md relative transition-transform duration-300 group-hover:scale-105">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Customer Profile"
                className="w-full h-full object-cover block"
              />
            ) : (
              <div className="text-[#E8431A] font-bold text-3xl uppercase tracking-wider">
                {(customerFromList?.name || "U").charAt(0)}
              </div>
            )}
            
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
              <span className="text-[10px] text-white font-bold tracking-wider uppercase">Change</span>
            </div>
          </div>

          {/* Camera upload trigger button */}
          <label className="absolute bottom-0 right-0 w-8 h-8 bg-[#E8431A] text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-[#D03B15] hover:scale-110 active:scale-95 transition-all shadow-lg border-2 border-white">
            <svg
              className="w-4.5 h-4.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>

          {/* Remove image button */}
          {imagePreview && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              title="Remove profile image"
              className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow transition-all hover:scale-110 active:scale-95"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-slate-800 leading-snug">
            {customerFromList?.name || "User"}
          </h2>
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-3 gap-y-1 mt-2">
            <span className="text-slate-500 text-sm font-medium">
              Mobile Number: <span className="text-slate-700 font-semibold">{phone}</span>
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 hidden sm:inline" />
            {customerFromList?.status?.toLowerCase() === "active" ? (
              <span className="text-[11px] font-bold uppercase tracking-wider bg-green-50 text-green-600 px-2.5 py-0.5 rounded-full border border-green-200/50">
                Active Customer
              </span>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-wider bg-red-50 text-red-600 px-2.5 py-0.5 rounded-full border border-red-200/50">
                {customerFromList?.status ? (customerFromList.status.charAt(0).toUpperCase() + customerFromList.status.slice(1).toLowerCase()) : "Blocked"}
              </span>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-green-600 font-semibold mt-6 mb-3">
        Customer Enquiry Overview
      </h2>

      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm min-h-[300px]">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 border-b border-gray-100">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-4 text-center text-sm font-semibold text-gray-900"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5}>
                  <LoaderSpinner />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={5} className="p-10 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 text-red-600">
                    <p role="alert">{error}</p>
                    <button
                      type="button"
                      onClick={() => phone && dispatch(fetchCustomerProfileData(phone))}
                      className="rounded-lg bg-[#E8431A] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : profileList.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-3 text-sm text-center">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-10 text-center text-gray-400">
                  No enquiries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination UI Section */}
      {!loading && profileList.length > 0 && (
        <div className="flex justify-between items-center mt-4 text-sm">
          <span className="text-[#E8431A] font-medium">
            Showing {pagination.pageIndex * pagination.pageSize + 1} to{" "}
            {Math.min(
              (pagination.pageIndex + 1) * pagination.pageSize,
              profileList.length,
            )}{" "}
            of {profileList.length} Entries
          </span>

          <div className="flex gap-2 items-center">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 disabled:opacity-30 border"
            >
              <ChevronLeft size={20} />
            </button>

            {Array.from({ length: table.getPageCount() }).map((_, index) => (
              <button
                key={index}
                onClick={() => table.setPageIndex(index)}
                className={`w-10 h-10 rounded-full text-sm font-semibold transition-all ${
                  pagination.pageIndex === index
                    ? "bg-[#E8431A] text-white"
                    : "hover:bg-gray-100 border"
                }`}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 disabled:opacity-30 border"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerProfile;
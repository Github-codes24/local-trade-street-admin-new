import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCustomerEnquiryById,
  resetEnquiry,
} from "../../../../redux/slice/customer/customerDetailSlice";
import { getAllCategories } from "../../../../redux/slice/subcategory/getAllCategory";
import { getAllSubCategories } from "../../../../redux/slice/subcategory/getSubCategory";
import { ArrowLeft } from "lucide-react";

// Loader Spinner Component
const LoaderSpinner = () => (
  <div className="flex justify-center items-center h-64 w-full">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

const ViewCustomerProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { enquiry, loading, error } = useSelector(
    (state) => state.customerEnquiry,
  );

  const categories = useSelector(
    (state) => state.getAllCategories?.categories || state.categoryList?.categories || [],
  );
  const subCategories = useSelector(
    (state) => state.getSubCategory?.subCategories || [],
  );

  const searchParams = new URLSearchParams(location.search);
  const queryEnquiryId = searchParams.get("id");
  const storedEnquiryData = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("active_customer_enquiry_view") || "null");
    } catch {
      return null;
    }
  })();

  const activeState = location.state || storedEnquiryData || {};
  const { customer, enquiry: enquiryFromState } = activeState;
  const enquiryId = enquiryFromState?._id || queryEnquiryId;

  useEffect(() => {
    if (location.state) {
      try {
        sessionStorage.setItem("active_customer_enquiry_view", JSON.stringify(location.state));
      } catch (e) {
        console.warn("Could not cache enquiry view:", e);
      }
    }
  }, [location.state]);

  useEffect(() => {
    if (enquiryId) {
      dispatch(fetchCustomerEnquiryById(enquiryId));
    }
    dispatch(getAllCategories());
    dispatch(getAllSubCategories({ page: 1, limit: 1000 }));
    return () => dispatch(resetEnquiry());
  }, [dispatch, enquiryId]);

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const activeEnquiry = enquiry || enquiryFromState;

  const getCategoryName = (data) => {
    if (!data) return "N/A";
    if (data.categoryId && typeof data.categoryId === "object" && data.categoryId.name) return data.categoryId.name;
    if (data.category && typeof data.category === "object" && data.category.name) return data.category.name;
    if (data.category_id && typeof data.category_id === "object" && data.category_id.name) return data.category_id.name;
    if (data.categoryName && typeof data.categoryName === "string") return data.categoryName;
    if (data.category_name && typeof data.category_name === "string") return data.category_name;
    if (data.categoryTitle && typeof data.categoryTitle === "string") return data.categoryTitle;

    const catId = typeof data.categoryId === "string" ? data.categoryId.trim() : typeof data.category === "string" ? data.category.trim() : typeof data.category_id === "string" ? data.category_id.trim() : "";
    if (catId) {
      const found = (categories || []).find(
        (c) => c._id === catId || c.id === catId || c.name?.toLowerCase() === catId.toLowerCase()
      );
      if (found?.name) return found.name;
      if (!catId.match(/^[0-9a-fA-F]{24}$/)) return catId;
    }
    return "N/A";
  };

  const getSubCategoryName = (data) => {
    if (!data) return "N/A";
    if (data.subcategoryId && typeof data.subcategoryId === "object" && data.subcategoryId.name) return data.subcategoryId.name;
    if (data.subCategory && typeof data.subCategory === "object" && data.subCategory.name) return data.subCategory.name;
    if (data.subcategory && typeof data.subcategory === "object" && data.subcategory.name) return data.subcategory.name;
    if (data.subcategory_id && typeof data.subcategory_id === "object" && data.subcategory_id.name) return data.subcategory_id.name;
    if (data.subCategoryName && typeof data.subCategoryName === "string") return data.subCategoryName;
    if (data.subcategoryName && typeof data.subcategoryName === "string") return data.subcategoryName;
    if (data.sub_category_name && typeof data.sub_category_name === "string") return data.sub_category_name;
    if (data.subCategoryTitle && typeof data.subCategoryTitle === "string") return data.subCategoryTitle;

    const subId = typeof data.subcategoryId === "string" ? data.subcategoryId.trim() : typeof data.subCategory === "string" ? data.subCategory.trim() : typeof data.subcategory === "string" ? data.subcategory.trim() : typeof data.subcategory_id === "string" ? data.subcategory_id.trim() : "";
    if (subId) {
      const found = (subCategories || []).find(
        (s) => s._id === subId || s.id === subId || s.name?.toLowerCase() === subId.toLowerCase()
      );
      if (found?.name) return found.name;
      if (!subId.match(/^[0-9a-fA-F]{24}$/)) return subId;
    }
    return "N/A";
  };

  const getEnquiryText = (data) => {
    if (!data) return "N/A";
    const val =
      data.enquiry ||
      data.message ||
      data.description ||
      data.query ||
      data.requirement ||
      data.comment ||
      data.enquiryDetails ||
      data.details ||
      data.notes ||
      data.title;
    if (typeof val === "string" && val.trim() !== "" && val.trim().toLowerCase() !== "none") {
      return val.trim();
    }
    return "N/A";
  };

  if (!customer && !enquiryFromState && !enquiryId) {
    return <p className="p-6">No customer enquiry selected.</p>;
  }

  return (
    <div className="bg-white p-6 rounded min-h-screen">
      <div className="flex items-center gap-4 mb-4">
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">View Customer Enquiry</h1>
      </div>
      <hr className="border-gray-200 mt-2" />

      <div className="mt-4 rounded-xl">
        <h2 className="text-2xl font-semibold text-[#E8431A]">
          Customer Details
        </h2>
        <div className="flex items-center gap-6 py-5 border border-[#D9D9D9] p-3 rounded-lg my-4">
          <div>
            <p className="mt-3 font-medium text-lg">
              {capitalize(activeEnquiry?.name || customer?.name || "N/A")}
            </p>
            <p className="font-medium text-[#353535]">
              Mobile Number :-{" "}
              {activeEnquiry?.phone || customer?.phone || customer?.mobile || "N/A"}
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold text-[#E8431A]">
          Enquiry Details
        </h2>

        <div className="border border-[#D9D9D9] rounded-lg my-4">
          {loading && !activeEnquiry ? (
            <LoaderSpinner />
          ) : error && !activeEnquiry ? (
            <div className="p-4 text-red-600" role="alert">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => enquiryId && dispatch(fetchCustomerEnquiryById(enquiryId))}
                className="mt-3 rounded-lg bg-[#E8431A] px-4 py-2 text-sm font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="py-3 space-y-2 p-3">
              <div className="flex">
                <h1 className="w-40 font-medium">Category:</h1>
                <p className="text-[#353535]">
                  {getCategoryName(activeEnquiry)}
                </p>
              </div>
              <div className="flex">
                <h1 className="w-40 font-medium">Sub-Category:</h1>
                <p className="text-[#353535]">
                  {getSubCategoryName(activeEnquiry)}
                </p>
              </div>
              <div className="flex">
                <h1 className="w-40 font-medium">Type:</h1>
                <p className="text-[#353535]">
                  {capitalize(activeEnquiry?.type || activeEnquiry?.status) || "N/A"}
                </p>
              </div>
              <div className="flex">
                <h1 className="w-40 font-medium">Enquiry Date:</h1>
                <p className="text-[#353535]">{formatDate(activeEnquiry?.createdAt)}</p>
              </div>
              <div className="flex">
                <h1 className="w-40 font-medium">Enquiry Timing:</h1>
                <p className="text-[#353535]">{formatTime(activeEnquiry?.createdAt)}</p>
              </div>
              <div className="flex">
                <h1 className="w-40 font-medium">Enquiry:</h1>
                <p className="text-[#353535]">
                  {getEnquiryText(activeEnquiry)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewCustomerProfile;
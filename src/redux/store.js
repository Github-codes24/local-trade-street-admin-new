import { configureStore } from "@reduxjs/toolkit";
import loginReducer from "../redux/slice/auth/loginSlice";
import addCategoryReducer from "../redux/slice/category/addCategorySlice";
import getCategoryReducer from "../redux/slice/category/getCategorySlice";
import createSubCategoryReducer from "../redux/slice/subcategory/addSubCategory";
import getSubCategoryReducer from "../redux/slice/subcategory/getSubCategory";
import updateSubCategoryReducer from "../redux/slice/subcategory/updateSubCategory";
import getAllCategoriesReducer from "../redux/slice/subcategory/getAllCategory";
import toggleSubCategoryStatusReducer from "../redux/slice/subcategory/status";
import updateCategoryReducer from "../redux/slice/category/updateCategorySlice";
import updateStatusReducer from "../redux/slice/category/updateStatusSlice";
import vendorReducer from "../redux/slice/vendor/addVendorSlice";
import vendorListReducer from "../redux/slice/vendor/getVendorSlice";
import vendorDetailReducer from "../redux/slice/vendor/viewVendorSlice";
import updateVendorReducer from "../redux/slice/vendor/editVendorSlice";
import categoryReducer from "../redux/slice/categoryandsubcategory/getBothSlice";
import bannerReducer from "../redux/slice/vendor/addBannerSlice";
import vendorBannerReducer from "../redux/slice/vendor/viewBannerSlice";
import adminVendorBannerReducer from "../redux/slice/vendor/adminVendorBannerSlice";
import editBannerReducer from "../redux/slice/vendor/editBannerSlice";
import deleteBannerReducer from "../redux/slice/vendor/deleteBannerSlice";
import addServiceReducer from "../redux/slice/vendor/addServiceSlice";
import vendorServicesReducer from "../redux/slice/vendor/viewServiceSlice";
import serviceDetailsReducer from "../redux/slice/vendor/viewVendorServiceSlice";
import updateServiceReducer from "../redux/slice/vendor/editVendorServiceSlice";
import deleteServiceReducer from "../redux/slice/vendor/deleteVendorServiceSlice";
import addGalleryReducer from "../redux/slice/vendor/addGallerySlice";
import viewGalleryReducer from "../redux/slice/vendor/getGallerySlice";
import galleryDetailReducer from "../redux/slice/vendor/viewGallerySlice";
import galleryReducer from "../redux/slice/vendor/editGallerySlice";
import deleteGalleryReducer from "../redux/slice/vendor/deleteGallerySlice";
import stateAndCityReducer from "../redux/slice/bannermanagement/stateAndCitySlice";
import bannerCategoryPagesReducer from "../redux/slice/bannermanagement/bannerCategoryPagesSlice";
import addBannerReducer from "../redux/slice/bannermanagement/addBannerSlice";
import bannerListReducer from "../redux/slice/bannermanagement/getBannerSlice";
import bannerDetailsReducer from "../redux/slice/bannermanagement/bannerDetailsSlice";
import updateBannerReducer from "../redux/slice/bannermanagement/updateBannerSlice";
import removeBannerReducer from "../redux/slice/bannermanagement/deleteBannerSlice";
import enquiryReducer from "../redux/slice/enquiry/getEnquirySlice";
import viewEnquiryReducer from "../redux/slice/enquiry/viewEnquirySlice";
import customerReducer from "../redux/slice/customer/getCustomerSlice";
import customerProfileReducer from "../redux/slice/customer/viewCustomerSlice";
import customerEnquiryReducer from "../redux/slice/customer/customerDetailSlice";
import toggleCustomerStatusReducer from "../redux/slice/customer/toggleStatusSlice";
import keywordReducer from "../redux/slice/keyword/addKeywordSlice";
import keywordManagementReducer from "../redux/slice/keyword/getKeywordSlice";
import editKeywordReducer from "../redux/slice/keyword/editKeywordSlice";
import keywordDetailReducer from "../redux/slice/keyword/viewKeywordSlice";
import telecallerReducer from "../redux/slice/telecaller/addCallerSlice";
import topRatedReducer from "../redux/slice/vendor/topRatedSlice";
import gettelecallerReducer from "../redux/slice/telecaller/getCallerSlice";
import viewTelecallerReducer from "../redux/slice/telecaller/viewCallerSlice";
import updatetelecallerReducer from "../redux/slice/telecaller/editCallerSlice";
import telecallerDatabaseReducer from "../redux/slice/telecaller/telecallerDatabaseSlice";
import telecallerAssignedLeadsReducer from "../redux/slice/telecaller/telecallerAssignedLeadsSlice";
import planCategoryReducer from "../redux/slice/subscription/planCategorySlice";
import planValidationReducer from "../redux/slice/subscription/planValidationSlice";
import createPlanReducer from "../redux/slice/subscription/addPlanSlice";
import getPlanReducer from "../redux/slice/subscription/getAllPlanSlice";
import getPlanByIdReducer from "../redux/slice/subscription/viewPlanSlice";
import getalllocationReducer from "../redux/slice/location/locationSlice";
import businessTypeReducer from "../redux/slice/vendor/bussinessSlice";
import planSubCategoryReducer from "../redux/slice/subscription/planSubcategorySlice";
import blogReducer from "../redux/slice/blog/addBlogSlice";
import getBlogReducer from "../redux/slice/blog/getBlogSlice";
import blogDetailReducer from "../redux/slice/blog/viewBlogSlice";
import editBlogReducer from "../redux/slice/blog/updateBlogSlice";
import faqReducer from "../redux/slice/faq/addFaqSlice";
import getFaqReducer from "../redux/slice/faq/getFaqSlice";
import viewFaqReducer from "../redux/slice/faq/viewFaqSlice";
import updateFaqReducer from "../redux/slice/faq/updateFaqSlice";
import serviceReducer from '../redux/slice/Servicemanagement/addService'
import getserviceReducer from "../redux/slice/Servicemanagement/getService";
import revenueReducer from '../redux/slice/revenue/getRevenueSlice';
import revenueDetailsReducer from "../redux/slice/revenue/detailsSlice";
import cityReducer from "../redux/slice/city/getCitySlice";
import uploadVendorReducer from "./slice/vendor/uploadVendorSlice";
import dashboardReducer from "./slice/dashboard/dashboardSlice";
import "../redux/slice/auth/axiosInstance";
export const store = configureStore({
  reducer: {
    auth: loginReducer,
    category: addCategoryReducer,
    categoryList: getCategoryReducer,
    createSubCategory: createSubCategoryReducer,
    getSubCategory: getSubCategoryReducer,
    updateSubCategory: updateSubCategoryReducer,
    getAllCategories: getAllCategoriesReducer,
    toggleSubCategoryStatus: toggleSubCategoryStatusReducer,
    updateCategory: updateCategoryReducer,
    categoryStatus: updateStatusReducer,
    vendor: vendorReducer,
    vendorList: vendorListReducer,
    vendorDetail: vendorDetailReducer,
    updateVendor: updateVendorReducer,
    categoryboth: categoryReducer,
    banner: bannerReducer,
    vendorBanners: vendorBannerReducer,
    editBanner: editBannerReducer,
    deleteBanner: deleteBannerReducer,
    addService: addServiceReducer,
    vendorServices: vendorServicesReducer,
    serviceDetails: serviceDetailsReducer,
    updateService: updateServiceReducer,
    deleteService: deleteServiceReducer,
    addGallery: addGalleryReducer,
    viewGallery: viewGalleryReducer,
    galleryDetail: galleryDetailReducer,
    updateGallery: galleryReducer,
    deleteGallery: deleteGalleryReducer,
    stateandcity: stateAndCityReducer,
    bannerPageCategory: bannerCategoryPagesReducer,
    addBanner: addBannerReducer,
    bannerList: bannerListReducer,
    bannerDetails: bannerDetailsReducer,
    updateBanner: updateBannerReducer,
    removeBanner: removeBannerReducer,
    enquiry: enquiryReducer,
    viewEnquiry: viewEnquiryReducer,
    customer: customerReducer,
    customerprofile: customerProfileReducer,
    customerEnquiry: customerEnquiryReducer,
    customerStatus: toggleCustomerStatusReducer,
    keywords: keywordReducer,
    keywordManagement: keywordManagementReducer,
    editKeyword: editKeywordReducer,
    keywordDetail: keywordDetailReducer,
    telecaller: telecallerReducer,
    topRated: topRatedReducer,
    gettelecaller: gettelecallerReducer,
    viewTelecaller: viewTelecallerReducer,
    updatetelecaller: updatetelecallerReducer,
    telecallerDatabase: telecallerDatabaseReducer,
    telecallerAssignedLeads: telecallerAssignedLeadsReducer,
    planCategory: planCategoryReducer,
    planValidation: planValidationReducer,
    createPlan: createPlanReducer,
    getPlans: getPlanReducer,
    getPlanById: getPlanByIdReducer,
    getalllocation: getalllocationReducer,
    businessType: businessTypeReducer,
    planSubCategory: planSubCategoryReducer,
    blog: blogReducer,
    getblog: getBlogReducer,
    blogDetail: blogDetailReducer,
    editBlog: editBlogReducer,
    faq: faqReducer,
    getfaq: getFaqReducer,
    viewfaq: viewFaqReducer,
    updatefaq: updateFaqReducer,
    service: serviceReducer,
    getservice: getserviceReducer,
    revenue: revenueReducer,
    revenueDetails: revenueDetailsReducer,
    city: cityReducer,
    uploadVendor: uploadVendorReducer,
    dashboard: dashboardReducer,
    adminVendorBanners: adminVendorBannerReducer,
  },
});

export default store;

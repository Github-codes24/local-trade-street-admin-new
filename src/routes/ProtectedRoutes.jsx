import { Route } from "react-router-dom";

import Dashboard from "../modules/dashboard/Dashboard";
import Notification from "../modules/Notification/Notification";
import AdminProfile from "../modules/AdminProfile/AdminProfile";

import EnquiryManagement from "../modules/enquiryManagement/EnquiryManagement";
import ViewEnquiry from "../modules/enquiryManagement/viewEnquiry/ViewEnquiry";

import BlogManagement from "../modules/blogManagement/BlogManagement";
import AddBlog from "../modules/blogManagement/AddBlog";
import ViewBlog from "../modules/blogManagement/ViewBlog";
import EditBlog from "../modules/blogManagement/UpdateBlog";

import CustomerManagement from "../modules/customerManagement/CustomerManagement";

import BusinessUserManagement from "../modules/businessUserManagement/BusinessUserManagement";
import BusinessUserDetailsPage from "../modules/businessUserManagement/BusinessUserDetailsPage";
import ViewBusinessEnquiry from "../modules/businessUserManagement/ViewBusinessEnquiry";

import CategoryManagement from "../modules/categoryManagement/CategoryManagement";
import AddCategory from "../modules/categoryManagement/AddCategory";
import EditCategory from "../modules/categoryManagement/EditCategory";
import SubCategoryManagement from "../modules/subCategoryManagement/SubCategoryManagement";

import RevenueManagement from "../modules/revenueManagement/RevenueManagement";
import RevenueDetails from "../modules/revenueManagement/RevenueDetails";
import AddSubCategory from "../modules/subCategoryManagement/AddSubCategory";
import EditSubCategory from "../modules/subCategoryManagement/EditSubCategory";
import KeywordManagement from "../modules/keywordManagement/KeywordManagement";
import LocationManagement from "../modules/locationManagement/LocationManagement";

import BannerManagement from "../modules/bannerManagement/BannerManagement";
import SiteSettings from "../modules/settings/SiteSettings";
import BannerDetails from "../modules/bannerManagement/BannerDetails";
import EditBanner from "../modules/bannerManagement/EditBanner";
import AddBannerManagement from "../modules/bannerManagement/AddBannerManagement";

import SubscriptionManagement from "../modules/subscriptionManagement/SubscriptionManagement";
import AddSubscriptions from "../modules/subscriptionManagement/AddSubscriptions";
import EditSubscriptions from "../modules/subscriptionManagement/EditSubscriptions";

import Settings from "../modules/Settings/Settings";
import EditCity from "../modules/locationManagement/EditCity";
import AddCity from "../modules/locationManagement/AddCity";

// import TelecallerManagement from "../modules/telecallerManagement/TelecallerManagement";
// import AddTelecallerManagemet from "../modules/telecallerManagement/addTelecallerManagement/AddTelecallerManagemet";
// import EditTelecallerManagement from "../modules/telecallerManagement/editTelecallerManagement/EditTelecallerManagement";

import VendorManagement from "../modules/vendorManagement/VendorManagement";
import VendorDetails from "../modules/vendorManagement/VendorDetails";
import VendorBanner from "../modules/vendorManagement/VendorBanner";
import AddBanner from "../modules/vendorManagement/AddBanner";
import VendorItem from "../modules/vendorManagement/VendorItem";
import AddItem from "../modules/vendorManagement/AddItem";
import VendorGallery from "../modules/vendorManagement/VendorGallery";
import AddGallery from "../modules/vendorManagement/AddGallery";
import AddVendor from "../modules/vendorManagement/AddVendor";
import CustomerProfile from "../modules/customerManagement/customerProfile/CustomerProfile";
import ViewCustomerProfile from "../modules/customerManagement/customerProfile/viewcustomerProfile/ViewCustomerProfile";
import EditVendor from "../modules/vendorManagement/EditVendor";
import VendorEditBanner from "../modules/vendorManagement/EditBanner";
import ViewService from "../modules/vendorManagement/ViewService";
import UpdateItem from "../modules/vendorManagement/EditService";
import EditGallery from "../modules/vendorManagement/EditGallery";
import VendorFaq from "../modules/vendorManagement/VendorFaq";
import AddKeyword from "../modules/keywordManagement/AddKeyword";
import EditKeyword from "../modules/keywordManagement/EditKeyword";
import ViewKeyword from "../modules/keywordManagement/ViewKeyword";
// import ViewTelecallerManagement from "../modules/telecallerManagement/ViewTelecallerManagement";
import ViewSubscriptions from "../modules/subscriptionManagement/ViewSubscriptionModal";
import FaqManagement from "../modules/faqManagement/FaqManagement";
import AddFaq from "../modules/faqManagement/AddFaq";
import ViewFaq from "../modules/faqManagement/ViewFaq";
import EditFaq from "../modules/faqManagement/UpdateFaq";
import Service from "../modules/serviceManagement/Service";
import AddService from "../modules/serviceManagement/AddService";
import ViewServiceManagement from "../modules/serviceManagement/ViewService";
import EditService from "../modules/serviceManagement/EditService";
import TopListedManagement from "../modules/topListedManagement/TopListedManagement";
// import TeleCallerDatabase from "../modules/telecallerDatabase/TeleCallerDatabase";


export const getProtectedRoutesList = () => (
  <>
    <Route index element={<Dashboard />} />

    <Route path="/enquiry" element={<EnquiryManagement />} />
    <Route path="/enquiry/view/:id" element={<ViewEnquiry />} />

    <Route path="/customer" element={<CustomerManagement />} />
    <Route path="/customer/profile" element={<CustomerProfile />} />
    <Route path="/customer/view-enquiry" element={<ViewCustomerProfile />} />
    <Route path="/business-user" element={<BusinessUserManagement />} />
    <Route
      path="/BusinessUserDetailsPage/:id"
      element={<BusinessUserDetailsPage />}
    />
    <Route
      path="/ViewBusinessEnquery/:id"
      element={<ViewBusinessEnquiry />}
    />

    {/* Vendor & Top-Listed Management */}
    <Route path="/top-listed" element={<TopListedManagement />} />
    <Route path="/toplisted" element={<TopListedManagement />} />
    <Route path="/top-listed-management" element={<TopListedManagement />} />
    <Route path="/toprated" element={<TopListedManagement />} />
    <Route path="/top-rated" element={<TopListedManagement />} />
    <Route path="/vendor" element={<VendorManagement />} />
    <Route path="/addvendor" element={<AddVendor />} />
    <Route path="/vendor/:id" element={<VendorDetails />} />
    <Route path="/vendor/:id/edit" element={<EditVendor />} />
    <Route path="/vendor/edit/:id" element={<EditVendor />} />
    <Route path="/vendor/:id/banners" element={<VendorBanner />} />
    <Route path="/vendor/:id/banners/add" element={<AddBanner />} />
    <Route
      path="/vendor/:id/banners/edit/:bannerId"
      element={<VendorEditBanner />}
    />
    <Route path="/vendor/:id/items" element={<VendorItem />} />
    <Route path="/vendor/:id/items/add" element={<AddItem />} />
    <Route
      path="/vendor/:id/items/view/:serviceId"
      element={<ViewService />}
    />
    <Route
      path="/vendor/:id/items/edit/:serviceId"
      element={<UpdateItem />}
    />
    <Route path="/vendor/:id/gallery" element={<VendorGallery />} />
    <Route path="/vendor/:id/gallery/add" element={<AddGallery />} />
    <Route
      path="/vendor/:id/gallery/edit/:photoId"
      element={<EditGallery />}
    />
    <Route path="/vendor/:id/faqs" element={<VendorFaq />} />

    <Route path="/blog" element={<BlogManagement />} />
    <Route path="/blog/add-blog" element={<AddBlog />} />
    <Route path="/blog/view/:id" element={<ViewBlog />} />
    <Route path="/blog/edit/:id" element={<EditBlog />} />

    {/* Telecaller Management */}
    {/* <Route path="/telecaller" element={<TelecallerManagement />} />
    <Route
      path="/telecaller/add-telecaller"
      element={<AddTelecallerManagemet />}
    />
    <Route
      path="/telecaller/view-telecaller/:id"
      element={<ViewTelecallerManagement />}
    />
    <Route
      path="/telecaller/edit-telecaller/:id"
      element={<EditTelecallerManagement />}
    />

    <Route path="/telecaller-database" element={<TeleCallerDatabase />} /> */}

    <Route path="/category" element={<CategoryManagement />} />
    <Route path="/category/add-category" element={<AddCategory />} />
    <Route path="/category/edit-category/:id" element={<EditCategory />} />
    <Route path="/sub-category" element={<SubCategoryManagement />} />
    <Route path="/add-sub-category" element={<AddSubCategory />} />
    <Route path="/sub-category/add-subcategory" element={<AddSubCategory />} />
    <Route path="/sub-category/add" element={<AddSubCategory />} />
    <Route path="/edit-sub-category/:id" element={<EditSubCategory />} />

    <Route path="/revenue" element={<RevenueManagement />} />
    <Route path="/revenue/revenue-details/:id" element={<RevenueDetails />} />

    <Route path="/keyword" element={<KeywordManagement />} />
    <Route path="/addkeyword" element={<AddKeyword />} />
    <Route path="/editkeyword/:id" element={<EditKeyword />} />
    <Route path="/viewkeyword/:id" element={<ViewKeyword />} />

    <Route path="/banner" element={<BannerManagement />} />
    <Route path="/settings" element={<SiteSettings />} />
    <Route path="/banner/banner-details/:id" element={<BannerDetails />} />
    <Route path="/banner/banner-edit/:id" element={<EditBanner />} />
    <Route path="/banner/add-banner" element={<AddBannerManagement />} />

    <Route path="/subscription" element={<SubscriptionManagement />} />
    <Route
      path="/subscription/add-subscriptions"
      element={<AddSubscriptions />}
    />
    <Route
      path="/subscription/view-subscriptions/:id"
      element={<ViewSubscriptions />}
    />
    <Route
      path="/subscription/edit-subscriptions/:id"
      element={<EditSubscriptions />}
    />

    <Route path="/faq" element={<FaqManagement />} />
    <Route path="/faq/add-faq" element={<AddFaq />} />
    <Route path="/faq/edit/:id" element={<EditFaq />} />
    <Route path="/faq/view/:id" element={<ViewFaq />} />

    <Route path="/service" element={<Service />} />
    <Route path="/service/add" element={<AddService />} />
    <Route path="/service/edit/:id" element={<EditService />} />
    <Route path="/service/view/:id" element={<ViewServiceManagement/>} />

    <Route path="/settings" element={<Settings />} />
    <Route path="/notification" element={<Notification />} />
    <Route path="/admin-profile" element={<AdminProfile />} />
    <Route path="/edit-city" element={<EditCity />} />
    <Route path="/add-city" element={<AddCity />} />
  </>
);

import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { logout } from "../../redux/slice/auth/loginSlice";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  HelpCircle,
  List,
  Tag,
  Layers,
  DollarSign,
  Key,
  MapPin,
  Image,
  CreditCard,
  LogOut,
  Settings,
  User,
  Briefcase,
  Building2,
  Star,
  Headphones,
  Database,
  X,
} from "lucide-react";

import logo from "../../assets/CompanyLogo.svg";
import ConfirmModal from "../common/ConfirmModal";
import { useDispatch } from "react-redux";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/" },
  {
    id: "enquiry",
    label: "Enquiry Management",
    icon: ClipboardList,
    path: "/enquiry",
  },
  {
    id: "customer",
    label: "Customer Management",
    icon: Users,
    path: "/customer",
  },
  {
    id: "business-user",
    label: "Business User Management",
    icon: Building2,
    path: "/business-user",
  },
  { id: "vendor", label: "Service Provider Management", icon: User, path: "/vendor" },
  {
    id: "top-listed",
    label: "Top Listed Management",
    icon: Star,
    path: "/top-listed",
  },
  {
    id: "category",
    label: "Category Management",
    icon: Tag,
    path: "/category",
  },
  {
    id: "sub-category",
    label: "Sub-Category Management",
    icon: Layers,
    path: "/sub-category",
  },
  {
    id: "service",
    label: "Service Management",
    icon: Briefcase,
    path: "/service",
  },
  {
    id: "revenue",
    label: "Revenue Management",
    icon: DollarSign,
    path: "/revenue",
  },
  { id: "keyword", label: "Keyword Management", icon: Key, path: "/keyword" },
  {
    id: "location",
    label: "Location Management",
    icon: MapPin,
    path: "/location",
  },
  { id: "banner", label: "Banner Management", icon: Image, path: "/banner" },
  { id: "settings", label: "Site Settings", icon: Settings, path: "/settings" },
  {
    id: "subscription",
    label: "Subscription Management",
    icon: CreditCard,
    path: "/subscription",
  },
  {
    id: "telecaller",
    label: "Telecaller Management",
    icon: Headphones,
    path: "/telecaller",
  },
  {
    id: "telecaller-database",
    label: "Telecaller Database",
    icon: Database,
    path: "/telecaller-database",
  },
  { id: "listing", label: "Blog Management", icon: List, path: "/blog" },
  { id: "faq", label: "Faq Management", icon: HelpCircle, path: "/faq" },
];

const BOTTOM_ITEMS = [
  {
    id: "logout",
    label: "Logout",
    icon: LogOut,
    path: "/login",
    isLogout: true,
  },
];

const SidebarLogo = ({ onClose }) => (
  <div className="flex items-center justify-between h-16 px-4 border-b border-gray-100 flex-shrink-0 bg-white">
    <div className="flex items-center min-w-0 flex-1">
      <img
        src={logo}
        alt="Local Trade Street"
        className="h-auto w-52 max-w-full object-contain flex-shrink-0"
      />
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        className="md:hidden text-gray-500 hover:text-gray-800 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        aria-label="Close menu"
      >
        <X size={20} />
      </button>
    )}
  </div>
);

const NavItem = ({ item, onClick }) => {
  const Icon = item.icon;
  const location = useLocation();
  const currentPath = location.pathname.toLowerCase();
  const targetPath = item.path.toLowerCase();

  const checkActive = () => {
    if (item.path === "/") return currentPath === "/";

    if (currentPath === targetPath) return true;

    if (currentPath.startsWith(targetPath + "/")) return true;

    const mapping = {
      vendor: ["/addvendor", "/vendor/"],
      "sub-category": ["/add-sub-category", "/edit-sub-category"],
      keyword: ["/addkeyword", "/editkeyword", "/viewkeyword"],
      location: ["/location", "/add-city", "/edit-city"],
      telecaller: ["/telecaller/"],
    };

    if (mapping[item.id]) {
      return mapping[item.id].some((route) => currentPath.startsWith(route));
    }
    return false;
  };
  const isActive = checkActive();

  const baseClass =
    "w-full flex items-center gap-2.5 px-3 py-2.5 text-left rounded-xl transition-all duration-200 group min-h-[42px]";

  const activeClass = "bg-[#E23E08] text-white font-semibold shadow-sm";

  const inactiveClass =
    "text-[#353535] font-medium hover:bg-orange-50 hover:text-[#E23E08]";

  return (
    <li>
      <NavLink
        to={item.path}
        onClick={onClick}
        className={`${baseClass} ${isActive ? activeClass : inactiveClass}`}
      >
        <Icon
          className="w-4 h-4 flex-shrink-0"
          strokeWidth={isActive ? 2.5 : 2}
        />
        <span className="text-[13px] leading-snug flex-1 text-left truncate" title={item.label}>
          {item.label}
        </span>
        {item.badge && (
          <span
            className={`text-[10px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider border shrink-0 ${
              isActive
                ? "bg-white text-emerald-800 border-white shadow-xs"
                : "bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse"
            }`}
          >
            {item.badge}
          </span>
        )}
      </NavLink>
    </li>
  );
};

const Sidebar = ({ onClose }) => {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(logout());
    setShowLogoutModal(false);
    navigate("/login", { replace: true });
  };

  return (
    <>
      <aside className="w-[270px] min-w-[270px] shrink-0 flex-shrink-0 h-screen sticky top-0 bg-white border-r border-[#E2E8F0] flex flex-col shadow-sm overflow-x-hidden">
        <div className="sticky top-0 z-10 bg-white">
          <SidebarLogo onClose={onClose} />
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <nav className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide px-3 py-2">
            <ul className="space-y-0.5">
              {NAV_ITEMS.map((item) => (
                <NavItem key={item.id} item={item} onClick={onClose} />
              ))}
            </ul>
          </nav>

          <div className="p-3 border-t border-gray-100 shrink-0 bg-white">
            <ul className="space-y-0.5">
              {BOTTOM_ITEMS.map((item) =>
                item.isLogout ? (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        if (typeof onClose === "function") onClose();
                        setShowLogoutModal(true);
                      }}
                      className="w-full h-[42px] flex items-center gap-3 px-3 py-2.5 rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white hover:border-red-600 text-[14px] font-bold transition-all shadow-xs cursor-pointer"
                    >
                      <item.icon className="w-4 h-4" strokeWidth={2} />
                      <span className="leading-[1]">{item.label}</span>
                    </button>
                  </li>
                ) : (
                  <NavItem key={item.id} item={item} onClick={onClose} />
                ),
              )}
            </ul>
          </div>
        </div>
      </aside>

      <ConfirmModal
        isOpen={showLogoutModal}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        cancelText="Cancel"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </>
  );
};

export default Sidebar;

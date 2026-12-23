import { Bell, ChevronDown, Menu, User, LayoutDashboard, Image, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { getAdminSocket } from '../../utils/socket'
import { logout } from '../../redux/slice/auth/loginSlice'
import ConfirmModal from '../common/ConfirmModal'

const NotificationBell = () => {
  const navigate = useNavigate()
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkAdminNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          if (isMounted) setHasUnread(false);
          return;
        }

        const RAW_BASE = (
          import.meta.env.VITE_API_BASE_URL ||
          "https://e-talash-backend.onrender.com/api"
        ).replace(/\/admin\/?$/, "");

        const [enqRes, pendingBizRes] = await Promise.allSettled([
          axios.get(
            `${RAW_BASE}/admin/customerenquiry/getallenquiry?page=1&limit=5`,
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          axios.get(
            `${RAW_BASE}/admin/vendor/business-listings/pending?limit=5`,
            { headers: { Authorization: `Bearer ${token}` } }
          ),
        ]);

        const enqList =
          enqRes.status === "fulfilled" && Array.isArray(enqRes.value.data?.data)
            ? enqRes.value.data.data
            : enqRes.status === "fulfilled" && Array.isArray(enqRes.value.data)
            ? enqRes.value.data
            : [];

        const pendingList =
          pendingBizRes.status === "fulfilled" &&
          Array.isArray(pendingBizRes.value.data?.data)
            ? pendingBizRes.value.data.data
            : [];

        const combined = [...enqList, ...pendingList];

        if (combined.length > 0) {
          const timestamps = combined
            .map((item) => {
              if (item.updatedAt || item.createdAt) {
                return new Date(item.updatedAt || item.createdAt).getTime();
              }
              if (item._id && item._id.length === 24) {
                return parseInt(item._id.substring(0, 8), 16) * 1000;
              }
              return 0;
            })
            .filter((t) => !isNaN(t) && t > 0);

          const latestMs = timestamps.length > 0 ? Math.max(...timestamps) : 0;
          const lastViewed = localStorage.getItem("admin_last_notification_view");
          const lastViewedMs = lastViewed ? new Date(lastViewed).getTime() : 0;

          if (isMounted) {
            setHasUnread(latestMs > 0 && (!lastViewed || latestMs > lastViewedMs));
          }
        } else {
          if (isMounted) setHasUnread(false);
        }
      } catch {
        if (isMounted) setHasUnread(false);
      }
    };

    checkAdminNotifications();
    const socket = getAdminSocket();
    const handleNewAdminNotif = () => {
      if (isMounted) setHasUnread(true);
    };
    socket.on("admin:notification", handleNewAdminNotif);
    return () => {
      isMounted = false;
      socket.off("admin:notification", handleNewAdminNotif);
    };
  }, []);

  const handleClick = () => {
    localStorage.setItem(
      "admin_last_notification_view",
      new Date().toISOString()
    );
    setHasUnread(false);
    navigate("/notification");
  };

  return (
    <button
      type="button"
      className="relative cursor-pointer p-1.5 rounded-lg hover:bg-white/15 transition-colors flex items-center justify-center"
      onClick={handleClick}
      title={hasUnread ? "New notifications" : "Notifications"}
      aria-label="Notifications"
    >
      <Bell className="text-green-100 w-6 h-6 hover:text-white transition-colors" strokeWidth={1.8} />
      {hasUnread && (
        <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white border border-[#16A34A]"></span>
        </span>
      )}
    </button>
  );
};

const UserAvatar = ({ name, avatarSrc }) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(avatarSrc) && !imgError;
  const initial =
    typeof name === "string" && name.trim()
      ? name.trim().charAt(0).toUpperCase()
      : null;

  useEffect(() => {
    setImgError(false);
  }, [avatarSrc]);

  return (
    <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/40 bg-gray-300 flex-shrink-0 flex items-center justify-center">
      {showImage ? (
        <img
          src={avatarSrc}
          alt={typeof name === "string" ? name : "Admin"}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full bg-emerald-700 flex items-center justify-center text-white text-xs font-bold select-none">
          {initial || <User size={16} className="text-white/90" />}
        </div>
      )}
    </div>
  );
};

const UserInfo = ({ name, email, menuOpen }) => (
  <div className="flex items-center gap-1.5 cursor-pointer group max-w-[150px] sm:max-w-[200px]">
    <div className="flex flex-col leading-tight min-w-0">
      <span className="text-white text-sm font-semibold truncate">
        {typeof name === "string" && name.trim() ? name.trim() : "Admin"}
      </span>
      <span className="text-white/80 text-xs truncate">
        {typeof email === "string" && email.trim() ? email.trim() : "admin@e-talash.com"}
      </span>
    </div>
    <ChevronDown
      className={`text-white w-4 h-4 transition-transform duration-200 shrink-0 ${
        menuOpen ? "rotate-180" : ""
      }`}
      strokeWidth={2}
    />
  </div>
);

// ─── Main Navbar ───────────────────────────────────────────────────────────────
const Navbar = ({ onToggleMobileMenu }) => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  // Redux store se user data nikalna
  const { user } = useSelector((state) => state.auth)

  return (
    <header className="w-full sticky top-0 h-16 bg-[#007334] z-40 flex items-center justify-between px-4 sm:px-6 shadow-md shrink-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="md:hidden text-white p-1.5 -ml-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          <Menu size={22} />
        </button>
        <div className="flex flex-col leading-tight">
          <span className="text-white text-xs font-normal opacity-90">Welcome</span>
          <span className="text-white text-sm sm:text-base font-bold tracking-wide">
            {user?.role?.toUpperCase() || 'ADMIN'}
          </span>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <NotificationBell />

        <div ref={menuRef} className="relative">
          <div
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 cursor-pointer select-none"
          >
            <UserAvatar name={user?.name} avatarSrc={user?.picture || user?.profile_image || null} />
            <UserInfo name={user?.name} email={user?.email} menuOpen={menuOpen} />
          </div>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50 text-gray-800">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/admin-profile');
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-emerald-50 hover:text-[#0e9a64] flex items-center gap-2.5 cursor-pointer"
              >
                <User size={15} />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/dashboard');
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-emerald-50 hover:text-[#0e9a64] flex items-center gap-2.5 cursor-pointer"
              >
                <LayoutDashboard size={15} />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/banner-management');
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-emerald-50 hover:text-[#0e9a64] flex items-center gap-2.5 cursor-pointer"
              >
                <Image size={15} />
                <span>Banner Management</span>
              </button>
              <div className="my-1 border-t border-gray-100" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                className="w-full px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <ConfirmModal
        isOpen={showLogoutModal}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        onConfirm={() => {
          setShowLogoutModal(false);
          dispatch(logout());
        }}
        onCancel={() => setShowLogoutModal(false)}
      />
    </header>
  )
}

export default Navbar;
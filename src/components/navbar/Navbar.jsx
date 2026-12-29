import { Bell, ChevronDown, Menu, User, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useState, useEffect, useRef } from 'react'
import { logout } from '../../redux/slice/auth/loginSlice'
import { API_CONFIGURED } from '../../services/api'
import {
  getUnreadNotificationState,
  markNotificationsRead,
} from '../../services/notificationService'
import { getAdminSocket } from '../../utils/socket'
import ConfirmModal from '../common/ConfirmModal'

const NotificationBell = () => {
  const navigate = useNavigate()
  const [hasUnread, setHasUnread] = useState(false)
  const [unreadStatusUnavailable, setUnreadStatusUnavailable] = useState(false)

  useEffect(() => {
    if (!API_CONFIGURED) {
      setUnreadStatusUnavailable(true)
      return undefined
    }

    let isMounted = true
    let receivedSocketNotification = false
    const checkNotifications = async () => {
      try {
        const result = await getUnreadNotificationState()
        if (isMounted) {
          setHasUnread(receivedSocketNotification || result.hasUnread)
          setUnreadStatusUnavailable(result.unavailableSources.length > 0)
        }
      } catch {
        if (isMounted) {
          setHasUnread(receivedSocketNotification)
          setUnreadStatusUnavailable(true)
        }
      }
    }

    checkNotifications()

    const handleNewNotification = () => {
      receivedSocketNotification = true
      setHasUnread(true)
      setUnreadStatusUnavailable(false)
    }
    const handleNotificationsRead = () => {
      receivedSocketNotification = false
      setHasUnread(false)
    }
    const handleSocketError = () => setUnreadStatusUnavailable(true)
    let socket
    try {
      socket = getAdminSocket()
      socket.on('admin:notification', handleNewNotification)
      socket.on('connect_error', handleSocketError)
    } catch {
      setUnreadStatusUnavailable(true)
    }
    window.addEventListener('admin:notifications-read', handleNotificationsRead)

    return () => {
      isMounted = false
      socket?.off('admin:notification', handleNewNotification)
      socket?.off('connect_error', handleSocketError)
      window.removeEventListener('admin:notifications-read', handleNotificationsRead)
    }
  }, [])

  const handleClick = () => {
    try {
      markNotificationsRead()
      setHasUnread(false)
      setUnreadStatusUnavailable(!API_CONFIGURED)
    } catch {
      setUnreadStatusUnavailable(true)
    }
    navigate('/notification')
  }

  return (
    <button
      type="button"
      className="relative cursor-pointer p-1.5 rounded-lg hover:bg-white/15 transition-colors flex items-center justify-center"
      onClick={handleClick}
      title={
        unreadStatusUnavailable
          ? 'Unread notification status unavailable'
          : hasUnread
            ? 'New notifications'
            : 'Notifications'
      }
      aria-label={
        unreadStatusUnavailable
          ? 'Notifications, unread status unavailable'
          : hasUnread
            ? 'Notifications, unread'
            : 'Notifications'
      }
    >
      <Bell className="text-white/90 w-6 h-6 hover:text-white transition-colors" strokeWidth={1.8} />
      {hasUnread && (
        <span className="absolute top-1 right-1 flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[#E8431A] bg-white" />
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
          alt=""
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full bg-[#D03B15] flex items-center justify-center text-white text-xs font-bold select-none">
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
      {typeof email === "string" && email.trim() && (
        <span className="text-white/80 text-xs truncate">{email.trim()}</span>
      )}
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
const Navbar = ({ onToggleMobileMenu, isMobileMenuOpen }) => {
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
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const { user } = useSelector((state) => state.auth)

  return (
    <header className="w-full sticky top-0 h-16 bg-[#E8431A] z-40 flex items-center justify-between px-4 sm:px-6 shadow-md shrink-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="md:hidden text-white p-1.5 -ml-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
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
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 cursor-pointer select-none"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Open administrator profile menu"
          >
            <UserAvatar name={user?.name} avatarSrc={user?.picture || user?.profile_image || null} />
            <UserInfo name={user?.name} email={user?.email} menuOpen={menuOpen} />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Administrator profile menu"
              className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50 text-gray-800"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/admin-profile');
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-orange-50 hover:text-[#E23E08] flex items-center gap-2.5 cursor-pointer"
              >
                <User size={15} />
                <span>My Profile</span>
              </button>
              <div className="my-1 border-t border-gray-100" />
              <button
                type="button"
                role="menuitem"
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
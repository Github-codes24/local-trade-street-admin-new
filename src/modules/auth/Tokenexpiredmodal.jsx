import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearTokenExpired, logout } from "../../redux/slice/auth/loginSlice";

const TokenExpiredModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tokenExpired } = useSelector((state) => state.auth);

  if (!tokenExpired) return null;

  const handleLogin = () => {
    dispatch(logout());
    dispatch(clearTokenExpired());
    navigate("/login");
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45">
      <div className="bg-white rounded-2xl px-8 py-9 w-full max-w-sm text-center shadow-xl mx-4">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="11"
                stroke="#E24B4A"
                strokeWidth="1.5"
              />
              <path
                d="M12 7v5"
                stroke="#E24B4A"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="16.5" r="1" fill="#E24B4A" />
            </svg>
          </div>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Session Expired
        </h2>
        <p className="text-sm text-gray-500 leading-relaxed mb-7">
          Your session has expired. Please log in again to continue.
        </p>
        <button
          onClick={handleLogin}
          className="w-full py-3 bg-red-500 hover:bg-red-600 active:scale-95 text-white text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer"
        >
          Login Again
        </button>
      </div>
    </div>
  );
};

export default TokenExpiredModal;

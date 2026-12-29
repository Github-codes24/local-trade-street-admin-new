// import { Routes, Route, Navigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import PublicRoutes from "./PublicRoutes";
// import ProtectedRoutes from "./ProtectedRoutes";
// import TokenExpiredModal from "../modules/auth/Tokenexpiredmodal";

// const AppRoutes = () => {
//   const { token } = useSelector((state) => state.auth);

//   return (
//     <>
//       <TokenExpiredModal />

//       <Routes>
//         {PublicRoutes()}
//         {ProtectedRoutes()}

//         <Route
//           path="*"
//           element={
//             <Navigate
//               to={token || localStorage.getItem("token") ? "/" : "/login"}
//               replace
//             />
//           }
//         />
//       </Routes>
//     </>
//   );
// };

// export default AppRoutes;



import { Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { getPublicRoutesList } from "./PublicRoutes";
import { getProtectedRoutesList } from "./ProtectedRoutes";
import TokenExpiredModal from "../modules/auth/Tokenexpiredmodal";
import { setTokenExpired } from "../redux/slice/auth/loginSlice";
import MainLayout from "../components/layout/MainLayout";
import { getTokenExpiry, isTokenExpired } from "../utils/token";

const PublicRouteWrapper = () => {
  const { token, tokenExpired } = useSelector((state) => state.auth);
  const localToken = localStorage.getItem("token");
  const activeToken = token || localToken;

  if (activeToken && !tokenExpired && !isTokenExpired(activeToken)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

const ProtectedLayout = () => {
  const { token, isAuthenticated, tokenExpired } = useSelector((state) => state.auth);
  const localToken = localStorage.getItem("token");
  const activeToken = token || localToken;

  if (!isAuthenticated || !activeToken || tokenExpired || isTokenExpired(activeToken)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

const AppRoutes = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    const handleSessionExpired = () => dispatch(setTokenExpired(true));
    window.addEventListener("admin:session-expired", handleSessionExpired);
    return () => window.removeEventListener("admin:session-expired", handleSessionExpired);
  }, [dispatch]);

  useEffect(() => {
    const activeToken = token || localStorage.getItem("token");
    if (!activeToken) return undefined;

    const expiresAt = getTokenExpiry(activeToken);
    if (expiresAt === null) return undefined;

    let timeoutId;
    const checkExpiry = () => {
      const remainingMs = expiresAt * 1000 - Date.now();
      if (remainingMs <= 0) {
        dispatch(setTokenExpired(true));
        return;
      }
      timeoutId = window.setTimeout(
        checkExpiry,
        Math.min(remainingMs, 2_147_000_000)
      );
    };

    if (isTokenExpired(activeToken)) {
      dispatch(setTokenExpired(true));
    } else {
      checkExpiry();
    }

    return () => window.clearTimeout(timeoutId);
  }, [dispatch, location.pathname, token]);

  return (
    <>
      <TokenExpiredModal />

      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRouteWrapper />}>
          {getPublicRoutesList()}
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedLayout />}>
          <Route element={<MainLayout />}>
            {getProtectedRoutesList()}
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <Navigate
              to={localStorage.getItem("token") ? "/" : "/login"}
              replace
            />
          }
        />
      </Routes>
    </>
  );
};

export default AppRoutes;
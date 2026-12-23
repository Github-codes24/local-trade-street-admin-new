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

// ✅ Frontend pe JWT decode karke expiry check
const isTokenExpired = (token) => {
  try {
    if (!token || typeof token !== "string") return false;
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1]));
    if (!payload || typeof payload.exp !== "number") return false;
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch {
    return false;
  }
};

const PublicRouteWrapper = () => {
  const { token, tokenExpired } = useSelector((state) => state.auth);
  const localToken = localStorage.getItem("token");
  const activeToken = token || localToken;

  if (activeToken && !tokenExpired) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

const ProtectedLayout = () => {
  const { token } = useSelector((state) => state.auth);
  const localToken = localStorage.getItem("token");
  const isAuthenticated = token || localToken;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

const AppRoutes = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    const localToken = localStorage.getItem("token");

    if (!localToken) return;

    if (isTokenExpired(localToken)) {
      // ✅ Token expire — modal dikhao
      dispatch(setTokenExpired(true));
    }
  }, [location.pathname]); // ✅ Har route change pe check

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
import { Route, Navigate } from "react-router-dom";
import Login from "../modules/auth/Login";

export const getPublicRoutesList = () => (
  <>
    <Route path="/login" element={<Login />} />
    <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
    <Route path="/otp" element={<Navigate to="/login" replace />} />
    <Route path="/reset-password" element={<Navigate to="/login" replace />} />
    <Route path="/password-reset-success" element={<Navigate to="/login" replace />} />
  </>
);

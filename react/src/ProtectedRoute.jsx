import React from "react";
import { Navigate } from "react-router-dom";
import { hasValidToken } from "./api";

const ProtectedRoute = ({ children }) => {
    return hasValidToken() ? children : <Navigate to='/login' replace />;
};

export default ProtectedRoute;

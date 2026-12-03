
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

function ProtectedRoute({ requiredRole }) {

    const { isAuthenticated, hasRole, authType } = useAuth();

    // Check authentication
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Only customer sessions can access customer protected routes
    if (authType !== "customer") {
        return <Navigate to="/home" replace />;
    }

    // Check required role
    if (requiredRole && !hasRole(requiredRole)) {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;

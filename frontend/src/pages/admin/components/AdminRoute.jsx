
import { Navigate, Outlet } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";
import { useAuth } from "../../../context/AuthContext";

function AdminRoute({ allowedRoles = ["Admin"] }) {

    const { isAuthenticated, hasRole, authType } = useAuth();

    // Check authentication
    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace />;
    }

    // Only admin sessions can access admin routes
    if (authType !== "admin") {
        return <Navigate to="/home" replace />;
    }

    // Check allowed roles
    if (!hasRole(allowedRoles)) {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;

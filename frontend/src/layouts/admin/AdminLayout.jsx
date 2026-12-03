
import { Outlet, useNavigate, Navigate } from "react-router-dom";

import Sidebar from "../../pages/admin/components/Sidebar";
import { useAuth } from "../../context/AuthContext";



function AdminLayout() {

    const { logout, isAuthenticated, hasRole } = useAuth();
    const navigate = useNavigate();

    // Protect admin layout
    if (!isAuthenticated || !hasRole("Admin")) {
        return <Navigate to="/home" replace />;
    }

    const handleLogout = () => {
        logout();
        navigate("/admin/login", { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-[#101113] text-[#f4f1e9]">

            {/* Admin Sidebar */}
            <Sidebar onLogout={handleLogout} />

            {/* Admin Page Content */}
            <main className="min-w-0 flex-1 overflow-x-auto">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;

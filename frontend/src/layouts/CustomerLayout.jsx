
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-gray-100">

            {/* Sidebar */}
            <Sidebar onLogout={handleLogout} />

            {/* Admin Page Content */}
            <main className="min-w-0 flex-1 overflow-x-auto">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;


import {
    NavLink,
} from "react-router-dom";

import {
    LayoutDashboard,
    Package,
    Tags,
    ShoppingCart,
    Users,
    UserCircle,
    LogOut,
    Home,
} from "lucide-react";

function Sidebar({ onLogout }) {

    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "Products",
            path: "/admin/products",
            icon: Package,
        },
        {
            name: "Categories",
            path: "/admin/categories",
            icon: Tags,
        },
        // {
        //     name: "Orders",
        //     path: "/admin/orders",
        //     icon: ShoppingCart,
        // },
        // {
        //     name: "Customers",
        //     path: "/admin/customers",
        //     icon: Users,
        // },
        // {
        //     name: "Profile",
        //     path: "/admin/profile",
        //     icon: UserCircle,
        // },
        // {
        //     name: "Home",
        //     path: "/admin/home",
        //     icon: Home,
        // },
    ];

    return (
        <aside className="sticky top-0 flex h-screen min-h-screen w-[75px] shrink-0 flex-col border-r border-white/10 bg-[#171819] px-2.5 py-6 md:w-[260px] md:px-[18px] md:py-7">

            {/* Brand */}
            <div className="border-b border-white/10 px-2.5 pb-7">

                <h2 className="text-center font-serif text-2xl font-semibold tracking-wider text-[#c9a96e] md:text-left">
                    <span className="hidden md:inline">NOVA.</span>
                    <span className="md:hidden">N</span>
                </h2>

                <span className="mt-1.5 hidden text-[10px] tracking-[2px] text-gray-400 md:block">
                    ADMIN PANEL
                </span>

            </div>

            {/* Navigation */}
            <nav className="mt-8 flex flex-1 flex-col gap-2 overflow-y-auto">

                <p className="mb-2 ml-2.5 hidden text-[11px] font-semibold tracking-[2px] text-gray-500 md:block">
                    MENU
                </p>

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    return (
                        <NavLink
                            to={item.path}
                            key={item.name}
                            title={item.name}
                            className={({ isActive }) =>
                                `flex items-center justify-center gap-[13px] rounded-sm px-3 py-3 text-sm transition-all duration-300 md:justify-start ${
                                    isActive
                                        ? "border-l-[3px] border-[#c9a96e] bg-[#34302A] text-[#c9a96e]"
                                        : "border-l-[3px] border-transparent text-gray-400 hover:bg-[#292929] hover:text-[#f4f1e9]"
                                }`
                            }
                        >
                            <Icon size={19} className="shrink-0" />

                            <span className="hidden md:inline">
                                {item.name}
                            </span>

                        </NavLink>
                    );
                })}

            </nav>

            {/* Logout */}
            <div className="mt-auto border-t border-white/10 pt-5">

                <button
                    type="button"
                    onClick={onLogout}
                    title="Logout"
                    className="flex w-full items-center justify-center gap-[13px] rounded-sm px-3 py-3 text-sm text-gray-400 transition-all duration-300 hover:bg-[#292323] hover:text-red-400 md:justify-start"
                >
                    <LogOut size={19} className="shrink-0" />

                    <span className="hidden md:inline">
                        Logout
                    </span>

                </button>

            </div>

        </aside>
    );
}

export default Sidebar;

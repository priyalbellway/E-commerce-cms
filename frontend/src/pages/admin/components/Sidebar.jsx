
import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Package,
    Tags,
    Award,
    Layers,
    FolderTree,
    Images,
    TicketPercent,
    LogOut,
    ShoppingCart,
    ClipboardList,
    Settings,
} from "lucide-react";

function Sidebar({ onLogout }) {

    const menuSections = [
        {
            title: "OVERVIEW",
            items: [
                {
                    name: "Dashboard",
                    path: "/admin/dashboard",
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            title: "CATALOG MANAGEMENT",
            items: [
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
                {
                    name: "Subcategory Groups",
                    path: "/admin/subcategory-groups",
                    icon: FolderTree,
                },
                {
                    name: "Subcategories",
                    path: "/admin/subcategories",
                    icon: Layers,
                },
                {
                    name: "Brands",
                    path: "/admin/brands",
                    icon: Award,
                },
                 {
            name: "Banner Management",
            path: "/admin/banners",
            icon: Images,
        },
            ],
        },

        {
    title: "OFFERS & DISCOUNTS",
    items: [
        {
            name: "Coupons",
            path: "/admin/coupons",
            icon: TicketPercent,
        },
    ],
},


        {
    title: "ORDER MANAGEMENT",
    items: [
        {
            name: "Orders",
            path: "/admin/orders",
            icon: ShoppingCart,
        },
        {
    name: "Cancellation Requests",
    path: "/admin/cancellation-requests",
    icon: ClipboardList,
},
    ],
},

{
    title: "STORE SETTINGS",
    items: [
        {
            name: "Checkout Settings",
            path: "/admin/checkout-settings",
            icon: Settings,
        },
    ],
},
     
    ];

    return (
        <aside className="sticky top-0 flex h-screen min-h-screen w-[75px] shrink-0 flex-col border-r border-white/10 bg-[#171819] px-2.5 py-6 md:w-[260px] md:px-[18px] md:py-7">

            {/* Brand */}
            <div className="border-b border-white/10 px-2.5 pb-2">
                <h2 className="text-center font-serif text-2xl font-semibold tracking-wider text-[#c9a96e] md:text-left">
                    <span className="hidden md:inline">NOVA.</span>
                    <span className="md:hidden">N</span>
                </h2>

                <span className="mt-1.5 hidden text-[10px] tracking-[2px] text-gray-400 md:block">
                    ADMIN PANEL
                </span>
            </div>

            {/* Navigation Sections */}
            <nav className="mt-8 flex flex-1 flex-col gap-7 overflow-y-auto">

                {menuSections.map((section) => (
                    <div key={section.title}>

                        {/* Section Heading */}
                        <p className="mb-3 ml-2.5 hidden text-[10px] font-semibold tracking-[2px] text-gray-500 md:block">
                            {section.title}
                        </p>

                        {/* Section Items */}
                        <div className="flex flex-col gap-2">

                            {section.items.map((item) => {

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

                        </div>
                    </div>
                ))}

            </nav>

            {/* Account / Logout */}
            <div className="mt-auto border-t border-white/10 pt-2.5">

                <p className="mb-1 ml-2.5 hidden text-[10px] font-semibold tracking-[2px] text-gray-500 md:block">
                    ACCOUNT
                </p>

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

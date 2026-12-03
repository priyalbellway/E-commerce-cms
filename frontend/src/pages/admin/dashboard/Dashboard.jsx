
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Package,
    Tags,
    ShoppingBag,
    ArrowUpRight,
    Activity,
} from "lucide-react";

import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";

function Dashboard() {
    const navigate = useNavigate();

    const [totalProducts, setTotalProducts] = useState(0);
    const [totalCategories, setTotalCategories] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [productResponse, categoryResponse] =
                    await Promise.all([
                        getProducts(),
                        getCategories()
                    ]);

                const productData =
                    productResponse?.data?.data ??
                    productResponse?.data ??
                    [];

                const categoryData =
                    categoryResponse?.data?.data ??
                    categoryResponse?.data ??
                    [];

                setTotalProducts(
                    Array.isArray(productData) ? productData.length : 0
                );

                setTotalCategories(
                    Array.isArray(categoryData) ? categoryData.length : 0
                );

            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const stats = [
        {
            title: "Total Products",
            value: totalProducts,
            description: "Products in your store",
            icon: Package,
        },
        {
            title: "Total Categories",
            value: totalCategories,
            description: "Available categories",
            icon: Tags,
        },
        {
            title: "Store Status",
            value: "Active",
            description: "NOVA store is running",
            icon: ShoppingBag,
        },
    ];

    const quickActions = [
        {
            title: "Manage Products",
            description: "Add, edit and manage your store products.",
            icon: Package,
            path: "/admin/products",
        },
        {
            title: "Manage Categories",
            description: "Create and organize product categories.",
            icon: Tags,
            path: "/admin/categories",
        },
    ];

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-5 lg:p-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
                        NOVA / ADMIN
                    </p>

                    <h1 className="mt-1.5 font-serif text-xl font-semibold">
                        Dashboard
                    </h1>

                    <p className="mt-1 text-[11px] text-gray-400">
                        Welcome to your NOVA store management panel.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 sm:self-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                    <span className="text-[10px] text-emerald-400">
                        Store Active
                    </span>
                </div>
            </div>

            {/* Store Overview */}
            <div className="relative mt-5 overflow-hidden border border-[#c9a96e]/20 bg-gradient-to-r from-[#24211c] to-[#18191b] px-4 py-3.5 sm:py-4">
                <div className="pointer-events-none absolute -right-8 -top-16 h-36 w-36 rounded-full border border-[#c9a96e]/10"></div>

                <div className="relative z-10">
                    <p className="text-[9px] font-semibold tracking-[2px] text-[#c9a96e]">
                        STORE OVERVIEW
                    </p>

                    <h2 className="mt-1.5 font-serif text-lg font-medium">
                        Welcome to NOVA.
                    </h2>

                    <p className="mt-1 max-w-xl text-[11px] leading-5 text-gray-400">
                        Manage your products and categories from one
                        centralized dashboard.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <div className="mt-5">
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-semibold tracking-[2px] text-[#c9a96e]">
                            OVERVIEW
                        </p>
                        <h2 className="mt-1 font-serif text-base">
                            Store Statistics
                        </h2>
                    </div>

                    <Activity size={15} className="text-gray-500" />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="border border-white/10 bg-[#18191b] p-3 transition duration-300 hover:border-[#c9a96e]/40"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-[11px] text-gray-400">
                                        {item.title}
                                    </p>

                                    <div className="border border-[#c9a96e]/20 bg-[#c9a96e]/10 p-2">
                                        <Icon size={16} className="text-[#c9a96e]" />
                                    </div>
                                </div>

                                <h3 className="mt-2 font-serif text-xl font-semibold">
                                    {loading ? "..." : item.value}
                                </h3>

                                <p className="mt-1 text-[10px] text-gray-500">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Quick Access */}
            <div className="mt-6">
                <div className="mb-3">
                    <p className="text-[9px] font-semibold tracking-[2px] text-[#c9a96e]">
                        QUICK ACCESS
                    </p>

                    <h2 className="mt-1 font-serif text-base">
                        Manage Your Store
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {quickActions.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.title}
                                onClick={() => navigate(item.path)}
                                className="group flex w-full items-center justify-between border border-white/10 bg-[#18191b] p-3 text-left transition duration-300 hover:border-[#c9a96e]/40 hover:bg-[#1d1e20]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="border border-[#c9a96e]/20 bg-[#c9a96e]/10 p-2.5">
                                        <Icon size={17} className="text-[#c9a96e]" />
                                    </div>

                                    <div>
                                        <h3 className="font-serif text-sm">
                                            {item.title}
                                        </h3>

                                        <p className="mt-1 text-[10px] text-gray-500">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>

                                <ArrowUpRight
                                    size={15}
                                    className="shrink-0 text-gray-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c9a96e]"
                                />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-between border-t border-white/10 pt-3 text-[10px] text-gray-600">
                <p>NOVA Admin Panel</p>
                <p>Store Management</p>
            </div>

        </div>
    );
}

export default Dashboard;

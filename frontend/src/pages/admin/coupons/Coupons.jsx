
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    TicketPercent,
    CheckCircle,
    XCircle,
    CalendarDays,
} from "lucide-react";

import {
    getCoupons,
    deleteCoupon,
} from "../../../services/couponService";

const Coupons = () => {
    const navigate = useNavigate();

    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchCoupons = async () => {
        try {
            setLoading(true);

            const response = await getCoupons();

            const data =
                response?.data?.data ??
                response?.data ??
                [];

            setCoupons(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching coupons:", error);
            alert(
                error?.response?.data?.message ||
                "Failed to load coupons."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleDelete = async (id, code) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete coupon "${code}"?`
        );

        if (!confirmed) return;

        try {
            await deleteCoupon(id);

            alert("Coupon deleted successfully.");
            fetchCoupons();
        } catch (error) {
            console.error("Error deleting coupon:", error);

            alert(
                error?.response?.data?.message ||
                "Failed to delete coupon."
            );
        }
    };

    const filteredCoupons = coupons.filter((coupon) =>
        coupon.code?.toLowerCase().includes(search.toLowerCase())
    );

    const activeCount = coupons.filter(
        (coupon) => coupon.is_active
    ).length;

    const inactiveCount = coupons.length - activeCount;

    const percentageCount = coupons.filter(
        (coupon) => coupon.discount_type === "percentage"
    ).length;

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "—";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatDiscount = (coupon) => {
        return coupon.discount_type === "percentage"
            ? `${coupon.discount_value}% OFF`
            : `₹${Number(coupon.discount_value).toLocaleString("en-IN")} OFF`;
    };

    const summaryCards = [
        {
            title: "Total Coupons",
            value: coupons.length,
            icon: TicketPercent,
        },
        {
            title: "Active Coupons",
            value: activeCount,
            icon: CheckCircle,
        },
        {
            title: "Inactive Coupons",
            value: inactiveCount,
            icon: XCircle,
        },
        {
            title: "Percentage Coupons",
            value: percentageCount,
            icon: TicketPercent,
        },
    ];

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-6">

            {/* Header */}
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-wide">
                        Coupon Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-400">
                        Create and manage discount coupons for customers.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/admin/coupons/add")}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#dfbd83]"
                >
                    <Plus size={18} />
                    Add New Coupon
                </button>
            </div>

            {/* Summary Cards */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-[#2a2b2d] bg-[#191a1c] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">
                                        {card.title}
                                    </p>

                                    <h2 className="mt-2 text-2xl font-semibold">
                                        {card.value}
                                    </h2>
                                </div>

                                <div className="rounded-lg bg-[#c9a96e]/10 p-3 text-[#c9a96e]">
                                    <Icon size={22} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Coupon Table */}
            <div className="overflow-hidden rounded-xl border border-[#2a2b2d] bg-[#191a1c]">

                {/* Search and Refresh */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#2a2b2d] p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-semibold">
                            All Coupons
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                            Manage your store discount coupons.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search coupon code..."
                                className="w-full rounded-lg border border-[#333] bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-[#c9a96e] sm:w-64"
                            />
                        </div>

                        <button
                            onClick={fetchCoupons}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-lg border border-[#3a3a3a] px-4 py-2.5 text-sm text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">
                        <thead>
                            <tr className="border-b border-[#2a2b2d] bg-[#141517] text-xs uppercase tracking-wider text-gray-400">
                                <th className="px-5 py-4">Coupon</th>
                                <th className="px-5 py-4">Discount</th>
                                <th className="px-5 py-4">Minimum Order</th>
                                <th className="px-5 py-4">Usage Limit</th>
                                <th className="px-5 py-4">Validity</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="px-5 py-12 text-center text-sm text-gray-400"
                                    >
                                        Loading coupons...
                                    </td>
                                </tr>
                            ) : filteredCoupons.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="px-5 py-12 text-center text-sm text-gray-400"
                                    >
                                        {search
                                            ? "No matching coupons found."
                                            : "No coupons created yet."}
                                    </td>
                                </tr>
                            ) : (
                                filteredCoupons.map((coupon) => (
                                    <tr
                                        key={coupon.id}
                                        className="border-b border-[#2a2b2d] transition hover:bg-[#202124]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="font-semibold tracking-wide text-[#c9a96e]">
                                                {coupon.code}
                                            </div>

                                            <div className="mt-1 text-xs text-gray-500">
                                                ID: #{coupon.id}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-md bg-[#c9a96e]/10 px-3 py-1.5 text-sm font-semibold text-[#c9a96e]">
                                                {formatDiscount(coupon)}
                                            </span>

                                            {coupon.maximum_discount && (
                                                <p className="mt-2 text-xs text-gray-500">
                                                    Max: ₹
                                                    {Number(
                                                        coupon.maximum_discount
                                                    ).toLocaleString("en-IN")}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-300">
                                            ₹
                                            {Number(
                                                coupon.minimum_order_amount || 0
                                            ).toLocaleString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-300">
                                            {coupon.usage_limit_per_user ?? "—"}
                                            <span className="ml-1 text-xs text-gray-500">
                                                / user
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-xs text-gray-300">
                                                <CalendarDays
                                                    size={14}
                                                    className="text-[#c9a96e]"
                                                />
                                                {formatDate(coupon.start_date)}
                                            </div>

                                            <div className="mt-2 text-xs text-gray-500">
                                                Till: {formatDate(coupon.expiry_date)}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            {coupon.is_active ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-medium text-green-400">
                                                    <CheckCircle size={13} />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400">
                                                    <XCircle size={13} />
                                                    Inactive
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `/admin/coupons/edit/${coupon.id}`
                                                        )
                                                    }
                                                    title="Edit Coupon"
                                                    className="rounded-lg border border-[#c9a96e]/30 p-2 text-[#c9a96e] transition hover:bg-[#c9a96e] hover:text-[#101113]"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleDelete(
                                                            coupon.id,
                                                            coupon.code
                                                        )
                                                    }
                                                    title="Delete Coupon"
                                                    className="rounded-lg border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500 hover:text-white"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-[#2a2b2d] px-5 py-4 text-xs text-gray-500">
                    Showing {filteredCoupons.length} of {coupons.length} coupons
                </div>
            </div>
        </div>
    );
};

export default Coupons;

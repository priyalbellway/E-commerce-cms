
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ShoppingBag,
    Clock,
    Truck,
    CheckCircle,
    RefreshCw,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    Filter,
    CalendarDays,
} from "lucide-react";

import { getAdminOrders } from "../../../services/orderService";

function Orders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [orderStatus, setOrderStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [minAmount, setMinAmount] = useState("");
    const [maxAmount, setMaxAmount] = useState("");
    const [perPage, setPerPage] = useState("10");

    const fetchOrders = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const filters = {
                page,
                per_page: perPage,
            };

            if (search.trim()) filters.search = search.trim();
            if (orderStatus) filters.order_status = orderStatus;
            if (paymentStatus) filters.payment_status = paymentStatus;
            if (fromDate) filters.from_date = fromDate;
            if (toDate) filters.to_date = toDate;
            if (minAmount !== "") filters.min_amount = minAmount;
            if (maxAmount !== "") filters.max_amount = maxAmount;

            const response = await getAdminOrders(filters);

            const paginator = response?.data;

            setOrders(
                Array.isArray(paginator?.data) ? paginator.data : []
            );

            setPagination({
                current_page: paginator?.current_page || 1,
                last_page: paginator?.last_page || 1,
                total: paginator?.total || 0,
                per_page: paginator?.per_page || Number(perPage),
            });

        } catch (err) {
            console.error("Admin orders fetch error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders(1);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchOrders(1);
    };

    const handleReset = () => {
        setSearch("");
        setOrderStatus("");
        setPaymentStatus("");
        setFromDate("");
        setToDate("");
        setMinAmount("");
        setMaxAmount("");
        setPerPage("10");

        setTimeout(() => {
            fetchOrders(1);
        }, 0);
    };

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-500/10 text-yellow-400",
            confirmed: "bg-blue-500/10 text-blue-400",
            processing: "bg-purple-500/10 text-purple-400",
            shipped: "bg-indigo-500/10 text-indigo-400",
            delivered: "bg-green-500/10 text-green-400",
            cancelled: "bg-red-500/10 text-red-400",
            paid: "bg-green-500/10 text-green-400",
            failed: "bg-red-500/10 text-red-400",
            unpaid: "bg-yellow-500/10 text-yellow-400",
            refunded: "bg-orange-500/10 text-orange-400",
        };

        return styles[String(status || "").toLowerCase()] ||
            "bg-gray-500/10 text-gray-400";
    };

    const formatStatus = (status) => {
        if (!status) return "N/A";

        return String(status)
            .replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatAmount = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const getCustomerName = (order) =>
        order.user?.name || order.customer_name || "Guest Customer";

    const getPaymentStatus = (order) =>
        order.payment_status || order.payments?.[0]?.payment_status || "N/A";

    const summaryCards = [
        {
            title: "Total Orders",
            value: pagination.total,
            description: "Orders received by store",
            icon: ShoppingBag,
            color: "text-[#c9a96e]",
        },
        {
            title: "Pending",
            value: orders.filter((order) => order.order_status === "pending").length,
            description: "Currently pending orders",
            icon: Clock,
            color: "text-yellow-400",
        },
        {
            title: "Processing",
            value: orders.filter((order) => order.order_status === "processing").length,
            description: "Orders being processed",
            icon: RefreshCw,
            color: "text-purple-400",
        },
        {
            title: "Delivered",
            value: orders.filter((order) => order.order_status === "delivered").length,
            description: "Successfully delivered",
            icon: CheckCircle,
            color: "text-green-400",
        },
    ];

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-6 lg:p-8">

            {/* HEADER */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
                        NOVA / ORDER MANAGEMENT
                    </p>

                    <h1 className="mt-2 font-serif text-2xl font-semibold">
                        All Orders
                    </h1>

                    <p className="mt-1 text-xs text-gray-400">
                        View, track and manage customer orders.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchOrders(pagination.current_page)}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 border border-white/15 px-4 py-2.5 text-xs text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="border border-white/10 bg-[#18191b] p-3 transition hover:border-[#c9a96e]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-[11px] text-gray-400">
                                    {item.title}
                                </p>
                                <Icon size={17} className={item.color} />
                            </div>

                            <h2 className="mt-2 font-serif text-2xl font-semibold">
                                {loading ? "..." : item.value}
                            </h2>

                            <p className="mt-1 text-[10px] text-gray-500">
                                {item.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* ORDERS SECTION */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

                <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-serif text-base font-semibold">
                            Order Records
                        </h2>
                        <p className="mt-1 text-[10px] text-gray-500">
                            Search and filter your customer orders.
                        </p>
                    </div>

                    <p className="text-[11px] text-gray-400">
                        {pagination.total} total orders
                    </p>
                </div>

                {/* FILTERS */}
                <form
                    onSubmit={handleSearch}
                    className="space-y-4 border-b border-white/10 p-4"
                >
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">

                        <div className="relative">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search order number or customer..."
                                className="h-10 w-full border border-white/10 bg-[#222426] pl-9 pr-3 text-xs text-white outline-none placeholder:text-gray-500 focus:border-[#c9a96e]"
                            />
                        </div>

                        <select
                            value={orderStatus}
                            onChange={(e) => setOrderStatus(e.target.value)}
                            className="h-10 border border-white/10 bg-[#222426] px-3 text-xs text-gray-300 outline-none focus:border-[#c9a96e]"
                        >
                            <option value="">All Order Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                        <select
                            value={paymentStatus}
                            onChange={(e) => setPaymentStatus(e.target.value)}
                            className="h-10 border border-white/10 bg-[#222426] px-3 text-xs text-gray-300 outline-none focus:border-[#c9a96e]"
                        >
                            <option value="">All Payment Status</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="unpaid">Unpaid</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                        
<div>
    <label className="mb-1.5 block text-[10px] font-medium text-gray-400">
        From Date
    </label>

    <div className="relative">
        <CalendarDays
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 w-full border border-white/10 bg-[#222426] pl-9 pr-2 text-xs text-gray-300 outline-none focus:border-[#c9a96e]"
        />
    </div>
</div>

<div>
    <label className="mb-1.5 block text-[10px] font-medium text-gray-400">
        To Date
    </label>

    <div className="relative">
        <CalendarDays
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 w-full border border-white/10 bg-[#222426] pl-9 pr-2 text-xs text-gray-300 outline-none focus:border-[#c9a96e]"
        />
    </div>
</div>


                       
<div>
    <label className="mb-1.5 block text-[10px] font-medium text-gray-400">
        Minimum Amount (₹)
    </label>

    <input
        type="number"
        min="0"
        value={minAmount}
        onChange={(e) => setMinAmount(e.target.value)}
        placeholder="Enter minimum amount"
        className="h-10 w-full border border-white/10 bg-[#222426] px-3 text-xs text-white outline-none placeholder:text-gray-500 focus:border-[#c9a96e]"
    />
</div>

<div>
    <label className="mb-1.5 block text-[10px] font-medium text-gray-400">
        Maximum Amount (₹)
    </label>

    <input
        type="number"
        min="0"
        value={maxAmount}
        onChange={(e) => setMaxAmount(e.target.value)}
        placeholder="Enter maximum amount"
        className="h-10 w-full border border-white/10 bg-[#222426] px-3 text-xs text-white outline-none placeholder:text-gray-500 focus:border-[#c9a96e]"
    />
</div>

                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Filter size={14} className="text-gray-500" />
                            <span className="text-[10px] text-gray-400">
                                Rows per page
                            </span>

                            <select
                                value={perPage}
                                onChange={(e) => setPerPage(e.target.value)}
                                className="h-8 border border-white/10 bg-[#222426] px-2 text-xs text-gray-300 outline-none focus:border-[#c9a96e]"
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="border border-white/15 px-4 py-2 text-[11px] text-gray-300 transition hover:border-white/40"
                            >
                                Reset
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-[#c9a96e] px-5 py-2 text-[11px] font-semibold text-[#101113] transition hover:bg-[#ddbd85] disabled:opacity-50"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </form>

                {/* LOADING */}
                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading orders...
                    </div>

                ) : error ? (
                    <div className="p-12 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={() => fetchOrders(1)}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>

                ) : orders.length === 0 ? (
                    <div className="p-16 text-center">
                        <ShoppingBag
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />
                        <p className="text-sm text-gray-400">
                            No orders found.
                        </p>
                        <p className="mt-2 text-xs text-gray-600">
                            Try changing your search or filters.
                        </p>
                    </div>

                ) : (
                    <>
                        {/* TABLE */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="border-b border-white/10 bg-[#202123]">
                                    <tr className="text-[10px] uppercase tracking-wider text-gray-500">
                                        <th className="px-4 py-3">Order</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3">Amount</th>
                                        <th className="px-4 py-3">Payment</th>
                                        <th className="px-4 py-3">Order Status</th>
                                        <th className="px-4 py-3 text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">
                                    {orders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="transition hover:bg-white/[0.025]"
                                        >
                                            <td className="px-4 py-4">
                                                <p className="text-xs font-semibold text-[#c9a96e]">
                                                    {order.order_number || `#${order.id}`}
                                                </p>
                                                <p className="mt-1 text-[10px] text-gray-500">
                                                    ID: {order.id}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4">
                                                <p className="text-xs font-medium text-white">
                                                    {getCustomerName(order)}
                                                </p>
                                                <p className="mt-1 text-[10px] text-gray-500">
                                                    {order.user?.email || ""}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4 text-xs text-gray-400">
                                                {formatDate(order.created_at)}
                                            </td>

                                            <td className="px-4 py-4 text-xs font-semibold text-white">
                                                {formatAmount(order.total_amount)}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${getStatusStyle(getPaymentStatus(order))}`}>
                                                    {formatStatus(getPaymentStatus(order))}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${getStatusStyle(order.order_status)}`}>
                                                    {formatStatus(order.order_status)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                                                    title="View Order Details"
                                                    className="inline-flex items-center gap-1.5 border border-white/10 px-3 py-2 text-[10px] text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                                >
                                                    <Eye size={13} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}
                        <div className="flex flex-col justify-between gap-3 border-t border-white/10 px-4 py-4 sm:flex-row sm:items-center">
                            <p className="text-[11px] text-gray-500">
                                Showing page {pagination.current_page} of {pagination.last_page}
                                {" "} · {" "}
                                {pagination.total} total orders
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={pagination.current_page <= 1 || loading}
                                    onClick={() => fetchOrders(pagination.current_page - 1)}
                                    className="border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <ChevronLeft size={15} />
                                </button>

                                <span className="min-w-8 text-center text-xs text-white">
                                    {pagination.current_page}
                                </span>

                                <button
                                    type="button"
                                    disabled={pagination.current_page >= pagination.last_page || loading}
                                    onClick={() => fetchOrders(pagination.current_page + 1)}
                                    className="border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* FOOTER */}
            <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 text-[10px] text-gray-600">
                <p>NOVA Admin Panel</p>
                <p>Order Management</p>
            </div>
        </div>
    );
}

export default Orders;

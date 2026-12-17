
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ClipboardList,
    Clock,
    RefreshCw,
    Eye,
    CheckCircle,
    XCircle,
    ChevronLeft,
    ChevronRight,
    X,
} from "lucide-react";

import {
    getAdminCancellationRequests,
    approveAdminCancellation,
    rejectAdminCancellation,
} from "../../../services/orderService";

function CancellationRequests() {
    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10,
    });

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionType, setActionType] = useState("");
    const [note, setNote] = useState("");

    const fetchRequests = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminCancellationRequests({
                page,
                per_page: 10,
            });

            const paginator = response?.data;

            setRequests(
                Array.isArray(paginator?.data) ? paginator.data : []
            );

            setPagination({
                current_page: paginator?.current_page || 1,
                last_page: paginator?.last_page || 1,
                total: paginator?.total || 0,
                per_page: paginator?.per_page || 10,
            });

        } catch (err) {
            console.error("Cancellation requests fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load cancellation requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests(1);
    }, []);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAmount = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const getCustomerName = (order) =>
        order.user?.name || order.customer_name || "Guest Customer";

    const formatStatus = (status) => {
        if (!status) return "N/A";

        return String(status)
            .replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const openActionModal = (order, type) => {
        setSelectedRequest(order);
        setActionType(type);
        setNote("");
        setActionError("");
    };

    const closeActionModal = () => {
        if (actionLoading) return;

        setSelectedRequest(null);
        setActionType("");
        setNote("");
        setActionError("");
    };

    const handleCancellationAction = async (e) => {
        e.preventDefault();

        if (!selectedRequest) return;

        if (actionType === "reject" && !note.trim()) {
            setActionError("Please enter a rejection reason.");
            return;
        }

        try {
            setActionLoading(true);
            setActionError("");
            setSuccess("");

            if (actionType === "approve") {
                await approveAdminCancellation(
                    selectedRequest.id,
                    note.trim() || null
                );
            } else {
                await rejectAdminCancellation(
                    selectedRequest.id,
                    note.trim()
                );
            }

            setSuccess(
                actionType === "approve"
                    ? "Cancellation request approved successfully. Refund must be processed separately."
                    : "Cancellation request rejected successfully."
            );

            setSelectedRequest(null);
            setActionType("");
            setNote("");

            await fetchRequests(pagination.current_page);

        } catch (err) {
            console.error("Cancellation action error:", err);

            setActionError(
                err.response?.data?.message ||
                "Unable to process this cancellation request."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const summaryCards = [
        {
            title: "Pending Requests",
            value: pagination.total,
            description: "Awaiting admin decision",
            icon: ClipboardList,
            color: "text-[#c9a96e]",
        },
        {
            title: "Current Page",
            value: pagination.current_page,
            description: "Currently viewing page",
            icon: Clock,
            color: "text-blue-400",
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
                        Cancellation Requests
                    </h1>

                    <p className="mt-1 text-xs text-gray-400">
                        Review and manage customer cancellation requests.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchRequests(pagination.current_page)}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 border border-white/15 px-4 py-2.5 text-xs text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                >
                    <RefreshCw
                        size={14}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {summaryCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="border border-white/10 bg-[#18191b] p-4 transition hover:border-[#c9a96e]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-[11px] text-gray-400">
                                    {item.title}
                                </p>

                                <Icon size={18} className={item.color} />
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

            {/* REQUESTS TABLE */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

                <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-serif text-base font-semibold">
                            Pending Cancellation Requests
                        </h2>

                        <p className="mt-1 text-[10px] text-gray-500">
                            Only requests awaiting admin review are displayed.
                        </p>
                    </div>

                    <p className="text-[11px] text-gray-400">
                        {pagination.total} pending requests
                    </p>
                </div>

                {success && (
                    <div className="border-b border-green-500/20 bg-green-500/10 px-4 py-3 text-xs text-green-400">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading cancellation requests...
                    </div>
                ) : error ? (
                    <div className="p-12 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={() => fetchRequests(1)}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="p-16 text-center">
                        <ClipboardList
                            size={38}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No pending cancellation requests.
                        </p>

                        <p className="mt-2 text-xs text-gray-600">
                            New customer requests will appear here.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead className="border-b border-white/10 bg-[#202123]">
                                    <tr className="text-[10px] uppercase tracking-wider text-gray-500">
                                        <th className="px-4 py-3">Order</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Amount</th>
                                        <th className="px-4 py-3">Reason</th>
                                        <th className="px-4 py-3">Requested On</th>
                                        <th className="px-4 py-3 text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">
                                    {requests.map((order) => (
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

                                            <td className="px-4 py-4 text-xs font-semibold text-white">
                                                {formatAmount(order.total_amount)}
                                            </td>

                                            <td className="max-w-[220px] px-4 py-4">
                                                <p className="whitespace-normal text-xs text-gray-300">
                                                    {order.cancellation_reason || "No reason provided"}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4 text-xs text-gray-400">
                                                {formatDate(order.cancellation_requested_at)}
                                            </td>

                                            <td className="px-4 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/admin/orders/${order.id}`)}
                                                        title="View Order"
                                                        className="border border-white/10 p-2 text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                                    >
                                                        <Eye size={14} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openActionModal(order, "approve")}
                                                        title="Approve Cancellation"
                                                        className="border border-green-500/30 p-2 text-green-400 transition hover:bg-green-500/10"
                                                    >
                                                        <CheckCircle size={14} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openActionModal(order, "reject")}
                                                        title="Reject Cancellation"
                                                        className="border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500/10"
                                                    >
                                                        <XCircle size={14} />
                                                    </button>
                                                </div>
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
                                {" · "}
                                {pagination.total} total requests
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={pagination.current_page <= 1 || loading}
                                    onClick={() => fetchRequests(pagination.current_page - 1)}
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
                                    onClick={() => fetchRequests(pagination.current_page + 1)}
                                    className="border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* APPROVE / REJECT MODAL */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
                    <div className="w-full max-w-lg border border-white/10 bg-[#18191b] shadow-2xl">

                        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                            <h2 className="font-serif text-lg font-semibold">
                                {actionType === "approve"
                                    ? "Approve Cancellation"
                                    : "Reject Cancellation"}
                            </h2>

                            <button
                                type="button"
                                onClick={closeActionModal}
                                disabled={actionLoading}
                                className="text-gray-400 transition hover:text-white disabled:opacity-40"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleCancellationAction} className="space-y-4 p-5">

                            <div className="border border-white/10 bg-[#222426] p-3">
                                <p className="text-xs text-gray-400">
                                    Order Number
                                </p>

                                <p className="mt-1 text-sm font-semibold text-[#c9a96e]">
                                    {selectedRequest.order_number || `#${selectedRequest.id}`}
                                </p>

                                <p className="mt-2 text-xs text-gray-400">
                                    Cancellation Reason
                                </p>

                                <p className="mt-1 text-xs text-gray-200">
                                    {selectedRequest.cancellation_reason || "No reason provided"}
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs text-gray-300">
                                    Admin Note
                                    {actionType === "reject" && (
                                        <span className="text-red-400"> (Required)</span>
                                    )}
                                    {actionType === "approve" && (
                                        <span className="text-gray-500"> (Optional)</span>
                                    )}
                                </label>

                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    required={actionType === "reject"}
                                    maxLength={1000}
                                    rows={4}
                                    placeholder={
                                        actionType === "approve"
                                            ? "Add an optional note..."
                                            : "Enter the reason for rejecting this request..."
                                    }
                                    className="w-full border border-white/10 bg-[#222426] p-3 text-xs text-white outline-none placeholder:text-gray-500 focus:border-[#c9a96e]"
                                />
                            </div>

                            {actionType === "approve" && (
                                <p className="border border-yellow-500/20 bg-yellow-500/5 p-3 text-[11px] leading-5 text-yellow-400">
                                    Approving this request will cancel the order and restore eligible stock. The refund is a separate process and will not happen automatically.
                                </p>
                            )}

                            {actionType === "reject" && (
                                <p className="border border-red-500/20 bg-red-500/5 p-3 text-[11px] leading-5 text-red-400">
                                    Rejecting this request will keep the order active. Please provide a clear rejection reason.
                                </p>
                            )}

                            {actionError && (
                                <p className="text-xs text-red-400">
                                    {actionError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                                <button
                                    type="button"
                                    onClick={closeActionModal}
                                    disabled={actionLoading}
                                    className="border border-white/15 px-4 py-2.5 text-xs text-gray-300 hover:border-white/40 disabled:opacity-50"
                                >
                                    Back
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        actionLoading ||
                                        (actionType === "reject" && !note.trim())
                                    }
                                    className={`px-5 py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                        actionType === "approve"
                                            ? "bg-green-700 hover:bg-green-600"
                                            : "bg-red-700 hover:bg-red-600"
                                    }`}
                                >
                                    {actionLoading
                                        ? "Processing..."
                                        : actionType === "approve"
                                            ? "Approve Request"
                                            : "Reject Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* FOOTER */}
            <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 text-[10px] text-gray-600">
                <p>NOVA Admin Panel</p>
                <p>Cancellation Management</p>
            </div>
        </div>
    );
}

export default CancellationRequests;

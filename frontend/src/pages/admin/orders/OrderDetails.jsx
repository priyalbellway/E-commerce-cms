
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    User,
    MapPin,
    CreditCard,
    Clock,
    ShoppingBag,
    ShieldCheck,
    CheckCircle2,
    Truck,
    ClipboardCheck,
    Circle,
    CalendarDays,
    Mail,
    Phone,
    Hash,
    RefreshCw,
    Download,
} from "lucide-react";

import {
    getAdminOrderDetails,
    updateAdminOrderStatus,
    initiateAdminRefund,
    downloadAdminInvoice,
} from "../../../services/orderService";

// ORDER TRACKING STEPS
const trackingSteps = [
    {
        status: "confirmed",
        title: "Order Confirmed",
        description: "Order has been confirmed.",
        icon: CheckCircle2,
    },
    {
        status: "processing",
        title: "Processing",
        description: "Order is being prepared.",
        icon: ClipboardCheck,
    },
    {
        status: "shipped",
        title: "Shipped",
        description: "Order is on its way.",
        icon: Truck,
    },
    {
        status: "delivered",
        title: "Delivered",
        description: "Order has been delivered.",
        icon: Package,
    },
];

const normalizeStatus = (status) =>
    String(status || "").toLowerCase().trim();

function OrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updatingStatus, setUpdatingStatus] = useState(false);
const [statusNote, setStatusNote] = useState("");
const [statusUpdateError, setStatusUpdateError] = useState("");
const [statusUpdateSuccess, setStatusUpdateSuccess] = useState("");

const [initiatingRefund, setInitiatingRefund] = useState(false);
const [refundError, setRefundError] = useState("");
const [refundSuccess, setRefundSuccess] = useState("");

    // FETCH ADMIN ORDER DETAILS
    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminOrderDetails(id);

            setOrder(response?.data || null);
        } catch (err) {
            console.error("Admin order details error:", err);

            setError(
                err.response?.status === 404
                    ? "Order not found."
                    : err.response?.data?.message ||
                      "Unable to load order details."
            );

            setOrder(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });

        fetchOrderDetails();
    }, [id]);

     // UPDATE ADMIN ORDER STATUS
const handleStatusUpdate = async () => {
    if (!nextOrderStatus || updatingStatus) return;

    try {
        setUpdatingStatus(true);
        setStatusUpdateError("");
        setStatusUpdateSuccess("");

        const response = await updateAdminOrderStatus(id, {
            order_status: nextOrderStatus,
            note: statusNote.trim() || null,
        });

        setStatusUpdateSuccess(
            response?.message || "Order status updated successfully."
        );

        setStatusNote("");

        await fetchOrderDetails();
    } catch (err) {
        console.error("Order status update error:", err);

        setStatusUpdateError(
            err.response?.data?.errors?.order_status?.[0] ||
            err.response?.data?.errors?.note?.[0] ||
            err.response?.data?.message ||
            "Unable to update order status."
        );
    } finally {
        setUpdatingStatus(false);
    }
};

const handleDownloadInvoice = async () => {
    try {
        const response = await downloadAdminInvoice(id);

        const url = window.URL.createObjectURL(
            new Blob([response.data], { type: "application/pdf" })
        );

        const link = document.createElement("a");
        link.href = url;
        link.download = `NOVA-Invoice-${order?.order_number || id}.pdf`;

        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Invoice download failed:", error);

        alert(
            error.response?.data?.message ||
            "Unable to download invoice. Please try again."
        );
    }
};

       // INITIATE ADMIN REFUND
const handleInitiateRefund = async () => {
    if (initiatingRefund) return;

    const confirmed = window.confirm(
        "Are you sure you want to initiate a refund for this order? The backend will calculate the remaining refundable amount."
    );

    if (!confirmed) return;

    try {
        setInitiatingRefund(true);
        setRefundError("");
        setRefundSuccess("");

        const response = await initiateAdminRefund(id, {});

        setRefundSuccess(
            response?.message || "Refund initiated successfully."
        );

        await fetchOrderDetails();
    } catch (err) {
        console.error("Refund initiation error:", err);

        setRefundError(
            err.response?.data?.message ||
            err.response?.data?.errors?.amount?.[0] ||
            "Unable to initiate refund."
        );
    } finally {
        setInitiatingRefund(false);
    }
};

    // HELPERS
    const formatPrice = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "N/A";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatStatus = (status) => {
        if (!status) return "N/A";

        return String(status)
            .replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
            confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
            processing: "bg-purple-500/10 text-purple-400 border-purple-500/20",
            shipped: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
            delivered: "bg-green-500/10 text-green-400 border-green-500/20",
            cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
            failed: "bg-red-500/10 text-red-400 border-red-500/20",
            paid: "bg-green-500/10 text-green-400 border-green-500/20",
            unpaid: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
            refunded: "bg-orange-500/10 text-orange-400 border-orange-500/20",
            rejected: "bg-red-500/10 text-red-400 border-red-500/20",
            approved: "bg-green-500/10 text-green-400 border-green-500/20",
        };

        return (
            styles[normalizeStatus(status)] ||
            "bg-gray-500/10 text-gray-400 border-gray-500/20"
        );
    };

    const orderItems = order?.order_items || [];

// ORDER STATUS HISTORY
const statusHistories = [...(order?.status_histories || [])].sort(
    (a, b) =>
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime()
);

const currentStatus = normalizeStatus(order?.order_status);

// REFUND DETAILS
const refunds = order?.refunds || [];

const paidPayments = (order?.payments || []).filter(
    (payment) => normalizeStatus(payment.payment_status) === "paid"
);

const processedRefundAmount = refunds
    .filter((refund) => normalizeStatus(refund.status) === "processed")
    .reduce((total, refund) => total + Number(refund.amount || 0), 0);

const pendingRefund = refunds.some(
    (refund) => normalizeStatus(refund.status) === "pending"
);

const paidPaymentAmount =
    paidPayments.length === 1
        ? Number(paidPayments[0].amount || 0)
        : 0;

const remainingRefundableAmount = Math.max(
    0,
    paidPaymentAmount - processedRefundAmount
);

const canInitiateRefund =
    currentStatus === "cancelled" &&
    normalizeStatus(order?.cancellation_status) === "approved" &&
    normalizeStatus(order?.payment_status) === "paid" &&
    Number(order?.stock_restored) === 1 &&
    paidPayments.length === 1 &&
    remainingRefundableAmount > 0 &&
    !pendingRefund;

    const nextStatusMap = {
    confirmed: "processing",
    processing: "shipped",
    shipped: "delivered",
};

const nextOrderStatus = nextStatusMap[currentStatus] || null;

const canUpdateStatus =
    normalizeStatus(order?.payment_status) === "paid" &&
    Boolean(nextOrderStatus);

    const currentStepIndex = trackingSteps.findIndex(
        (step) => step.status === currentStatus
    );

    const isCancelled = currentStatus === "cancelled";
    const isFailed = currentStatus === "failed";

    const getStatusHistory = (status) =>
        [...statusHistories]
            .reverse()
            .find(
                (history) =>
                    normalizeStatus(history.new_status) === status
            );

    const address = order?.address_snapshot || {};

    const customerName =
        order?.user?.name || address.full_name || "N/A";

    const customerEmail = order?.user?.email || "N/A";

    // LOADING
    if (loading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#101113] text-[#f4f1e9]">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#c9a96e]" />

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9a96e]">
                    Loading order details...
                </p>
            </div>
        );
    }

    // ERROR
    if (error || !order) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#101113] px-5 text-center text-[#f4f1e9]">
                <Package size={38} className="text-[#c9a96e]" />

                <h2 className="mt-5 font-serif text-2xl">
                    {error || "Order not found"}
                </h2>

                <button
                    type="button"
                    onClick={() => navigate("/admin/orders")}
                    className="mt-6 flex items-center gap-2 bg-[#c9a96e] px-5 py-3 text-xs font-semibold text-[#101113] transition hover:bg-[#ddbd85]"
                >
                    <ArrowLeft size={15} />
                    Back to Orders
                </button>

                <button
                    type="button"
                    onClick={fetchOrderDetails}
                    className="mt-4 flex items-center gap-2 text-xs text-gray-400 transition hover:text-[#c9a96e]"
                >
                    <RefreshCw size={13} />
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-6 lg:p-8">

            {/* HEADER */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <p className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
                        NOVA / ORDER MANAGEMENT / DETAILS
                    </p>

                    <h1 className="mt-2 font-serif text-2xl font-semibold">
                        Order Details
                    </h1>

                    <p className="mt-1 text-xs text-gray-400">
                        View complete customer order information.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => navigate("/admin/orders")}
                        className="flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                    >
                        <ArrowLeft size={14} />
                        Back to Orders
                    </button>

                    <button
                        type="button"
                        onClick={fetchOrderDetails}
                        disabled={loading}
                        className="flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                    >
                        <RefreshCw size={14} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* ORDER OVERVIEW */}
            <div className="mb-6 border border-white/10 bg-[#18191b] p-5">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#c9a96e]">
                            Order Number
                        </p>

                        <h2 className="mt-2 font-serif text-xl font-semibold">
                            {order.order_number || `#${order.id}`}
                        </h2>

                        <p className="mt-2 flex items-center gap-2 text-[10px] text-gray-500">
                            <CalendarDays size={13} />
                            Placed on {formatDate(order.created_at)}
                        </p>

                        <p className="mt-1 text-[10px] text-gray-500">
                            Order ID: {order.id}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 sm:justify-end">

                        <div className="border border-white/10 px-4 py-3">
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">
                                Order Status
                            </p>

                            <span className={`mt-2 inline-flex border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(order.order_status)}`}>
                                {formatStatus(order.order_status)}
                            </span>
                        </div>

                        <div className="border border-white/10 px-4 py-3">
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">
                                Payment Status
                            </p>

                            <span className={`mt-2 inline-flex border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(order.payment_status)}`}>
                                {formatStatus(order.payment_status)}
                            </span>
                        </div>

                        <div className="border border-white/10 px-4 py-3">
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">
                                Total Amount
                            </p>

                            <p className="mt-2 text-lg font-semibold text-[#c9a96e]">
                                ₹{formatPrice(order.total_amount)}
                            </p>
                        </div>
                        {normalizeStatus(order.payment_status) === "paid" && (
    <button
        type="button"
        onClick={handleDownloadInvoice}
        className="flex items-center justify-center gap-2 bg-[#c9a96e] px-4 py-3 text-xs font-bold text-[#101113] transition hover:bg-[#ddbd85]"
    >
        <Download size={15} />
        Download Invoice
    </button>
)}
                    </div>
                </div>
            </div>

            {/* MAIN GRID */}
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">

                {/* LEFT CONTENT */}
                <div className="space-y-5">

                    {/* CUSTOMER INFORMATION */}
                    <section className="border border-white/10 bg-[#18191b] p-5">

                        <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                            <User size={18} className="text-[#c9a96e]" />

                            <h2 className="font-serif text-lg font-semibold">
                                Customer Information
                            </h2>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">

                            <div>
                                <p className="text-[10px] text-gray-500">
                                    Customer Name
                                </p>

                                <p className="mt-2 text-sm font-medium text-white">
                                    {customerName}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] text-gray-500">
                                    Customer Email
                                </p>

                                <p className="mt-2 flex items-center gap-2 break-all text-xs text-gray-300">
                                    <Mail size={13} className="shrink-0 text-[#c9a96e]" />
                                    {customerEmail}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* ORDERED PRODUCTS */}
                    <section className="border border-white/10 bg-[#18191b] p-5">

                        <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                            <ShoppingBag size={18} className="text-[#c9a96e]" />

                            <h2 className="font-serif text-lg font-semibold">
                                Ordered Products
                            </h2>

                            <span className="ml-auto text-[10px] text-gray-500">
                                {orderItems.length} items
                            </span>
                        </div>

                        <div className="space-y-5">

                            {orderItems.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col gap-4 border-b border-white/10 pb-5 last:border-0 last:pb-0 sm:flex-row"
                                >

                                    {/* IMAGE */}
                                    <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#222426]">
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.product_name || "Product"}
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = "none";
                                                    if (e.currentTarget.nextElementSibling) {
                                                        e.currentTarget.nextElementSibling.style.display = "flex";
                                                    }
                                                }}
                                            />
                                        ) : null}

                                        <div
                                            className="h-full w-full items-center justify-center"
                                            style={{
                                                display: item.image_url ? "none" : "flex",
                                            }}
                                        >
                                            <Package size={25} className="text-[#c9a96e]" />
                                        </div>
                                    </div>

                                    {/* PRODUCT DETAILS */}
                                    <div className="min-w-0 flex-1">

                                        <h3 className="text-sm font-semibold text-white">
                                            {item.product_name || "Product"}
                                        </h3>

                                        {item.sku && (
                                            <p className="mt-2 flex items-center gap-1.5 text-[10px] text-gray-500">
                                                <Hash size={11} />
                                                SKU: {item.sku}
                                            </p>
                                        )}

                                        {item.variant_details?.color && (
                                            <p className="mt-2 text-[10px] text-gray-400">
                                                Color: {item.variant_details.color}
                                            </p>
                                        )}

                                        {item.variant_details?.design && (
                                            <p className="mt-1 text-[10px] text-gray-400">
                                                Design: {item.variant_details.design}
                                            </p>
                                        )}

                                        <p className="mt-2 text-[10px] text-gray-500">
                                            Quantity: {item.quantity}
                                        </p>
                                    </div>

                                    {/* PRICE */}
                                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">

                                        <p className="text-[10px] text-gray-500">
                                            ₹{formatPrice(item.unit_price)} each
                                        </p>

                                        <p className="text-sm font-semibold text-[#c9a96e]">
                                            ₹{formatPrice(item.total_price)}
                                        </p>
                                    </div>
                                </article>
                            ))}

                            {orderItems.length === 0 && (
                                <p className="text-xs text-gray-500">
                                    No products found for this order.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* DELIVERY ADDRESS */}
                    <section className="border border-white/10 bg-[#18191b] p-5">

                        <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                            <MapPin size={18} className="text-[#c9a96e]" />

                            <h2 className="font-serif text-lg font-semibold">
                                Delivery Address
                            </h2>
                        </div>

                        <div className="space-y-2 text-xs leading-6 text-gray-400">

                            <p className="font-semibold text-white">
                                {address.full_name || "N/A"}
                            </p>

                            <p className="flex items-center gap-2">
                                <Phone size={13} className="text-[#c9a96e]" />
                                {address.phone || "N/A"}
                            </p>

                            <p>{address.address_line_1 || "N/A"}</p>

                            {address.address_line_2 && (
                                <p>{address.address_line_2}</p>
                            )}

                            <p>
                                {[
                                    address.city,
                                    address.state,
                                    address.postal_code,
                                ].filter(Boolean).join(", ") || "N/A"}
                            </p>

                            <p>{address.country || ""}</p>
                        </div>
                    </section>

                    {/* PAYMENT INFORMATION */}
                    <section className="border border-white/10 bg-[#18191b] p-5">

                        <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                            <CreditCard size={18} className="text-[#c9a96e]" />

                            <h2 className="font-serif text-lg font-semibold">
                                Payment Information
                            </h2>
                        </div>

                        <div className="space-y-3 text-xs">

                            <div className="flex justify-between gap-3">
                                <span className="text-gray-500">
                                    Payment Method
                                </span>

                                <span className="capitalize text-gray-200">
                                    {formatStatus(order.payment_method)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3">
                                <span className="text-gray-500">
                                    Currency
                                </span>

                                <span className="text-gray-200">
                                    {order.currency || "INR"}
                                </span>
                            </div>

                            {(order.payments || []).map((payment) => (
                                <div
                                    key={payment.id}
                                    className="space-y-3 border-t border-white/10 pt-3"
                                >
                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">
                                            Gateway
                                        </span>

                                        <span className="capitalize text-gray-200">
                                            {payment.payment_gateway || "N/A"}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">
                                            Amount
                                        </span>

                                        <span className="text-gray-200">
                                            {payment.currency || order.currency || "INR"} {formatPrice(payment.amount)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">
                                            Payment Status
                                        </span>

                                        <span className={`border px-2 py-1 text-[10px] ${getStatusStyle(payment.payment_status)}`}>
                                            {formatStatus(payment.payment_status)}
                                        </span>
                                    </div>

                                    {payment.paid_at && (
                                        <p className="text-[10px] text-gray-500">
                                            Paid on: {formatDate(payment.paid_at)}
                                        </p>
                                    )}
                                </div>
                            ))}

                            {(!order.payments || order.payments.length === 0) && (
                                <p className="border-t border-white/10 pt-3 text-xs text-gray-500">
                                    No payment records available.
                                </p>
                            )}
                        </div>

                        <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[10px] text-green-400">
                            <ShieldCheck size={14} />
                            Secure payment information
                        </div>
                    </section>

                    {/* REFUND MANAGEMENT */}
<section className="border border-white/10 bg-[#18191b] p-5">

    <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
        <RefreshCw size={18} className="text-[#c9a96e]" />

        <h2 className="font-serif text-lg font-semibold">
            Refund Management
        </h2>
    </div>

    {/* REFUND SUMMARY */}
    <div className="grid gap-4 sm:grid-cols-2">

        <div className="border border-white/10 bg-[#202123] p-4">
            <p className="text-[10px] text-gray-500">
                Total Refunded
            </p>

            <p className="mt-2 text-lg font-semibold text-green-400">
                ₹{formatPrice(processedRefundAmount)}
            </p>
        </div>

        <div className="border border-white/10 bg-[#202123] p-4">
            <p className="text-[10px] text-gray-500">
                Remaining Refundable
            </p>

            <p className="mt-2 text-lg font-semibold text-[#c9a96e]">
                ₹{formatPrice(remainingRefundableAmount)}
            </p>
        </div>

    </div>

    {/* REFUND HISTORY */}
    <div className="mt-6">

        <h3 className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
            Refund History
        </h3>

        {refunds.length === 0 ? (
            <p className="text-xs text-gray-500">
                No refunds have been initiated for this order.
            </p>
        ) : (
            <div className="space-y-4">

                {refunds.map((refund) => (
                    <div
                        key={refund.id}
                        className="border border-white/10 bg-[#202123] p-4"
                    >

                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <div>
                                <p className="text-sm font-semibold text-white">
                                    {refund.currency || "INR"}{" "}
                                    {formatPrice(refund.amount)}
                                </p>

                                <p className="mt-1 text-[10px] text-gray-500">
                                    Refund ID: #{refund.id}
                                </p>
                            </div>

                            <span
                                className={`border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(refund.status)}`}
                            >
                                {formatStatus(refund.status)}
                            </span>

                        </div>

                        {refund.reason && (
                            <p className="mt-3 text-[10px] leading-5 text-gray-400">
                                Reason: {refund.reason}
                            </p>
                        )}

                        {refund.processed_at && (
                            <p className="mt-2 text-[10px] text-green-400">
                                Processed: {formatDate(refund.processed_at)}
                            </p>
                        )}

                        {refund.failed_at && (
                            <p className="mt-2 text-[10px] text-red-400">
                                Failed: {formatDate(refund.failed_at)}
                            </p>
                        )}

                        {refund.failure_reason && (
                            <p className="mt-2 text-[10px] leading-5 text-red-400">
                                Failure: {refund.failure_reason}
                            </p>
                        )}

                    </div>
                ))}

            </div>
        )}
    </div>

    {/* REFUND ELIGIBILITY */}
    <div className="mt-6 border-t border-white/10 pt-5">

        {canInitiateRefund ? (
            <>
                <p className="mb-3 text-[10px] leading-5 text-green-400">
                    This order is eligible for a refund.
                </p>

                <button
                    type="button"
                    onClick={handleInitiateRefund}
                    disabled={initiatingRefund}
                    className="flex w-full items-center justify-center gap-2 bg-[#c9a96e] px-4 py-3 text-xs font-bold text-[#101113] transition hover:bg-[#ddbd85] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={14}
                        className={initiatingRefund ? "animate-spin" : ""}
                    />

                    {initiatingRefund
                        ? "Initiating Refund..."
                        : `Initiate Refund · ₹${formatPrice(remainingRefundableAmount)}`}
                </button>
            </>
        ) : (
            <p className="border border-white/10 bg-[#202123] p-3 text-[10px] leading-5 text-gray-400">
                {pendingRefund
                    ? "A refund is already pending. Please wait for its status to update."
                    : remainingRefundableAmount <= 0 && paidPayments.length === 1
                    ? "No refundable balance remaining."
                    : "This order is currently not eligible for a refund."}
            </p>
        )}

        {refundError && (
            <p className="mt-3 border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                {refundError}
            </p>
        )}

        {refundSuccess && (
            <p className="mt-3 border border-green-500/20 bg-green-500/5 p-3 text-xs text-green-400">
                {refundSuccess}
            </p>
        )}

    </div>

</section>

                    {/* ORDER TRACKING */}
                    <section className="border border-white/10 bg-[#18191b] p-5">

                        <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                            <Truck size={18} className="text-[#c9a96e]" />

                            <div>
                                <h2 className="font-serif text-lg font-semibold">
                                    Order Tracking
                                </h2>

                                <p className="mt-1 text-[10px] text-gray-500">
                                    Order progress and activity history.
                                </p>
                            </div>
                        </div>

                        <div className="mb-7 border border-white/10 bg-[#202123] p-4">
                            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#c9a96e]">
                                Current Order Status
                            </p>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                <h3 className="font-serif text-xl">
                                    {formatStatus(currentStatus)}
                                </h3>

                                <span className={`border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(currentStatus)}`}>
                                    {formatStatus(currentStatus)}
                                </span>
                            </div>
                        </div>


{/* ADMIN STATUS UPDATE */}
{canUpdateStatus && (
    <div className="mb-7 border border-[#c9a96e]/25 bg-[#202123] p-4">
        <div className="flex items-center gap-2">
            <ClipboardCheck size={17} className="text-[#c9a96e]" />

            <h3 className="text-sm font-semibold">
                Update Order Status
            </h3>
        </div>

        <p className="mt-2 text-[10px] text-gray-400">
            Move this order to the next allowed stage.
        </p>

        <div className="mt-4">
            <p className="text-[10px] text-gray-500">
                Next Status
            </p>

            <p className="mt-2 inline-flex border border-[#c9a96e]/30 bg-[#c9a96e]/10 px-3 py-2 text-xs font-semibold text-[#c9a96e]">
                {formatStatus(nextOrderStatus)}
            </p>
        </div>

        <div className="mt-4">
            <label className="text-[10px] text-gray-400">
                Admin Note (Optional)
            </label>

            <textarea
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Enter an optional status update note..."
                className="mt-2 w-full resize-none border border-white/10 bg-[#18191b] p-3 text-xs text-white outline-none transition focus:border-[#c9a96e]"
            />

            <p className="mt-1 text-right text-[9px] text-gray-500">
                {statusNote.length}/1000
            </p>
        </div>

        {statusUpdateError && (
            <p className="mt-3 border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                {statusUpdateError}
            </p>
        )}

        {statusUpdateSuccess && (
            <p className="mt-3 border border-green-500/20 bg-green-500/5 p-3 text-xs text-green-400">
                {statusUpdateSuccess}
            </p>
        )}

        <button
            type="button"
            onClick={handleStatusUpdate}
            disabled={updatingStatus}
            className="mt-4 flex w-full items-center justify-center gap-2 bg-[#c9a96e] px-4 py-3 text-xs font-bold text-[#101113] transition hover:bg-[#ddbd85] disabled:cursor-not-allowed disabled:opacity-50"
        >
            <RefreshCw
                size={14}
                className={updatingStatus ? "animate-spin" : ""}
            />

            {updatingStatus
                ? "Updating Status..."
                : `Move to ${formatStatus(nextOrderStatus)}`}
        </button>
    </div>
)}


                        {(isCancelled || isFailed) ? (
                            <div className="flex gap-3 border border-red-500/20 bg-red-500/5 p-4">
                                <Circle size={18} className="mt-0.5 shrink-0 text-red-400" />

                                <div>
                                    <p className="text-xs font-semibold text-red-400">
                                        {isCancelled ? "Order Cancelled" : "Order Failed"}
                                    </p>

                                    <p className="mt-2 text-[11px] leading-5 text-gray-400">
                                        {isCancelled
                                            ? order.cancellation_reason || "This order has been cancelled."
                                            : "This order was not completed successfully."}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div>
                                {trackingSteps.map((step, index) => {
                                    const history = getStatusHistory(step.status);

                                    const isCompleted =
                                        currentStepIndex !== -1 &&
                                        index <= currentStepIndex;

                                    const isCurrent =
                                        currentStepIndex === index;

                                    const StepIcon = step.icon;

                                    return (
                                        <div
                                            key={step.status}
                                            className="relative flex gap-4 pb-8 last:pb-0"
                                        >
                                            {index !== trackingSteps.length - 1 && (
                                                <div
                                                    className={`absolute left-[15px] top-9 h-full w-[2px] ${
                                                        isCompleted && index < currentStepIndex
                                                            ? "bg-[#c9a96e]"
                                                            : "bg-white/10"
                                                    }`}
                                                />
                                            )}

                                            <div
                                                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                                                    isCompleted
                                                        ? "border-[#c9a96e] bg-[#c9a96e] text-[#101113]"
                                                        : "border-white/15 bg-[#202123] text-gray-500"
                                                }`}
                                            >
                                                <StepIcon size={15} />
                                            </div>

                                            <div className="min-w-0 flex-1 pt-0.5">

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className={`text-xs font-semibold ${isCompleted ? "text-white" : "text-gray-500"}`}>
                                                        {step.title}
                                                    </h3>

                                                    {isCurrent && (
                                                        <span className="border border-[#c9a96e]/30 bg-[#c9a96e]/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#c9a96e]">
                                                            Current
                                                        </span>
                                                    )}

                                                    {isCompleted && !isCurrent && (
                                                        <CheckCircle2 size={13} className="text-green-400" />
                                                    )}
                                                </div>

                                                <p className="mt-1 text-[10px] leading-5 text-gray-500">
                                                    {step.description}
                                                </p>

                                                {history && (
                                                    <>
                                                        {history.note && (
                                                            <p className="mt-2 text-[10px] text-[#c9a96e]">
                                                                {history.note}
                                                            </p>
                                                        )}

                                                        <p className="mt-2 flex items-center gap-1.5 text-[9px] text-gray-500">
                                                            <Clock size={11} />
                                                            {formatDate(history.created_at)}
                                                        </p>
                                                    </>
                                                )}

                                                {!history && isCompleted && (
                                                    <p className="mt-2 text-[9px] text-gray-500">
                                                        Status completed
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* ACTIVITY HISTORY */}
                        <div className="mt-8 border-t border-white/10 pt-5">

                            <h3 className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
                                Order Activity History
                            </h3>

                            {statusHistories.length === 0 ? (
                                <p className="text-xs text-gray-500">
                                    No order history available.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {statusHistories.map((history) => (
                                        <div key={history.id} className="flex gap-3">

                                            <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c9a96e]" />

                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-semibold text-white">
                                                    {formatStatus(history.new_status)}
                                                </p>

                                                {history.changed_by?.name && (
                                                    <p className="mt-1 text-[10px] text-gray-500">
                                                        Updated by: {history.changed_by.name}
                                                    </p>
                                                )}

                                                {history.note && (
                                                    <p className="mt-1 text-[10px] leading-5 text-gray-400">
                                                        {history.note}
                                                    </p>
                                                )}

                                                <p className="mt-1 text-[9px] text-gray-500">
                                                    {formatDate(history.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* CANCELLATION INFORMATION */}
                    {order.cancellation_status && (
                        <section className="border border-white/10 bg-[#18191b] p-5">

                            <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                                <Circle size={18} className="text-[#c9a96e]" />

                                <h2 className="font-serif text-lg font-semibold">
                                    Cancellation Information
                                </h2>
                            </div>

                            <div className="space-y-4 text-xs">

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-gray-500">
                                        Cancellation Status
                                    </span>

                                    <span className={`border px-3 py-1 text-[10px] ${getStatusStyle(order.cancellation_status)}`}>
                                        {formatStatus(order.cancellation_status)}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Cancellation Reason
                                    </p>

                                    <p className="mt-2 leading-5 text-gray-300">
                                        {order.cancellation_reason || "No reason provided."}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">
                                        Requested At
                                    </p>

                                    <p className="mt-2 text-gray-300">
                                        {formatDate(order.cancellation_requested_at)}
                                    </p>
                                </div>

                                {order.cancellation_reviewed_by && (
                                    <div>
                                        <p className="text-gray-500">
                                            Reviewed By
                                        </p>

                                        <p className="mt-2 text-gray-300">
                                            {order.cancellation_reviewed_by.name || "N/A"}
                                        </p>
                                    </div>
                                )}

                                {order.cancellation_reviewed_at && (
                                    <div>
                                        <p className="text-gray-500">
                                            Reviewed At
                                        </p>

                                        <p className="mt-2 text-gray-300">
                                            {formatDate(order.cancellation_reviewed_at)}
                                        </p>
                                    </div>
                                )}

                                {order.cancellation_admin_note && (
                                    <div>
                                        <p className="text-gray-500">
                                            Admin Note
                                        </p>

                                        <p className="mt-2 leading-5 text-gray-300">
                                            {order.cancellation_admin_note}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}
                </div>

                {/* RIGHT: ORDER SUMMARY */}
                <aside className="border border-white/10 bg-[#18191b] p-5 sm:p-6 xl:sticky xl:top-6">

                    <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#c9a96e]">
                        NOVA ADMIN
                    </p>

                    <h2 className="mb-6 font-serif text-2xl">
                        Order Summary
                    </h2>

                    <div className="space-y-4 border-b border-white/10 pb-5 text-xs">

                        <div className="flex justify-between gap-3">
                            <span className="text-gray-500">Subtotal</span>

                            <span>₹{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span className="text-gray-500">Shipping</span>

                            <span>₹{formatPrice(order.shipping_charge)}</span>
                        </div>

                        {Number(order.discount) > 0 && (
                            <div className="flex justify-between gap-3 text-green-400">
                                <span>Discount</span>

                                <span>- ₹{formatPrice(order.discount)}</span>
                            </div>
                        )}

                        {Number(order.tax_amount) > 0 && (
                            <div className="flex justify-between gap-3">
                                <span className="text-gray-500">Tax</span>

                                <span>₹{formatPrice(order.tax_amount)}</span>
                            </div>
                        )}

                        {order.coupon_code && (
                            <div className="border-t border-white/10 pt-3">
                                <p className="text-[10px] text-[#c9a96e]">
                                    Coupon Applied
                                </p>

                                <p className="mt-1 text-xs text-gray-300">
                                    {order.coupon_code}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between gap-3 py-5">
                        <span className="text-xs font-semibold uppercase tracking-wider">
                            Grand Total
                        </span>

                        <span className="text-lg font-semibold tabular-nums text-[#c9a96e]">
                            ₹{formatPrice(order.total_amount)}
                        </span>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                        <div className="flex items-center gap-2 text-[10px] text-green-400">
                            <ShieldCheck size={14} />
                            NOVA Order Record
                        </div>

                        <p className="mt-3 text-[10px] leading-5 text-gray-500">
                            This page displays the saved order, customer,
                            delivery and payment information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/orders")}
                        className="mt-5 flex w-full items-center justify-center gap-2 border border-[#c9a96e] bg-[#c9a96e] px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-[#101113] transition hover:bg-[#ddbd85]"
                    >
                        <ArrowLeft size={14} />
                        Back to All Orders
                    </button>
                </aside>
            </div>

            {/* FOOTER */}
            <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-4 text-[10px] text-gray-600">
                <p>NOVA Admin Panel</p>
                <p>Order Details</p>
            </div>
        </div>
    );
}

export default OrderDetails;


import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Package,
    MapPin,
    CreditCard,
    Clock,
    ShoppingBag,
    ShieldCheck,
    CheckCircle2,
    Truck,
    ClipboardCheck,
    Circle,
    X,
    XCircle,
    AlertCircle,
    Download,
} from "lucide-react";

import Navbar from "../components/Navbar";
import {
    getOrderDetails,
    requestOrderCancellation,
     downloadCustomerInvoice,
} from "../../../services/orderService";

// =================================================
// ORDER TRACKING CONFIGURATION
// =================================================

const trackingSteps = [
    {
        status: "confirmed",
        title: "Order Confirmed",
        description: "Your order has been confirmed successfully.",
        icon: CheckCircle2,
    },
    {
        status: "processing",
        title: "Processing",
        description: "Your order is being prepared.",
        icon: ClipboardCheck,
    },
    {
        status: "shipped",
        title: "Shipped",
        description: "Your order is on its way.",
        icon: Truck,
    },
    {
        status: "delivered",
        title: "Delivered",
        description: "Your order has been delivered successfully.",
        icon: Package,
    },
];

const normalizeStatus = (status) =>
    String(status || "").toLowerCase().trim();

// =================================================
// FOOTER
// =================================================

function NovaFooter() {
    return (
        <footer className="bg-[#171713] text-white">
            <div className="mx-auto max-w-[1440px] px-5 pb-7 pt-12 sm:px-10 sm:pt-14 lg:px-16 xl:px-20">
                <div className="grid gap-9 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">

                    {/* BRAND */}
                    <div>
                        <Link
                            to="/"
                            className="font-serif text-4xl tracking-[0.15em]"
                        >
                            NOVA<span className="text-[#d5b982]">.</span>
                        </Link>

                        <p className="mt-4 max-w-xs text-xs leading-7 text-white/55">
                            Discover more. Experience better.
                            Your destination for thoughtfully selected
                            collections and everyday elegance.
                        </p>
                    </div>

                    {/* EXPLORE */}
                    <div>
                        <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d5b982]">
                            Explore
                        </h3>

                        <div className="flex flex-col gap-3 text-xs text-white/65">
                            <Link to="/" className="transition hover:text-[#d5b982]">
                                Home
                            </Link>

                            <Link to="/products" className="transition hover:text-[#d5b982]">
                                Products
                            </Link>

                            <Link to="/categories" className="transition hover:text-[#d5b982]">
                                Categories
                            </Link>
                        </div>
                    </div>

                    {/* DISCOVER */}
                    <div>
                        <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d5b982]">
                            Discover
                        </h3>

                        <div className="flex flex-col gap-3 text-xs text-white/65">
                            <Link to="/products" className="transition hover:text-[#d5b982]">
                                Trending Now
                            </Link>

                            <Link to="/categories" className="transition hover:text-[#d5b982]">
                                Shop by Category
                            </Link>

                            <Link to="/products" className="transition hover:text-[#d5b982]">
                                Explore Collection
                            </Link>
                        </div>
                    </div>

                    {/* CONTACT */}
                    <div>
                        <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d5b982]">
                            Get in Touch
                        </h3>

                        <div className="flex flex-col gap-3 text-xs text-white/65">
                            <a
                                href="mailto:support@nova.com"
                                className="transition hover:text-[#d5b982]"
                            >
                                support@nova.com
                            </a>

                            <a
                                href="https://www.instagram.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="transition hover:text-[#d5b982]"
                            >
                                Instagram ↗
                            </a>
                        </div>
                    </div>
                </div>

                {/* FOOTER BOTTOM */}
                <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row sm:text-left">
                    <p className="text-[10px] text-white/45">
                        © 2026 NOVA. All rights reserved.
                    </p>

                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/40">
                        Made for a better experience.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            window.scrollTo({
                                top: 0,
                                behavior: "smooth",
                            })
                        }
                        className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d5b982] transition hover:text-white"
                    >
                        Back to Top ↑
                    </button>
                </div>
            </div>
        </footer>
    );
}

// =================================================
// MAIN COMPONENT
// =================================================

function OrderDetails() {
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [invoiceDownloading, setInvoiceDownloading] = useState(false);

const [showCancellationModal, setShowCancellationModal] = useState(false);
const [cancellationReason, setCancellationReason] = useState("");
const [cancellationSubmitting, setCancellationSubmitting] = useState(false);
const [cancellationError, setCancellationError] = useState("");
const [cancellationSuccess, setCancellationSuccess] = useState("");


    // =================================================
    // FETCH ORDER DETAILS
    // =================================================

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getOrderDetails(id);

            setOrder(response.data);
        } catch (err) {
            console.error("Order details error:", err);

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

    const handleDownloadInvoice = async () => {
    try {
        setInvoiceDownloading(true);

        const response = await downloadCustomerInvoice(order.id);

        const pdfBlob = new Blob([response.data], {
            type: "application/pdf",
        });

        const downloadUrl = window.URL.createObjectURL(pdfBlob);

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `NOVA-Invoice-${order.order_number}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
        console.error("Invoice download failed:", error);
        alert("Unable to download invoice. Please try again.");
    } finally {
        setInvoiceDownloading(false);
    }
};

const handleCancellationSubmit = async () => {
    const reason = cancellationReason.trim();

    if (!reason) {
        setCancellationError("Please enter a cancellation reason.");
        return;
    }

    try {
        setCancellationSubmitting(true);
        setCancellationError("");

        await requestOrderCancellation(order.id, reason);

        setShowCancellationModal(false);
        setCancellationReason("");
        setCancellationSuccess(
            "Your cancellation request has been submitted successfully."
        );

        await fetchOrderDetails();
    } catch (err) {
        setCancellationError(
            err.response?.data?.message ||
            "Unable to submit cancellation request."
        );
    } finally {
        setCancellationSubmitting(false);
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

    // =================================================
    // HELPERS
    // =================================================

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

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700 border-amber-200",
            confirmed: "bg-blue-50 text-blue-700 border-blue-200",
            processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
            shipped: "bg-purple-50 text-purple-700 border-purple-200",
            delivered: "bg-green-50 text-green-700 border-green-200",
            cancelled: "bg-red-50 text-red-700 border-red-200",
            failed: "bg-red-50 text-red-700 border-red-200",
            paid: "bg-green-50 text-green-700 border-green-200",
        };

        return (
            styles[normalizeStatus(status)] ||
            "bg-gray-50 text-gray-600 border-gray-200"
        );
    };

    // =================================================
    // ORDER DATA
    // =================================================

    const orderItems = order?.order_items || [];

    // REFUND DETAILS
const refunds = order?.refunds || [];

    const statusHistories = [...(order?.status_histories || [])].sort(
        (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
    );

    const currentStatus = normalizeStatus(order?.order_status);

    const currentStepIndex = trackingSteps.findIndex(
        (step) => step.status === currentStatus
    );

    const isCancelled = currentStatus === "cancelled";
    const isFailed = currentStatus === "failed";

    const cancellationStatus = normalizeStatus(order?.cancellation_status);

const isPaymentPaid =
    normalizeStatus(order?.payment_status) === "paid" ||
    (order?.payments || []).some(
        (payment) =>
            normalizeStatus(payment.payment_status) === "paid"
    );

const canRequestCancellation =
    isPaymentPaid &&
    ["pending", "confirmed", "processing"].includes(currentStatus) &&
    cancellationStatus !== "requested";

    const getStatusHistory = (status) =>
        [...statusHistories]
            .reverse()
            .find(
                (history) =>
                    normalizeStatus(history.new_status) === status
            );

    // =================================================
    // LOADING
    // =================================================

    if (loading) {
        return (
            <>
                <Navbar />

                <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#f8f7f4] px-5 pt-28 text-center">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e7e4dc] border-t-[#c9a96e]" />

                    <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88952]">
                        Loading order details...
                    </p>
                </div>

                <NovaFooter />
            </>
        );
    }

    // =================================================
    // MAIN RETURN
    // =================================================

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#f8f7f4] px-4 pb-16 pt-28 text-[#24231f] sm:px-8 sm:pt-32 lg:px-12">
                <div className="mx-auto max-w-[1120px]">

                    {/* BACK LINK */}
                    <Link
                        to="/my-orders"
                        className="mb-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#858179] transition hover:text-[#a88952]"
                    >
                        <ArrowLeft size={15} />
                        Back to My Orders
                    </Link>

                    {/* ERROR */}
                    {error || !order ? (
                        <div className="border border-[#e7e4dc] bg-white px-6 py-16 text-center">
                            <Package
                                size={35}
                                className="mx-auto text-[#c9a96e]"
                            />

                            <h2 className="mt-5 font-serif text-2xl">
                                {error || "Order not found"}
                            </h2>

                            <Link
                                to="/my-orders"
                                className="mt-6 inline-flex bg-[#24231f] px-7 py-3 text-[10px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#a88952]"
                            >
                                View My Orders
                            </Link>
                        </div>
                    ) : (
                        <>

                            {/* =================================================
                                ORDER HEADER
                            ================================================= */}

                            <div className="mb-6 flex flex-col justify-between gap-4 border border-[#e7e4dc] bg-white p-5 sm:flex-row sm:items-center sm:p-6">

                                <div>
                                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#a88952]">
                                        NOVA ORDER DETAILS
                                    </p>

                                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl">
                                        Your Order
                                    </h1>

                                    <p className="mt-2 text-[10px] text-[#858179]">
                                        Order ID: {order.order_number || order.id}
                                    </p>
                                </div>

                                <div className="sm:text-right">
                                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#858179]">
                                        Order Status
                                    </p>

                                   <div className="mt-4 flex flex-wrap items-center gap-3">
    <span
        className={`inline-flex min-w-[145px] justify-center border px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider ${getStatusStyle(currentStatus)}`}
    >
        {currentStatus.replaceAll("_", " ") || "Pending"}
    </span>

    {canRequestCancellation && (
        <button
            type="button"
            onClick={() => {
                setCancellationError("");
                setShowCancellationModal(true);
            }}
            className="inline-flex min-w-[145px] items-center justify-center gap-2 border border-red-200 px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider text-red-600 transition hover:bg-red-50"
        >
            <XCircle size={14} />
            Request Cancellation
        </button>
    )}
</div>
                                </div>
                            </div>

                             {/* CANCELLATION SUCCESS MESSAGE */}
{cancellationSuccess && (
    <div className="mb-5 flex items-start gap-3 border border-green-200 bg-green-50 p-4">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-600" />

        <p className="text-xs leading-5 text-green-700">
            {cancellationSuccess}
        </p>
    </div>
)}
                       {/* CANCELLATION REQUEST STATUS */}
                            {cancellationStatus === "requested" && (
                                <div className="mb-5 flex items-start gap-3 border border-amber-200 bg-amber-50 p-4">
                                    <Clock size={18} className="mt-0.5 shrink-0 text-amber-600" />

                                    <div>
                                        <p className="text-xs font-semibold text-amber-700">
                                            Cancellation Request Under Review
                                        </p>

                                        <p className="mt-1 text-[11px] leading-5 text-amber-600">
                                            Your cancellation request has been submitted successfully.
                                            Our team will review it shortly.
                                        </p>
                                    </div>
                                </div>
                            )}

                          
{/* CANCELLATION APPROVED */}
{cancellationStatus === "approved" && (
    <div className="mb-5 flex items-start gap-3 border border-green-200 bg-green-50 p-4">
        <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-green-600"
        />

        <div>
            <p className="text-xs font-semibold text-green-700">
                Cancellation Request Approved
            </p>

            <p className="mt-1 text-[11px] leading-5 text-green-600">
                Your cancellation request has been approved.
                Your order has been cancelled successfully.
            </p>
        </div>
    </div>
)}

{/* CANCELLATION REJECTED */}
{cancellationStatus === "rejected" && (
    <div className="mb-5 flex items-start gap-3 border border-red-200 bg-red-50 p-4">
        <XCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-600"
        />

        <div>
            <p className="text-xs font-semibold text-red-700">
                Cancellation Request Rejected
            </p>

            <p className="mt-1 text-[11px] leading-5 text-red-600">
                Your cancellation request has been rejected.
                Your order remains active.
            </p>
        </div>
    </div>
)}

                              

                                
                            {/* =================================================
                                MAIN CONTENT GRID
                            ================================================= */}

                            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">

                                {/* LEFT CONTENT */}
                                <div className="space-y-5">

                                    {/* ORDERED PRODUCTS */}
                                    <section className="border border-[#e7e4dc] bg-white p-5 sm:p-6">
                                        <div className="mb-5 flex items-center gap-3 border-b border-[#eeeae2] pb-4">
                                            <ShoppingBag
                                                size={17}
                                                className="text-[#b3945d]"
                                            />

                                            <h2 className="font-serif text-xl">
                                                Ordered Products
                                            </h2>
                                        </div>

                                        <div className="space-y-5">
                                            {orderItems.map((item) => (
                                                <article
                                                    key={item.id}
                                                    className="flex gap-4 border-b border-[#eeeae2] pb-5 last:border-0 last:pb-0"
                                                >
                                                    {/* ITEM IMAGE */}
                                                    <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#f3f1ec] sm:h-28 sm:w-24">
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
                                                            <Package
                                                                size={27}
                                                                className="text-[#c9a96e]"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* ITEM DETAILS */}
                                                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                                                        <h3 className="font-serif text-base text-[#24231f]">
                                                            {item.product_name}
                                                        </h3>

                                                        {item.variant_details?.color && (
                                                            <p className="mt-2 text-[10px] text-[#858179]">
                                                                Color: {item.variant_details.color}
                                                            </p>
                                                        )}

                                                        {item.variant_details?.design && (
                                                            <p className="mt-1 text-[10px] text-[#858179]">
                                                                Design: {item.variant_details.design}
                                                            </p>
                                                        )}

                                                        <p className="mt-2 text-[10px] text-[#858179]">
                                                            Quantity: {item.quantity}
                                                        </p>
                                                    </div>

                                                    {/* PRICE */}
                                                    <div className="flex shrink-0 flex-col justify-center text-right">
                                                        <p className="text-[10px] text-[#858179]">
                                                            ₹{formatPrice(item.unit_price)} each
                                                        </p>

                                                        <p className="mt-2 text-sm font-semibold text-[#a88952]">
                                                            ₹{formatPrice(item.total_price)}
                                                        </p>
                                                    </div>
                                                </article>
                                            ))}

                                            {orderItems.length === 0 && (
                                                <p className="text-xs text-[#858179]">
                                                    No products found for this order.
                                                </p>
                                            )}
                                        </div>
                                    </section>

                                    {/* =================================================
                                        ORDER TRACKING
                                    ================================================= */}

                                    <section className="border border-[#e7e4dc] bg-white p-5 sm:p-6">

                                        {/* HEADER */}
                                        <div className="mb-6 flex items-center gap-3 border-b border-[#eeeae2] pb-4">
                                            <Package
                                                size={18}
                                                className="text-[#b3945d]"
                                            />

                                            <div>
                                                <h2 className="font-serif text-xl">
                                                    Order Tracking
                                                </h2>

                                                <p className="mt-1 text-[10px] text-[#858179]">
                                                    Follow your order journey with NOVA.
                                                </p>
                                            </div>
                                        </div>

                                        {/* CURRENT STATUS */}
                                        <div className="mb-7 border border-[#eeeae2] bg-[#faf9f6] p-4">
                                            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a88952]">
                                                Current Order Status
                                            </p>

                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                                <h3 className="font-serif text-xl capitalize text-[#24231f]">
                                                    {currentStatus.replaceAll("_", " ") || "Pending"}
                                                </h3>

                                                <span
                                                    className={`border px-3 py-1 text-[9px] font-bold uppercase tracking-wider ${getStatusStyle(currentStatus)}`}
                                                >
                                                    {currentStatus || "pending"}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[11px] leading-5 text-[#858179]">
                                                {isCancelled
                                                    ? "This order has been cancelled."
                                                    : isFailed
                                                        ? "This order could not be completed."
                                                        : currentStatus === "pending"
                                                            ? "Your order is awaiting confirmation."
                                                            : "Track each stage of your order below."}
                                            </p>
                                        </div>

                                        {/* CANCELLED / FAILED */}
                                        {(isCancelled || isFailed) && (
                                            <div className="mb-7 flex gap-3 border border-red-200 bg-red-50 p-4">
                                                <Circle
                                                    size={19}
                                                    className="mt-0.5 shrink-0 text-red-600"
                                                />

                                                <div>
                                                    <p className="text-xs font-semibold text-red-700">
                                                        {isCancelled
                                                            ? "Order Cancelled"
                                                            : "Order Failed"}
                                                    </p>

                                                    <p className="mt-1 text-[11px] leading-5 text-red-600">
                                                        {isCancelled
                                                            ? order.cancellation_reason ||
                                                              "This order has been cancelled."
                                                            : "This order was not completed successfully."}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* TRACKING STEPS */}
                                        {!isCancelled && !isFailed && (
                                            <div className="relative">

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

                                                            {/* CONNECTOR */}
                                                            {index !== trackingSteps.length - 1 && (
                                                                <div
                                                                    className={`absolute left-[15px] top-9 h-full w-[2px] ${
                                                                        isCompleted &&
                                                                        index < currentStepIndex
                                                                            ? "bg-[#c9a96e]"
                                                                            : "bg-[#e7e4dc]"
                                                                    }`}
                                                                />
                                                            )}

                                                            {/* ICON */}
                                                            <div
                                                                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                                                                    isCompleted
                                                                        ? "border-[#c9a96e] bg-[#c9a96e] text-white"
                                                                        : "border-[#e7e4dc] bg-white text-[#b5afa3]"
                                                                }`}
                                                            >
                                                                <StepIcon size={15} />
                                                            </div>

                                                            {/* DETAILS */}
                                                            <div className="min-w-0 flex-1 pt-0.5">

                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <h3
                                                                        className={`text-xs font-semibold ${
                                                                            isCompleted
                                                                                ? "text-[#24231f]"
                                                                                : "text-[#aaa59b]"
                                                                        }`}
                                                                    >
                                                                        {step.title}
                                                                    </h3>

                                                                    {isCurrent && (
                                                                        <span className="border border-[#c9a96e] bg-[#fbf7ef] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#a88952]">
                                                                            Current
                                                                        </span>
                                                                    )}

                                                                    {isCompleted && !isCurrent && (
                                                                        <CheckCircle2
                                                                            size={13}
                                                                            className="text-green-600"
                                                                        />
                                                                    )}
                                                                </div>

                                                                <p className="mt-1 text-[10px] leading-5 text-[#858179]">
                                                                    {step.description}
                                                                </p>

                                                                {history && (
                                                                    <>
                                                                        {history.note && (
                                                                            <p className="mt-2 text-[10px] leading-5 text-[#a88952]">
                                                                                {history.note}
                                                                            </p>
                                                                        )}

                                                                        <p className="mt-2 flex items-center gap-1.5 text-[9px] text-[#aaa398]">
                                                                            <Clock size={11} />
                                                                            {formatDate(history.created_at)}
                                                                        </p>
                                                                    </>
                                                                )}

                                                                {!history && isCompleted && (
                                                                    <p className="mt-2 text-[9px] text-[#aaa398]">
                                                                        Status completed
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* ORDER ACTIVITY HISTORY */}
                                        <div className="mt-8 border-t border-[#eeeae2] pt-5">

                                            <h3 className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a88952]">
                                                Order Activity History
                                            </h3>

                                            {statusHistories.length === 0 ? (
                                                <p className="text-xs text-[#858179]">
                                                    No order history available.
                                                </p>
                                            ) : (
                                                <div className="space-y-4">
                                                    {statusHistories.map((history) => (
                                                        <div
                                                            key={history.id}
                                                            className="flex gap-3"
                                                        >
                                                            <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c9a96e]" />

                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-xs font-semibold capitalize text-[#24231f]">
                                                                    {history.new_status?.replaceAll("_", " ")}
                                                                </p>

                                                                {history.note && (
                                                                    <p className="mt-1 text-[10px] leading-5 text-[#858179]">
                                                                        {history.note}
                                                                    </p>
                                                                )}

                                                                <p className="mt-1 text-[9px] text-[#aaa398]">
                                                                    {formatDate(history.created_at)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </section>

                                    {/* DELIVERY ADDRESS */}
                                    <section className="border border-[#e7e4dc] bg-white p-5 sm:p-6">
                                        <div className="mb-5 flex items-center gap-3 border-b border-[#eeeae2] pb-4">
                                            <MapPin
                                                size={17}
                                                className="text-[#b3945d]"
                                            />

                                            <h2 className="font-serif text-xl">
                                                Delivery Address
                                            </h2>
                                        </div>

                                        <div className="space-y-2 text-xs leading-6 text-[#77746d]">
                                            <p className="font-semibold text-[#24231f]">
                                                {order.address_snapshot?.full_name}
                                            </p>

                                            <p>
                                                {order.address_snapshot?.phone}
                                            </p>

                                            <p>
                                                {order.address_snapshot?.address_line_1}
                                                {order.address_snapshot?.address_line_2
                                                    ? `, ${order.address_snapshot.address_line_2}`
                                                    : ""}
                                            </p>

                                            <p>
                                                {[
                                                    order.address_snapshot?.city,
                                                    order.address_snapshot?.state,
                                                    order.address_snapshot?.postal_code,
                                                ].filter(Boolean).join(", ")}
                                            </p>

                                            <p>
                                                {order.address_snapshot?.country}
                                            </p>
                                        </div>
                                    </section>

                                    {/* PAYMENT INFORMATION */}
                                    <section className="border border-[#e7e4dc] bg-white p-5 sm:p-6">
                                        <div className="mb-5 flex items-center gap-3 border-b border-[#eeeae2] pb-4">
                                            <CreditCard
                                                size={17}
                                                className="text-[#b3945d]"
                                            />

                                            <h2 className="font-serif text-xl">
                                                Payment Information
                                            </h2>
                                        </div>

                                        <div className="space-y-3 text-xs">
                                            <div className="flex justify-between gap-3">
                                                <span className="text-[#858179]">
                                                    Payment Method
                                                </span>

                                                <span className="capitalize text-[#24231f]">
                                                    {order.payment_method || "N/A"}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-3">
                                                <span className="text-[#858179]">
                                                    Currency
                                                </span>

                                                <span>{order.currency}</span>
                                            </div>

                                            {(order.payments || []).map((payment) => (
                                                <div
                                                    key={payment.id}
                                                    className="border-t border-[#eeeae2] pt-3"
                                                >
                                                    <div className="flex justify-between gap-3">
                                                        <span className="text-[#858179]">
                                                            Gateway
                                                        </span>

                                                        <span className="capitalize">
                                                            {payment.payment_gateway}
                                                        </span>
                                                    </div>

                                                    <div className="mt-3 flex justify-between gap-3">
                                                        <span className="text-[#858179]">
                                                            Payment Status
                                                        </span>

                                                        <span className="capitalize">
                                                            {payment.payment_status}
                                                        </span>
                                                    </div>

                                                    {payment.paid_at && (
                                                        <p className="mt-3 text-[10px] text-[#858179]">
                                                            Paid on: {formatDate(payment.paid_at)}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}

                                              
{/* REFUND DETAILS */}
{refunds.length > 0 && (
    <div className="mt-5 border-t border-[#eeeae2] pt-5">
        <div className="mb-4 flex items-center gap-2">
            <CheckCircle2
                size={17}
                className="text-green-600"
            />

            <h3 className="font-serif text-lg">
                Refund Details
            </h3>
        </div>

        <div className="space-y-4">
            {refunds.map((refund) => {
                const refundStatus = normalizeStatus(refund.status);

                const isProcessed = refundStatus === "processed";
                const isPending = refundStatus === "pending";

                return (
                    <div
                        key={refund.id}
                        className="border border-[#eeeae2] bg-[#faf9f6] p-4"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#858179]">
                                Refund Status
                            </span>

                            <span
                                className={`border px-3 py-1 text-[9px] font-bold uppercase tracking-wider ${
                                    isProcessed
                                        ? "border-green-200 bg-green-50 text-green-700"
                                        : isPending
                                            ? "border-amber-200 bg-amber-50 text-amber-700"
                                            : "border-red-200 bg-red-50 text-red-700"
                                }`}
                            >
                                {refundStatus.replaceAll("_", " ")}
                            </span>
                        </div>

                        <div className="mt-4 flex justify-between gap-3">
                            <span className="text-[10px] text-[#858179]">
                                Refund Amount
                            </span>

                            <span className="text-sm font-semibold text-[#a88952]">
                                {refund.currency || "INR"} {formatPrice(refund.amount)}
                            </span>
                        </div>

                        {refund.processed_at && (
                            <div className="mt-3 flex justify-between gap-3">
                                <span className="text-[10px] text-[#858179]">
                                    Refund Date
                                </span>

                                <span className="text-[10px] text-[#24231f]">
                                    {formatDate(refund.processed_at)}
                                </span>
                            </div>
                        )}

                        {isProcessed && (
                            <p className="mt-4 border-t border-green-100 pt-3 text-[10px] leading-5 text-green-700">
                                Your refund has been successfully processed.
                            </p>
                        )}

                        {isPending && (
                            <p className="mt-4 border-t border-amber-100 pt-3 text-[10px] leading-5 text-amber-700">
                                Your refund is currently being processed.
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    </div>
)}


                                        </div>

                                        <div className="mt-5 flex items-center gap-2 border-t border-[#eeeae2] pt-4 text-[10px] text-green-700">
                                            <ShieldCheck size={15} />
                                            Secure payment information
                                        </div>
                                    </section>
                                </div>

                                {/* =================================================
                                    RIGHT: ORDER SUMMARY
                                ================================================= */}

                                <aside className="border border-[#e7e4dc] bg-white p-5 sm:p-6 lg:sticky lg:top-28">

                                    <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#b3945d]">
                                        NOVA CHECKOUT
                                    </p>

                                    <h2 className="mb-6 font-serif text-2xl">
                                        Order Summary
                                    </h2>

                                    <div className="space-y-4 border-b border-[#e7e4dc] pb-5 text-xs">

                                        <div className="flex justify-between gap-3">
                                            <span className="text-[#858179]">
                                                Subtotal
                                            </span>

                                            <span>
                                                ₹{formatPrice(order.subtotal)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <span className="text-[#858179]">
                                                Shipping
                                            </span>

                                            <span>
                                                ₹{formatPrice(order.shipping_charge)}
                                            </span>
                                        </div>

                                        {Number(order.discount) > 0 && (
                                            <div className="flex justify-between gap-3 text-green-700">
                                                <span>Discount</span>

                                                <span>
                                                    - ₹{formatPrice(order.discount)}
                                                </span>
                                            </div>
                                        )}

                                        {Number(order.tax_amount) > 0 && (
                                            <div className="flex justify-between gap-3">
                                                <span className="text-[#858179]">
                                                    Tax
                                                </span>

                                                <span>
                                                    ₹{formatPrice(order.tax_amount)}
                                                </span>
                                            </div>
                                        )}

                                        {order.coupon_code && (
                                            <p className="text-[10px] text-[#a88952]">
                                                Coupon: {order.coupon_code}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-between gap-3 py-5">
                                        <span className="text-xs font-semibold uppercase tracking-wider">
                                            Grand Total
                                        </span>

                                        <span className="text-lg font-semibold tabular-nums text-[#a88952]">
                                            ₹{formatPrice(order.total_amount)}
                                        </span>
                                    </div>

                                    {isPaymentPaid && (
    <button
        type="button"
        onClick={handleDownloadInvoice}
        disabled={invoiceDownloading}
        className="mb-3 flex w-full items-center justify-center gap-3 border border-[#c9a96e] bg-white px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a88952] transition-all duration-300 hover:bg-[#f8f3e9] disabled:cursor-not-allowed disabled:opacity-60"
    >
        <Download size={16} />

        {invoiceDownloading
            ? "Downloading Invoice..."
            : "Download Invoice"}
    </button>
)}

                                    <Link
                                        to="/my-orders"
                                        className="group flex w-full items-center justify-center gap-3 border border-[#c9a96e] bg-[#c9a96e] px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#101113] transition-all duration-300 hover:bg-[#b8955b]"
                                    >
                                        <ArrowLeft
                                            size={15}
                                            className="transition-transform duration-300 group-hover:-translate-x-1"
                                        />

                                        Back to My Orders
                                    </Link>

                                    <div className="mt-5 flex items-center justify-center gap-2 text-[9px] uppercase tracking-wider text-[#99948a]">
                                        <ShieldCheck size={13} />
                                        NOVA Secure Checkout
                                    </div>
                                </aside>
                            </div>
                        </>
                    )}
                </div>
            </main>


{/* CANCELLATION REQUEST MODAL */}
{showCancellationModal && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm">
        <div className="w-full max-w-md border border-[#e7e4dc] bg-white p-6 shadow-2xl sm:p-8">

            <div className="flex items-center justify-between border-b border-[#eeeae2] pb-4">
                <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#a88952]">
                        NOVA ORDER SUPPORT
                    </p>

                    <h2 className="mt-2 font-serif text-2xl text-[#24231f]">
                        Request Cancellation
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setShowCancellationModal(false);
                        setCancellationError("");
                    }}
                    className="text-[#858179] transition hover:text-red-600"
                    disabled={cancellationSubmitting}
                >
                    <X size={20} />
                </button>
            </div>

            <p className="mt-5 text-xs leading-6 text-[#858179]">
                Please tell us why you want to cancel this order.
                Our team will review your request.
            </p>

            <label className="mt-6 block text-[10px] font-bold uppercase tracking-wider text-[#77746d]">
                Cancellation Reason
            </label>

            <textarea
                value={cancellationReason}
                onChange={(e) => {
                    setCancellationReason(e.target.value);
                    setCancellationError("");
                }}
                rows={4}
                maxLength={1000}
                placeholder="Enter your reason for cancellation..."
                disabled={cancellationSubmitting}
                className="mt-2 w-full resize-none border border-[#e7e4dc] bg-[#faf9f6] p-3 text-xs text-[#24231f] outline-none transition placeholder:text-[#aaa398] focus:border-[#c9a96e] disabled:opacity-60"
            />

            <p className="mt-1 text-right text-[9px] text-[#aaa398]">
                {cancellationReason.length}/1000
            </p>

            {cancellationError && (
                <p className="mt-3 border border-red-200 bg-red-50 p-3 text-[11px] text-red-600">
                    {cancellationError}
                </p>
            )}

            <div className="mt-6 flex gap-3">
                <button
                    type="button"
                    onClick={() => {
                        setShowCancellationModal(false);
                        setCancellationError("");
                    }}
                    disabled={cancellationSubmitting}
                    className="flex-1 border border-[#e7e4dc] px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#77746d] transition hover:bg-[#f5f3ee] disabled:opacity-50"
                >
                    Go Back
                </button>

                <button
                    type="button"
                    onClick={handleCancellationSubmit}
                    disabled={cancellationSubmitting || !cancellationReason.trim()}
                    className="flex-1 bg-[#c9a96e] px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#101113] transition hover:bg-[#b8955b] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {cancellationSubmitting ? "Submitting..." : "Submit Request"}
                </button>
            </div>

            <p className="mt-4 text-center text-[9px] leading-5 text-[#99948a]">
                Your order will not be cancelled immediately.
                Cancellation requires admin approval.
            </p>
        </div>
    </div>
)}


            {/* NOVA FOOTER */}
            <NovaFooter />
        </>
    );
}

export default OrderDetails;

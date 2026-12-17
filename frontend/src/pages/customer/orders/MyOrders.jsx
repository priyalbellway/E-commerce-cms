
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Package,
    ShoppingBag,
    ArrowRight,
    CalendarDays,
    Eye,
    CreditCard,
    Image as ImageIcon,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getOrders } from "../../../services/orderService";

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

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getOrders();

            setOrders(response.data?.data || []);
        } catch (err) {
            console.error("Orders fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your orders. Please try again."
            );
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

        fetchOrders();
    }, []);

    const formatPrice = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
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
            refunded: "bg-purple-50 text-purple-700 border-purple-200",
        };

        return (
            styles[String(status || "").toLowerCase()] ||
            "bg-gray-50 text-gray-600 border-gray-200"
        );
    };

    const getItemCount = (items = []) => {
        return items.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );
    };

    // =================================================
    // LOADING
    // =================================================

    if (loading) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#f8f7f4] px-5 pt-28 text-center">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e7e4dc] border-t-[#c9a96e]" />

                    <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88952]">
                        Loading your orders...
                    </p>
                </main>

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

            <main className="min-h-screen bg-[#f8f7f4] px-5 pb-16 pt-28 text-[#24231f] sm:px-10 lg:px-16 lg:pt-32 xl:px-20">
                <div className="mx-auto max-w-[1200px]">

                    {/* PAGE HEADER */}
                    <div className="mb-8 border-b border-[#e7e4dc] pb-6">
                        <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#b3945d]">
                            YOUR NOVA COLLECTION
                        </p>

                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <h1 className="font-serif text-3xl tracking-wide sm:text-4xl">
                                My Orders
                            </h1>

                            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#77746d]">
                                {orders.length} {orders.length === 1 ? "ORDER" : "ORDERS"}
                            </p>
                        </div>

                        <p className="mt-2 text-xs text-[#858179]">
                            Track and manage your purchases in one place.
                        </p>
                    </div>

                    {/* ERROR */}
                    {error && (
                        <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-600">
                            {error}

                            <button
                                type="button"
                                onClick={fetchOrders}
                                className="ml-3 font-semibold underline"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY ORDERS */}
                    {!error && orders.length === 0 ? (
                        <div className="mx-auto flex min-h-[380px] max-w-xl flex-col items-center justify-center px-4 py-12 text-center">
                            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#e7e4dc] bg-white shadow-sm">
                                <ShoppingBag
                                    size={30}
                                    strokeWidth={1.2}
                                    className="text-[#c9a96e]"
                                />
                            </div>

                            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#b3945d]">
                                YOUR COLLECTION AWAITS
                            </p>

                            <h2 className="font-serif text-2xl sm:text-3xl">
                                No orders yet
                            </h2>

                            <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-[#858179]">
                                Your next favourite purchase is waiting.
                                Explore our collection and discover something special.
                            </p>

                            <Link
                                to="/products"
                                className="mt-7 inline-flex items-center gap-3 bg-[#24231f] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.18em] text-white transition duration-300 hover:bg-[#a88952]"
                            >
                                Explore Collection
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    ) : !error && (
                        /* ORDER LIST */
                        <section className="space-y-4">
                            {orders.map((order) => {
                                const items = order.order_items || [];
                                const itemCount = getItemCount(items);
                                const firstItem = items[0];

                                const isRefunded = (order.refunds || []).some(
    (refund) =>
        String(refund.status || "").toLowerCase() === "processed"
);

const paymentStatus = isRefunded
    ? "refunded"
    : order.payment_status || "pending";

                                const orderStatus =
                                    order.order_status || "pending";

                                return (
                                    <article
                                        key={order.id}
                                        className="border border-[#e7e4dc] bg-white p-4 transition duration-300 hover:border-[#c9a96e]/60 sm:p-5"
                                    >
                                        {/* ORDER TOP */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeeae2] pb-3">
                                            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#a88952]">
                                                        Order ID
                                                    </span>

                                                    <span className="break-all text-[11px] font-semibold tracking-wide text-[#24231f]">
                                                        {order.order_number}
                                                    </span>
                                                </div>

                                                <span className="hidden h-3 w-px bg-[#e7e4dc] sm:block" />

                                                <div className="flex items-center gap-1.5 text-[10px] text-[#858179]">
                                                    <CalendarDays size={13} />
                                                    {formatDate(order.created_at)}
                                                </div>
                                            </div>

                                            <Link
                                                to={`/orders/${order.id}`}
                                                className="inline-flex shrink-0 items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#a88952] transition hover:text-[#24231f]"
                                            >
                                                View Details
                                                <ArrowRight size={13} />
                                            </Link>
                                        </div>

                                        {/* PRODUCT AND ORDER INFO */}
                                        <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">

                                            {/* PRODUCT IMAGE */}
                                            <div className="flex min-w-0 flex-1 items-center gap-4">
                                                <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#f3f1ec] sm:h-28 sm:w-24">
                                                    {firstItem?.image_url ? (
                                                        <img
                                                            src={firstItem.image_url}
                                                            alt={firstItem.product_name || "Product"}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                                e.currentTarget.nextElementSibling.style.display = "flex";
                                                            }}
                                                        />
                                                    ) : null}

                                                    <div
                                                        className="h-full w-full items-center justify-center"
                                                        style={{
                                                            display: firstItem?.image_url ? "none" : "flex",
                                                        }}
                                                    >
                                                        <ImageIcon
                                                            size={25}
                                                            strokeWidth={1.3}
                                                            className="text-[#c9a96e]"
                                                        />
                                                    </div>
                                                </div>

                                                {/* PRODUCT DETAILS */}
                                                <div className="min-w-0">
                                                    <h3 className="font-serif text-base text-[#24231f]">
                                                        {firstItem?.product_name || "Order items"}
                                                    </h3>

                                                    {firstItem?.variant_details?.color && (
                                                        <p className="mt-1 text-[10px] text-[#858179]">
                                                            Color: {firstItem.variant_details.color}
                                                        </p>
                                                    )}

                                                    {firstItem?.variant_details?.design && (
                                                        <p className="mt-1 text-[10px] text-[#858179]">
                                                            Design: {firstItem.variant_details.design}
                                                        </p>
                                                    )}

                                                    <p className="mt-2 text-[10px] text-[#858179]">
                                                        {itemCount} {itemCount === 1 ? "Item" : "Items"}
                                                    </p>

                                                    {items.length > 1 && (
                                                        <p className="mt-1 text-[9px] text-[#a88952]">
                                                            + {items.length - 1} more products
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* AMOUNT */}
                                            <div className="flex items-center justify-between gap-5 border-t border-[#eeeae2] pt-3 sm:min-w-[180px] sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                                                <div>
                                                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#858179]">
                                                        Total Amount
                                                    </p>

                                                    <p className="mt-1 text-lg font-semibold tabular-nums text-[#a88952]">
                                                        ₹{formatPrice(order.total_amount)}
                                                    </p>
                                                </div>

                                                <div className="text-right sm:text-left">
                                                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#858179]">
                                                        Payment
                                                    </p>

                                                    <p className="mt-1 flex items-center gap-1.5 text-xs capitalize text-[#24231f]">
                                                        <CreditCard
                                                            size={13}
                                                            className="text-[#b3945d]"
                                                        />
                                                        {order.payment_method || "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* STATUS FOOTER */}
                                        <div className="flex flex-wrap items-center gap-5 border-t border-[#eeeae2] pt-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] uppercase tracking-[0.1em] text-[#858179]">
                                                    Order:
                                                </span>

                                                <span className={`inline-flex border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${getStatusStyle(orderStatus)}`}>
                                                    {orderStatus.replaceAll("_", " ")}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] uppercase tracking-[0.1em] text-[#858179]">
                                                    Payment:
                                                </span>

                                                <span className={`inline-flex border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ${getStatusStyle(paymentStatus)}`}>
                                                    {paymentStatus.replaceAll("_", " ")}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    )}
                </div>
            </main>

            {/* NOVA FOOTER */}
            <NovaFooter />
        </>
    );
}

export default MyOrders;

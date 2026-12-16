
import { useEffect, useState } from "react";
import { Link , useNavigate } from "react-router-dom";
import {
    ShoppingBag,
    ArrowRight,
    ArrowLeft,
    Trash2,
    Plus,
    Minus,
    Package,
} from "lucide-react";

import {
    getCart,
    updateCart,
    removeCartItem,
} from "../../../services/cartService";

import Navbar from "../components/Navbar";
import { getCustomerCoupons, applyCoupon } from "../../../services/couponService";

function Cart() {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [coupons, setCoupons] = useState([]);
const [couponLoading, setCouponLoading] = useState(true);
const [applyingCouponId, setApplyingCouponId] = useState(null);
const [appliedCoupon, setAppliedCoupon] = useState(null);
const [appliedCouponId, setAppliedCouponId] = useState(null);
const [couponError, setCouponError] = useState("");

    const API_URL = (import.meta.env.VITE_API_BASE_URL || "")
        .replace(/\/api\/?$/, "")
        .replace(/\/$/, "");

    // Fetch cart
    const fetchCart = async () => {
        try {
            const response = await getCart();
            setCartItems(response.data.data || []);
        } catch (error) {
            console.error("Cart fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCoupons = async () => {
    try {
        setCouponLoading(true);

        const response = await getCustomerCoupons();

        setCoupons(response.data.data || []);
    } catch (error) {
        console.error("Error fetching coupons:", error);
        setCoupons([]);
    } finally {
        setCouponLoading(false);
    }
};

const handleApplyCoupon = async (couponId) => {
    try {
        setApplyingCouponId(couponId);
        setCouponError("");

        const response = await applyCoupon(couponId);

        if (response.data.status) {
    setAppliedCoupon(response.data.data);
    setAppliedCouponId(couponId);
    setCouponError("");
}
    } catch (error) {
        console.error("Error applying coupon:", error);

        setAppliedCoupon(null);
        setAppliedCouponId(null);

        setCouponError(
            error.response?.data?.message ||
            "Unable to apply coupon. Please try again."
        );
    } finally {
        setApplyingCouponId(null);
    }
};

// Remove applied coupon
 const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    
    setAppliedCouponId(null);
    setCouponError("");
};

    useEffect(() => {
        fetchCart();
        fetchCoupons();
    }, []);

    // Calculate total quantity
    const totalItems = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    // Calculate grand total
    const grandTotal = cartItems.reduce((total, item) => {
        const price = Number(
            item.variant?.price ?? item.product?.price ?? 0
        );

        return total + price * Number(item.quantity || 0);
    }, 0);

    // Coupon discount
const couponDiscount = appliedCoupon
    ? Number(appliedCoupon.discount || 0)
    : 0;

// Final payable amount
const finalTotal = appliedCoupon
    ? Number(appliedCoupon.final_total ?? grandTotal)
    : grandTotal;

    // Get product image
    const getImageUrl = (item) => {
        const variantImage =
            item.variant?.images?.find((image) => image.is_primary) ||
            item.variant?.images?.[0];

        const productImage =
            item.product?.images?.find((image) => image.is_primary) ||
            item.product?.images?.[0];

        const image =
            variantImage?.image_url ||
            variantImage?.image ||
            productImage?.image_url ||
            productImage?.image ||
            item.product?.image_url ||
            item.product?.image;

        if (!image) return null;

        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        const cleanPath = image.replace(/^\/+/, "");

        if (cleanPath.startsWith("storage/")) {
            return `${API_URL}/${cleanPath}`;
        }

        return `${API_URL}/storage/${cleanPath}`;
    };

     // Update quantity
const handleQuantityChange = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    try {
        setUpdatingId(item.id);

        await updateCart(item.id, {
            quantity: newQuantity,
        });

        await fetchCart();

        // Recalculate applied coupon after quantity update
        if (appliedCouponId) {
            await handleApplyCoupon(appliedCouponId);
        }

    } catch (error) {
        const message =
            error.response?.data?.message ||
            "Something went wrong.";

        alert(
            message === "Out of Stock"
                ? "Out of Stock"
                : message
        );
    } finally {
        setUpdatingId(null);
    }
};

    // Remove item
const handleRemoveItem = async (id) => {
    try {
        setUpdatingId(id);

        await removeCartItem(id);

        await fetchCart();

        // Recalculate applied coupon after removing item
        if (appliedCouponId) {
            await handleApplyCoupon(appliedCouponId);
        }
    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Unable to remove item from cart."
        );
    } finally {
        setUpdatingId(null);
    }
};

    // Loading screen
    if (loading) {
        return (
            <>
                <Navbar />

                <div className="min-h-screen bg-[#f8f7f4] px-5 pt-40 text-center sm:px-10">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#e7e4dc] border-t-[#c9a96e]" />

                    <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88952]">
                        Loading your shopping bag...
                    </p>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#f8f7f4] px-5 pb-20 pt-28 text-[#24231f] sm:px-10 lg:px-16 lg:pt-32 xl:px-20">

                <div className="mx-auto max-w-[1440px]">

                    {/* PAGE HEADER */}
                    <div className="mb-10 border-b border-[#e7e4dc] pb-7 sm:mb-12">
                        <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#b3945d]">
                            YOUR NOVA COLLECTION
                        </p>

                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <h1 className="font-serif text-3xl tracking-wide text-[#24231f] sm:text-4xl lg:text-5xl">
                                Shopping Bag
                            </h1>

                            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#77746d]">
                                {totalItems} {totalItems === 1 ? "ITEM" : "ITEMS"}
                            </p>
                        </div>
                    </div>

                    {cartItems.length === 0 ? (

                        /* EMPTY CART */
                       
<div className="mx-auto flex min-h-[420px] max-w-xl flex-col items-center justify-center px-4 py-12 text-center">

    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#e7e4dc] bg-white shadow-sm">
        <ShoppingBag
            size={30}
            strokeWidth={1.2}
            className="text-[#c9a96e]"
        />
    </div>

    <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#b3945d]">
        YOUR COLLECTION AWAITS
    </p>

    <h2 className="font-serif text-2xl text-[#24231f] sm:text-3xl">
        Your bag is waiting
    </h2>

    <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-[#858179]">
        Discover something special and add your favourite pieces
        to your shopping bag.
    </p>

    <Link
    to="/products"
    style={{
        backgroundColor: "#24231f",
        color: "#ffffff",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        minHeight: "50px",
        padding: "0 32px",
        position: "relative",
        zIndex: 10,
        opacity: 1,
        visibility: "visible",
    }}
    className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] transition-all duration-300 hover:!bg-[#a88952]"
>
    <span style={{ color: "#ffffff", display: "inline-block" }}>
        Explore Collection
    </span>

    <ArrowRight
        size={16}
        color="#ffffff"
        strokeWidth={2}
    />
</Link>

</div>


                    ) : (

                        /* CART CONTENT */
                        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_370px] xl:gap-14">

                            {/* LEFT: PRODUCT LIST */}
                            <section>

                                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e4dc] pb-4">
                                    <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88952]">
                                        Your Selected Items
                                    </h2>

                                    <Link
                                        to="/products"
                                        className="inline-flex items-center gap-2 text-[10px] font-medium text-[#77746d] transition hover:text-[#a88952]"
                                    >
                                        <ArrowLeft size={13} />
                                        Continue Shopping
                                    </Link>
                                </div>

                                <div className="space-y-5">

                                    {cartItems.map((item) => {
                                        const imageUrl = getImageUrl(item);

                                        const color =
                                            item.variant?.color ||
                                            item.product?.color;

                                        const design =
                                            item.variant?.design ||
                                            item.product?.design;

                                        const price = Number(
                                            item.variant?.price ??
                                            item.product?.price ??
                                            0
                                        );

                                        const itemSubtotal =
                                            price * Number(item.quantity);

                                        return (
                                            <article
                                                key={item.id}
                                                className="flex gap-5 border border-[#e7e4dc] bg-white p-4 transition hover:border-[#c9a96e]/60 sm:p-5 max-sm:gap-3"
                                            >

                                                {/* PRODUCT IMAGE */}
                                                <Link
                                                    to={`/products/${item.product?.id}`}
                                                    className="h-36 w-28 shrink-0 overflow-hidden bg-[#eeece6] sm:h-44 sm:w-36"
                                                >
                                                    {imageUrl ? (
                                                        <img
                                                            src={imageUrl}
                                                            alt={item.product?.name}
                                                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <ShoppingBag
                                                                size={28}
                                                                strokeWidth={1}
                                                                className="text-[#c9a96e]"
                                                            />
                                                        </div>
                                                    )}
                                                </Link>

                                                {/* PRODUCT INFORMATION */}
                                                <div className="flex min-w-0 flex-1 flex-col">

                                                    <div className="flex flex-wrap items-start justify-between gap-3">

                                                        <div className="min-w-0">
                                                            <Link
                                                                to={`/products/${item.product?.id}`}
                                                                className="block truncate font-serif text-base text-[#24231f] transition hover:text-[#a88952] sm:text-lg"
                                                            >
                                                                {item.product?.name}
                                                            </Link>

                                                            {(color || design) && (
                                                                <div className="mt-2 space-y-1 text-[10px] text-[#858179] sm:text-xs">
                                                                    {color && (
                                                                        <p>
                                                                            Color: {color}
                                                                        </p>
                                                                    )}

                                                                    {design && (
                                                                        <p>
                                                                            Design: {design}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <p className="shrink-0 text-sm font-medium text-[#24231f]">
                                                            ₹{price.toLocaleString("en-IN", {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            })}
                                                        </p>
                                                    </div>

                                                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">

                                                        {/* QUANTITY */}
                                                        <div>
                                                            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#858179]">
                                                                Quantity
                                                            </p>

                                                            <div className="flex h-9 items-center border border-[#e7e4dc] bg-[#f8f7f4]">

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleQuantityChange(
                                                                            item,
                                                                            item.quantity - 1
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        updatingId === item.id ||
                                                                        item.quantity <= 1
                                                                    }
                                                                    className="flex h-full w-9 items-center justify-center text-[#55524b] transition hover:bg-[#eeeae1] hover:text-[#a88952] disabled:opacity-30"
                                                                >
                                                                    <Minus size={12} />
                                                                </button>

                                                                <span className="min-w-9 text-center text-xs text-[#24231f]">
                                                                    {item.quantity}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleQuantityChange(
                                                                            item,
                                                                            item.quantity + 1
                                                                        )
                                                                    }
                                                                    disabled={updatingId === item.id}
                                                                    className="flex h-full w-9 items-center justify-center text-[#55524b] transition hover:bg-[#eeeae1] hover:text-[#a88952] disabled:opacity-30"
                                                                >
                                                                    <Plus size={12} />
                                                                </button>

                                                            </div>
                                                        </div>

                                                        {/* SUBTOTAL AND REMOVE */}
                                                        <div className="text-right">

                                                            <p className="mb-1 text-[9px] uppercase tracking-[0.12em] text-[#858179]">
                                                                Subtotal
                                                            </p>

                                                            <p className="text-sm font-semibold text-[#24231f]">
                                                                ₹{itemSubtotal.toLocaleString("en-IN", {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2,
                                                                })}
                                                            </p>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleRemoveItem(item.id)
                                                                }
                                                                disabled={updatingId === item.id}
                                                                className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#b66c60] transition hover:text-red-700 disabled:opacity-40"
                                                            >
                                                                <Trash2 size={12} />
                                                                Remove
                                                            </button>
                                                        </div>

                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}

                                </div>
                            </section>

                            {/* RIGHT: ORDER SUMMARY */}
                            <aside className="border border-[#e7e4dc] bg-white p-6 lg:sticky lg:top-28">

                                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#b3945d]">
                                    NOVA CHECKOUT
                                </p>

                                <h2 className="mb-7 font-serif text-2xl text-[#24231f]">
                                    Order Summary
                                </h2>

                                <div className="space-y-5 border-b border-[#e7e4dc] pb-6">

                                    <div className="flex justify-between text-xs">
                                        <span className="text-[#858179]">
                                            Items ({totalItems})
                                        </span>

                                        <span className="font-medium text-[#24231f]">
                                            {cartItems.length}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-xs">
                                        <span className="text-[#858179]">
                                            Subtotal
                                        </span>

                                        <span className="font-medium text-[#24231f]">
                                            ₹{grandTotal.toLocaleString("en-IN", {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </span>
                                    </div>

                                    {/* COUPON SECTION */}
<div className="border-b border-[#e7e4dc] py-5">

    <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#24231f]">
            Available Coupons
        </h3>

        <span className="text-[10px] text-[#858179]">
            {coupons.length} Available
        </span>
    </div>

    {couponLoading ? (
        <p className="text-xs text-[#858179]">
            Loading coupons...
        </p>
    ) : coupons.length === 0 ? (
        <p className="text-xs text-[#858179]">
            No coupons available.
        </p>
    ) : (
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">

            {coupons.map((coupon) => {
    const isAvailable =
        coupon.customer_status === "available";

    const minimumOrderAmount = Number(
        coupon.minimum_order_amount || 0
    );

    const isMinimumOrderMet =
        grandTotal >= minimumOrderAmount;

    const remainingAmount = Math.max(
        0,
        minimumOrderAmount - grandTotal
    );

    const canApplyCoupon =
        isAvailable && isMinimumOrderMet;

                const isApplied =
                    appliedCoupon?.coupon?.id === coupon.id ||
                    appliedCoupon?.coupon_id === coupon.id ||
                    appliedCoupon?.id === coupon.id;

                return (
                    <div
                        key={coupon.id}
                        className={`border p-3 ${
                            isAvailable
                                ? "border-[#e7e4dc] bg-[#faf9f6]"
                                : "border-[#eeeae2] bg-[#f5f4f1] opacity-60"
                        }`}
                    >
                        <div className="flex items-start justify-between gap-3">

                            <div>
                                <p className="text-xs font-semibold tracking-wide text-[#a88952]">
                                    {coupon.code}
                                </p>

                                <p className="mt-1 text-sm font-medium text-[#24231f]">
                                    {coupon.discount_type === "percentage"
                                        ? `${Number(coupon.discount_value)}% OFF`
                                        : `₹${Number(coupon.discount_value).toLocaleString("en-IN")} OFF`}
                                </p>

                                <p className="mt-1 text-[10px] text-[#858179]">
                                    Minimum order: ₹
                                    {Number(coupon.minimum_order_amount).toLocaleString("en-IN")}
                                </p>

                                {coupon.maximum_discount && (
                                    <p className="mt-1 text-[10px] text-[#858179]">
                                        Maximum discount: ₹
                                        {Number(coupon.maximum_discount).toLocaleString("en-IN")}
                                    </p>
                                )}

                                {/* <p className="mt-1 text-[10px] text-[#858179]">
                                    Used: {coupon.used_count} / {coupon.usage_limit_per_user}
                                    {" · "}
                                    Remaining: {coupon.remaining_uses}
                                </p>

                                {!isAvailable && (
                                    <p className="mt-2 text-[10px] font-medium capitalize text-red-500">
                                        {coupon.customer_status.replace("_", " ")}
                                    </p>
                                )} */}
                            </div>

                            <button
    type="button"
    disabled={
    applyingCouponId !== null ||
    (!isApplied && !canApplyCoupon)
}
    onClick={() =>
        isApplied
            ? handleRemoveCoupon()
            : handleApplyCoupon(coupon.id)
    }
    className={`shrink-0 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider transition ${
    isApplied
        ? "border border-red-300 bg-white text-red-600 hover:bg-red-50"
        : !canApplyCoupon
        ? "cursor-not-allowed bg-[#e8e6e0] text-[#999]"
        : "bg-[#24231f] text-white hover:bg-[#a88952]"
}`}
>
    {applyingCouponId === coupon.id
        ? "Applying..."
        : isApplied
        ? "Remove"
        : "Apply"}
</button>
{isAvailable && !isMinimumOrderMet && !isApplied && (
    <p className="mt-2 text-right text-[10px] leading-4 text-[#a88952]">
        Add ₹
        {remainingAmount.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}
        {" "}more to use
    </p>
)}

                        </div>
                    </div>
                );
            })}

        </div>
    )}

    {couponError && (
        <p className="mt-3 text-[11px] text-red-500">
            {couponError}
        </p>
    )}

    {appliedCoupon && (
        <div className="mt-3 border border-[#d9e5d5] bg-[#f5faf3] p-3">
            <p className="text-xs font-semibold text-green-700">
                Coupon applied successfully!
            </p>

            <p className="mt-1 text-[11px] text-green-700">
                You saved ₹
                {Number(appliedCoupon.discount).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}
            </p>
        </div>
    )}

</div>

                                    <div className="flex justify-between gap-3 text-xs">
                                        <span className="text-[#858179]">
                                            Shipping
                                        </span>

                                        <span className="text-right text-[#a88952]">
                                            Calculated at checkout
                                        </span>
                                    </div>

                                    {appliedCoupon && (
    <div className="flex justify-between text-xs">
        <span className="text-green-700">
            Coupon Discount
        </span>

        <span className="font-medium text-green-700">
            - ₹{couponDiscount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}
        </span>
    </div>
)}

                                </div>

                                {/* GRAND TOTAL */}
                                <div className="flex items-center justify-between gap-3 py-6">
                                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#24231f]">
                                        Grand Total
                                    </span>

                                    <span className="text-xl font-medium tabular-nums text-[#a88952]">
                                        ₹{finalTotal.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})}
                                    </span>
                                </div>

                                {/* CHECKOUT */}
                                <button
    type="button"
    onClick={() =>
        navigate("/checkout", {
            state: {
                couponId: appliedCouponId,
            },
        })
    }
    disabled={applyingCouponId !== null}
    className="w-full bg-[#24231f] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition duration-300 hover:bg-[#a88952] disabled:cursor-not-allowed disabled:opacity-50"
>
    Proceed to Checkout
    <ArrowRight size={14} className="ml-2 inline-block" />
</button>

                                <div className="mt-6 flex items-start gap-3 border-t border-[#e7e4dc] pt-5">
                                    <Package
                                        size={17}
                                        strokeWidth={1.5}
                                        className="mt-0.5 shrink-0 text-[#b3945d]"
                                    />

                                    <p className="text-[10px] leading-5 text-[#858179]">
                                        Your order details will be confirmed
                                        before placing your order.
                                    </p>
                                </div>

                            </aside>
                        </div>
                    )}
                </div>
            </main>

            {/* FOOTER */}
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
        </>
    );
}

export default Cart;

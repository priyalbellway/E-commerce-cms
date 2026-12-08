
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getCart,
    updateCart,
    removeCartItem,
} from "../../../services/cartService";
import Navbar from "../components/Navbar";

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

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

    useEffect(() => {
        fetchCart();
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

     
// Get product image
const getImageUrl = (item) => {
    // Selected variant image
    const variantImage =
        item.variant?.images?.find((image) => image.is_primary) ||
        item.variant?.images?.[0];

    // Parent product image
    const productImage =
        item.product?.images?.find((image) => image.is_primary) ||
        item.product?.images?.[0];

    // Prefer variant image, otherwise parent image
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

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to remove item from cart."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-[#101113] pt-40 text-center text-[#c9a96e]">
                    Loading your shopping bag...
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#101113] px-[6%] pb-20 pt-32 text-white">

                {/* PAGE HEADER */}
                <div className="mb-10 border-b border-[#303134] pb-6">
                    <p className="mb-3 text-[10px] tracking-[3px] text-[#c9a96e]">
                        YOUR NOVA COLLECTION
                    </p>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <h1 className="font-serif text-4xl tracking-wide max-sm:text-3xl">
                            Shopping Bag
                        </h1>

                        <p className="text-sm text-[#999]">
                            {totalItems} {totalItems === 1 ? "ITEM" : "ITEMS"}
                        </p>
                    </div>
                </div>

                {cartItems.length === 0 ? (

                    /* EMPTY CART */
                    <div className="mx-auto max-w-xl py-20 text-center">

                        <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full border border-[#383838] bg-[#191a1d]">
                            <span className="text-3xl text-[#c9a96e]">
                                ♡
                            </span>
                        </div>

                        <h2 className="mb-3 font-serif text-2xl">
                            Your bag is waiting
                        </h2>

                        <p className="mb-8 text-sm leading-6 text-[#999]">
                            Discover something special and add your
                            favourite pieces to your shopping bag.
                        </p>

                        <Link
                            to="/products"
                            className="inline-block bg-[#c9a96e] px-9 py-4 text-[11px] font-bold tracking-[2px] text-[#101113] transition hover:bg-[#e0c28a]"
                        >
                            EXPLORE COLLECTION
                        </Link>
                    </div>

                ) : (

                    /* CART CONTENT */
                    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_360px]">

                        {/* LEFT: PRODUCT LIST */}
                        <section>

                            <div className="mb-5 flex items-center justify-between">
                                <h2 className="text-[11px] font-semibold tracking-[2px] text-[#c9a96e]">
                                    YOUR SELECTED ITEMS
                                </h2>

                                <Link
                                    to="/products"
                                    className="text-xs text-[#999] underline underline-offset-4 transition hover:text-[#c9a96e]"
                                >
                                    Continue Shopping
                                </Link>
                            </div>

                            <div className="space-y-5">

                                {cartItems.map((item) => {
                                    const imageUrl = getImageUrl(item);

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
                                            className="flex gap-5 border border-[#292a2c] bg-[#17181b] p-5 transition hover:border-[#51432e] max-sm:gap-3 max-sm:p-3"
                                        >

                                            {/* PRODUCT IMAGE */}
                                            <div className="h-40 w-32 shrink-0 overflow-hidden bg-[#222326] max-sm:h-32 max-sm:w-24">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={item.product?.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-xs text-[#777]">
                                                        No Image
                                                    </div>
                                                )}
                                            </div>

                                            {/* PRODUCT INFORMATION */}
                                            <div className="flex min-w-0 flex-1 flex-col">

                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <h3 className="font-serif text-lg tracking-wide text-white max-sm:text-base">
                                                            {item.product?.name}
                                                        </h3>

                                                        {item.variant && (
                                                            <div className="mt-2 space-y-1 text-xs text-[#999]">
                                                                <p>
                                                                    Color: {item.variant.color}
                                                                </p>

                                                                <p>
                                                                    Design: {item.variant.design}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <p className="text-sm font-medium text-[#c9a96e]">
                                                        ₹{price.toFixed(2)}
                                                    </p>
                                                </div>

                                                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">

                                                    {/* QUANTITY */}
                                                    <div>
                                                        <p className="mb-2 text-[9px] tracking-[1.5px] text-[#777]">
                                                            QUANTITY
                                                        </p>

                                                        <div className="flex h-9 items-center border border-[#414246]">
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
                                                                className="h-full w-9 text-lg text-[#ccc] transition hover:bg-[#292a2c] hover:text-[#c9a96e] disabled:opacity-30"
                                                            >
                                                                −
                                                            </button>

                                                            <span className="min-w-9 text-center text-xs">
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
                                                                className="h-full w-9 text-lg text-[#ccc] transition hover:bg-[#292a2c] hover:text-[#c9a96e] disabled:opacity-30"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* SUBTOTAL AND REMOVE */}
                                                    <div className="text-right">
                                                        <p className="mb-2 text-[10px] text-[#999]">
                                                            Subtotal
                                                        </p>

                                                        <p className="text-sm font-semibold text-white">
                                                            ₹{itemSubtotal.toFixed(2)}
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRemoveItem(item.id)
                                                            }
                                                            disabled={updatingId === item.id}
                                                            className="mt-3 text-[10px] tracking-[1px] text-[#c47c76] underline underline-offset-4 transition hover:text-red-300 disabled:opacity-40"
                                                        >
                                                            REMOVE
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
                        <aside className="border border-[#38332a] bg-[#191a1d] p-6 lg:sticky lg:top-28">

                            <p className="mb-2 text-[10px] tracking-[2px] text-[#c9a96e]">
                                NOVA CHECKOUT
                            </p>

                            <h2 className="mb-7 font-serif text-2xl">
                                Order Summary
                            </h2>

                            <div className="space-y-5 border-b border-[#383838] pb-6">

                                <div className="flex justify-between text-sm">
                                    <span className="text-[#999]">
                                        Items ({totalItems})
                                    </span>

                                    <span>
                                        {cartItems.length}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-[#999]">
                                        Subtotal
                                    </span>

                                    <span>
                                        ₹{grandTotal.toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-[#999]">
                                        Shipping
                                    </span>

                                    <span className="text-[#c9a96e]">
                                        Calculated at checkout
                                    </span>
                                </div>

                            </div>

                            <div className="flex items-center justify-between py-6">
                                <span className="text-sm font-semibold tracking-wide">
                                    Grand Total
                                </span>

                                <span className="inline-flex items-baseline gap-1 font-sans text-2xl font-medium tabular-nums text-[#c9a96e]">
    <span className="text-2xl">₹</span>
    <span>{grandTotal.toFixed(2)}</span>
</span>
                            </div>

                            <button
                                type="button"
                                disabled
                                className="w-full cursor-not-allowed bg-[#6e6048] px-5 py-4 text-[11px] font-bold tracking-[2px] text-[#17181b] opacity-70"
                            >
                                CHECKOUT COMING SOON
                            </button>

                            <p className="mt-5 text-center text-[10px] leading-5 text-[#777]">
                                Your order details will be confirmed
                                before placing your order.
                            </p>

                        </aside>
                    </div>
                )}
            </main>
        </>
    );
}

export default Cart;

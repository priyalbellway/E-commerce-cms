
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    Plus,
    Home,
    Briefcase,
    MapPinned,
    LoaderCircle,
    CheckCircle2,
    Star,
    X,
    ShoppingBag,
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
    getAddresses,
    addAddress,
} from "../../../services/profileService";

import {
    getCart,
    clearCart,
} from "../../../services/cartService";

import {
    validateCheckout,
    createOrder,
    retryPayment,
    verifyPayment,
} from "../../../services/orderService";

const initialForm = {
    type: "Home",
    custom_label: "",
    full_name: "",
    phone: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    is_default: false,
};

const Checkout = () => {
    const location = useLocation();
    const couponId = location.state?.couponId ?? null;

    // ADDRESS STATES
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);

    // PAYMENT STATES
    const [processingPayment, setProcessingPayment] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentSuccess, setPaymentSuccess] = useState("");
    const [pendingOrderId, setPendingOrderId] = useState(null);
    const [canRetryPayment, setCanRetryPayment] = useState(false);

    const paymentLock = useRef(false);
    const verificationInProgress = useRef(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(initialForm);

    const [error, setError] = useState("");
    const [modalError, setModalError] = useState("");
    const [success, setSuccess] = useState("");

    // CART STATES
    const [cartItems, setCartItems] = useState([]);
    const [cartLoading, setCartLoading] = useState(true);
    const [cartError, setCartError] = useState("");

    // CHECKOUT PRICING STATES
    const [checkoutData, setCheckoutData] = useState(null);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutError, setCheckoutError] = useState("");

    const API_URL = (import.meta.env.VITE_API_BASE_URL || "")
        .replace(/\/api\/?$/, "")
        .replace(/\/$/, "");

    // LOAD CART
    const loadCart = async () => {
        try {
            setCartLoading(true);
            setCartError("");

            const response = await getCart();

            setCartItems(response.data.data || []);
        } catch (err) {
            setCartError(
                err.response?.data?.message ||
                    "Unable to load your cart."
            );
        } finally {
            setCartLoading(false);
        }
    };

    // LOAD CUSTOMER ADDRESSES
    const loadAddresses = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAddresses();
            const addressList = response.addresses || [];

            setAddresses(addressList);

            if (addressList.length > 0) {
                setSelectedAddressId((currentId) => {
                    const currentExists = addressList.some(
                        (address) => address.id === currentId
                    );

                    if (currentExists) return currentId;

                    const defaultAddress = addressList.find(
                        (address) => Boolean(address.is_default)
                    );

                    return defaultAddress
                        ? defaultAddress.id
                        : addressList[0].id;
                });
            } else {
                setSelectedAddressId(null);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to load your delivery addresses."
            );
        } finally {
            setLoading(false);
        }
    };

    // LOAD CHECKOUT DETAILS FROM BACKEND
    const loadCheckoutDetails = async (addressId) => {
        if (!addressId) {
            setCheckoutData(null);
            return;
        }

        try {
            setCheckoutLoading(true);
            setCheckoutError("");

            const response = await validateCheckout({
                address_id: addressId,
                ...(couponId ? { coupon_id: couponId } : {}),
            });

            if (response.status) {
                setCheckoutData(response.data);
            } else {
                setCheckoutData(null);

                setCheckoutError(
                    response.message ||
                        "Unable to validate checkout."
                );
            }
        } catch (err) {
            setCheckoutData(null);

            setCheckoutError(
                err.response?.data?.message ||
                    "Unable to validate your checkout details."
            );
        } finally {
            setCheckoutLoading(false);
        }
    };

    // INITIAL DATA LOAD
    useEffect(() => {
        loadCart();
        loadAddresses();
    }, []);

    // VALIDATE WHEN ADDRESS CHANGES
    useEffect(() => {
        if (selectedAddressId) {
            loadCheckoutDetails(selectedAddressId);
        } else {
            setCheckoutData(null);
        }
    }, [selectedAddressId, couponId]);

    // GET PRODUCT IMAGE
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

        return cleanPath.startsWith("storage/")
            ? `${API_URL}/${cleanPath}`
            : `${API_URL}/storage/${cleanPath}`;
    };

    // OPEN ADD ADDRESS MODAL
    const openAddModal = () => {
        setForm({ ...initialForm });
        setModalError("");
        setShowModal(true);
    };

    // CLOSE MODAL
    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setModalError("");
        setForm({ ...initialForm });
    };

    // HANDLE INPUT CHANGE
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // SAVE NEW ADDRESS
    const handleSubmit = async (e) => {
        e.preventDefault();

        setModalError("");

        if (
            form.type === "Other" &&
            !form.custom_label.trim()
        ) {
            setModalError(
                "Please enter a custom address label."
            );
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                is_default: form.is_default ? 1 : 0,
            };

            const response = await addAddress(payload);

            const newAddressId =
                response.address?.id ||
                response.data?.address?.id ||
                response.data?.id ||
                null;

            await loadAddresses();

            if (newAddressId) {
                setSelectedAddressId(newAddressId);
            } else {
                const updatedResponse = await getAddresses();
                const updatedAddresses =
                    updatedResponse.addresses || [];

                setAddresses(updatedAddresses);

                const matchingAddress = updatedAddresses.find(
                    (address) =>
                        address.full_name === form.full_name &&
                        address.phone === form.phone &&
                        address.address_line_1 ===
                            form.address_line_1
                );

                if (matchingAddress) {
                    setSelectedAddressId(matchingAddress.id);
                }
            }

            setShowModal(false);
            setForm({ ...initialForm });
            setSuccess(
                "Delivery address added successfully."
            );
        } catch (err) {
            const validationErrors =
                err.response?.data?.errors;

            if (validationErrors) {
                setModalError(
                    Object.values(validationErrors)
                        .flat()
                        .join(" ")
                );
            } else {
                setModalError(
                    err.response?.data?.message ||
                        "Unable to save address. Please try again."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // LOAD RAZORPAY CHECKOUT SCRIPT
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    // HANDLE RAZORPAY PAYMENT
    const handlePayment = async () => {
        // Prevent duplicate payment requests
        if (paymentLock.current || processingPayment) return;

        setPaymentError("");
        setPaymentSuccess("");

        if (!selectedAddressId) {
            setPaymentError(
                "Please select a delivery address."
            );
            return;
        }

        if (
            !checkoutData?.pricing ||
            checkoutLoading ||
            checkoutError
        ) {
            setPaymentError(
                "Please wait until checkout details are validated."
            );
            return;
        }

        if (
            cartItems.length === 0 ||
            cartLoading ||
            cartError
        ) {
            setPaymentError(
                "Your cart is empty or unavailable."
            );
            return;
        }

        try {
            paymentLock.current = true;
            verificationInProgress.current = false;

            setProcessingPayment(true);
            setCanRetryPayment(false);

            // Load Razorpay script
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay. Please try again."
                );
            }

            let order;
            let payment;

            // FIRST PAYMENT: Create a new NOVA order
            if (!pendingOrderId) {
                const orderResponse = await createOrder({
                    address_id: selectedAddressId,
                    ...(couponId
                        ? { coupon_id: couponId }
                        : {}),
                });

                if (!orderResponse.status) {
                    throw new Error(
                        orderResponse.message ||
                            "Unable to create your order."
                    );
                }

                order = orderResponse.data.order;
                payment = orderResponse.data.payment;

                if (!order?.id) {
                    throw new Error(
                        "Unable to identify the created order."
                    );
                }

                // Save order ID immediately for future retries
                setPendingOrderId(order.id);
            } else {
                // RETRY: Reuse existing NOVA order
                const retryResponse =
                    await retryPayment(pendingOrderId);

                if (!retryResponse.status) {
                    throw new Error(
                        retryResponse.message ||
                            "Unable to retry payment."
                    );
                }

                order = retryResponse.data.order;
                payment = retryResponse.data.payment;
            }

            if (
                !order?.id ||
                !payment?.razorpay_order_id ||
                !payment?.key_id
            ) {
                throw new Error(
                    "Invalid payment initialization response."
                );
            }

            // Razorpay popup configuration
            const options = {
                key: payment.key_id,
                amount: payment.amount,
                currency: payment.currency,
                name: "NOVA",
                description: `Order ${order.order_number}`,
                order_id: payment.razorpay_order_id,

                handler: async (razorpayResponse) => {
                    // Payment verification has started
                    verificationInProgress.current = true;

                    setCanRetryPayment(false);

                    try {
                        setPaymentError("");

                        // Verify payment with backend
                        const verificationResponse =
                            await verifyPayment({
                                order_id: order.id,
                                razorpay_order_id:
                                    razorpayResponse.razorpay_order_id,
                                razorpay_payment_id:
                                    razorpayResponse.razorpay_payment_id,
                                razorpay_signature:
                                    razorpayResponse.razorpay_signature,
                            });

                        if (!verificationResponse.status) {
                            throw new Error(
                                verificationResponse.message ||
                                    "Payment verification failed."
                            );
                        }

                        setPaymentSuccess(
                            verificationResponse.message ||
                                "Payment verified successfully."
                        );

                        // Payment successfully verified by backend
setCanRetryPayment(false);
setPendingOrderId(null);

// Clear cart only after successful payment verification
try {
    await clearCart();

    // Update Checkout UI immediately
    setCartItems([]);
    setCartError("");
} catch (cartError) {
    console.error("Cart clearing failed:", cartError);

    setPaymentError(
        "Payment successful, but cart could not be cleared. Please refresh your cart."
    );

    // Reload cart to show its actual backend state
    await loadCart();
}

                    } catch (error) {
                        // Verification failure may be uncertain.
                        // Do not allow another payment automatically.
                        setCanRetryPayment(false);

                        setPaymentError(
                            error.response?.data?.message ||
                                error.message ||
                                "Payment verification failed. Please contact support before retrying."
                        );
                    } finally {
                        verificationInProgress.current = false;
                        paymentLock.current = false;
                        setProcessingPayment(false);
                    }
                },

                modal: {
                    ondismiss: () => {
                        if (!verificationInProgress.current) {
                            setPaymentError(
                                "Payment was cancelled. Your order has not been confirmed. You can try again."
                            );

                            setCanRetryPayment(true);

                            paymentLock.current = false;
                            setProcessingPayment(false);
                        }
                    },
                },

                theme: {
                    color: "#c9a96e",
                },
            };

            const razorpay = new window.Razorpay(options);

            // Handle payment failure
            razorpay.on("payment.failed", (response) => {
                setPaymentError(
                    response.error?.description ||
                        "Payment failed. Please try again."
                );

                setCanRetryPayment(true);

                verificationInProgress.current = false;
                paymentLock.current = false;
                setProcessingPayment(false);
            });

            // Open Razorpay checkout
            razorpay.open();

        } catch (error) {
            setPaymentError(
                error.response?.data?.message ||
                    error.message ||
                    "Unable to initiate payment. Please try again."
            );

            // Keep retry available only for an existing order.
            setCanRetryPayment(Boolean(pendingOrderId));

            verificationInProgress.current = false;
            paymentLock.current = false;
            setProcessingPayment(false);
        }
    };

    // ADDRESS ICON
    const getAddressIcon = (type) => {
        if (type === "Office") return Briefcase;
        if (type === "Other") return MapPinned;

        return Home;
    };

    return (
        <div className="min-h-screen bg-[#f8f7f4] text-[#24231f]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 pb-20 pt-32 md:px-10">

                {/* BACK TO CART */}
                <Link
                    to="/cart"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#b18b4b]"
                >
                    <ArrowLeft size={16} />
                    Back to Cart
                </Link>

                {/* PAGE HEADER */}
                <div className="mb-10">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#b18b4b]">
                        Secure Shopping
                    </p>

                    <h1 className="font-serif text-3xl tracking-wide sm:text-4xl">
                        Checkout
                    </h1>

                    <p className="mt-3 text-sm text-gray-500">
                        Complete your delivery and payment details.
                    </p>
                </div>

                {/* DELIVERY ADDRESS */}
                <section className="border border-gray-200 bg-white p-6 sm:p-8">

                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b18b4b]">
                                Step 01
                            </p>

                            <h2 className="font-serif text-2xl">
                                Delivery Address
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Select where you would like your order delivered.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#24231f] bg-[#24231f] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#b18b4b] hover:bg-[#b18b4b]"
                        >
                            <Plus size={18} />
                            Add New Address
                        </button>
                    </div>

                    {success && (
                        <div className="mb-5 flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            <CheckCircle2 size={17} />
                            {success}
                        </div>
                    )}

                    {error && (
                        <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex min-h-[180px] items-center justify-center">
                            <LoaderCircle
                                size={30}
                                className="animate-spin text-[#b18b4b]"
                            />
                        </div>
                    ) : addresses.length === 0 ? (
                        <div className="border border-dashed border-gray-300 px-5 py-12 text-center">
                            <MapPin
                                size={32}
                                className="mx-auto mb-4 text-[#b18b4b]"
                            />

                            <h3 className="font-serif text-xl">
                                No Saved Addresses
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Please add a delivery address to continue.
                            </p>

                            <button
                                type="button"
                                onClick={openAddModal}
                                className="mt-5 inline-flex items-center gap-2 bg-[#24231f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b18b4b]"
                            >
                                <Plus size={17} />
                                Add Your First Address
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {addresses.map((address) => {
                                const AddressIcon =
                                    getAddressIcon(address.type);

                                const isSelected =
                                    selectedAddressId === address.id;

                                return (
                                    <button
                                        type="button"
                                        key={address.id}
                                        onClick={() =>
                                            setSelectedAddressId(address.id)
                                        }
                                        className={`relative w-full border p-5 text-left transition duration-300 hover:shadow-md ${
                                            isSelected
                                                ? "border-[#c9a96e] bg-[#fdfbf7] shadow-sm"
                                                : "border-gray-200 bg-white"
                                        }`}
                                    >
                                        <div className="mb-4 flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center bg-[#f8f7f4] text-[#b18b4b]">
                                                    <AddressIcon size={19} />
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold">
                                                        {address.type === "Other"
                                                            ? address.custom_label
                                                            : address.type}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Delivery Address
                                                    </p>
                                                </div>
                                            </div>

                                            {isSelected ? (
                                                <CheckCircle2
                                                    size={21}
                                                    className="shrink-0 text-[#b18b4b]"
                                                />
                                            ) : (
                                                <span className="h-5 w-5 rounded-full border border-gray-300" />
                                            )}
                                        </div>

                                        <p className="font-semibold">
                                            {address.full_name}
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-gray-500">
                                            {address.address_line_1}
                                            {address.address_line_2
                                                ? `, ${address.address_line_2}`
                                                : ""}
                                            <br />
                                            {address.city}, {address.state} -{" "}
                                            {address.postal_code}
                                            <br />
                                            {address.country}
                                        </p>

                                        <p className="mt-2 text-sm text-gray-600">
                                            Phone: {address.phone}
                                        </p>

                                        {address.is_default && (
                                            <span className="mt-4 inline-flex items-center gap-1 bg-[#f8f2e7] px-3 py-1.5 text-xs font-medium text-[#a27c3f]">
                                                <Star
                                                    size={12}
                                                    fill="currentColor"
                                                />
                                                Default Address
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {!loading && selectedAddressId && (
                        <div className="mt-6 border-t border-gray-100 pt-5">
                            <p className="text-sm text-green-700">
                                <CheckCircle2
                                    size={16}
                                    className="mr-2 inline"
                                />
                                Delivery address selected.
                            </p>
                        </div>
                    )}
                </section>

                {/* ORDER SUMMARY */}
                <section className="mt-8 border border-gray-200 bg-white p-6 sm:p-8">

                    <div className="mb-7">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b18b4b]">
                            Step 02
                        </p>

                        <h2 className="font-serif text-2xl">
                            Order Summary
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Review your selected products before payment.
                        </p>
                    </div>

                    {cartLoading ? (
                        <div className="flex min-h-[150px] items-center justify-center">
                            <LoaderCircle
                                size={28}
                                className="animate-spin text-[#b18b4b]"
                            />
                        </div>
                    ) : cartError ? (
                        <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                            {cartError}
                        </div>
                    ) : cartItems.length === 0 ? (
                        <div className="py-10 text-center">
                            <ShoppingBag
                                size={32}
                                className="mx-auto mb-4 text-[#b18b4b]"
                            />

                            <h3 className="font-serif text-xl">
                                Your Cart is Empty
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Add products to your cart before checkout.
                            </p>

                            <Link
                                to="/products"
                                className="mt-5 inline-flex bg-[#24231f] px-6 py-3 text-sm text-white transition hover:bg-[#b18b4b]"
                            >
                                Explore Products
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-5">
                                {cartItems.map((item) => {
                                    const imageUrl = getImageUrl(item);

                                    const product = item.product;
                                    const variant = item.variant;

                                    const color =
                                        variant?.color || product?.color;

                                    const design =
                                        variant?.design || product?.design;

                                    const price = Number(
                                        variant?.price ??
                                            product?.price ??
                                            0
                                    );

                                    const quantity = Number(
                                        item.quantity || 0
                                    );

                                    const lineTotal =
                                        price * quantity;

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                                        >
                                            <div className="h-28 w-24 shrink-0 overflow-hidden bg-[#f3f1ec] sm:h-32 sm:w-28">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={
                                                            product?.name ||
                                                            "Product"
                                                        }
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center">
                                                        <ShoppingBag
                                                            size={25}
                                                            className="text-[#c9a96e]"
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row">
                                                <div>
                                                    <h3 className="font-serif text-base sm:text-lg">
                                                        {product?.name ||
                                                            "Product"}
                                                    </h3>

                                                    {(color || design) && (
                                                        <div className="mt-2 space-y-1 text-xs text-gray-500">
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

                                                    <p className="mt-2 text-xs text-gray-500">
                                                        Quantity: {quantity}
                                                    </p>
                                                </div>

                                                <div className="shrink-0 sm:text-right">
                                                    <p className="text-xs text-gray-500">
                                                        ₹
                                                        {price.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}{" "}
                                                        each
                                                    </p>

                                                    <p className="mt-2 text-sm font-semibold text-[#a88952]">
                                                        ₹
                                                        {lineTotal.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* BACKEND CHECKOUT PRICING */}
                            <div className="mt-7 border-t border-gray-200 pt-6">

                                {checkoutLoading ? (
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin text-[#b18b4b]"
                                        />
                                        Validating order amount...
                                    </div>
                                ) : checkoutError ? (
                                    <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                        {checkoutError}
                                    </div>
                                ) : checkoutData?.pricing ? (
                                    <>
                                        <div className="space-y-4">

                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">
                                                    Subtotal
                                                </span>

                                                <span>
                                                    ₹
                                                    {Number(
                                                        checkoutData.pricing.subtotal
                                                    ).toLocaleString("en-IN", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">
                                                    Shipping
                                                </span>

                                                <span>
                                                    ₹
                                                    {Number(
                                                        checkoutData.pricing.shipping_charge
                                                    ).toLocaleString("en-IN", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>
                                            </div>

                                            {Number(
                                                checkoutData.pricing.discount
                                            ) > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-green-700">
                                                        Discount
                                                    </span>

                                                    <span className="text-green-700">
                                                        - ₹
                                                        {Number(
                                                            checkoutData.pricing.discount
                                                        ).toLocaleString("en-IN", {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}
                                                    </span>
                                                </div>
                                            )}

                                            {checkoutData.pricing.gst_breakdown?.length > 0 ? (
    checkoutData.pricing.gst_breakdown.map((gst, index) => (
        <div
            key={`${gst.gst_rate}-${index}`}
            className="flex justify-between text-sm"
        >
            <span className="text-gray-500">
                GST ({Number(gst.gst_rate)}%)
            </span>

            <span>
                ₹
                {Number(gst.tax_amount).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}
            </span>
        </div>
    ))
) : (
    <div className="flex justify-between text-sm">
        <span className="text-gray-500">
            GST
        </span>

        <span>
            ₹
            {Number(checkoutData.pricing.tax_amount).toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}
        </span>
    </div>
)}
                                        </div>

                                        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-5">
                                            <span className="font-semibold uppercase tracking-wider">
                                                Total Payable
                                            </span>

                                            <span className="text-xl font-semibold text-[#a88952]">
                                                ₹
                                                {Number(
                                                    checkoutData.pricing.total_amount
                                                ).toLocaleString("en-IN", {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        Select a delivery address to calculate your order total.
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </section>

                {/* PAYMENT METHOD */}
                <section className="mt-8 border border-gray-200 bg-white p-6 sm:p-8">

                    <div className="mb-7">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b18b4b]">
                            Step 03
                        </p>

                        <h2 className="font-serif text-2xl">
                            Payment Method
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Choose a secure way to complete your purchase.
                        </p>
                    </div>

                    <div className="border border-[#c9a96e] bg-[#fdfbf7] p-5">

                        <div className="flex items-center justify-between gap-4">

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 items-center justify-center bg-white">
                                    <ShoppingBag
                                        size={24}
                                        className="text-[#a88952]"
                                    />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-[#24231f]">
                                        Razorpay
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Secure Online Payment
                                    </p>
                                </div>
                            </div>

                            <CheckCircle2
                                size={22}
                                className="shrink-0 text-[#a88952]"
                            />

                        </div>

                        <div className="mt-5 border-t border-[#e7e4dc] pt-4">

                            <p className="text-xs leading-6 text-gray-500">
                                Pay securely using UPI, Credit Cards, Debit Cards,
                                Net Banking and supported Wallets through Razorpay.
                            </p>

                        </div>

                    </div>

                    <div className="mt-5 flex items-start gap-3 text-xs leading-5 text-gray-500">
                        <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-[#a88952]"
                        />

                        Your payment will be processed securely through Razorpay.
                    </div>

                    {/* PAYMENT FEEDBACK */}
                    {paymentError && (
                        <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {paymentError}
                        </div>
                    )}

                    {paymentSuccess && (
                        <div className="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            <CheckCircle2 size={17} className="mr-2 inline" />
                            {paymentSuccess}
                        </div>
                    )}

                    {/* PAY NOW / RETRY PAYMENT BUTTON */}
                    <button
                        type="button"
                        onClick={handlePayment}
                        disabled={
                            processingPayment ||
                            !selectedAddressId ||
                            !checkoutData?.pricing ||
                            checkoutLoading ||
                            Boolean(checkoutError) ||
                            cartLoading ||
                            cartItems.length === 0 ||
                            (pendingOrderId && !canRetryPayment)
                        }
                        className="mt-7 flex min-h-[54px] w-full items-center justify-center gap-3 bg-[#24231f] px-6 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#b18b4b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processingPayment ? (
                            <>
                                <LoaderCircle
                                    size={19}
                                    className="animate-spin"
                                />
                                Processing Payment...
                            </>
                        ) : canRetryPayment && pendingOrderId ? (
                            <>
                                Retry Payment
                                {checkoutData?.pricing?.total_amount != null && (
                                    <span>
                                        ₹
                                        {Number(
                                            checkoutData.pricing.total_amount
                                        ).toLocaleString("en-IN", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </span>
                                )}
                            </>
                        ) : (
                            <>
                                Pay Now
                                {checkoutData?.pricing?.total_amount != null && (
                                    <span>
                                        ₹
                                        {Number(
                                            checkoutData.pricing.total_amount
                                        ).toLocaleString("en-IN", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </span>
                                )}
                            </>
                        )}
                    </button>

                    <p className="mt-3 text-center text-xs text-gray-400">
                        You will be redirected to Razorpay's secure payment window.
                    </p>

                </section>

            </main>

            {/* ADD ADDRESS MODAL */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-gray-200 bg-white shadow-2xl">

                        {/* MODAL HEADER */}
                        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-5 sm:px-7">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#b18b4b]">
                                    Address Management
                                </p>

                                <h2 className="mt-1 font-serif text-xl font-semibold sm:text-2xl">
                                    Add New Address
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="p-2 text-gray-400 transition hover:text-gray-800 disabled:opacity-50"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {/* MODAL FORM */}
                        <form
                            onSubmit={handleSubmit}
                            className="overflow-y-auto px-6 py-6"
                        >
                            {modalError && (
                                <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                    {modalError}
                                </div>
                            )}

                            {/* ADDRESS TYPE */}
                            <div className="mb-6">
                                <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                                    Address Type
                                </label>

                                <div className="grid grid-cols-3 gap-3">
                                    {["Home", "Office", "Other"].map(
                                        (type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        type,
                                                        custom_label:
                                                            type === "Other"
                                                                ? prev.custom_label
                                                                : "",
                                                    }))
                                                }
                                                className={`border px-3 py-3 text-sm transition ${
                                                    form.type === type
                                                        ? "border-[#c9a96e] bg-[#f8f2e7] text-[#8d6c35]"
                                                        : "border-gray-200 text-gray-500 hover:border-gray-400"
                                                }`}
                                            >
                                                {type}
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* CUSTOM LABEL */}
                            {form.type === "Other" && (
                                <div className="mb-5">
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Custom Label *
                                    </label>

                                    <input
                                        name="custom_label"
                                        value={form.custom_label}
                                        onChange={handleChange}
                                        placeholder="e.g. Parents Home"
                                        required
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#c9a96e]"
                                    />
                                </div>
                            )}

                            {/* ADDRESS FIELDS */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {[
                                    {
                                        name: "full_name",
                                        label: "Full Name",
                                        placeholder: "Enter full name",
                                    },
                                    {
                                        name: "phone",
                                        label: "Phone Number",
                                        placeholder: "Enter phone number",
                                    },
                                    {
                                        name: "address_line_1",
                                        label: "Address Line 1",
                                        placeholder: "House number, building, street",
                                        full: true,
                                    },
                                    {
                                        name: "address_line_2",
                                        label: "Address Line 2",
                                        placeholder: "Area, landmark (optional)",
                                        full: true,
                                        optional: true,
                                    },
                                    {
                                        name: "city",
                                        label: "City",
                                        placeholder: "Enter city",
                                    },
                                    {
                                        name: "state",
                                        label: "State",
                                        placeholder: "Enter state",
                                    },
                                    {
                                        name: "postal_code",
                                        label: "Postal Code",
                                        placeholder: "Enter postal code",
                                    },
                                    {
                                        name: "country",
                                        label: "Country",
                                        placeholder: "Enter country",
                                    },
                                ].map((field) => (
                                    <div
                                        key={field.name}
                                        className={
                                            field.full
                                                ? "sm:col-span-2"
                                                : ""
                                        }
                                    >
                                        <label className="mb-2 block text-xs font-semibold text-gray-600">
                                            {field.label}
                                            {!field.optional && " *"}
                                        </label>

                                        <input
                                            name={field.name}
                                            value={form[field.name]}
                                            onChange={handleChange}
                                            required={!field.optional}
                                            placeholder={field.placeholder}
                                            className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* DEFAULT CHECKBOX */}
                            <label className="mt-6 flex cursor-pointer items-center gap-3 border border-gray-100 bg-[#f8f7f4] p-4">
                                <input
                                    type="checkbox"
                                    name="is_default"
                                    checked={form.is_default}
                                    onChange={handleChange}
                                    className="h-4 w-4 accent-[#b18b4b]"
                                />

                                <span className="text-sm text-gray-600">
                                    Set as my default delivery address
                                </span>
                            </label>

                            {/* FORM BUTTONS */}
                            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 border border-[#24231f] bg-[#24231f] px-7 py-3 text-sm font-semibold text-white transition hover:border-[#b18b4b] hover:bg-[#b18b4b] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : "Save Address"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Checkout;

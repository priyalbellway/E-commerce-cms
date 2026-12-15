
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import {
    ShoppingBag,
    ArrowLeft,
    Minus,
    Plus,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
     Heart,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getProductById } from "../../../services/productService";
import { addToCart, getCart } from "../../../services/cartService";
import { useAuth } from "../../../context/AuthContext";

import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../../../services/wishlistService";

function ProductDetails() {
    const { id } = useParams();
    const location = useLocation();

    const [product, setProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cartLoading, setCartLoading] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [cartMessage, setCartMessage] = useState("");
    const [cartError, setCartError] = useState("");
    const { isAuthenticated, authType } = useAuth();

const isCustomerAuthenticated =
    isAuthenticated && authType === "customer";

const [wishlistId, setWishlistId] = useState(null);
const [wishlistLoading, setWishlistLoading] = useState(false);
const [wishlistError, setWishlistError] = useState("");

    const navigate = useNavigate();

    // Reset page scroll
    useEffect(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
    }, [id]);

    // Fetch customer's cart
    useEffect(() => {
        let cancelled = false;

        const fetchCart = async () => {
            try {
                const response = await getCart();

                if (!cancelled) {
                    setCartItems(response?.data?.data || []);
                }
            } catch {
                if (!cancelled) {
                    setCartItems([]);
                }
            }
        };

        fetchCart();

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Fetch customer's wishlist status
useEffect(() => {
    let cancelled = false;

    const fetchWishlist = async () => {
        if (!isCustomerAuthenticated) {
            setWishlistId(null);
            return;
        }

        try {
            const response = await getWishlist();
            const wishlist = response?.data?.data || [];

            const wishlistItem = wishlist.find(
                (item) => Number(item.product_id) === Number(id)
            );

            if (!cancelled) {
                setWishlistId(wishlistItem?.id || null);
            }
        } catch (error) {
            console.error("Wishlist fetch error:", error);
        }
    };

    fetchWishlist();

    return () => {
        cancelled = true;
    };
}, [id, isCustomerAuthenticated]);

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // Generate image URL
    const getImageUrl = (item) => {
        const image =
            typeof item === "string"
                ? item
                : item?.image_url ||
                  item?.image ||
                  item?.thumbnail;

        if (!image) return null;

        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        const cleanPath = image.replace(/^\/+/, "");

        if (cleanPath.startsWith("storage/")) {
            return `${BASE_URL}/${cleanPath}`;
        }

        return `${BASE_URL}/storage/${cleanPath}`;
    };

    // Check whether a variant is active
    const isVariantActive = (variant) => {
        return (
            variant.status === true ||
            variant.status === 1 ||
            variant.status === "1"
        );
    };

    // Check whether parent product is active
const isProductActive = (product) => {
    return (
        product?.status === true ||
        product?.status === 1 ||
        product?.status === "1"
    );
};

    // Fetch product details
    useEffect(() => {
        let cancelled = false;

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProductById(id);

                const productData =
                    response?.data?.data ||
                    response?.data ||
                    response;

                console.log("PRODUCT PRIMARY IMAGE:", productData.image);
                console.log("PRODUCT IMAGE URL:", productData.image_url);
                console.log("PRODUCT IMAGES:", productData.images);
                console.log("FULL PRODUCT DATA:", productData);

                console.log(
                    "PRODUCT IMAGES DETAILS:",
                    JSON.stringify(productData.images, null, 2)
                );

                if (!productData?.id) {
                    throw new Error("Product not found");
                }

                if (cancelled) return;

                setProduct(productData);

                // Restore product/variant selection after login
                const restoreSelection = location.state?.restoreCartSelection;

                if (restoreSelection) {
                    const restoredVariant = restoreSelection.product_variant_id
                        ? productData.variants?.find(
                            (variant) =>
                                Number(variant.id) ===
                                Number(restoreSelection.product_variant_id)
                        ) || null
                        : null;

                    setSelectedVariant(restoredVariant);
                    setSelectedImageIndex(0);
                    setQuantity(
                        Math.max(1, Number(restoreSelection.quantity) || 1)
                    );

                    if (location.state?.cartAdded) {
                        setCartMessage("Product added to cart successfully.");
                    }

                    if (location.state?.cartError) {
                        setCartError(location.state.cartError);
                    }
                } else {
                    setSelectedVariant(null);
                    setSelectedImageIndex(0);
                    setQuantity(1);
                    setCartMessage("");
                    setCartError("");
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("Product Details Error:", err);
                    setError("Unable to load product details.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchProduct();

        return () => {
            cancelled = true;
        };
    }, [id, location.state]);

    // Parent product images
    const parentImages = product?.images || [];

    // Sort parent images: primary image first
    const sortedParentImages = [...parentImages].sort(
        (a, b) => Number(b.is_primary) - Number(a.is_primary)
    );

    const galleryImages = selectedVariant
        ? (selectedVariant.images || [])
        : (product?.images || []);

    const imageUrl =
        galleryImages.length > 0
            ? getImageUrl(galleryImages[selectedImageIndex])
            : getImageUrl(product);

    console.log("FINAL IMAGE URL:", imageUrl);
    console.log("GALLERY IMAGES:", galleryImages);

    // Current price information
    const currentPrice = Number(
        selectedVariant?.price ?? product?.price ?? 0
    );

    const currentMrp = Number(
        selectedVariant?.mrp ?? product?.mrp ?? 0
    );

    const currentDiscount = Number(
        selectedVariant?.discount ?? product?.discount ?? 0
    );

    // Quantity of product/variant already present in cart
    const getCartQuantity = (variantId = null) => {
        return cartItems.reduce((total, item) => {
            const sameProduct =
                Number(item.product_id) === Number(product?.id);

            const itemVariantId = item.product_variant_id ?? null;

            const sameVariant =
                variantId === null
                    ? itemVariantId === null
                    : Number(itemVariantId) === Number(variantId);

            return sameProduct && sameVariant
                ? total + Number(item.quantity || 0)
                : total;
        }, 0);
    };

    // Parent product and each variant have independent stock
    const stock = selectedVariant
        ? Number(selectedVariant.stock ?? 0)
        : Number(product?.stock ?? 0);

    const cartQuantity = getCartQuantity(selectedVariant?.id ?? null);

    // Remaining quantity available
    const remainingStock = Math.max(0, stock - cartQuantity);

    // Remaining stock for each variant
    const getRemainingVariantStock = (variant) => {
        const variantStock = Number(variant.stock ?? 0);
        const variantCartQuantity = getCartQuantity(variant.id);

        return Math.max(0, variantStock - variantCartQuantity);
    };

    // Keep selected quantity within available stock
    useEffect(() => {
        if (remainingStock <= 0) {
            if (quantity !== 1) setQuantity(1);
            return;
        }

        if (quantity > remainingStock) {
            setQuantity(remainingStock);
        }
    }, [remainingStock, quantity]);

    // Change gallery image
    const nextImage = () => {
        if (galleryImages.length <= 1) return;

        setSelectedImageIndex((previous) =>
            (previous + 1) % galleryImages.length
        );
    };

    const previousImage = () => {
        if (galleryImages.length <= 1) return;

        setSelectedImageIndex((previous) =>
            (previous - 1 + galleryImages.length) %
            galleryImages.length
        );
    };

    // Select variant
    const handleVariantSelect = (variant) => {
        if (!isVariantActive(variant)) return;

        setSelectedVariant(variant);
        setSelectedImageIndex(0);
        setQuantity(1);

        setCartMessage("");
        setCartError("");
    };

    // Add to cart
    const handleAddToCart = async () => {
        if (!product) return;

if (!isProductActive(product)) {
    setCartMessage("");
    setCartError("This product is currently unavailable.");
    return;
}

if (remainingStock <= 0 || quantity > remainingStock) {
    return;
}

        try {
            setCartLoading(true);
            setCartMessage("");
            setCartError("");

            const response = await addToCart({
                product_id: product.id,
                product_variant_id: selectedVariant?.id ?? null,
                quantity,
            });

            setCartMessage(
                response?.data?.message ||
                "Product added to cart successfully."
            );

            // Refresh cart so remaining stock updates immediately
            try {
                const cartResponse = await getCart();
                setCartItems(cartResponse?.data?.data || []);
            } catch (refreshError) {
                console.error("Cart refresh error:", refreshError);
            }
        } catch (error) {
            if (error?.response?.status === 401) {
                navigate("/login", {
                    state: {
                        from: `/products/${id}`,
                        message: "Please login to add products to your cart.",
                        pendingCart: {
                            product_id: product.id,
                            product_variant_id: selectedVariant?.id ?? null,
                            quantity,
                        },
                    },
                });
            } else {
                setCartError("Unable to add this product to cart.");
            }
        } finally {
            setCartLoading(false);
        }
    };

    
      
    // Add / Remove product from wishlist
const handleToggleWishlist = async () => {
    if (!isCustomerAuthenticated) {
        navigate("/login", {
            state: {
                from: location,
                message: "Please login to manage your wishlist.",
            },
        });
        return;
    }

    try {
        setWishlistLoading(true);
        setWishlistError("");

        if (wishlistId) {
            // Remove from wishlist
            await removeFromWishlist(wishlistId);
            setWishlistId(null);
        } else {
            // Add to wishlist
            const response = await addToWishlist(product.id);
            const newWishlistId = response?.data?.data?.id;

            if (newWishlistId) {
                setWishlistId(newWishlistId);
            }
        }
    } catch (error) {
        console.error("Wishlist Error:", error);

        if (error?.response?.status === 401) {
            navigate("/login", {
                state: {
                    from: location,
                    message: "Please login to manage your wishlist.",
                },
            });
        } else {
            setWishlistError(
                error?.response?.data?.message ||
                "Unable to update wishlist."
            );
        }
    } finally {
        setWishlistLoading(false);
    }
};

      
    // Quantity controls
    const increaseQuantity = () => {
        setQuantity((previous) =>
            Math.min(previous + 1, remainingStock)
        );
    };

    const decreaseQuantity = () => {
        setQuantity((previous) =>
            Math.max(1, previous - 1)
        );
    };

    return (
        <div className="min-h-screen bg-[#f8f7f4] font-sans text-[#24231f]">

            <Navbar />

            <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-24 sm:px-10 sm:pt-28 lg:px-16 lg:pt-32 xl:px-20">

                {/* BREADCRUMB */}
                <div className="mb-8 flex flex-wrap items-center gap-2 text-[10px] tracking-wide text-[#99958b]">

                    <Link to="/" className="transition hover:text-[#a88b5b]">
                        Home
                    </Link>

                    <span>/</span>

                    <Link to="/products" className="transition hover:text-[#a88b5b]">
                        Products
                    </Link>

                    <span>/</span>

                    <span className="text-[#a88b5b]">
                        {product?.name || "Product Details"}
                    </span>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="mx-auto grid max-w-[1100px] gap-10 lg:grid-cols-2">

                        <div className="aspect-[4/5] animate-pulse bg-[#eeece6]" />

                        <div className="space-y-5">
                            <div className="h-8 w-3/4 animate-pulse bg-[#eeece6]" />
                            <div className="h-16 animate-pulse bg-[#eeece6]" />
                            <div className="h-24 animate-pulse bg-[#eeece6]" />
                        </div>

                    </div>

                ) : error ? (

                    <div className="py-24 text-center">

                        <h2 className="font-serif text-3xl text-[#24231f]">
                            Product Not Found
                        </h2>

                        <p className="mt-3 text-sm text-red-500">
                            {error}
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-flex items-center gap-2 border border-[#c9a96e] px-5 py-3 text-[10px] font-semibold tracking-[1.5px] text-[#a88b5b] transition hover:bg-[#c9a96e] hover:text-white"
                        >
                            <ArrowLeft size={14} />
                            BACK TO PRODUCTS
                        </Link>

                    </div>

                ) : product ? (

                    <div className="mx-auto grid max-w-[1200px] items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">

                        {/* LEFT: PRODUCT GALLERY */}
                        <div className="w-full">

                            {/* MAIN IMAGE */}
                            <div className="group relative aspect-[4/5] overflow-hidden bg-[#eeece6]">

                                {imageUrl ? (

                                    <img
                                        key={imageUrl}
                                        src={imageUrl}
                                        alt={product.name}
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                                    />

                                ) : (

                                    <div className="flex h-full items-center justify-center text-xs tracking-wider text-[#99958b]">
                                        NO PRODUCT IMAGE AVAILABLE
                                    </div>

                                )}

                                {/* COLLECTION LABEL */}
                                <span className="absolute left-4 top-4 bg-[#f8f7f4]/90 px-3 py-2 text-[9px] font-semibold tracking-[2px] text-[#a88b5b]">
                                    NOVA COLLECTION
                                </span>

                                {/* PREVIOUS IMAGE */}
                                {galleryImages.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={previousImage}
                                        aria-label="Previous image"
                                        className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#24231f] shadow-sm transition hover:bg-[#c9a96e] hover:text-white"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                )}

                                {/* NEXT IMAGE */}
                                {galleryImages.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={nextImage}
                                        aria-label="Next image"
                                        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#24231f] shadow-sm transition hover:bg-[#c9a96e] hover:text-white"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                )}

                                {/* IMAGE COUNT */}
                                {galleryImages.length > 1 && (
                                    <span className="absolute bottom-4 right-4 bg-[#24231f]/80 px-3 py-1.5 text-[10px] text-white">
                                        {selectedImageIndex + 1} / {galleryImages.length}
                                    </span>
                                )}

                            </div>

                            {/* PRODUCT AND VARIANT IMAGE CARDS */}
                            <div className="mt-8">

                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-[10px] font-semibold tracking-[2px] text-[#a88b5b]">
                                        SELECT YOUR STYLE
                                    </h3>

                                    <span className="text-[9px] tracking-wider text-[#99958b]">
                                        {1 + (product.variants?.length || 0)} OPTIONS
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-3">

                                    {/* MAIN PRODUCT */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedVariant(null);
                                            setSelectedImageIndex(0);
                                            setQuantity(1);
                                            setCartMessage("");
                                            setCartError("");
                                        }}
                                        className={`w-[105px] overflow-hidden border text-left transition ${
                                            !selectedVariant
                                                ? "border-[#c9a96e] bg-[#eee8dc]"
                                                : "border-[#e5e1d8] bg-white hover:border-[#c9a96e]"
                                        }`}
                                    >

                                        <div className="h-[110px] bg-[#eeece6]">
                                            {getImageUrl(
                                                sortedParentImages?.[0] ||
                                                product?.image_url ||
                                                product?.image
                                            ) ? (
                                                <img
                                                    src={getImageUrl(
                                                        sortedParentImages?.[0] ||
                                                        product?.image_url ||
                                                        product?.image
                                                    )}
                                                    alt={product?.name || "Product"}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-[9px] text-[#99958b]">
                                                    NO IMAGE
                                                </div>
                                            )}
                                        </div>

                                        <div className="px-2 py-3">
                                            <p className={`text-[11px] font-medium ${
                                                !selectedVariant
                                                    ? "text-[#a88b5b]"
                                                    : "text-[#24231f]"
                                            }`}>
                                                Golden
                                            </p>

                                            {!selectedVariant && (
                                                <p className="mt-2 text-[8px] font-semibold tracking-wider text-[#a88b5b]">
                                                    SELECTED
                                                </p>
                                            )}
                                        </div>
                                    </button>

                                    {/* OTHER VARIANTS */}
                                    {product.variants?.map((variant) => {
                                        const variantImage = getImageUrl(
                                            variant.images?.[0]
                                        );

                                        const isSelected =
                                            selectedVariant?.id === variant.id;

                                        const isActive = isVariantActive(variant);
                                        const variantRemainingStock =
                                            getRemainingVariantStock(variant);

                                        const hasStock = variantRemainingStock > 0;

                                        return (
                                            <button
                                                key={variant.id}
                                                type="button"
                                                disabled={!isActive}
                                                onClick={() => handleVariantSelect(variant)}
                                                className={`w-[105px] overflow-hidden border text-left transition ${
                                                    isSelected
                                                        ? "border-[#c9a96e] bg-[#eee8dc]"
                                                        : "border-[#e5e1d8] bg-white hover:border-[#c9a96e]"
                                                } ${
                                                    !isActive
                                                        ? "cursor-not-allowed opacity-40"
                                                        : "cursor-pointer"
                                                }`}
                                            >
                                                <div className="h-[110px] bg-[#eeece6]">
                                                    {variantImage ? (
                                                        <img
                                                            src={variantImage}
                                                            alt={variant.color || "Product variant"}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center text-[9px] text-[#99958b]">
                                                            NO IMAGE
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="px-2 py-3">
                                                    <p className={`text-[11px] font-medium ${
                                                        isSelected
                                                            ? "text-[#a88b5b]"
                                                            : "text-[#24231f]"
                                                    }`}>
                                                        {variant.color || "Standard"}
                                                    </p>

                                                    {!hasStock && (
                                                        <p className="mt-2 text-[9px] text-red-500">
                                                            Out of Stock
                                                        </p>
                                                    )}

                                                    {!isActive && (
                                                        <p className="mt-2 text-[9px] text-red-500">
                                                            Unavailable
                                                        </p>
                                                    )}

                                                    {isSelected && (
                                                        <p className="mt-2 text-[8px] font-semibold tracking-wider text-[#a88b5b]">
                                                            SELECTED
                                                        </p>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}

                                </div>
                            </div>

                            <p className="mt-6 text-center text-[9px] tracking-[2px] text-[#aaa69b]">
                                STYLE · QUALITY · EXPERIENCE
                            </p>

                        </div>

                        {/* RIGHT: PRODUCT INFORMATION */}
                        <div className="flex flex-col py-2 lg:py-4">

                            <span className="text-[9px] font-semibold tracking-[3px] text-[#a88b5b]">
                                NOVA EXCLUSIVE
                            </span>

                            {/* PRODUCT NAME */}
                            <h1 className="mt-3 font-serif text-3xl leading-snug text-[#24231f] sm:text-4xl lg:text-[42px]">
                                {product.name}
                            </h1>

                            {/* CATEGORY */}
                            <p className="mt-3 text-[10px] font-medium uppercase tracking-[1.5px] text-[#99958b]">
                                {product.category?.name || "NOVA COLLECTION"}
                            </p>

                            {/* SELECTED VARIANT */}
                            {selectedVariant && (
                                <p className="mt-4 text-xs text-[#a88b5b]">
                                    Selected: {selectedVariant.color || "Standard"}
                                    {selectedVariant.design && ` · ${selectedVariant.design}`}
                                </p>
                            )}

                            {/* PRICE */}
                            <div className="mt-6 border-y border-[#e5e1d8] py-5">

                                <div className="flex flex-wrap items-center gap-3">

                                    <p className="text-2xl font-semibold text-[#24231f]">
                                        ₹{currentPrice.toLocaleString("en-IN")}
                                    </p>

                                    {currentMrp > currentPrice && (
                                        <p className="text-sm text-[#99958b] line-through">
                                            ₹{currentMrp.toLocaleString("en-IN")}
                                        </p>
                                    )}

                                    {currentDiscount > 0 && (
                                        <span className="bg-[#eee8dc] px-2 py-1 text-[10px] font-semibold text-[#a88b5b]">
                                            {currentDiscount}% OFF
                                        </span>
                                    )}

                                </div>

                                <p className="mt-2 text-[10px] text-[#99958b]">
                                    Inclusive of applicable taxes
                                </p>

                            </div>

                            {/* DESCRIPTION */}
                            <div className="mt-7">

                                <h3 className="text-[10px] font-semibold tracking-[2px] text-[#a88b5b]">
                                    PRODUCT DESCRIPTION
                                </h3>

                                <p className="mt-3 whitespace-pre-line text-[13px] leading-7 text-[#77746b]">
                                    {product.description ||
                                        "Discover this exclusive product from the NOVA collection."}
                                </p>

                            </div>

                            {/* STOCK */}
<div className="mt-7 flex items-center gap-2">

    {!isProductActive(product) ? (
        <span className="text-[11px] font-medium text-red-500">
            Currently Unavailable
        </span>
    ) : remainingStock > 0 ? (
        <>
            <CheckCircle
                size={15}
                className="text-green-600"
            />

            <span className="text-[11px] text-[#77746b]">
                In Stock ({remainingStock} available)
            </span>
        </>
    ) : (
        <span className="text-[11px] font-medium text-red-500">
            Out of Stock
        </span>
    )}

</div>

                            {/* QUANTITY */}
                            {isProductActive(product) && remainingStock > 0 && (
                                <div className="mt-6">

                                    <p className="mb-3 text-[9px] font-semibold tracking-[2px] text-[#99958b]">
                                        QUANTITY
                                    </p>

                                    <div className="flex w-fit items-center border border-[#dedad0] bg-white">

                                        <button
                                            type="button"
                                            onClick={decreaseQuantity}
                                            disabled={quantity <= 1}
                                            aria-label="Decrease quantity"
                                            className="p-3 text-[#a88b5b] transition hover:bg-[#eee8dc] disabled:opacity-30"
                                        >
                                            <Minus size={13} />
                                        </button>

                                        <span className="min-w-10 text-center text-xs font-medium text-[#24231f]">
                                            {quantity}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={increaseQuantity}
                                            disabled={quantity >= remainingStock}
                                            aria-label="Increase quantity"
                                            className="p-3 text-[#a88b5b] transition hover:bg-[#eee8dc] disabled:opacity-30"
                                        >
                                            <Plus size={13} />
                                        </button>

                                    </div>

                                </div>
                            )}

                            {/* ADD TO CART */}
<button
    type="button"
    onClick={handleAddToCart}
    disabled={
        !isProductActive(product) ||
        remainingStock <= 0 ||
        cartLoading
    }
    className="mt-7 flex w-full max-w-[400px] items-center justify-center gap-2 bg-[#c9a96e] px-5 py-4 text-[10px] font-semibold tracking-[2px] text-white transition hover:bg-[#24231f] disabled:cursor-not-allowed disabled:bg-[#aaa69d] disabled:opacity-70"
>
    <ShoppingBag size={15} />

    {!isProductActive(product)
        ? "CURRENTLY UNAVAILABLE"
        : remainingStock <= 0
            ? "OUT OF STOCK"
            : cartLoading
                ? "ADDING..."
                : "ADD TO CART"}
</button>

                            {/* ADD / REMOVE FROM WISHLIST */}
<button
    type="button"
    onClick={handleToggleWishlist}
    disabled={wishlistLoading || !product}
    className={`mt-3 flex w-full max-w-[400px] items-center justify-center gap-3 border px-5 py-4 text-[10px] font-semibold tracking-[2px] transition ${
        wishlistId
            ? "border-red-500 bg-red-50 text-red-600 hover:bg-red-100"
            : "border-[#dedad0] bg-transparent text-[#77746b] hover:border-red-500 hover:text-red-600"
    } disabled:cursor-not-allowed disabled:opacity-50`}
>
    <Heart
        size={17}
        fill={wishlistId ? "#dc2626" : "none"}
        stroke={wishlistId ? "#dc2626" : "currentColor"}
    />

    {wishlistLoading
        ? "PLEASE WAIT..."
        : wishlistId
            ? "REMOVE FROM WISHLIST"
            : "ADD TO WISHLIST"}
</button>

{/* WISHLIST ERROR */}
{wishlistError && (
    <p className="mt-2 max-w-[400px] text-xs text-red-500">
        {wishlistError}
    </p>
)}

                            {/* CART SUCCESS */}
                            {cartMessage && (
                                <p className="mt-3 text-xs text-green-700">
                                    {cartMessage}
                                </p>
                            )}

                            {/* CART ERROR */}
                            {cartError && (
                                <p className="mt-3 text-xs text-red-500">
                                    {cartError}
                                </p>
                            )}

                            {/* CONTINUE SHOPPING */}
                            <Link
                                to="/products"
                                className="mt-3 flex w-full max-w-[400px] items-center justify-center gap-2 border border-[#dedad0] bg-transparent px-5 py-4 text-[9px] font-semibold tracking-[2px] text-[#77746b] transition hover:border-[#c9a96e] hover:text-[#a88b5b]"
                            >
                                <ArrowLeft size={14} />
                                CONTINUE SHOPPING
                            </Link>

                            {/* PRODUCT INFORMATION */}
                            <div className="mt-9 max-w-[400px] border-t border-[#e5e1d8] pt-5">

                                <p className="text-[9px] font-semibold tracking-[2px] text-[#a88b5b]">
                                    PRODUCT INFORMATION
                                </p>

                                <div className="mt-5 flex justify-between gap-4 text-[11px]">
                                    <span className="text-[#99958b]">
                                        Product ID
                                    </span>
                                    <span className="text-[#24231f]">
                                        {product.id}
                                    </span>
                                </div>

                                <div className="mt-3 flex justify-between gap-4 text-[11px]">
                                    <span className="text-[#99958b]">
                                        Category
                                    </span>
                                    <span className="text-right text-[#24231f]">
                                        {product.category?.name || "General"}
                                    </span>
                                </div>

                                {selectedVariant && (
                                    <div className="mt-3 flex justify-between gap-4 text-[11px]">
                                        <span className="text-[#99958b]">
                                            SKU
                                        </span>
                                        <span className="text-[#24231f]">
                                            {selectedVariant.sku || "N/A"}
                                        </span>
                                    </div>
                                )}

                            </div>

                        </div>

                    </div>

                ) : null}

            </main>

            {/* FOOTER */}
            <footer className="bg-[#171713] text-white">

                <div className="mx-auto max-w-[1440px] px-5 pb-7 pt-12 sm:px-10 sm:pt-14 lg:px-16 xl:px-20">

                    <div className="grid gap-9 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">

                        {/* BRAND */}
                        <div>
                            <Link to="/" className="font-serif text-4xl tracking-[0.15em]">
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

        </div>
    );
}

export default ProductDetails;

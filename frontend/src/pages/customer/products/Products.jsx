
import { useEffect, useState } from "react";
import {
    Link,
    useSearchParams,
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    ShoppingBag,
    SlidersHorizontal,
    ArrowUpDown,
    ArrowUpRight,
    Heart,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getProducts } from "../../../services/productService";
import { addToCart } from "../../../services/cartService";
import { useAuth } from "../../../context/AuthContext";
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../../../services/wishlistService";

function Products() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();

    const { isAuthenticated, authType } = useAuth();

    const isCustomerAuthenticated =
        isAuthenticated && authType === "customer";

    const categoryId = searchParams.get("category_id");
    const groupId = searchParams.get("subcategory_group_id");
    const subcategoryId = searchParams.get("subcategory_id");
    const searchQuery = searchParams.get("search");

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sortBy, setSortBy] = useState("default");

    const [addingProductId, setAddingProductId] = useState(null);
    const [cartFeedback, setCartFeedback] = useState(null);
    

    const [wishlistItems, setWishlistItems] = useState({});
const [wishlistLoadingId, setWishlistLoadingId] = useState(null);

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // Get product image
    const getImageUrl = (product) => {
        const image =
            product?.images?.[0]?.image_url ||
            product?.images?.[0]?.image ||
            product?.image_url ||
            product?.image ||
            product?.thumbnail;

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

    // Get product pricing details
    const getProductPricing = (product) => {
        const sellingPrice = Number(product?.price || 0);

        const mrp = Number(
            product?.mrp ??
            product?.original_price ??
            sellingPrice
        );

        const discount =
            mrp > sellingPrice && mrp > 0
                ? Math.round(((mrp - sellingPrice) / mrp) * 100)
                : 0;

        return {
            mrp,
            sellingPrice,
            discount,
        };
    };

    // Format price
    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString("en-IN");
    };

    // Add product to cart
    const handleAddToCart = async (product) => {

        if (!isCustomerAuthenticated) {
            navigate("/login", {
                state: {
                    from: location,
                    productId: product.id,
                },
            });

            return;
        }

        try {
            setAddingProductId(product.id);
            setCartFeedback(null);

            const response = await addToCart({
                product_id: product.id,
                product_variant_id: null,
                quantity: 1,
            });

            setCartFeedback({
                productId: product.id,
                type: "success",
                message:
                    response?.data?.message ||
                    "Added to cart successfully.",
            });

            // Refresh Navbar cart count
            window.dispatchEvent(new Event("cartUpdated"));

        } catch (err) {
            console.error("Add to Cart Error:", err);

            setCartFeedback({
                productId: product.id,
                type: "error",
                message:
                    err?.response?.data?.message ||
                    "Unable to add product to cart.",
            });

        } finally {
            setAddingProductId(null);
        }
    };

    // Add / Remove product from wishlist
const handleToggleWishlist = async (product) => {
    if (!isCustomerAuthenticated) {
        navigate("/login", {
            state: {
                from: location,
                message: "Please login to manage your wishlist.",
            },
        });
        return;
    }

    const wishlistId = wishlistItems[product.id];

    try {
        setWishlistLoadingId(product.id);

        if (wishlistId) {
            await removeFromWishlist(wishlistId);

            setWishlistItems((prev) => {
                const updated = { ...prev };
                delete updated[product.id];
                return updated;
            });
        } else {
            const response = await addToWishlist(product.id);
            const newWishlistId = response?.data?.data?.id;

            if (newWishlistId) {
                setWishlistItems((prev) => ({
                    ...prev,
                    [product.id]: newWishlistId,
                }));
            }
        }
    } catch (error) {
        console.error(
            "Wishlist update failed:",
            error?.response?.data?.message || error.message
        );
    } finally {
        setWishlistLoadingId(null);
    }
};

    // Fetch products
    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "auto",
        });

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProducts();

                const productData = Array.isArray(response)
                    ? response
                    : Array.isArray(response?.data)
                    ? response.data
                    : [];

                setProducts(productData);

            } catch (err) {
                console.error("Products API Error:", err);
                setError("Unable to load products.");

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    

// Fetch customer's wishlist and sync whenever wishlist changes

useEffect(() => {
    let cancelled = false;

    const fetchWishlist = async () => {
        if (!isCustomerAuthenticated) {
            setWishlistItems({});
            return;
        }

        try {
            const response = await getWishlist();
            const wishlist = response?.data?.data || [];

            const wishlistMap = {};

            wishlist.forEach((item) => {
                wishlistMap[item.product_id] = item.id;
            });

            if (!cancelled) {
                setWishlistItems(wishlistMap);
            }
        } catch (error) {
            console.error("Error fetching wishlist:", error);
        }
    };

    const handleStorageChange = (event) => {
        if (event.key === "wishlistUpdated") {
            fetchWishlist();
        }
    };

    fetchWishlist();

    window.addEventListener("wishlistUpdated", fetchWishlist);
    window.addEventListener("storage", handleStorageChange);

    return () => {
        cancelled = true;
        window.removeEventListener("wishlistUpdated", fetchWishlist);
        window.removeEventListener("storage", handleStorageChange);
    };
}, [isCustomerAuthenticated]);



    // Filter products
    const filteredProducts = products.filter((product) => {

        if (
            categoryId &&
            Number(product.category_id) !== Number(categoryId)
        ) {
            return false;
        }

        if (
            groupId &&
            Number(product.subcategory_group_id) !== Number(groupId)
        ) {
            return false;
        }

        if (
            subcategoryId &&
            Number(product.subcategory_id) !== Number(subcategoryId)
        ) {
            return false;
        }

        if (searchQuery) {
            const productName = (product.name || "").toLowerCase();
            const query = searchQuery.toLowerCase();

            if (!productName.includes(query)) {
                return false;
            }
        }

        return true;
    });

    // Sort products
    const sortedProducts = [...filteredProducts].sort((a, b) => {

        if (sortBy === "price-low") {
            return Number(a.price) - Number(b.price);
        }

        if (sortBy === "price-high") {
            return Number(b.price) - Number(a.price);
        }

        if (sortBy === "name") {
            return (a.name || "").localeCompare(b.name || "");
        }

        return 0;
    });

    return (
        <div className="min-h-screen bg-[#f8f7f4] font-sans text-[#24231f]">

            <Navbar />

            <main className="mx-auto w-full max-w-[1600px] px-5 pb-20 pt-24 sm:px-8 lg:px-12 xl:px-16">

                {/* SORT SECTION */}
                <div className="mb-7 flex justify-end border-b border-[#dedbd3] pb-5">

                    <div className="flex flex-wrap items-center gap-3">

                        <SlidersHorizontal
                            size={14}
                            className="text-[#a88b5b]"
                        />

                        <span className="text-[9px] tracking-[2px] text-[#77746d]">
                            SORT BY
                        </span>

                        <div className="relative">

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="min-w-[175px] appearance-none border border-[#dedbd3] bg-transparent px-4 py-3 pr-10 text-xs text-[#33312c] outline-none transition hover:border-[#b99b68] focus:border-[#b99b68]"
                            >
                                <option value="default">Recommended</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="name">Name: A to Z</option>
                            </select>

                            <ArrowUpDown
                                size={13}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9b8969]"
                            />

                        </div>

                    </div>
                </div>

                {/* PRODUCT COUNT */}
                <div className="mb-7 flex items-center justify-between border-b border-[#dedbd3] pb-4">

                    <p className="text-xs text-[#77746d]">
                        Showing{" "}
                        <span className="font-medium text-[#24231f]">
                            {sortedProducts.length}
                        </span>{" "}
                        Products
                    </p>

                    <Link
                        to="/categories"
                        className="text-[9px] tracking-[1px] text-[#a88b5b] transition hover:text-[#24231f] sm:text-[10px]"
                    >
                        EXPLORE CATEGORIES →
                    </Link>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
                            <div key={item} className="animate-pulse">
                                <div className="aspect-[3/4] bg-[#eae7df]" />
                                <div className="mt-4 h-3 w-3/4 bg-[#eae7df]" />
                                <div className="mt-3 h-3 w-1/3 bg-[#eae7df]" />
                            </div>
                        ))}

                    </div>

                ) : error ? (

                    <div className="border border-[#e3ded3] py-28 text-center">
                        <p className="text-sm text-red-500">{error}</p>
                    </div>

                ) : sortedProducts.length === 0 ? (

                    <div className="border border-[#dedbd3] py-28 text-center">

                        <ShoppingBag
                            size={34}
                            strokeWidth={1}
                            className="mx-auto text-[#b99b68]"
                        />

                        <h2 className="mt-6 font-serif text-3xl text-[#24231f]">
                            No Products Available
                        </h2>

                        <p className="mt-3 text-xs text-[#77746d]">
                            We couldn't find products matching your selection.
                        </p>

                        <Link
                            to="/products"
                            className="mt-7 inline-flex items-center gap-3 border border-[#b99b68] px-7 py-3 text-[9px] tracking-[2px] text-[#806b49] transition hover:bg-[#b99b68] hover:text-white"
                        >
                            EXPLORE ALL PRODUCTS
                            <ArrowUpRight size={13} />
                        </Link>

                    </div>

                ) : (

                    /* PRODUCT GRID */
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5">

                        {sortedProducts.map((product) => {

                            const imageUrl = getImageUrl(product);
                            const pricing = getProductPricing(product);

                            const isAdding =
                                addingProductId === product.id;

                            const feedback =
                                cartFeedback?.productId === product.id
                                    ? cartFeedback
                                    : null;

                            return (
                                <article
                                    key={product.id}
                                    className="group min-w-0"
                                >

                                    
{/* PRODUCT IMAGE */}
<div className="group relative aspect-[3/4] overflow-hidden bg-[#eeece6]">

    <Link
        to={`/products/${product.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block h-full w-full"
    >

        {imageUrl ? (
            <img
                src={imageUrl}
                alt={product.name}
                loading="lazy"
                onError={(event) => {
                    event.currentTarget.style.display = "none";
                }}
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            />
        ) : (
            <div className="flex h-full items-center justify-center text-[10px] tracking-[2px] text-[#99958b]">
                IMAGE UNAVAILABLE
            </div>
        )}

        <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/5" />

        

        {/* DISCOUNT */}
        {pricing.discount > 0 && (
            <span className="absolute left-3 top-3 bg-[#c9a96e] px-3 py-2 text-[9px] tracking-wide text-white">
                {pricing.discount}% OFF
            </span>
        )}

        {/* PRODUCT LINK ICON */}
        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center bg-[#f8f7f4] text-[#24231f] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight size={16} />
        </span>

    </Link>

    <button
    type="button"
    onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleToggleWishlist(product);
    }}
    disabled={wishlistLoadingId === product.id}
    aria-label={
        wishlistItems[product.id]
            ? "Remove from wishlist"
            : "Add to wishlist"
    }
    className={`absolute right-3 top-0 z-20 flex h-10 w-10 items-center justify-center bg-transparent transition-all duration-300 ${
        wishlistLoadingId === product.id
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:scale-110"
    }`}
>
    <Heart
        size={25}
        fill={wishlistItems[product.id] ? "#dc2626" : "none"}
        stroke={wishlistItems[product.id] ? "#dc2626" : "#ffffff"}
        strokeWidth={2.2}
        className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
    />
</button>

</div>


                                    {/* PRODUCT INFORMATION */}
                                    <div className="pt-4">

                                        <Link
                                            to={`/products/${product.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block truncate font-serif text-sm text-[#24231f] transition hover:text-[#a88b5b] sm:text-base"
                                        >
                                            {product.name}
                                        </Link>

                                        <p className="mt-2 line-clamp-2 min-h-[32px] text-[10px] leading-5 text-[#858178] sm:text-xs">
                                            {product.description ||
                                                "Discover this exclusive NOVA collection product."}
                                        </p>

                                        {/* PRICE + ADD TO CART */}
                                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e5e1d8] pt-3">

                                            {/* PRICE */}
                                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">

                                                <span className="text-sm font-medium text-[#24231f]">
                                                    ₹{formatPrice(pricing.sellingPrice)}
                                                </span>

                                                {pricing.discount > 0 && (
                                                    <>
                                                        <span className="text-[10px] text-[#99958b] line-through">
                                                            ₹{formatPrice(pricing.mrp)}
                                                        </span>

                                                        <span className="text-[9px] text-[#a88b5b]">
                                                            {pricing.discount}% OFF
                                                        </span>
                                                    </>
                                                )}

                                            </div>

                                            {/* SMALL ADD TO CART BUTTON */}
                                            <button
                                                type="button"
                                                onClick={() => handleAddToCart(product)}
                                                disabled={isAdding}
                                                title="Add to Cart"
                                                aria-label={`Add ${product.name} to cart`}
                                                className="flex shrink-0 items-center justify-center gap-1.5 border border-[#c9a96e] bg-[#c9a96e] px-2.5 py-2 text-[8px] font-semibold tracking-[1px] text-white transition hover:bg-[#171713] hover:border-[#171713] disabled:cursor-not-allowed disabled:opacity-60 sm:px-3"
                                            >
                                                <ShoppingBag size={13} strokeWidth={1.7} />

                                                <span>
                                                    {isAdding ? "ADDING..." : "ADD"}
                                                </span>
                                            </button>

                                        </div>

                                        {/* SAVINGS */}
                                        {pricing.discount > 0 && (
                                            <p className="mt-2 text-[10px] text-[#71846c]">
                                                You save ₹
                                                {formatPrice(
                                                    pricing.mrp - pricing.sellingPrice
                                                )}
                                            </p>
                                        )}

                                        {/* CART FEEDBACK */}
                                        {feedback && (
                                            <p
                                                className={`mt-2 text-[10px] leading-4 ${
                                                    feedback.type === "success"
                                                        ? "text-green-700"
                                                        : "text-red-500"
                                                }`}
                                            >
                                                {feedback.message}
                                            </p>
                                        )}

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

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

        </div>
    );
}

export default Products;

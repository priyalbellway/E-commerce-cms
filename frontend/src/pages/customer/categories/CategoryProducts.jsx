
import { useEffect, useState } from "react";
import {
    Link,
    useParams,
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight,
    ShoppingBag,
    Package,
    Heart,
} from "lucide-react";

import Navbar from "../components/Navbar";

import { getCategoryById } from "../../../services/categoryService";
import { getProducts } from "../../../services/productService";

import { useAuth } from "../../../context/AuthContext";

import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../../../services/wishlistService";

function CategoryProducts() {
    const { id } = useParams();

    const navigate = useNavigate();
    const location = useLocation();

    const { isAuthenticated, authType } = useAuth();

    const isCustomerAuthenticated =
        isAuthenticated && authType === "customer";

    const [category, setCategory] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [wishlistItems, setWishlistItems] = useState({});
    const [wishlistLoadingId, setWishlistLoadingId] = useState(null);

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });
    }, []);

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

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

    // Fetch category and category-wise products
    useEffect(() => {
        let cancelled = false;

        const fetchCategoryProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const [categoryResponse, productsResponse] =
                    await Promise.all([
                        getCategoryById(id),
                        getProducts(),
                    ]);

                const categoryData =
                    categoryResponse?.data || categoryResponse;

                const allProducts =
                    productsResponse?.data || productsResponse;

                if (cancelled) return;

                setCategory(categoryData);

                const filteredProducts = Array.isArray(allProducts)
                    ? allProducts.filter(
                          (product) =>
                              String(product.category_id) === String(id)
                      )
                    : [];

                setProducts(filteredProducts);
            } catch (err) {
                console.error("Category Products Error:", err);

                if (!cancelled) {
                    setError(
                        "Unable to load products. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchCategoryProducts();

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Fetch wishlist and synchronize across tabs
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
                console.error("Category Wishlist Error:", error);
            }
        };

        const handleStorageChange = (event) => {
            if (event.key === "wishlistUpdated") {
                fetchWishlist();
            }
        };

        fetchWishlist();

        window.addEventListener(
            "wishlistUpdated",
            fetchWishlist
        );

        window.addEventListener(
            "storage",
            handleStorageChange
        );

        return () => {
            cancelled = true;

            window.removeEventListener(
                "wishlistUpdated",
                fetchWishlist
            );

            window.removeEventListener(
                "storage",
                handleStorageChange
            );
        };
    }, [isCustomerAuthenticated]);

    // Add or remove product from wishlist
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

        try {
            setWishlistLoadingId(product.id);

            const existingWishlistId =
                wishlistItems[product.id];

            if (existingWishlistId) {
                await removeFromWishlist(existingWishlistId);

                setWishlistItems((prev) => {
                    const updated = { ...prev };
                    delete updated[product.id];
                    return updated;
                });
            } else {
                const response = await addToWishlist(product.id);

                const newWishlistId =
                    response?.data?.data?.id;

                if (newWishlistId) {
                    setWishlistItems((prev) => ({
                        ...prev,
                        [product.id]: newWishlistId,
                    }));
                }
            }
        } catch (error) {
            console.error("Category Wishlist Error:", error);

            if (error?.response?.status === 401) {
                navigate("/login", {
                    state: {
                        from: location,
                        message:
                            "Please login to manage your wishlist.",
                    },
                });
            } else {
                console.error(
                    error?.response?.data?.message ||
                    "Unable to update wishlist."
                );
            }
        } finally {
            setWishlistLoadingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f7f4] font-sans text-[#24231f]">
            <Navbar />

            <main className="mx-auto min-h-[75vh] w-full max-w-[1440px] px-5 pb-20 pt-24 sm:px-10 lg:px-16 lg:pt-28 xl:px-20">

                {/* BACK TO CATEGORIES */}
                <Link
                    to="/categories"
                    className="mb-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#77746d] transition hover:text-[#b3945d]"
                >
                    <ArrowLeft size={15} />
                    Back to Collections
                </Link>

                {/* CATEGORY HEADING */}
                {!loading && !error && category && (
                    <div className="mb-10 border-b border-[#e7e4dc] pb-7 sm:mb-12">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#b3945d]">
                                    NOVA COLLECTION
                                </p>

                                <h1 className="font-serif text-3xl tracking-wide text-[#24231f] sm:text-4xl lg:text-5xl">
                                    {category.name}
                                </h1>

                                {category.description && (
                                    <p className="mt-3 max-w-xl text-xs leading-6 text-[#77746d] sm:text-sm">
                                        {category.description}
                                    </p>
                                )}
                            </div>

                            <p className="text-[10px] uppercase tracking-[0.15em] text-[#77746d]">
                                {products.length}{" "}
                                {products.length === 1
                                    ? "PRODUCT"
                                    : "PRODUCTS"}
                            </p>
                        </div>
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                            <div key={item}>
                                <div className="aspect-[3/4] animate-pulse bg-[#eeece6]" />
                                <div className="mt-4 h-4 w-3/4 animate-pulse bg-[#eeece6]" />
                                <div className="mt-3 h-3 w-1/3 animate-pulse bg-[#eeece6]" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="py-24 text-center">
                        <Package
                            size={38}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <p className="mt-5 text-sm text-red-500">
                            {error}
                        </p>

                        <Link
                            to="/categories"
                            className="mt-6 inline-flex items-center gap-2 border-b border-[#c9a96e] pb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#24231f] transition hover:text-[#b3945d]"
                        >
                            Back to Categories
                            <ArrowUpRight size={13} />
                        </Link>
                    </div>
                ) : products.length === 0 ? (
                    <div className="py-24 text-center">
                        <Package
                            size={42}
                            strokeWidth={1}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <h2 className="mt-6 font-serif text-2xl text-[#24231f]">
                            No Products Found
                        </h2>

                        <p className="mt-3 text-xs text-[#858179]">
                            Products from this collection will appear here soon.
                        </p>

                        <Link
                            to="/products"
                            className="mt-7 inline-flex items-center gap-2 border-b border-[#c9a96e] pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#24231f] transition hover:text-[#b3945d]"
                        >
                            Explore All Products
                            <ArrowUpRight size={14} />
                        </Link>
                    </div>
                ) : (
                    /* PRODUCT GRID */
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-7">

                        {products.map((product) => {
                            const parentImages = product.images || [];

                            const variantImages = (
                                product.variants || []
                            ).flatMap(
                                (variant) => variant.images || []
                            );

                            const sortedImages = [
                                ...parentImages,
                                ...variantImages,
                            ].sort((a, b) => {
                                if (a.is_primary && !b.is_primary) return -1;
                                if (!a.is_primary && b.is_primary) return 1;

                                return (
                                    (a.sort_order || 0) -
                                    (b.sort_order || 0)
                                );
                            });

                            const imageUrl = getImageUrl(
                                sortedImages[0] ||
                                product.image_url ||
                                product.image
                            );

                            const isWishlisted =
                                Boolean(wishlistItems[product.id]);

                            return (
                                <div
                                    key={product.id}
                                    className="group block min-w-0"
                                >
                                    {/* PRODUCT IMAGE */}
                                    <div className="relative aspect-[3/4] overflow-hidden bg-[#eeece6]">

                                        <Link
                                            to={`/products/${product.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="absolute inset-0 z-0 block"
                                            aria-label={`View ${product.name}`}
                                        >
                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center">
                                                    <ShoppingBag
                                                        size={35}
                                                        strokeWidth={1}
                                                        className="text-[#c9a96e]"
                                                    />
                                                </div>
                                            )}

                                            {/* IMAGE OVERLAY */}
                                            <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />

                                            {/* VIEW PRODUCT */}
                                            <div className="absolute bottom-3 left-3 right-3 flex translate-y-3 items-center justify-center gap-2 bg-[#171713]/90 py-3 text-[9px] font-semibold tracking-[0.2em] text-[#d5b982] opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                                                VIEW PRODUCT
                                                <ArrowUpRight size={13} />
                                            </div>
                                        </Link>

                                       {/* WISHLIST HEART */}
<button
    type="button"
    onClick={() => handleToggleWishlist(product)}
    disabled={wishlistLoadingId === product.id}
    aria-label={
        isWishlisted
            ? "Remove from wishlist"
            : "Add to wishlist"
    }
    className={`absolute right-3 top-0 z-20 flex h-9 w-9 items-center justify-center transition duration-300 ${
        isWishlisted
            ? "text-red-500"
            : "text-white drop-shadow-md hover:text-red-500"
    } disabled:cursor-not-allowed disabled:opacity-60`}
>
    <Heart
        size={24}
        strokeWidth={2}
        fill={isWishlisted ? "currentColor" : "none"}
    />
</button>
                                    </div>

                                    {/* PRODUCT INFORMATION */}
                                    <Link
                                        to={`/products/${product.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block pt-4"
                                    >
                                        <h3 className="truncate font-serif text-base text-[#24231f] transition group-hover:text-[#a88952] sm:text-lg">
                                            {product.name}
                                        </h3>

                                        <div className="mt-2 flex items-center justify-between gap-2">
                                            <p className="text-sm font-medium text-[#24231f]">
                                                ₹
                                                {Number(
                                                    product.price
                                                ).toLocaleString("en-IN")}
                                            </p>

                                            <span
                                                className={`text-[8px] font-medium tracking-[0.12em] sm:text-[9px] ${
                                                    Number(product.stock) > 0
                                                        ? "text-[#8b8068]"
                                                        : "text-[#b66c60]"
                                                }`}
                                            >
                                                {Number(product.stock) > 0
                                                    ? "IN STOCK"
                                                    : "OUT OF STOCK"}
                                            </span>
                                        </div>

                                        <div className="mt-3 h-px w-full bg-[#e7e4dc] transition group-hover:bg-[#c9a96e]" />
                                    </Link>
                                </div>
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

export default CategoryProducts;

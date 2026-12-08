
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShoppingBag, SlidersHorizontal } from "lucide-react";

import Navbar from "../components/Navbar";
import { getProducts } from "../../../services/productService";

function Products() {
    const [searchParams] = useSearchParams();

    const categoryId = searchParams.get("category_id");
    const groupId = searchParams.get("subcategory_group_id");
    const subcategoryId = searchParams.get("subcategory_id");
    const searchQuery = searchParams.get("search");

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sortBy, setSortBy] = useState("default");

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

    // Filter products based on Navbar selection
    const filteredProducts = products.filter((product) => {

        // Main Category filter
        if (
            categoryId &&
            Number(product.category_id) !== Number(categoryId)
        ) {
            return false;
        }

        // Subcategory Group filter
        if (
            groupId &&
            Number(product.subcategory_group_id) !== Number(groupId)
        ) {
            return false;
        }

        // Subcategory filter
        if (
            subcategoryId &&
            Number(product.subcategory_id) !== Number(subcategoryId)
        ) {
            return false;
        }

        // Search filter
        if (searchQuery) {
            const productName = (product.name || "").toLowerCase();
            const query = searchQuery.toLowerCase();

            if (!productName.includes(query)) {
                return false;
            }
        }

        return true;
    });

    // Sort filtered products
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
        <div className="min-h-screen bg-[#101113] font-sans text-[#f4f1e9]">

            <Navbar />

            {/* MAIN PRODUCTS CONTAINER */}
            <main className="mx-auto w-full max-w-[1600px] px-5 pt-20 pb-12 sm:px-8 lg:px-12 xl:px-16">

                {/* SORT SECTION */}
                <div className="mb-4 flex justify-end py-2">
                    <div className="flex items-center gap-3">

                        <SlidersHorizontal
                            size={14}
                            className="text-[#c9a96e]"
                        />

                        <span className="text-[10px] tracking-[2px] text-[#898982]">
                            SORT BY
                        </span>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="border border-[#353630] bg-[#191a19] px-3 py-2 text-xs text-[#f4f1e9] outline-none transition focus:border-[#c9a96e]"
                        >
                            <option value="default">Default</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="name">Name: A to Z</option>
                        </select>

                    </div>
                </div>

                {/* PRODUCT COUNT */}
                <div className="mb-6 flex items-center justify-between border-b border-[#292a27] pb-4">

                    <p className="text-xs text-[#898982]">
                        Showing{" "}
                        <span className="text-[#f4f1e9]">
                            {sortedProducts.length}
                        </span>{" "}
                        Products
                    </p>

                    <Link
                        to="/categories"
                        className="text-[9px] tracking-[1px] text-[#c9a96e] transition hover:text-white sm:text-[10px]"
                    >
                        EXPLORE CATEGORIES →
                    </Link>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                        {[1, 2, 3, 4, 5].map((item) => (
                            <div
                                key={item}
                                className="aspect-[3/4] animate-pulse bg-[#191a19]"
                            />
                        ))}
                    </div>

                ) : error ? (

                    <div className="py-24 text-center text-sm text-red-400">
                        {error}
                    </div>

                ) : sortedProducts.length === 0 ? (

                    <div className="border border-[#353630] py-24 text-center">

                        <ShoppingBag
                            size={35}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <h2 className="mt-5 font-serif text-2xl">
                            No Products Available
                        </h2>

                    </div>

                ) : (

                    /* PRODUCT GRID */
                    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5">

                        {sortedProducts.map((product) => {

                            const imageUrl = getImageUrl(product);
                            const pricing = getProductPricing(product);

                            return (
                                <article
                                    key={product.id}
                                    className="group min-w-0"
                                >

                                    {/* PRODUCT IMAGE */}
                                    <Link
                                        to={`/products/${product.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="relative block aspect-[3/4] overflow-hidden border border-[#292a27] bg-[#191a19]"
                                    >

                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={product.name}
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-xs text-[#898982]">
                                                Image Unavailable
                                            </div>
                                        )}

                                        {/* IMAGE OVERLAY */}
                                        <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />

                                        {/* PRODUCT LABEL */}
                                        <span className="absolute left-2 top-2 bg-[#101113]/85 px-2.5 py-1.5 text-[8px] tracking-[2px] text-[#c9a96e]">
                                            NOVA
                                        </span>

                                        {/* DISCOUNT LABEL */}
                                        {pricing.discount > 0 && (
                                            <span className="absolute right-2 top-2 bg-[#c9a96e] px-2 py-1.5 text-[9px] font-bold tracking-wide text-[#101113]">
                                                {pricing.discount}% OFF
                                            </span>
                                        )}

                                    </Link>

                                    {/* PRODUCT INFORMATION */}
                                    <div className="pt-3">

                                        <Link
                                            to={`/products/${product.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block truncate font-serif text-sm text-[#f4f1e9] transition hover:text-[#c9a96e] sm:text-base"
                                        >
                                            {product.name}
                                        </Link>

                                        <p className="mt-1.5 line-clamp-2 min-h-[32px] text-[10px] leading-4 text-[#898982] sm:text-xs">
                                            {product.description ||
                                                "Discover this exclusive NOVA collection product."}
                                        </p>

                                        {/* PRODUCT PRICING */}
                                        <div className="mt-3 border-t border-[#292a27] pt-3">

                                            {/* MRP AND DISCOUNT */}
                                            {pricing.discount > 0 && (
                                                <div className="mb-1.5 flex flex-wrap items-center gap-2">

                                                    <span className="text-[10px] text-[#898982]">
                                                        MRP
                                                    </span>

                                                    <span className="text-xs text-[#898982] line-through">
                                                        ₹{formatPrice(pricing.mrp)}
                                                    </span>

                                                    <span className="text-[10px] font-semibold text-[#c9a96e]">
                                                        {pricing.discount}% OFF
                                                    </span>

                                                </div>
                                            )}

                                            {/* FINAL SELLING PRICE */}
                                            <div className="flex flex-wrap items-center gap-2">

                                                <span className="text-[10px] text-[#898982]">
                                                    Price
                                                </span>

                                                <span className="text-sm font-semibold text-[#c9a96e]">
                                                    ₹{formatPrice(pricing.sellingPrice)}
                                                </span>

                                            </div>

                                            {/* SAVINGS */}
                                            {pricing.discount > 0 && (
                                                <p className="mt-1 text-[10px] text-green-400">
                                                    You save ₹
                                                    {formatPrice(
                                                        pricing.mrp - pricing.sellingPrice
                                                    )}
                                                </p>
                                            )}

                                        </div>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </main>

            {/* FOOTER */}
            <footer className="border-t border-[#292a27] bg-[#0c0d0d] px-6 pt-16 sm:px-10 lg:px-[10%]">

                <div className="grid gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-4">

                    {/* BRAND */}
                    <div>
                        <Link
                            to="/"
                            className="font-serif text-4xl tracking-[3px]"
                        >
                            NOVA<span className="text-[#c9a96e]">.</span>
                        </Link>

                        <p className="mt-6 max-w-xs text-xs leading-7 text-[#85847d]">
                            Discover more. Experience better.
                            <br />
                            Your destination for a better shopping experience.
                        </p>
                    </div>

                    {/* EXPLORE */}
                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            EXPLORE
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">

                            <Link
                                to="/"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Home
                            </Link>

                            <Link
                                to="/products"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Products
                            </Link>

                            <Link
                                to="/categories"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Categories
                            </Link>

                        </div>
                    </div>

                    {/* QUICK LINKS */}
                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            QUICK LINKS
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">

                            <Link
                                to="/products"
                                className="transition hover:text-[#c9a96e]"
                            >
                                New Arrivals
                            </Link>

                            <Link
                                to="/products"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Collections
                            </Link>

                            <Link
                                to="/categories"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Browse Categories
                            </Link>

                        </div>
                    </div>

                    {/* CONTACT */}
                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            GET IN TOUCH
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">

                            <a
                                href="mailto:support@nova.com"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Email Us
                            </a>

                            <a
                                href="https://www.instagram.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="transition hover:text-[#c9a96e]"
                            >
                                Instagram ↗
                            </a>

                        </div>
                    </div>

                </div>

                {/* FOOTER BOTTOM */}
                <div className="flex flex-col items-center justify-between gap-5 border-t border-[#292a27] py-7 text-center sm:flex-row sm:text-left">

                    <span className="text-[10px] text-[#85847d]">
                        © 2026 NOVA. All rights reserved.
                    </span>

                    <p className="text-[9px] tracking-[2px] text-[#85847d]">
                        MADE FOR A BETTER EXPERIENCE.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            window.scrollTo({
                                top: 0,
                                behavior: "smooth",
                            })
                        }
                        className="text-[10px] tracking-[2px] text-[#c9a96e] transition hover:text-white"
                    >
                        BACK TO TOP ↑
                    </button>

                </div>

            </footer>

        </div>
    );
}

export default Products;

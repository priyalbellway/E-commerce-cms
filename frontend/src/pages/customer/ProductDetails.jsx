
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ShoppingBag,
    ArrowLeft,
    Minus,
    Plus,
    CheckCircle,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { getProductById } from "../../services/productService";

function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    
    const [error, setError] = useState("");
    // Reset page scroll whenever product details page opens
useEffect(() => {
    window.scrollTo(0, 0);

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
}, [id]);
    const [quantity, setQuantity] = useState(1);

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // Get product image URL
    const getImageUrl = (item) => {
        const image =
            item?.image_url ||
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

    // Fetch single product
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProductById(id);
                const productData = response?.data || response;

                if (!productData?.id) {
                    throw new Error("Product not found");
                }

                setProduct(productData);
                setQuantity(1);

            } catch (err) {
                console.error("Product Details Error:", err);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const imageUrl = getImageUrl(product);
    const stock = Number(product?.stock ?? 0);

    const increaseQuantity = () => {
        setQuantity((previous) =>
            Math.min(previous + 1, stock)
        );
    };

    const decreaseQuantity = () => {
        setQuantity((previous) =>
            Math.max(1, previous - 1)
        );
    };

    return (
        <div className="min-h-screen bg-[#101113] font-sans text-[#f4f1e9]">

            <Navbar />

            <main className="mx-auto max-w-[1280px] px-5 pb-7 pt-24 sm:px-5 sm:pt-28 lg:px-10 lg:pt-32">

                {/* BREADCRUMB */}
                <div className="mb-7 flex flex-wrap items-center gap-2 text-[11px] text-[#85847d]">

                    <Link to="/" className="transition hover:text-[#c9a96e]">
                        Home
                    </Link>

                    <span>/</span>

                    <Link to="/products" className="transition hover:text-[#c9a96e]">
                        Products
                    </Link>

                    <span>/</span>

                    <span className="max-w-[220px] truncate text-[#c9a96e]">
                        {product?.name || "Product Details"}
                    </span>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="mx-auto grid max-w-[1050px] gap-10 lg:grid-cols-2">
                        <div className="mx-auto aspect-[4/5] w-full max-w-[440px] animate-pulse bg-[#191a19]" />

                        <div className="space-y-5 py-5">
                            <div className="h-5 w-1/3 animate-pulse bg-[#191a19]" />
                            <div className="h-9 w-3/4 animate-pulse bg-[#191a19]" />
                            <div className="h-16 animate-pulse bg-[#191a19]" />
                            <div className="h-24 animate-pulse bg-[#191a19]" />
                        </div>
                    </div>

                ) : error ? (

                    <div className="py-24 text-center">
                        <h2 className="font-serif text-2xl">
                            Product Not Found
                        </h2>

                        <p className="mt-3 text-sm text-red-400">
                            {error}
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-flex items-center gap-2 text-xs text-[#c9a96e]"
                        >
                            <ArrowLeft size={15} />
                            Back to Products
                        </Link>
                    </div>

                ) : product ? (

                    /* PRODUCT DETAILS */
                    <div className="mx-auto grid max-w-[1080px] items-start gap-9 lg:grid-cols-[1fr_0.9fr] lg:gap-14">

                        {/* LEFT: PRODUCT IMAGE */}
                        <div className="mx-auto w-full max-w-[450px]">

                            <div className="relative aspect-[4/5] overflow-hidden border border-[#292a27] bg-[#191a19]">

                                {imageUrl ? (
                                    <img
                                        src={imageUrl}
                                        alt={product.name}
                                        className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-xs text-[#898982]">
                                        No Product Image Available
                                    </div>
                                )}

                                <span className="absolute left-4 top-4 bg-[#101113]/85 px-3 py-2 text-[9px] tracking-[2px] text-[#c9a96e]">
                                    NOVA COLLECTION
                                </span>

                            </div>

                            <p className="mt-3 text-center text-[9px] tracking-[2px] text-[#77766f]">
                                STYLE · QUALITY · EXPERIENCE
                            </p>

                        </div>

                        {/* RIGHT: PRODUCT INFORMATION */}
                        <div className="flex flex-col py-2 lg:py-4">

                            <span className="text-[9px] font-semibold tracking-[3px] text-[#c9a96e]">
                                NOVA EXCLUSIVE
                            </span>

                            {/* PRODUCT NAME */}
                            <h1 className="mt-3 font-serif text-3xl leading-snug sm:text-4xl">
                                {product.name}
                            </h1>

                            {/* CATEGORY */}
                            <p className="mt-2 text-[11px] tracking-[1.5px] text-[#898982]">
                                {product.category?.name || "NOVA COLLECTION"}
                            </p>

                            {/* PRICE */}
                            <div className="mt-5 border-y border-[#292a27] py-4">

                                <p className="text-xl font-medium text-[#c9a96e]">
                                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                                </p>

                                <p className="mt-1.5 text-[10px] text-[#898982]">
                                    Inclusive of applicable taxes
                                </p>

                            </div>

                            {/* DESCRIPTION */}
                            <div className="mt-6">

                                <h3 className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
                                    PRODUCT DESCRIPTION
                                </h3>

                                <p className="mt-3 text-[13px] leading-7 text-[#aaa9a2] whitespace-pre-line">
                                    {product.description ||
                                        "Discover this exclusive product from the NOVA collection."}
                                </p>

                            </div>

                            {/* STOCK */}
                            <div className="mt-5 flex items-center gap-2">

                                {stock > 0 ? (
                                    <>
                                        <CheckCircle
                                            size={14}
                                            className="text-green-500"
                                        />

                                        <span className="text-[11px] text-[#aaa9a2]">
                                            In Stock ({stock} available)
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-[11px] text-red-400">
                                        Currently Out of Stock
                                    </span>
                                )}

                            </div>

                            {/* QUANTITY */}
                            {stock > 0 && (
                                <div className="mt-5">

                                    <p className="mb-2 text-[9px] tracking-[2px] text-[#898982]">
                                        QUANTITY
                                    </p>

                                    <div className="flex w-fit items-center border border-[#353630]">

                                        <button
                                            type="button"
                                            onClick={decreaseQuantity}
                                            disabled={quantity <= 1}
                                            className="p-2.5 text-[#c9a96e] transition hover:bg-[#292a27] disabled:opacity-30"
                                        >
                                            <Minus size={13} />
                                        </button>

                                        <span className="min-w-10 text-center text-xs">
                                            {quantity}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={increaseQuantity}
                                            disabled={quantity >= stock}
                                            className="p-2.5 text-[#c9a96e] transition hover:bg-[#292a27] disabled:opacity-30"
                                        >
                                            <Plus size={13} />
                                        </button>

                                    </div>
                                </div>
                            )}

                            {/* ADD TO CART */}
                            <button
                                type="button"
                                disabled={stock <= 0}
                                title="Cart functionality will be connected in the next step"
                                className="mt-6 flex w-full max-w-[360px] items-center justify-center gap-2 bg-[#c9a96e] px-5 py-3.5 text-[10px] font-semibold tracking-[2px] text-[#101113] transition hover:bg-[#e0c18c] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ShoppingBag size={15} />
                                ADD TO CART
                            </button>

                            {/* CONTINUE SHOPPING */}
                            <Link
                                to="/products"
                                className="mt-3 flex w-full max-w-[360px] items-center justify-center gap-2 border border-[#353630] px-5 py-3 text-[9px] tracking-[2px] text-[#aaa9a2] transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                            >
                                <ArrowLeft size={14} />
                                CONTINUE SHOPPING
                            </Link>

                            {/* PRODUCT INFORMATION */}
                            <div className="mt-7 max-w-[360px] border-t border-[#292a27] pt-5">

                                <p className="text-[9px] tracking-[2px] text-[#898982]">
                                    PRODUCT INFORMATION
                                </p>

                                <div className="mt-4 flex justify-between text-[11px]">
                                    <span className="text-[#898982]">
                                        Product ID
                                    </span>

                                    <span>{product.id}</span>
                                </div>

                                <div className="mt-3 flex justify-between text-[11px]">
                                    <span className="text-[#898982]">
                                        Category
                                    </span>

                                    <span>
                                        {product.category?.name || "General"}
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>

                ) : null}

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

export default ProductDetails;


import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ShoppingBag,
    ArrowLeft,
    Minus,
    Plus,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getProductById } from "../../../services/productService";

function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Reset page scroll
    useEffect(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
    }, [id]);

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // Generate image URL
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

    // Fetch product details
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProductById(id);

                const productData =
                    response?.data?.data ||
                    response?.data ||
                    response;

                console.log("PRODUCT DETAILS:", productData);

                if (!productData?.id) {
                    throw new Error("Product not found");
                }

                setProduct(productData);

                // Initially show parent product, not a variant
                setSelectedVariant(null);
                setSelectedImageIndex(0);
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

    // Current gallery:
    // Selected variant images OR parent product images
    const galleryImages =
        selectedVariant?.images?.length > 0
            ? selectedVariant.images
            : product?.images || [];

    // Current main image
    const imageUrl =
        galleryImages.length > 0
            ? getImageUrl(galleryImages[selectedImageIndex])
            : getImageUrl(product);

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

    // Current stock
    const stock = Number(
        selectedVariant?.stock ?? product?.stock ?? 0
    );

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
        if (!variant.status) return;

        setSelectedVariant(variant);
        setSelectedImageIndex(0);
        setQuantity(1);
    };

    // Quantity controls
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

            <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-24 sm:pt-28 lg:px-10 lg:pt-32">

                {/* BREADCRUMB */}
                <div className="mb-8 flex flex-wrap items-center gap-2 text-[11px] text-[#85847d]">

                    <Link to="/" className="hover:text-[#c9a96e]">
                        Home
                    </Link>

                    <span>/</span>

                    <Link to="/products" className="hover:text-[#c9a96e]">
                        Products
                    </Link>

                    <span>/</span>

                    <span className="text-[#c9a96e]">
                        {product?.name || "Product Details"}
                    </span>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="mx-auto grid max-w-[1080px] gap-10 lg:grid-cols-2">

                        <div className="aspect-[4/5] animate-pulse bg-[#191a19]" />

                        <div className="space-y-5">
                            <div className="h-8 w-3/4 animate-pulse bg-[#191a19]" />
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

                    <div className="mx-auto grid max-w-[1080px] items-start gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">

                        {/* LEFT: PRODUCT GALLERY */}
                        <div className="w-full">

                            {/* MAIN IMAGE */}
                            <div className="relative aspect-[4/5] overflow-hidden border border-[#292a27] bg-[#191a19]">

                                {imageUrl ? (

                                    <img
                                        key={imageUrl}
                                        src={imageUrl}
                                        alt={product.name}
                                        className="h-full w-full object-cover transition duration-500"
                                    />

                                ) : (

                                    <div className="flex h-full items-center justify-center text-xs text-[#898982]">
                                        No Product Image Available
                                    </div>

                                )}

                                {/* COLLECTION LABEL */}
                                <span className="absolute left-4 top-4 bg-[#101113]/85 px-3 py-2 text-[9px] tracking-[2px] text-[#c9a96e]">
                                    NOVA COLLECTION
                                </span>

                                {/* PREVIOUS IMAGE */}
                                {galleryImages.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={previousImage}
                                        className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white transition hover:bg-[#c9a96e] hover:text-black"
                                    >
                                        <ChevronLeft size={22} />
                                    </button>
                                )}

                                {/* NEXT IMAGE */}
                                {galleryImages.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={nextImage}
                                        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white transition hover:bg-[#c9a96e] hover:text-black"
                                    >
                                        <ChevronRight size={22} />
                                    </button>
                                )}

                                {/* IMAGE COUNT */}
                                {galleryImages.length > 1 && (
                                    <span className="absolute bottom-4 right-4 bg-black/70 px-3 py-1.5 text-[10px] text-white">
                                        {selectedImageIndex + 1} / {galleryImages.length}
                                    </span>
                                )}

                            </div>

                  

                            {/* PRODUCT AND VARIANT IMAGE CARDS */}
<div className="mt-8">

    <h3 className="mb-4 text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
        SELECT YOUR STYLE
    </h3>

    <div className="flex flex-wrap gap-4">

        {/* MAIN GOLDEN PRODUCT */}
        <button
            type="button"
            onClick={() => {
                setSelectedVariant(null);
                setSelectedImageIndex(0);
                setQuantity(1);
            }}
            className={`w-[105px] overflow-hidden border text-left transition ${
                !selectedVariant
                    ? "border-[#c9a96e] bg-[#c9a96e]/10"
                    : "border-white/10 hover:border-[#c9a96e]/60"
            }`}
        >
            <div className="h-[110px] bg-[#191a19]">
                {getImageUrl(product.images?.[0]) || getImageUrl(product) ? (
                    <img
                        src={getImageUrl(product.images?.[0]) || getImageUrl(product)}
                        alt="Golden Watch"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-gray-500">
                        No Image
                    </div>
                )}
            </div>

            <div className="px-2 py-3">
                <p className={`text-[11px] font-medium ${
                    !selectedVariant
                        ? "text-[#c9a96e]"
                        : "text-white"
                }`}>
                    Golden
                </p>

                {!selectedVariant && (
                    <p className="mt-2 text-[8px] tracking-wider text-[#c9a96e]">
                        SELECTED
                    </p>
                )}
            </div>
        </button>

        {/* OTHER VARIANTS */}
        {product.variants?.map((variant) => {

            const variantImage =
                getImageUrl(variant.images?.[0]);

            const isSelected =
                selectedVariant?.id === variant.id;

            return (
                <button
                    key={variant.id}
                    type="button"
                    disabled={!variant.status}
                    onClick={() => handleVariantSelect(variant)}
                    className={`w-[105px] overflow-hidden border text-left transition ${
                        isSelected
                            ? "border-[#c9a96e] bg-[#c9a96e]/10"
                            : "border-white/10 hover:border-[#c9a96e]/60"
                    } ${
                        !variant.status
                            ? "cursor-not-allowed opacity-40"
                            : ""
                    }`}
                >
                    <div className="h-[110px] bg-[#191a19]">
                        {variantImage ? (
                            <img
                                src={variantImage}
                                alt={variant.color || "Product variant"}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-gray-500">
                                No Image
                            </div>
                        )}
                    </div>

                    <div className="px-2 py-3">
                        <p className={`text-[11px] font-medium ${
                            isSelected
                                ? "text-[#c9a96e]"
                                : "text-white"
                        }`}>
                            {variant.color || "Standard"}
                        </p>

                        {isSelected && (
                            <p className="mt-2 text-[8px] tracking-wider text-[#c9a96e]">
                                SELECTED
                            </p>
                        )}
                    </div>
                </button>
            );
        })}

    </div>
</div>

                            

                            <p className="mt-5 text-center text-[9px] tracking-[2px] text-[#77766f]">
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

                            {/* SELECTED VARIANT NAME */}
                            {selectedVariant && (
                                <p className="mt-4 text-xs text-[#c9a96e]">
                                    Selected: {selectedVariant.color || "Standard"}
                                    {selectedVariant.design && ` · ${selectedVariant.design}`}
                                </p>
                            )}

                            {/* PRICE */}
                            <div className="mt-5 border-y border-[#292a27] py-5">

                                <div className="flex flex-wrap items-center gap-3">

                                    <p className="text-2xl font-medium text-[#c9a96e]">
                                        ₹{currentPrice.toLocaleString("en-IN")}
                                    </p>

                                    {currentMrp > currentPrice && (
                                        <p className="text-sm text-[#898982] line-through">
                                            ₹{currentMrp.toLocaleString("en-IN")}
                                        </p>
                                    )}

                                    {currentDiscount > 0 && (
                                        <span className="text-xs text-green-400">
                                            {currentDiscount}% OFF
                                        </span>
                                    )}

                                </div>

                                <p className="mt-2 text-[10px] text-[#898982]">
                                    Inclusive of applicable taxes
                                </p>

                            </div>

                            {/* DESCRIPTION */}
                            <div className="mt-6">

                                <h3 className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e]">
                                    PRODUCT DESCRIPTION
                                </h3>

                                <p className="mt-3 whitespace-pre-line text-[13px] leading-7 text-[#aaa9a2]">
                                    {product.description ||
                                        "Discover this exclusive product from the NOVA collection."}
                                </p>

                            </div>

                            {/* STOCK */}
                            <div className="mt-6 flex items-center gap-2">

                                {stock > 0 ? (

                                    <>
                                        <CheckCircle
                                            size={15}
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

                                <div className="mt-6">

                                    <p className="mb-2 text-[9px] tracking-[2px] text-[#898982]">
                                        QUANTITY
                                    </p>

                                    <div className="flex w-fit items-center border border-[#353630]">

                                        <button
                                            type="button"
                                            onClick={decreaseQuantity}
                                            disabled={quantity <= 1}
                                            className="p-3 text-[#c9a96e] hover:bg-[#292a27] disabled:opacity-30"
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
                                            className="p-3 text-[#c9a96e] hover:bg-[#292a27] disabled:opacity-30"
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
                                className="mt-7 flex w-full max-w-[360px] items-center justify-center gap-2 bg-[#c9a96e] px-5 py-4 text-[10px] font-semibold tracking-[2px] text-[#101113] transition hover:bg-[#e0c18c] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ShoppingBag size={15} />
                                ADD TO CART
                            </button>

                            {/* CONTINUE SHOPPING */}
                            <Link
                                to="/products"
                                className="mt-3 flex w-full max-w-[360px] items-center justify-center gap-2 border border-[#353630] px-5 py-4 text-[9px] tracking-[2px] text-[#aaa9a2] transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                            >
                                <ArrowLeft size={14} />
                                CONTINUE SHOPPING
                            </Link>

                            {/* PRODUCT INFORMATION */}
                            <div className="mt-8 max-w-[360px] border-t border-[#292a27] pt-5">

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

                                {selectedVariant && (
                                    <div className="mt-3 flex justify-between text-[11px]">
                                        <span className="text-[#898982]">
                                            SKU
                                        </span>
                                        <span>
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
            <footer className="border-t border-[#292a27] bg-[#0c0d0d] px-6 pt-16 sm:px-10 lg:px-[10%]">

                <div className="grid gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-4">

                    <div>
                        <Link to="/" className="font-serif text-4xl tracking-[3px]">
                            NOVA<span className="text-[#c9a96e]">.</span>
                        </Link>

                        <p className="mt-6 max-w-xs text-xs leading-7 text-[#85847d]">
                            Discover more. Experience better.
                            <br />
                            Your destination for a better shopping experience.
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            EXPLORE
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">
                            <Link to="/" className="hover:text-[#c9a96e]">Home</Link>
                            <Link to="/products" className="hover:text-[#c9a96e]">Products</Link>
                            <Link to="/categories" className="hover:text-[#c9a96e]">Categories</Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            QUICK LINKS
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">
                            <Link to="/products" className="hover:text-[#c9a96e]">New Arrivals</Link>
                            <Link to="/products" className="hover:text-[#c9a96e]">Collections</Link>
                            <Link to="/categories" className="hover:text-[#c9a96e]">Browse Categories</Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-6 text-[10px] font-bold tracking-[3px] text-[#c9a96e]">
                            GET IN TOUCH
                        </h3>

                        <div className="flex flex-col gap-4 text-xs text-[#aaa9a2]">
                            <a href="mailto:support@nova.com" className="hover:text-[#c9a96e]">
                                Email Us
                            </a>

                            <a
                                href="https://www.instagram.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="hover:text-[#c9a96e]"
                            >
                                Instagram ↗
                            </a>
                        </div>
                    </div>

                </div>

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
                        className="text-[10px] tracking-[2px] text-[#c9a96e] hover:text-white"
                    >
                        BACK TO TOP ↑
                    </button>

                </div>

            </footer>

        </div>
    );
}

export default ProductDetails;


import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Heart,
    ShoppingBag,
    ArrowRight,
    LoaderCircle,
} from "lucide-react";

import Navbar from "../components/Navbar";
import {
    getWishlist,
    removeFromWishlist,
} from "../../../services/wishlistService";
import { addToCart } from "../../../services/cartService";

const API_URL = (
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
)
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");

// Get product image
const getProductImage = (product) => {
    const images = product?.images || [];

    const selectedImage =
        images.find((image) => image.is_primary) ||
        images[0];

    const imagePath =
        selectedImage?.image_url ||
        selectedImage?.image ||
        product?.image_url ||
        product?.image;

    if (!imagePath) return null;

    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    if (imagePath.startsWith("/storage/")) {
        return `${API_URL}${imagePath}`;
    }

    return `${API_URL}/storage/${imagePath.replace(/^\/+/, "")}`;
};

// Check whether product is inactive
const isProductInactive = (product) => {
    return !(
        product?.status === true ||
        product?.status === 1 ||
        product?.status === "1"
    );
};

function Wishlist() {
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);
    const [error, setError] = useState("");
    const navigate = useNavigate();

const [addingProductId, setAddingProductId] = useState(null);
const [addedProductId, setAddedProductId] = useState(null);

    // Fetch wishlist
    const fetchWishlist = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getWishlist();

            setWishlistItems(response?.data?.data || []);
        } catch (err) {
            console.error("Wishlist fetch error:", err);

            setError(
                err?.response?.data?.message ||
                    "Unable to load your wishlist. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    // Remove product from wishlist
    const handleRemove = async (wishlistId) => {
        try {
            setRemovingId(wishlistId);

            await removeFromWishlist(wishlistId);

            setWishlistItems((previousItems) =>
                previousItems.filter(
                    (item) => item.id !== wishlistId
                )
            );
        } catch (err) {
            console.error("Remove wishlist error:", err);

            setError(
                err?.response?.data?.message ||
                    "Unable to remove this product. Please try again."
            );
        } finally {
            setRemovingId(null);
        }
    };

       const handleAddToCart = async (product) => {
    try {
        setAddingProductId(product.id);
        setError("");
        setAddedProductId(null);

        await addToCart({
            product_id: product.id,
            quantity: 1,
        });

        setAddedProductId(product.id);
    } catch (err) {
        console.error("Add to cart error:", err);

        if (err?.response?.status === 401) {
            navigate("/login");
            return;
        }

        setError(
            err?.response?.data?.message ||
                "Unable to add product to cart. Please try again."
        );
    } finally {
        setAddingProductId(null);
    }
};

    return (
        <div className="min-h-screen bg-[#f8f7f4] text-[#24231f]">

            <Navbar />

            <main className="mx-auto min-h-[70vh] max-w-[1400px] px-5 pb-20 pt-32 sm:px-8 lg:px-12">

                {/* PAGE HEADER */}
                <div className="mb-10 border-b border-[#e8e3d9] pb-6">

                    <div className="mb-2 flex items-center gap-3">

                        <Heart
                            size={23}
                            strokeWidth={1.5}
                            className="text-[#b99b68]"
                        />

                        <span className="text-[11px] font-semibold uppercase tracking-[3px] text-[#a88b5b]">
                            Your Collection
                        </span>

                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-3">

                        <div>

                            <h1 className="font-serif text-4xl text-[#24231f] sm:text-5xl">
                                My Wishlist
                            </h1>

                            <p className="mt-3 text-sm text-[#77736a]">
                                Your favourite pieces, all in one place.
                            </p>

                        </div>

                        {!loading && (
                            <p className="text-sm text-[#77736a]">
                                {wishlistItems.length}{" "}
                                {wishlistItems.length === 1
                                    ? "Item"
                                    : "Items"}
                            </p>
                        )}

                    </div>

                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="mb-6 rounded-sm border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* LOADING */}
                {loading ? (

                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-[#b99b68]"
                        />

                        <p className="text-sm text-[#77736a]">
                            Loading your wishlist...
                        </p>

                    </div>

                ) : wishlistItems.length === 0 ? (

                    /* EMPTY WISHLIST */
                    <div className="flex min-h-[380px] flex-col items-center justify-center text-center">

                        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#eeeae2]">

                            <Heart
                                size={34}
                                strokeWidth={1.2}
                                className="text-[#b99b68]"
                            />

                        </div>

                        <h2 className="font-serif text-3xl text-[#24231f]">
                            Your wishlist is empty
                        </h2>

                        <p className="mt-3 max-w-md text-sm leading-6 text-[#77736a]">
                            Save the products you love and come back to
                            them whenever you like.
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

                    /* WISHLIST PRODUCTS */
                    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {wishlistItems.map((item) => {

                            const product = item.product;

                            if (!product) return null;

                            const image = getProductImage(product);

                            const isInactive =
                                isProductInactive(product);

                            const hasVariants =
                                 Array.isArray(product.variants) &&
                                  product.variants.length > 0;    

                            const price = Number(product.price || 0);
                            const mrp = Number(product.mrp || 0);
                            const discount = Number(
                                product.discount || 0
                            );

                            return (
                                <div
                                    key={item.id}
                                    className="group min-w-0"
                                >

                                    {/* PRODUCT IMAGE */}
                                    <div className="relative aspect-[3/4] overflow-hidden bg-[#eeece7]">

                                        <Link
                                            to={`/products/${product.id}`}
                                            className="block h-full w-full"
                                        >

                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className={`h-full w-full object-cover transition duration-700 ${
                                                        isInactive
                                                            ? "opacity-40 grayscale-[20%]"
                                                            : "group-hover:scale-105"
                                                    }`}
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-sm text-[#99948a]">
                                                    No Image Available
                                                </div>
                                            )}

                                        </Link>

                                        
{/* INACTIVE PRODUCT LABEL */}
{isInactive && (
    <div className="absolute bottom-3 left-3 z-10">
        <span className="inline-flex items-center border border-[#d6c9b3] bg-[#f8f7f4]/95 px-3 py-1.5 text-[8px] font-medium uppercase tracking-[1.5px] text-[#766b5b] shadow-sm">
            Unavailable
        </span>
    </div>
)}


                                        {/* DISCOUNT */}
                                        {discount > 0 && (
                                            <span className="absolute left-3 top-3 z-20 bg-[#b99b68] px-3 py-1 text-[10px] font-semibold tracking-wide text-white">
                                                {discount}% OFF
                                            </span>
                                        )}

                                        {/* REMOVE FROM WISHLIST */}
                                        <button
                                            type="button"
                                            onClick={() => handleRemove(item.id)}
                                            disabled={removingId === item.id}
                                            aria-label="Remove from wishlist"
                                            className="absolute right-3 top-3 z-30 flex items-center justify-center text-red-500 transition duration-300 hover:scale-110 disabled:opacity-50"
                                        >

                                            {removingId === item.id ? (
                                                <LoaderCircle
                                                    size={24}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Heart
                                                    size={24}
                                                    strokeWidth={2}
                                                    fill="currentColor"
                                                />
                                            )}

                                        </button>

                                    </div>

                                    {/* PRODUCT DETAILS */}
                                    <div
                                        className={`pt-4 ${
                                            isInactive
                                                ? "opacity-60"
                                                : ""
                                        }`}
                                    >

                                        {product.brand?.name && (
                                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[2px] text-[#a88b5b]">
                                                {product.brand.name}
                                            </p>
                                        )}

                                        <Link
                                            to={`/products/${product.id}`}
                                            className="line-clamp-1 font-serif text-lg text-[#24231f] transition hover:text-[#a88b5b]"
                                        >
                                            {product.name}
                                        </Link>

                                        {/* PRICE */}
                                        <div className="mt-2 flex flex-wrap items-center gap-2">

                                            <span className="text-sm font-semibold text-[#24231f]">
                                                ₹
                                                {price.toLocaleString("en-IN")}
                                            </span>

                                            {mrp > price && (
                                                <span className="text-xs text-[#99948a] line-through">
                                                    ₹
                                                    {mrp.toLocaleString("en-IN")}
                                                </span>
                                            )}

                                        </div>

                                        {/* CART / PRODUCT OPTIONS BUTTON */}

{isInactive ? (
    <button
        type="button"
        disabled
        className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 border border-[#d6d1c7] bg-[#eeece7] py-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#99948a]"
    >
        UNAVAILABLE
    </button>
) : hasVariants ? (
    <Link
        to={`/products/${product.id}`}
        className="mt-5 flex w-full items-center justify-center gap-2 border border-[#c9a96e] py-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#5b4b31] transition duration-300 hover:bg-[#c9a96e] hover:text-white"
    >
        CHOOSE OPTIONS
        <ArrowRight size={15} />
    </Link>
) : (
    <button
        type="button"
        onClick={() => handleAddToCart(product)}
        disabled={addingProductId === product.id}
        className="mt-5 flex w-full items-center justify-center gap-2 border border-[#c9a96e] py-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#5b4b31] transition duration-300 hover:bg-[#c9a96e] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
    >
        {addingProductId === product.id ? (
            <>
                <LoaderCircle size={15} className="animate-spin" />
                ADDING...
            </>
        ) : addedProductId === product.id ? (
            <>
                <ShoppingBag size={15} />
                ADDED TO CART
            </>
        ) : (
            <>
                <ShoppingBag size={15} />
                ADD TO CART
            </>
        )}
    </button>
)}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                )}

            </main>

        </div>
    );
}

export default Wishlist;

import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

function ProductCard({ product }) {
     console.log("PRODUCT CARD COMPONENT RUNNING:", product);
    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    const getImageUrl = (item) => {
        const image = item?.image_url || item?.image || item?.thumbnail;

        if (!image) return null;

        if (image.startsWith("http")) return image;

        const cleanPath = image.replace(/^\/+/, "");

        if (cleanPath.startsWith("storage/")) {
            return `${BASE_URL}/${cleanPath}`;
        }

        return `${BASE_URL}/storage/${cleanPath}`;
    };

    const imageUrl =
        getImageUrl(product.images?.[0]) ||
        getImageUrl(product);

    console.log("FINAL IMAGE URL:", imageUrl);

    return (
        <article className="group min-w-0">

            {/* PRODUCT IMAGE */}
            <Link
                to={`/products/${product.id}`}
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
            </Link>

            {/* PRODUCT INFORMATION */}
            <div className="pt-3">

                <Link
                    to={`/products/${product.id}`}
                    className="block truncate font-serif text-sm text-[#f4f1e9] transition hover:text-[#c9a96e] sm:text-base"
                >
                    {product.name}
                </Link>

                <p className="mt-1.5 line-clamp-2 min-h-[32px] text-[10px] leading-4 text-[#898982] sm:text-xs">
                    {product.description ||
                        "Discover this exclusive NOVA collection product."}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#292a27] pt-3">

                    <span className="text-sm font-medium text-[#c9a96e]">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </span>

                    <button
                        type="button"
                        disabled
                        title="Cart functionality coming soon"
                        className="flex items-center gap-1 text-[9px] tracking-[1px] text-[#c9a96e] opacity-60"
                    >
                        <ShoppingBag size={13} />
                        <span className="hidden sm:inline">
                            ADD TO CART
                        </span>
                    </button>

                </div>
            </div>
        </article>
    );
}

export default ProductCard;

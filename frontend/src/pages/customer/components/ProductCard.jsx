
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowUpRight } from "lucide-react";

function ProductCard({ product }) {
    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    const getImageUrl = (item) => {
        const image =
            item?.image_url ||
            item?.image ||
            item?.thumbnail;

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

    return (
        <article className="group min-w-0">

            {/* PRODUCT IMAGE */}
            <Link
                to={`/products/${product.id}`}
                className="relative block aspect-[3/4] overflow-hidden bg-[#eeece6]"
            >
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        onError={(event) => {
                            event.currentTarget.style.display = "none";
                        }}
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

                {/* PRODUCT LABEL */}
                <span className="absolute left-3 top-3 bg-[#f8f7f4]/90 px-3 py-1.5 text-[8px] font-semibold tracking-[0.2em] text-[#a88952]">
                    NOVA
                </span>

                {/* HOVER OVERLAY */}
                <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />

                {/* VIEW PRODUCT */}
                <div className="absolute bottom-3 left-3 right-3 flex translate-y-3 items-center justify-center gap-2 bg-[#171713]/90 py-3 text-[9px] font-semibold tracking-[0.2em] text-[#d5b982] opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    VIEW PRODUCT
                    <ArrowUpRight size={13} />
                </div>
            </Link>

            {/* PRODUCT INFORMATION */}
            <div className="pt-4">

                <Link
                    to={`/products/${product.id}`}
                    className="block truncate font-serif text-base text-[#24231f] transition hover:text-[#a88952] sm:text-lg"
                >
                    {product.name}
                </Link>

                <p className="mt-1.5 line-clamp-2 min-h-[32px] text-[10px] leading-5 text-[#858179] sm:text-xs">
                    {product.description ||
                        "Discover this exclusive NOVA collection product."}
                </p>

                {/* PRICE AND CART */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e7e4dc] pt-3">

                    <span className="text-sm font-medium text-[#24231f]">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </span>

                    <button
                        type="button"
                        disabled
                        title="Cart functionality coming soon"
                        className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.12em] text-[#a88952] opacity-60"
                    >
                        <ShoppingBag size={14} strokeWidth={1.5} />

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

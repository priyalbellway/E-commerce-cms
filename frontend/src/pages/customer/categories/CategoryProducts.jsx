
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Package } from "lucide-react";



import Navbar from "../components/Navbar";

import {
    getCategoryById,
} from "../../../services/categoryService";

import {
    getProducts,
} from "../../../services/productService";

function CategoryProducts() {
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    // Always open Category Products page from the top
    useEffect(() => {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
    });
}, []);
    const [error, setError] = useState("");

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
        const fetchCategoryProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const [categoryResponse, productsResponse] =
                    await Promise.all([
                        getCategoryById(id),
                        getProducts()
                    ]);

                const categoryData =
                    categoryResponse?.data || categoryResponse;

                const allProducts =
                    productsResponse?.data || productsResponse;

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
                setError("Unable to load products. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryProducts();
    }, [id]);

    return (
        <div className="min-h-screen bg-[#101113] font-sans text-[#f4f1e9]">

            <Navbar />

            <main className="mx-auto min-h-[75vh] w-full max-w-[1450px] px-5 pb-20 pt-24 sm:px-8 lg:px-12 lg:pt-28">

                {/* BACK TO CATEGORIES */}
                <Link
                    to="/categories"
                    className="mb-8 inline-flex items-center gap-2 text-xs tracking-[1px] text-[#aaa9a2] transition hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={15} />
                    BACK TO COLLECTIONS
                </Link>

                {/* LOADING */}
                {loading ? (

                    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 xl:grid-cols-5">

                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="aspect-[3/4] animate-pulse bg-[#191a19]"
                            />
                        ))}

                    </div>

                ) : error ? (

                    <div className="py-24 text-center">
                        <p className="text-sm text-red-400">
                            {error}
                        </p>
                    </div>

                ) : products.length === 0 ? (

                    <div className="py-24 text-center">

                        <Package
                            size={38}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <h2 className="mt-5 font-serif text-2xl">
                            No Products Found
                        </h2>

                        <p className="mt-3 text-xs text-[#898982]">
                            Products from this collection will appear here soon.
                        </p>

                    </div>

                ) : (

                    /* DIRECT PRODUCT GRID */
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">

                        {products.map((product) => {

                            const parentImages = product.images || [];

const variantImages = (product.variants || []).flatMap(
    (variant) => variant.images || []
);

const sortedImages = [
    ...parentImages,
    ...variantImages,
].sort((a, b) => {
    if (a.is_primary && !b.is_primary) return -1;
    if (!a.is_primary && b.is_primary) return 1;
    return (a.sort_order || 0) - (b.sort_order || 0);
});

const imageUrl = getImageUrl(
    sortedImages[0] ||
    product.image_url ||
    product.image
);

                            return (
                                <Link
                                    key={product.id}
                                    to={`/products/${product.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block min-w-0"
                                >

                                    {/* PRODUCT IMAGE */}
                                    <div className="relative aspect-[3/4] overflow-hidden border border-[#292a27] bg-[#191a19]">

                                        {imageUrl ? (

                                            <img
                                                src={imageUrl}
                                                alt={product.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                            />

                                        ) : (

                                            <div className="flex h-full items-center justify-center">
                                                <ShoppingBag
                                                    size={35}
                                                    className="text-[#c9a96e]"
                                                />
                                            </div>

                                        )}

                                        {/* HOVER OVERLAY */}
                                        <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />

                                        {/* VIEW PRODUCT */}
                                        <div className="absolute bottom-3 left-3 right-3 translate-y-3 bg-[#101113]/90 py-3 text-center text-[9px] tracking-[2px] text-[#c9a96e] opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                                            VIEW PRODUCT
                                        </div>

                                    </div>

                                    {/* PRODUCT INFORMATION */}
                                    <div className="pt-3">

                                        <h3 className="truncate font-serif text-base text-[#f4f1e9] sm:text-lg">
                                            {product.name}
                                        </h3>

                                        <div className="mt-2 flex items-center justify-between gap-2">

                                            <p className="text-sm text-[#c9a96e]">
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </p>

                                            <span className="text-[9px] tracking-[1px] text-[#898982]">
                                                {Number(product.stock) > 0
                                                    ? "IN STOCK"
                                                    : "OUT OF STOCK"}
                                            </span>

                                        </div>

                                    </div>

                                </Link>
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

export default CategoryProducts;

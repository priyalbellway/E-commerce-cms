
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Layers3 } from "lucide-react";

import Navbar from "../components/Navbar";
import { getCategories } from "../../../services/categoryService";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Always open Categories page from the top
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

    // Get category image URL
    const getImageUrl = (category) => {
        const image = category?.image_url || category?.image;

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

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getCategories();
                const categoryData = response?.data || response;

                setCategories(
                    Array.isArray(categoryData) ? categoryData : []
                );

            } catch (err) {
                console.error("Categories Error:", err);
                setError("Unable to load categories. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    // Dynamic grid based on category count
    const getGridClass = () => {
        const count = categories.length;

        if (count <= 2) {
            return "grid-cols-2 max-w-[1000px] mx-auto";
        }

        if (count <= 4) {
            return "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
        }

        if (count <= 8) {
            return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
        }

        if (count <= 15) {
            return "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";
        }

        return "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";
    };

    // Dynamic image size
    const getImageRatio = () => {
        const count = categories.length;

        if (count <= 2) return "aspect-[4/4.5]";
        if (count <= 4) return "aspect-[4/5]";
        if (count <= 8) return "aspect-[4/4.5]";

        return "aspect-[4/4.2]";
    };

    return (
        <div className="min-h-screen bg-[#f8f7f4] font-sans text-[#24231f]">

            <Navbar />

            <main className="relative z-0 mx-auto w-full max-w-[1440px] px-5 pb-16 pt-24 sm:px-10 sm:pt-28 lg:px-16 lg:pt-32 xl:px-20">

                {/* LOADING */}
                {loading ? (

                    <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="aspect-[4/5] animate-pulse bg-[#eeece6]"
                            />
                        ))}
                    </div>

                ) : error ? (

                    <div className="py-24 text-center">

                        <p className="text-sm text-red-500">
                            {error}
                        </p>

                    </div>

                ) : categories.length === 0 ? (

                    <div className="py-24 text-center">

                        <Layers3
                            size={35}
                            strokeWidth={1.3}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <h2 className="mt-5 font-serif text-2xl text-[#24231f]">
                            No Categories Found
                        </h2>

                        <p className="mt-3 text-xs text-[#99958b]">
                            New collections will appear here soon.
                        </p>

                    </div>

                ) : (

                    /* CATEGORY GRID */
                    <div
                        className={`grid ${getGridClass()} gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:gap-x-6`}
                    >

                        {categories.map((category, index) => {
                            const imageUrl = getImageUrl(category);

                            return (
                                <Link
                                    key={category.id}
                                    to={`/categories/${category.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block min-w-0"
                                >

                                    {/* CATEGORY IMAGE */}
                                    <div
                                        className={`relative ${getImageRatio()} overflow-hidden bg-[#eeece6]`}
                                    >

                                        {imageUrl ? (

                                            <img
                                                src={imageUrl}
                                                alt={category.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                            />

                                        ) : (

                                            <div className="flex h-full items-center justify-center">
                                                <Layers3
                                                    size={35}
                                                    strokeWidth={1.2}
                                                    className="text-[#c9a96e]"
                                                />
                                            </div>

                                        )}

                                        {/* SOFT IMAGE OVERLAY */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/5 transition duration-500 group-hover:from-black/75" />

                                        {/* COLLECTION NUMBER */}
                                        <span className="absolute left-3 top-3 bg-[#f8f7f4]/90 px-2.5 py-1.5 text-[8px] font-semibold tracking-[1.8px] text-[#a88b5b] sm:left-4 sm:top-4">
                                            COLLECTION {String(index + 1).padStart(2, "0")}
                                        </span>

                                        {/* CATEGORY NAME */}
                                        <div className="absolute bottom-4 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-5 sm:left-4 sm:right-4">

                                            <span className="min-w-0 truncate font-serif text-lg text-white sm:text-xl lg:text-2xl">
                                                {category.name}
                                            </span>

                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/60 text-white transition duration-300 group-hover:border-[#c9a96e] group-hover:bg-[#c9a96e] group-hover:text-white">
                                                <ArrowUpRight size={15} strokeWidth={1.6} />
                                            </span>

                                        </div>

                                    </div>

                                    {/* CATEGORY INFORMATION */}
                                    <div className="flex items-start justify-between gap-3 border-b border-[#e5e1d8] py-3">

                                        <p className="min-w-0 text-[10px] leading-5 text-[#858176] sm:text-[11px]">
                                            {category.description || "Explore Collection"}
                                        </p>

                                        <span className="shrink-0 text-[9px] font-medium tracking-wider text-[#a88b5b] transition group-hover:text-[#24231f]">
                                            EXPLORE
                                        </span>

                                    </div>

                                </Link>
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
                                <Link
                                    to="/"
                                    className="transition hover:text-[#d5b982]"
                                >
                                    Home
                                </Link>

                                <Link
                                    to="/products"
                                    className="transition hover:text-[#d5b982]"
                                >
                                    Products
                                </Link>

                                <Link
                                    to="/categories"
                                    className="transition hover:text-[#d5b982]"
                                >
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
                                <Link
                                    to="/products"
                                    className="transition hover:text-[#d5b982]"
                                >
                                    Trending Now
                                </Link>

                                <Link
                                    to="/categories"
                                    className="transition hover:text-[#d5b982]"
                                >
                                    Shop by Category
                                </Link>

                                <Link
                                    to="/products"
                                    className="transition hover:text-[#d5b982]"
                                >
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

export default Categories;

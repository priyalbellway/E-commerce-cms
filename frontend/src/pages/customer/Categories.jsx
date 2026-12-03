
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Layers3 } from "lucide-react";

import Navbar from "../../components/Navbar";
import { getCategories } from "../../services/categoryService";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    // Always open Categories page from the top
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
        <div className="min-h-screen bg-[#101113] font-sans text-[#f4f1e9]">

            <Navbar />

            <main className="relative z-0 mx-auto w-full max-w-[1450px] px-5 pb-16 pt-20 sm:px-8 sm:pt-24 lg:px-12 lg:pt-28">

                {/* LOADING */}
                {loading ? (

                    <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="aspect-[4/5] animate-pulse bg-[#191a19]"
                            />
                        ))}
                    </div>

                ) : error ? (

                    <div className="py-24 text-center">
                        <p className="text-sm text-red-400">
                            {error}
                        </p>
                    </div>

                ) : categories.length === 0 ? (

                    <div className="py-24 text-center">
                        <Layers3
                            size={35}
                            className="mx-auto text-[#c9a96e]"
                        />

                        <h2 className="mt-4 font-serif text-2xl">
                            No Categories Found
                        </h2>

                        <p className="mt-2 text-xs text-[#898982]">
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
                                        className={`relative ${getImageRatio()} overflow-hidden border border-[#292a27] bg-[#191a19]`}
                                    >

                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={category.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <Layers3
                                                    size={35}
                                                    className="text-[#c9a96e]"
                                                />
                                            </div>
                                        )}

                                        {/* IMAGE OVERLAY */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

                                        {/* COLLECTION NUMBER */}
                                        <span className="absolute left-3 top-3 bg-[#101113]/80 px-2.5 py-1.5 text-[8px] tracking-[2px] text-[#c9a96e]">
                                            COLLECTION {String(index + 1).padStart(2, "0")}
                                        </span>

                                        {/* CATEGORY NAME */}
                                        <div className="absolute bottom-4 left-3 right-3 flex items-end justify-between gap-2 sm:left-4 sm:right-4">

                                            <span className="min-w-0 truncate font-serif text-lg text-white sm:text-xl">
                                                {category.name}
                                            </span>

                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/40 text-white transition group-hover:border-[#c9a96e] group-hover:bg-[#c9a96e] group-hover:text-[#101113]">
                                                <ArrowUpRight size={15} />
                                            </span>

                                        </div>

                                    </div>

                                    {/* CATEGORY INFORMATION */}
                                    <div className="flex items-center gap-2 pt-3">
                                        <p className="truncate text-[10px] tracking-[1px] text-[#aaa9a2]">
                                            {category.description || "Explore Collection"}
                                        </p>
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

export default Categories;


import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    ShoppingBag,
    Sparkles,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getActiveBrands } from "../../../services/brandService";

// --------------------------------------------------
// HERO SLIDES
// Independent from products, categories and brands.
// Later these can be managed from Site Content.
// --------------------------------------------------

const heroSlides = [
    {
        eyebrow: "THE NOVA EDIT · 01",
        title: "Elegance in",
        highlight: "Every Detail.",
        description:
            "Discover thoughtfully curated styles made to bring elegance to your everyday wardrobe.",
        button: "Explore Collection",
        link: "/products",
        image:
            "https://www.maxmara.cn/mediaObject/maxmara/Skyla/SS23-campaign/Max-Mara-Campaign-001/original/Max-Mara-Campaign-001.jpg",
        position: "center 35%",
    },
    {
        eyebrow: "TIMELESS STYLE · 02",
        title: "A New Way",
        highlight: "To Express.",
        description:
            "Find pieces that reflect your personality. Explore collections selected for modern living.",
        button: "Discover More",
        link: "/products",
        image:
            "https://www.burberryplc.com/news/communities/2021/burberry-s-cultural-advisory-council-embarks-on-new-term/_jcr_content/root/responsivegrid/banner/image.coreimg.jpeg/1685983308604/landscape-2020-festive-campaign-hero-rgb-cropped-14.jpeg",
        position: "center 35%",
    },
    {
        eyebrow: "THE ART OF DRESSING · 03",
        title: "Make Every",
        highlight: "Moment Yours.",
        description:
            "Explore a world of refined looks, beautiful details and collections worth discovering.",
        button: "Shop Now",
        link: "/products",
        image: "https://ports1961.com/cdn/shop/files/test5.jpg?v=1736441118",
        position: "center 40%",
    },
];

// --------------------------------------------------
// SECTION HEADING
// --------------------------------------------------

function SectionHeading({
    eyebrow,
    title,
    description,
    link,
    linkText,
}) {
    return (
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a88b5b]">
                    {eyebrow}
                </p>

                <h2 className="font-serif text-3xl font-medium tracking-tight text-[#24231f] sm:text-4xl lg:text-[42px]">
                    {title}
                </h2>

                {description && (
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#77736b]">
                        {description}
                    </p>
                )}
            </div>

            {link && (
                <Link
                    to={link}
                    className="group inline-flex w-fit items-center gap-2 border-b border-[#b49a70] pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4b453b] transition hover:text-[#a88b5b]"
                >
                    {linkText || "View All"}

                    <ArrowUpRight
                        size={15}
                        className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                </Link>
            )}
        </div>
    );
}

// --------------------------------------------------
// HOME COMPONENT
// --------------------------------------------------

function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);

    const [loading, setLoading] = useState(true);
    const [productError, setProductError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    // Independent hero slider
    const [heroIndex, setHeroIndex] = useState(0);
    const [isHeroPaused, setIsHeroPaused] = useState(false);

    // Dynamic brand slider
    const [currentBrandIndex, setCurrentBrandIndex] = useState(0);

    // Horizontal sliders
    const categorySliderRef = useRef(null);
    const productSliderRef = useRef(null);

    const [isCategoryPaused, setIsCategoryPaused] = useState(false);
    const [isProductPaused, setIsProductPaused] = useState(false);

    // --------------------------------------------------
    // API URLS
    // --------------------------------------------------

    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // --------------------------------------------------
    // IMAGE HELPERS
    // --------------------------------------------------

    const getImageValue = (item) => {
        if (!item) return null;

        const image =
            item.image_url ||
            item.image ||
            item.thumbnail ||
            item.product_image ||
            item.image_path ||
            item.images?.[0];

        if (!image) return null;

        if (typeof image === "object") {
            return (
                image.image_url ||
                image.url ||
                image.path ||
                image.image ||
                null
            );
        }

        return image;
    };

    const getImageUrl = (image) => {
        if (!image || typeof image !== "string") return null;

        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        const cleanPath = image.replace(/^\/+/, "");

        if (cleanPath.startsWith("storage/")) {
            return `${BASE_URL}/${cleanPath}`;
        }

        return `${BASE_URL}/storage/${cleanPath}`;
    };

    const getItemImage = (item) => {
        return getImageUrl(getImageValue(item));
    };

    const getRecords = (response) => {
        if (Array.isArray(response)) return response;

        if (Array.isArray(response?.data)) {
            return response.data;
        }

        if (Array.isArray(response?.data?.data)) {
            return response.data.data;
        }

        return [];
    };

    const formatPrice = (value) => {
        if (value === null || value === undefined || value === "") {
            return null;
        }

        const number = Number(value);

        if (Number.isNaN(number)) return value;

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(number);
    };

    const getProductPrice = (product) => {
        return (
            product?.price ??
            product?.selling_price ??
            product?.mrp ??
            null
        );
    };

    const getProductMrp = (product) => {
        return product?.mrp ?? product?.original_price ?? null;
    };

    // --------------------------------------------------
    // FETCH PRODUCTS, CATEGORIES AND BRANDS
    // --------------------------------------------------

    useEffect(() => {
        let isMounted = true;

        const fetchHomeData = async () => {
            setLoading(true);
            setProductError("");
            setCategoryError("");

            const [productResult, categoryResult, brandResult] =
                await Promise.allSettled([
                    getProducts(),
                    getCategories(),
                    getActiveBrands(),
                ]);

            if (!isMounted) return;

            if (productResult.status === "fulfilled") {
                setProducts(getRecords(productResult.value));
            } else {
                console.error(
                    "Product API Error:",
                    productResult.reason
                );
                setProductError("Unable to load products.");
            }

            if (categoryResult.status === "fulfilled") {
                setCategories(getRecords(categoryResult.value));
            } else {
                console.error(
                    "Category API Error:",
                    categoryResult.reason
                );
                setCategoryError("Unable to load categories.");
            }

            if (brandResult.status === "fulfilled") {
                setBrands(getRecords(brandResult.value));
            } else {
                console.error(
                    "Brand API Error:",
                    brandResult.reason
                );
            }

            setLoading(false);
        };

        fetchHomeData();

        return () => {
            isMounted = false;
        };
    }, []);

    // --------------------------------------------------
    // HERO AUTO SLIDER
    // --------------------------------------------------

    useEffect(() => {
        if (isHeroPaused || heroSlides.length <= 1) return;

        const interval = setInterval(() => {
            setHeroIndex((previous) =>
                (previous + 1) % heroSlides.length
            );
        }, 5500);

        return () => clearInterval(interval);
    }, [isHeroPaused]);

    const nextHero = () => {
        setHeroIndex((previous) =>
            (previous + 1) % heroSlides.length
        );
    };

    const previousHero = () => {
        setHeroIndex((previous) =>
            (previous - 1 + heroSlides.length) % heroSlides.length
        );
    };

    // --------------------------------------------------
    // DYNAMIC BRAND AUTO SLIDER
    // --------------------------------------------------

    useEffect(() => {
        if (brands.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentBrandIndex((previous) =>
                (previous + 1) % brands.length
            );
        }, 5000);

        return () => clearInterval(interval);
    }, [brands.length]);

    // Keep index valid if the brand list changes
    useEffect(() => {
        if (currentBrandIndex >= brands.length) {
            setCurrentBrandIndex(0);
        }
    }, [brands.length, currentBrandIndex]);

    const currentBrand = brands[currentBrandIndex];

    const currentBrandImage = currentBrand
        ? getImageUrl(
              currentBrand.banner_image_url ||
              currentBrand.banner_image
          )
        : null;

    // --------------------------------------------------
    // CATEGORY AUTO SCROLL
    // --------------------------------------------------

    useEffect(() => {
        const slider = categorySliderRef.current;

        if (
            !slider ||
            categories.length <= 1 ||
            loading ||
            isCategoryPaused
        ) {
            return;
        }

        const interval = setInterval(() => {
            const card = slider.querySelector(
                "[data-category-card]"
            );

            if (!card) return;

            const gap = 20;
            const amount = card.getBoundingClientRect().width + gap;
            const maxScroll = slider.scrollWidth - slider.clientWidth;

            if (maxScroll <= 0) return;

            if (slider.scrollLeft >= maxScroll - 10) {
                slider.scrollTo({
                    left: 0,
                    behavior: "smooth",
                });
            } else {
                slider.scrollBy({
                    left: amount,
                    behavior: "smooth",
                });
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [categories.length, loading, isCategoryPaused]);

    // --------------------------------------------------
    // PRODUCT AUTO SCROLL
    // --------------------------------------------------

    useEffect(() => {
        const slider = productSliderRef.current;

        if (
            !slider ||
            products.length <= 1 ||
            loading ||
            isProductPaused
        ) {
            return;
        }

        const interval = setInterval(() => {
            const card = slider.querySelector(
                "[data-product-card]"
            );

            if (!card) return;

            const gap = 20;
            const amount = card.getBoundingClientRect().width + gap;
            const maxScroll = slider.scrollWidth - slider.clientWidth;

            if (maxScroll <= 0) return;

            if (slider.scrollLeft >= maxScroll - 10) {
                slider.scrollTo({
                    left: 0,
                    behavior: "smooth",
                });
            } else {
                slider.scrollBy({
                    left: amount,
                    behavior: "smooth",
                });
            }
        }, 3200);

        return () => clearInterval(interval);
    }, [products.length, loading, isProductPaused]);

    // --------------------------------------------------
    // MANUAL SLIDER CONTROLS
    // --------------------------------------------------

    const scrollSlider = (ref, direction) => {
        if (!ref.current) return;

        const card = ref.current.querySelector(
            "[data-category-card], [data-product-card]"
        );

        const amount = card
            ? card.getBoundingClientRect().width + 20
            : 350;

        ref.current.scrollBy({
            left: direction === "next" ? amount : -amount,
            behavior: "smooth",
        });
    };

    // --------------------------------------------------
    // BENEFITS DATA
    // --------------------------------------------------

    const benefits = [
        {
            icon: <Sparkles size={20} />,
            title: "Curated Collections",
            text: "Thoughtfully selected styles",
        },
        {
            icon: <ShoppingBag size={20} />,
            title: "Easy Shopping",
            text: "A seamless shopping experience",
        },
        {
            icon: <ArrowUpRight size={20} />,
            title: "Discover More",
            text: "Find something made for you",
        },
    ];

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f8f7f4] font-sans text-[#24231f]">
            <Navbar />

            {/* =================================================
                1. HERO SLIDER
            ================================================= */}

            <section
                className="relative isolate overflow-hidden bg-[#24221e]"
                onMouseEnter={() => setIsHeroPaused(true)}
                onMouseLeave={() => setIsHeroPaused(false)}
            >
                <div className="relative h-[520px] sm:h-[610px] lg:h-[720px]">
                    {heroSlides.map((slide, index) => (
                        <div
                            key={index}
                            className={`absolute inset-0 transition-opacity duration-75 ${
                                index === heroIndex
                                    ? "z-[1] opacity-100"
                                    : "z-0 opacity-0"
                            }`}
                        >
                            <img
                                src={slide.image}
                                alt="NOVA fashion collection"
                                style={{
                                    objectPosition: slide.position,
                                }}
                                onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                }}
                                className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${
                                    index === heroIndex
                                        ? "scale-100"
                                        : "scale-110"
                                }`}
                            />

                            <div className="absolute inset-0 bg-gradient-to-r from-[#171713]/85 via-[#171713]/45 to-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
                        </div>
                    ))}

                    {/* HERO CONTENT */}

                    <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-center px-5 sm:px-10 lg:px-16 xl:px-20">
                        <div
                            key={heroIndex}
                            className="max-w-2xl animate-[heroReveal_0.8s_ease-out]"
                        >
                            <div className="mb-6 flex items-center gap-4">
                                <span className="h-px w-10 bg-[#d0b17d]" />

                                <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#e0c69b]">
                                    {heroSlides[heroIndex].eyebrow}
                                </p>
                            </div>

                            <h1 className="font-serif text-5xl font-normal leading-[1.08] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[82px]">
                                {heroSlides[heroIndex].title}
                                <br />
                                <span className="italic text-[#e0c69b]">
                                    {heroSlides[heroIndex].highlight}
                                </span>
                            </h1>

                            <p className="mt-6 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
                                {heroSlides[heroIndex].description}
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3 text-white">
                                <Link
                                    to={heroSlides[heroIndex].link}
                                    className="group inline-flex items-center gap-5 bg-[#e0c69b] px-7 py-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#211f1a] transition-all duration-300 hover:bg-black"
                                >
                                    {heroSlides[heroIndex].button}

                                    <ArrowUpRight
                                        size={16}
                                        className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                                    />
                                </Link>

                                {/* <Link
                                    to="/categories"
                                    className="inline-flex items-center gap-3 border border-white/50 px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition duration-300 hover:border-[#e0c69b] hover:bg-white/10"
                                >
                                    Browse Categories
                                </Link> */}
                            </div>
                        </div>
                    </div>

                    {/* HERO CONTROLS */}

                    <div className="absolute bottom-7 left-5 right-5 z-20 mx-auto flex max-w-[1440px] items-center justify-between sm:left-10 sm:right-10 lg:left-16 lg:right-16 xl:left-20 xl:right-20">
                        <div className="flex items-center gap-3">
                            {heroSlides.map((slide, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => setHeroIndex(index)}
                                    aria-label={`Show hero slide ${index + 1}`}
                                    className={`h-[3px] transition-all duration-500 ${
                                        heroIndex === index
                                            ? "w-12 bg-[#e0c69b]"
                                            : "w-5 bg-white/50 hover:bg-white"
                                    }`}
                                />
                            ))}

                            <span className="ml-2 text-[10px] tracking-[0.2em] text-white/70">
                                {String(heroIndex + 1).padStart(2, "0")}
                                {" / "}
                                {String(heroSlides.length).padStart(2, "0")}
                            </span>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={previousHero}
                                aria-label="Previous banner"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:border-[#e0c69b] hover:bg-[#e0c69b] hover:text-[#211f1a]"
                            >
                                <ArrowLeft size={17} />
                            </button>

                            <button
                                type="button"
                                onClick={nextHero}
                                aria-label="Next banner"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:border-[#e0c69b] hover:bg-[#e0c69b] hover:text-[#211f1a]"
                            >
                                <ArrowRight size={17} />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* =================================================
                2. BENEFITS BAR
            ================================================= */}

            <section className="border-b border-[#e9e5dd] bg-white">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 px-5 sm:grid-cols-3 sm:px-10 lg:px-16 xl:px-20">
                    {benefits.map((item, index) => (
                        <div
                            key={item.title}
                            className={`flex items-center gap-4 py-5 sm:justify-center sm:py-6 ${
                                index !== 2
                                    ? "border-b border-[#eeeae3] sm:border-b-0 sm:border-r"
                                    : ""
                            }`}
                        >
                            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#f5f0e7] text-[#a88b5b] transition duration-300 hover:rotate-12 hover:scale-110">
                                {item.icon}
                            </span>

                            <div>
                                <h3 className="text-xs font-semibold text-[#292720]">
                                    {item.title}
                                </h3>

                                <p className="mt-1 text-[11px] text-[#89847b]">
                                    {item.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* =================================================
                3. SHOP BY CATEGORY
            ================================================= */}

            <section className="py-12 sm:py-16 lg:py-[72px]">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-16 xl:px-20">
                    <SectionHeading
                        eyebrow="FIND YOUR STYLE"
                        title="Shop by Category"
                        description="Explore collections curated to match your style."
                        link="/categories"
                        linkText="View All Categories"
                    />

                    {loading ? (
                        <div className="flex gap-5 overflow-hidden">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-[300px] min-w-[220px] flex-1 animate-pulse bg-[#eae6de] sm:h-[360px]"
                                />
                            ))}
                        </div>
                    ) : categoryError ? (
                        <p className="py-8 text-center text-sm text-red-500">
                            {categoryError}
                        </p>
                    ) : categories.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#89847b]">
                            No categories available yet.
                        </p>
                    ) : (
                        <>
                            <div
                                ref={categorySliderRef}
                                onMouseEnter={() =>
                                    setIsCategoryPaused(true)
                                }
                                onMouseLeave={() =>
                                    setIsCategoryPaused(false)
                                }
                                onTouchStart={() =>
                                    setIsCategoryPaused(true)
                                }
                                onTouchEnd={() =>
                                    setIsCategoryPaused(false)
                                }
                                className="flex gap-5 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                style={{
                                    scrollSnapType: "x mandatory",
                                    WebkitOverflowScrolling: "touch",
                                }}
                            >
                                {categories.map((category) => {
                                    const imageUrl = getItemImage(category);

                                    return (
                                        <Link
                                            key={category.id}
                                            to={`/categories/${category.id}`}
                                            data-category-card
                                            className="group relative h-[300px] w-[225px] flex-none snap-start overflow-hidden bg-[#e9e3d9] sm:h-[360px] sm:w-[270px] lg:h-[390px] lg:w-[290px]"
                                        >
                                            {imageUrl && (
                                                <img
                                                    src={imageUrl}
                                                    alt={category.name}
                                                    loading="lazy"
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = "none";
                                                    }}
                                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                />
                                            )}

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition duration-500 group-hover:from-black/85" />

                                            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                                                <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#e0c69b]">
                                                    NOVA COLLECTION
                                                </p>

                                                <h3 className="mt-2 font-serif text-2xl text-white sm:text-3xl">
                                                    {category.name}
                                                </h3>

                                                <div className="mt-4 flex items-center justify-between border-t border-white/30 pt-3">
                                                    <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/85">
                                                        Explore Category
                                                    </span>

                                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 text-white transition duration-300 group-hover:border-[#e0c69b] group-hover:bg-[#e0c69b] group-hover:text-[#24231f]">
                                                        <ArrowUpRight size={16} />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                                <p className="text-[9px] uppercase tracking-[0.2em] text-[#999187]">
                                    {isCategoryPaused
                                        ? "Slider Paused"
                                        : "Explore Our Collections"}
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            scrollSlider(
                                                categorySliderRef,
                                                "previous"
                                            )
                                        }
                                        aria-label="Previous categories"
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d2c6] text-[#655d50] transition hover:border-[#a88b5b] hover:bg-[#a88b5b] hover:text-white"
                                    >
                                        <ArrowLeft size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            scrollSlider(
                                                categorySliderRef,
                                                "next"
                                            )
                                        }
                                        aria-label="Next categories"
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d2c6] text-[#655d50] transition hover:border-[#a88b5b] hover:bg-[#a88b5b] hover:text-white"
                                    >
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>

            {/* =================================================
                4. DYNAMIC BRAND SHOWCASE
                Existing brand API and banner fields maintained.
            ================================================= */}

            <section className="relative isolate overflow-hidden bg-[#171713]">
                <div className="relative min-h-[430px] sm:min-h-[510px] lg:min-h-[670px]">
                    {currentBrandImage && (
                        <img
                            key={currentBrand?.id}
                            src={currentBrandImage}
                            alt={currentBrand?.name || "NOVA brand"}
                            onError={(event) => {
                                event.currentTarget.style.display = "none";
                            }}
                            className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700"
                        />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-r from-[#11110f]/90 via-[#11110f]/60 to-[#11110f]/15" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11110f]/50 to-transparent" />

                    <div className="relative z-10 mx-auto flex min-h-[430px] max-w-[1440px] items-center px-5 py-16 sm:min-h-[510px] sm:px-10 lg:min-h-[550px] lg:px-16 xl:px-20">
                        {currentBrand ? (
                            <div
                                key={currentBrand.id}
                                className="max-w-3xl animate-[heroReveal_0.8s_ease-out]"
                            >
                                <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#d5b982]">
                                    NOVA BRAND EDIT
                                </p>

                                <p className="mb-3 text-xs uppercase tracking-[0.25em] text-white/70">
                                    {currentBrand.name}
                                </p>

                                <h2 className="font-serif text-4xl leading-[1.1] text-white sm:text-5xl lg:text-7xl">
                                    {currentBrand.banner_title ||
                                        currentBrand.name}
                                    <span className="text-[#d5b982]">.</span>
                                </h2>

                                {currentBrand.banner_description && (
                                    <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                                        {currentBrand.banner_description}
                                    </p>
                                )}

                                {/* <Link
                                    to="/products"
                                    className="group mt-7 text-white inline-flex items-center gap-4 border border-[#d5b982] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.18em]  transition duration-300 hover:bg-[#d5b982] hover:text-[#171713]"
                                >
                                    Explore Collection

                                    <ArrowUpRight
                                        size={16}
                                        className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                                    />
                                </Link> */}
                            </div>
                        ) : (
                            <div className="max-w-2xl">
                                <p className="text-[10px] uppercase tracking-[0.35em] text-[#d5b982]">
                                    DISCOVER NOVA
                                </p>

                                <h2 className="mt-5 font-serif text-4xl text-white sm:text-6xl lg:text-7xl">
                                    The Art of
                                    <br />
                                    <span className="italic text-[#d5b982]">
                                        Beautiful Style.
                                    </span>
                                </h2>

                                <p className="mt-5 max-w-lg text-sm leading-7 text-white/70">
                                    Discover carefully selected brands and
                                    collections.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* BRAND SLIDER CONTROLS */}

                    {brands.length > 1 && (
                        <>
                            <div className="absolute bottom-7 right-5 z-20 flex gap-2 sm:right-10 lg:right-16 xl:right-20">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentBrandIndex((previous) =>
                                            (previous - 1 + brands.length) %
                                            brands.length
                                        )
                                    }
                                    aria-label="Previous brand"
                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition hover:border-[#d5b982] hover:bg-[#d5b982] hover:text-[#171713]"
                                >
                                    <ArrowLeft size={16} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentBrandIndex((previous) =>
                                            (previous + 1) % brands.length
                                        )
                                    }
                                    aria-label="Next brand"
                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition hover:border-[#d5b982] hover:bg-[#d5b982] hover:text-[#171713]"
                                >
                                    <ArrowRight size={16} />
                                </button>
                            </div>

                            <div className="absolute bottom-11 left-5 z-20 flex items-center gap-2 sm:left-10 lg:left-16 xl:left-20">
                                {brands.map((brand, index) => (
                                    <button
                                        key={brand.id}
                                        type="button"
                                        onClick={() =>
                                            setCurrentBrandIndex(index)
                                        }
                                        aria-label={`Show ${brand.name}`}
                                        className={`h-[3px] transition-all duration-500 ${
                                            index === currentBrandIndex
                                                ? "w-10 bg-[#d5b982]"
                                                : "w-4 bg-white/50"
                                        }`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </section>

            {/* =================================================
                5. TRENDING NOW
                Single horizontal row only.
            ================================================= */}

            <section className="bg-[#eeece6] py-12 sm:py-16 lg:py-[72px]">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-16 xl:px-20">
                    <SectionHeading
                        eyebrow="THE NOVA SELECTION"
                        title="Trending Now"
                        description="Explore pieces worth adding to your collection."
                        link="/products"
                        linkText="Shop All Products"
                    />

                    {loading ? (
                        <div className="flex gap-5 overflow-hidden">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-[340px] min-w-[220px] flex-1 animate-pulse bg-[#e1ddd4] sm:h-[390px]"
                                />
                            ))}
                        </div>
                    ) : productError ? (
                        <p className="py-8 text-center text-sm text-red-500">
                            {productError}
                        </p>
                    ) : products.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#89847b]">
                            No products available yet.
                        </p>
                    ) : (
                        <>
                            <div
                                ref={productSliderRef}
                                onMouseEnter={() =>
                                    setIsProductPaused(true)
                                }
                                onMouseLeave={() =>
                                    setIsProductPaused(false)
                                }
                                onTouchStart={() =>
                                    setIsProductPaused(true)
                                }
                                onTouchEnd={() =>
                                    setIsProductPaused(false)
                                }
                                className="flex flex-nowrap gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                style={{
                                    scrollSnapType: "x mandatory",
                                    WebkitOverflowScrolling: "touch",
                                }}
                            >
                                {products.map((product) => {
                                    const imageUrl = getItemImage(product);
                                    const price = getProductPrice(product);
                                    const mrp = getProductMrp(product);

                                    return (
                                        <Link
                                            key={product.id}
                                            to={`/products/${product.id}`}
                                            data-product-card
                                            className="group w-[220px] flex-none snap-start sm:w-[255px] lg:w-[275px]"
                                        >
                                            <div className="relative aspect-[3/4] overflow-hidden bg-[#e5e0d7]">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        onError={(event) => {
                                                            event.currentTarget.style.display = "none";
                                                        }}
                                                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-xs text-[#999187]">
                                                        Image unavailable
                                                    </div>
                                                )}

                                                <span className="absolute left-3 top-3 bg-white/90 px-3 py-2 text-[8px] font-bold uppercase tracking-[0.18em] text-[#4a4439]">
                                                    Trending
                                                </span>

                                                <div className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-3 items-center justify-center rounded-full bg-white text-[#292720] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                                    <ArrowUpRight size={17} />
                                                </div>
                                            </div>

                                            <div className="pt-3">
                                                {product.brand?.name && (
                                                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a18a65]">
                                                        {product.brand.name}
                                                    </p>
                                                )}

                                                <h3 className="mt-1.5 line-clamp-1 text-sm font-medium text-[#292720] transition-colors group-hover:text-[#a88b5b]">
                                                    {product.name}
                                                </h3>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    {price !== null && (
                                                        <span className="text-sm font-semibold text-[#292720]">
                                                            {formatPrice(price)}
                                                        </span>
                                                    )}

                                                    {mrp !== null &&
                                                        Number(mrp) >
                                                            Number(price) && (
                                                            <span className="text-xs text-[#999187] line-through">
                                                                {formatPrice(mrp)}
                                                            </span>
                                                        )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                                <p className="text-[9px] uppercase tracking-[0.2em] text-[#89847b]">
                                    {isProductPaused
                                        ? "Slider Paused"
                                        : "Discover Trending Pieces"}
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            scrollSlider(
                                                productSliderRef,
                                                "previous"
                                            )
                                        }
                                        aria-label="Previous products"
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d2cbbf] text-[#655d50] transition hover:border-[#a88b5b] hover:bg-[#a88b5b] hover:text-white"
                                    >
                                        <ArrowLeft size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            scrollSlider(
                                                productSliderRef,
                                                "next"
                                            )
                                        }
                                        aria-label="Next products"
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d2cbbf] text-[#655d50] transition hover:border-[#a88b5b] hover:bg-[#a88b5b] hover:text-white"
                                    >
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>

            {/* =================================================
                6. FOOTER
            ================================================= */}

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

            {/* ANIMATIONS */}

            <style>
                {`
                    @keyframes heroReveal {
                        from {
                            opacity: 0;
                            transform: translateY(22px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }

                    @media (prefers-reduced-motion: reduce) {
                        *,
                        *::before,
                        *::after {
                            scroll-behavior: auto !important;
                            animation-duration: 0.01ms !important;
                            transition-duration: 0.01ms !important;
                        }
                    }
                `}
            </style>
        </div>
    );
}

export default Home;

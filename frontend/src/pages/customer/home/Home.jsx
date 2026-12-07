
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getActiveBrands } from "../../../services/brandService";

function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [productError, setProductError] = useState("");
    const [categoryError, setCategoryError] = useState("");
    // Homepage brand banner slider
const [brands, setBrands] = useState([]);
const [currentBrandIndex, setCurrentBrandIndex] = useState(0);

    // Category slider
    const categorySliderRef = useRef(null);
    const [isCategorySliderPaused, setIsCategorySliderPaused] =
        useState(false);

    // Laravel API URL
    const API_URL = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8000/api"
    ).replace(/\/$/, "");

    // Backend base URL
    const BASE_URL = API_URL.replace(/\/api\/?$/, "");

    // Get image value from different possible backend fields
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

        // Handle image object
        if (typeof image === "object") {
            return (
                image.url ||
                image.image_url ||
                image.path ||
                image.image ||
                null
            );
        }

        return image;
    };

    // Convert Laravel storage paths into complete URLs
    const getImageUrl = (image) => {
        if (!image) return null;

        if (typeof image !== "string") return null;

        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        const cleanPath = image.replace(/^\/+/, "");

        if (cleanPath.startsWith("storage/")) {
            return `${BASE_URL}/${cleanPath}`;
        }

        return `${BASE_URL}/storage/${cleanPath}`;
    };

    // Get image URL for product or category
    const getItemImage = (item) => {
        return getImageUrl(getImageValue(item));
    };

    // Handle different Laravel API response formats
    const getRecords = (response) => {
        if (Array.isArray(response)) {
            return response;
        }

        if (Array.isArray(response?.data)) {
            return response.data;
        }

        return [];
    };

    // Fetch products and categories from backend
    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                setLoading(true);
                setProductError("");
                setCategoryError("");

    const [productResult, categoryResult, brandResult] =
        await Promise.allSettled([
        getProducts(),
        getCategories(),
        getActiveBrands(),
    ]);

                if (productResult.status === "fulfilled") {
                    console.log(
                        "PRODUCT API RESPONSE:",
                        productResult.value
                    );

                    const productData = getRecords(
                        productResult.value
                    );

                    console.log("PRODUCT COUNT:", productData.length);
                    console.log("PRODUCT DATA:", productData);

                    setProducts(productData);

                    console.log(
                        "EXTRACTED PRODUCTS:",
                        productData
                    );
                } else {
                    console.error(
                        "Product API Error:",
                        productResult.reason
                    );

                    setProductError("Unable to load products.");
                }

                if (categoryResult.status === "fulfilled") {
                    console.log(
                        "CATEGORY API RESPONSE:",
                        categoryResult.value
                    );

                    const categoryData = getRecords(
                        categoryResult.value,
                        "categories"
                    );

                    setCategories(categoryData);
                } else {
                    console.error(
                        "Category API Error:",
                        categoryResult.reason
                    );

                    setCategoryError("Unable to load categories.");
                }

                // Handle active brands
if (brandResult.status === "fulfilled") {
    console.log("ACTIVE BRANDS RESPONSE:", brandResult.value);

    const brandData = getRecords(brandResult.value);

    console.log("ACTIVE BRANDS:", brandData);

    setBrands(brandData);
} else {
    console.error(
        "Active Brands API Error:",
        brandResult.reason
    );
}
            } catch (error) {
                console.error("Homepage Error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();
    }, []);

      // AUTOMATIC BRAND BANNER SLIDER
    useEffect(() => {
    if (brands.length <= 1) {
        return;
    }

    const brandInterval = setInterval(() => {
        setCurrentBrandIndex((prevIndex) =>
            (prevIndex + 1) % brands.length
        );
    }, 2000);

    return () => clearInterval(brandInterval);
}, [brands]);

    // AUTOMATIC CATEGORY SCROLLING
    useEffect(() => {
        const slider = categorySliderRef.current;

        if (
            !slider ||
            categories.length < 2 ||
            loading ||
            isCategorySliderPaused
        ) {
            return;
        }

        const autoScroll = setInterval(() => {
            const firstCard = slider.querySelector(
                "[data-category-card]"
            );

            if (!firstCard) return;

            const cardWidth = firstCard.offsetWidth;

            const sliderStyles = window.getComputedStyle(slider);

            const gap =
                parseFloat(sliderStyles.columnGap) || 24;

            const scrollAmount = cardWidth + gap;

            // Since categories are duplicated, half the width
            // represents the original category list.
            const halfWidth = slider.scrollWidth / 2;

            // Return to the beginning after the first set
            // of categories has been displayed.
            if (slider.scrollLeft >= halfWidth - scrollAmount) {
                slider.scrollTo({
                    left: 0,
                    behavior: "auto",
                });
            } else {
                // Move to the next category
                slider.scrollBy({
                    left: scrollAmount,
                    behavior: "smooth",
                });
            }
        }, 1000);

        return () => clearInterval(autoScroll);
    }, [categories, loading, isCategorySliderPaused]);

    // Find the first product that actually has an image
    const productWithImage = products.find(
        (product) => getItemImage(product)
    );

    // Find the first category that has an image
    const categoryWithImage = categories.find(
        (category) => getItemImage(category)
    );

    // Dynamic Products card background
    const productCardStyle = productWithImage
        ? {
              backgroundImage: `url("${getItemImage(productWithImage)}")`,
          }
        : {};

    // Dynamic Categories card background
    const categoryCardStyle = categoryWithImage
        ? {
              backgroundImage: `url("${getItemImage(categoryWithImage)}")`,
          }
        : {};

        // Current homepage banner brand
const currentBrand = brands[currentBrandIndex];

const currentBrandImage = currentBrand
    ? getImageUrl(
          currentBrand.banner_image_url ||
          currentBrand.banner_image
      )
    : null;

    // Banner image
    const bannerImage = "/images/nova-banner.jpg";

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#101113] font-sans text-[#f4f1e9]">

            <Navbar />

             {/* HERO SECTION */}
            <section className="relative flex min-h-[650px] items-center overflow-hidden border-b border-[#292a27] px-6 py-24 sm:px-10 lg:px-[10%]">

                <div className="absolute right-[-100px] top-[-120px] h-[450px] w-[450px] rounded-full bg-[#c9a96e]/5 blur-[100px]" />

                <div className="relative z-10 grid w-full items-center gap-16 lg:grid-cols-2">

                    <div>
                        <span className="mb-7 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[5px] text-[#c9a96e]">
                            <span className="h-px w-8 bg-[#c9a96e]" />
                            WELCOME TO NOVA
                        </span>

                        <h1 className="font-serif text-5xl leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
                            Elevate Your
                            <br />
                            Everyday{" "}
                            <span className="italic text-[#c9a96e]">
                                Style.
                            </span>
                        </h1>

                        <p className="mt-7 max-w-lg text-sm leading-8 text-[#aaa9a2] sm:text-base">
                            Discover a world of carefully selected products.
                            Find your favourites and make every purchase
                            special.
                        </p>
                    </div>

                    {/* NOVA CIRCLE DESIGN */}
                    <div className="relative flex min-h-[350px] items-center justify-center">

                        <div className="absolute h-[300px] w-[300px] rounded-full border border-[#c9a96e]/15 sm:h-[390px] sm:w-[390px]" />

                        <div className="absolute h-[250px] w-[250px] rounded-full border border-[#c9a96e]/25 sm:h-[330px] sm:w-[330px]" />

                        <div className="flex h-[210px] w-[210px] items-center justify-center rounded-full bg-gradient-to-br from-[#292722] to-[#151614] shadow-[0_0_100px_rgba(201,169,110,0.10)] sm:h-[280px] sm:w-[280px]">
                            <div className="flex h-[175px] w-[175px] flex-col items-center justify-center rounded-full border border-[#c9a96e]/40 sm:h-[235px] sm:w-[235px]">
                                <span className="font-serif text-8xl text-[#c9a96e] sm:text-9xl">
                                    N
                                </span>

                                <p className="mt-2 text-[8px] tracking-[4px] text-[#c9a96e] sm:text-[10px]">
                                    THE NOVA COLLECTION
                                </p>
                            </div>
                        </div>

                        <div className="absolute bottom-0 text-center text-[9px] tracking-[4px] text-[#85847d]">
                            STYLE · QUALITY · EXPERIENCE
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-6 left-6 right-6 flex justify-between text-[9px] tracking-[2px] text-[#85847d] sm:left-[10%] sm:right-[10%]">
                    <span>01 — DISCOVER</span>
                    <span>SCROLL TO EXPLORE ↓</span>
                </div>
            </section>

             {/* BENEFITS SECTION */}
            <section className="grid grid-cols-1 border-b border-[#292a27] px-6 py-9 sm:grid-cols-3 sm:px-10 lg:px-[10%]">

                <div className="flex items-center gap-5 border-b border-[#292a27] py-5 sm:border-b-0 sm:border-r sm:py-2">
                    <span className="font-serif text-3xl text-[#c9a96e]">
                        ✧
                    </span>

                    <div>
                        <h3 className="text-sm font-semibold">
                            Quality Products
                        </h3>

                        <p className="mt-1 text-xs text-[#898982]">
                            Products selected with care
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-5 border-b border-[#292a27] py-5 sm:justify-center sm:border-b-0 sm:border-r sm:py-2">
                    <span className="font-serif text-3xl text-[#c9a96e]">
                        ◇
                    </span>

                    <div>
                        <h3 className="text-sm font-semibold">
                            Easy Shopping
                        </h3>

                        <p className="mt-1 text-xs text-[#898982]">
                            A simple shopping experience
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-5 py-5 sm:justify-end sm:py-2">
                    <span className="font-serif text-3xl text-[#c9a96e]">
                        ↗
                    </span>

                    <div>
                        <h3 className="text-sm font-semibold">
                            Discover More
                        </h3>

                        <p className="mt-1 text-xs text-[#898982]">
                            Explore different collections
                        </p>
                    </div>
                </div>
            </section>

                
                    
{/* PREMIUM DYNAMIC BRAND SHOWCASE */}
<section className="relative isolate min-h-[480px] overflow-hidden border-y border-[#292a27] bg-[#101113] sm:min-h-[650px]">

    {/* BACKGROUND IMAGE */}
    {currentBrandImage && (
        <img
            key={currentBrand.id}
            src={currentBrandImage}
            alt={currentBrand.banner_title}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[5000ms] ease-out scale-105"
        />
    )}

    {/* BACKGROUND OVERLAYS */}
    <div className="absolute inset-0 bg-gradient-to-r from-[#090a0a]/95 via-[#101113]/75 to-[#101113]/20" />

    <div className="absolute inset-0 bg-gradient-to-t from-[#101113]/80 via-transparent to-[#101113]/20" />

    {/* GOLD DECORATIVE GLOW */}
    <div className="absolute -right-32 top-[-100px] h-[400px] w-[400px] rounded-full bg-[#c9a96e]/10 blur-[120px]" />

    {/* MAIN CONTENT */}
    <div className="relative z-10 flex min-h-[580px] items-center px-6 py-24 sm:min-h-[650px] sm:px-12 lg:px-[10%]">

        {currentBrand ? (
            <div
                key={currentBrand.id}
                className="w-full max-w-3xl animate-[brandReveal_0.9s_ease-out]"
            >

                {/* BRAND LABEL */}
                <div className="mb-8 flex items-center gap-4">
                    <span className="h-px w-10 bg-[#c9a96e]" />

                    <span className="text-[10px] font-semibold uppercase tracking-[5px] text-[#c9a96e]">
                        NOVA EXCLUSIVE COLLECTION
                    </span>
                </div>

                {/* BRAND NAME */}
                <p className="mb-4 text-xs font-medium uppercase tracking-[4px] text-white/65">
                    {currentBrand.name}
                </p>

                {/* BANNER TITLE */}
                <h2 className="max-w-3xl font-serif text-5xl font-medium leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
                    {currentBrand.banner_title}
                    <span className="ml-2 text-[#c9a96e]">.</span>
                </h2>

                {/* DESCRIPTION */}
                <p className="mt-7 max-w-xl text-sm leading-8 text-white/75 sm:text-base">
                    {currentBrand.banner_description}
                </p>

                {/* ACTION BUTTON */}
                {/* <Link
                    to="/products"
                    className="group mt-10 inline-flex items-center gap-8 border border-[#c9a96e] bg-[#c9a96e]/5 px-7 py-4 text-[10px] font-semibold tracking-[3px] text-[#e0c18d] backdrop-blur-sm transition-all duration-300 hover:bg-[#c9a96e] hover:text-[#101113]"
                >
                    EXPLORE COLLECTION

                    <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">
                        →
                    </span>
                </Link> */}

            </div>
        ) : (
            /* FALLBACK */
            <div className="max-w-2xl">
                <span className="text-[10px] font-semibold tracking-[5px] text-[#c9a96e]">
                    DISCOVER NOVA
                </span>

                <h2 className="mt-6 font-serif text-5xl leading-tight sm:text-7xl">
                    Explore Our
                    <br />
                    <span className="italic text-[#c9a96e]">
                        Collections.
                    </span>
                </h2>

                <p className="mt-6 max-w-lg text-sm leading-8 text-white/65">
                    Discover carefully selected brands and collections
                    designed to elevate your everyday experience.
                </p>
            </div>
        )}

    </div>

    {/* PREVIOUS / NEXT BUTTONS */}
    {brands.length > 1 && (
        <div className="absolute bottom-24 right-6 z-20 flex items-center gap-3 sm:bottom-28 sm:right-[10%]">

            <button
                type="button"
                onClick={() =>
                    setCurrentBrandIndex((prev) =>
                        (prev - 1 + brands.length) % brands.length
                    )
                }
                aria-label="Previous brand"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition duration-300 hover:border-[#c9a96e] hover:bg-[#c9a96e] hover:text-[#101113]"
            >
                ←
            </button>

            <button
                type="button"
                onClick={() =>
                    setCurrentBrandIndex((prev) =>
                        (prev + 1) % brands.length
                    )
                }
                aria-label="Next brand"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a96e] text-[#c9a96e] transition duration-300 hover:bg-[#c9a96e] hover:text-[#101113]"
            >
                →
            </button>

        </div>
    )}

    {/* SLIDER INDICATORS */}
    {brands.length > 1 && (
        <div className="absolute bottom-10 left-6 z-20 flex items-center gap-3 sm:left-[10%]">

            {brands.map((brand, index) => (
                <button
                    key={brand.id}
                    type="button"
                    onClick={() => setCurrentBrandIndex(index)}
                    aria-label={`Show ${brand.name} banner`}
                    className={`h-[3px] transition-all duration-500 ${
                        index === currentBrandIndex
                            ? "w-12 bg-[#c9a96e]"
                            : "w-5 bg-white/40 hover:bg-white"
                    }`}
                />
            ))}

            <span className="ml-3 text-[9px] tracking-[3px] text-white/60">
                {String(currentBrandIndex + 1).padStart(2, "0")}
                {" / "}
                {String(brands.length).padStart(2, "0")}
            </span>

        </div>
    )}

    {/* BOTTOM BRAND FOOTER */}
    <div className="absolute bottom-3 right-6 z-10 text-[8px] tracking-[3px] text-white/40 sm:right-[10%]">
        STYLE · QUALITY · NOVA
    </div>

</section>




            {/* EXPLORE SECTION - LARGE PRODUCT AND CATEGORY CARDS */}
            <section className="px-6 py-10 sm:px-10 lg:px-[5%]">

                <div className="mb-12">
                    <span className="text-[10px] font-semibold tracking-[4px] text-[#c9a96e]">
                        EXPLORE NOVA
                    </span>

                    <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                        Find What You Love.
                    </h2>

                    <p className="mt-5 max-w-xl text-sm leading-7 text-[#898982]">
                        Explore our products and discover collections
                        selected to bring something special to your everyday.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">

                    {/* OUR PRODUCTS CARD */}
                    <Link
                        to="/products"
                        style={productCardStyle}
                        className="group relative flex min-h-[420px] items-end overflow-hidden border border-[#353630] bg-[#191a19] bg-cover bg-center bg-no-repeat p-8 transition duration-500 hover:border-[#c9a96e] sm:min-h-[480px] sm:p-10"
                    >
                        {!productWithImage && (
                            <div className="absolute inset-0 bg-gradient-to-br from-[#292722] to-[#101113]" />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0d]/95 via-[#0c0d0d]/45 to-[#0c0d0d]/10 transition duration-500 group-hover:from-[#0c0d0d]/90" />

                        <div className="relative z-10 w-full">

                            <span className="text-xs tracking-[3px] text-[#c9a96e]">
                                01 — DISCOVER
                            </span>

                            <h3 className="mt-5 font-serif text-4xl sm:text-5xl">
                                Our Products
                            </h3>

                            <p className="mt-4 max-w-sm text-sm leading-7 text-[#c2c0b8]">
                                Discover our complete collection of
                                carefully selected products.
                            </p>

                            <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-5">
                                <span className="text-[10px] tracking-[3px] text-[#c9a96e]">
                                    EXPLORE PRODUCTS
                                </span>

                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/60 text-xl text-[#c9a96e] transition duration-300 group-hover:bg-[#c9a96e] group-hover:text-[#101113]">
                                    ↗
                                </span>
                            </div>
                        </div>
                    </Link>

                    {/* CATEGORIES CARD */}
                    <Link
                        to="/categories"
                        style={categoryCardStyle}
                        className="group relative flex min-h-[420px] items-end overflow-hidden border border-[#353630] bg-[#191a19] bg-cover bg-center bg-no-repeat p-8 transition duration-500 hover:border-[#c9a96e] sm:min-h-[480px] sm:p-10"
                    >
                        {!categoryWithImage && (
                            <div className="absolute inset-0 bg-gradient-to-br from-[#292722] to-[#101113]" />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0d]/95 via-[#0c0d0d]/45 to-[#0c0d0d]/10 transition duration-500 group-hover:from-[#0c0d0d]/90" />

                        <div className="relative z-10 w-full">

                            <span className="text-xs tracking-[3px] text-[#c9a96e]">
                                02 — COLLECTIONS
                            </span>

                            <h3 className="mt-5 font-serif text-4xl sm:text-5xl">
                                Categories
                            </h3>

                            <p className="mt-4 max-w-sm text-sm leading-7 text-[#c2c0b8]">
                                Explore different categories and find
                                exactly what you are looking for.
                            </p>

                            <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-5">
                                <span className="text-[10px] tracking-[3px] text-[#c9a96e]">
                                    BROWSE CATEGORIES
                                </span>

                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/60 text-xl text-[#c9a96e] transition duration-300 group-hover:bg-[#c9a96e] group-hover:text-[#101113]">
                                    ↗
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                {productError && (
                    <p className="mt-5 text-xs text-red-400">
                        {productError}
                    </p>
                )}

                {categoryError && (
                    <p className="mt-2 text-xs text-red-400">
                        {categoryError}
                    </p>
                )}
            </section>

            {/* NOVA IMAGE BANNER */}
            <section className="px-6 pb-20 sm:px-10 lg:px-[0%]">

                <div className="relative min-h-[580px] overflow-hidden border border-[#353630] bg-[#191a19]">

                    {bannerImage && (
                        <img
                            src={bannerImage}
                            alt="NOVA product collection"
                            onError={(event) => {
                                event.currentTarget.style.display = "none";
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-r from-[#101113]/95 via-[#101113]/75 to-[#101113]/20" />

                    <div className="relative z-10 flex min-h-[480px] items-center px-7 py-16 sm:px-14 lg:px-20">

                        <div className="max-w-xl">

                            <span className="text-[10px] font-semibold tracking-[4px] text-[#c9a96e]">
                                THE NOVA EXPERIENCE
                            </span>

                            <h2 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
                                Discover a Different
                                <br />
                                Kind of{" "}
                                <em className="text-[#c9a96e]">
                                    Luxury.
                                </em>
                            </h2>

                            <p className="mt-6 max-w-md text-sm leading-8 text-[#c5c2b9]">
                                Explore thoughtfully selected collections
                                designed to make every moment special.
                            </p>

                        </div>
                    </div>

                    <div className="absolute bottom-6 right-6 hidden text-[9px] tracking-[3px] text-white/60 md:block">
                        STYLE · QUALITY · NOVA
                    </div>
                </div>
            </section>

            {/* DYNAMIC CATEGORY PREVIEW - AUTOMATIC HORIZONTAL SCROLL */}
            <section className="border-t border-[#292a27] px-6 py-24 sm:px-10 lg:px-[10%]">

                <div className="mb-12 flex flex-wrap items-end justify-between gap-5">

                    <div>
                        <span className="text-[10px] font-semibold tracking-[4px] text-[#c9a96e]">
                            OUR COLLECTIONS
                        </span>

                        <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                            Explore Categories.
                        </h2>

                        <p className="mt-4 text-sm text-[#898982]">
                            Find your favourites from our collections.
                        </p>
                    </div>

                    <Link
                        to="/categories"
                        className="text-xs tracking-wide text-[#c9a96e] transition hover:text-white"
                    >
                        View All Categories →
                    </Link>
                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="py-16 text-center text-sm text-[#c9a96e]">
                        Loading categories...
                    </div>
                ) : categoryError ? (
                    <div className="py-12 text-center text-sm text-red-400">
                        {categoryError}
                    </div>
                ) : categories.length === 0 ? (
                    <div className="border border-[#353630] py-16 text-center text-sm text-[#898982]">
                        No categories available yet.
                    </div>
                ) : (

                    /* AUTOMATIC CATEGORY SLIDER */
                    <div
                        ref={categorySliderRef}
                        onMouseEnter={() =>
                            setIsCategorySliderPaused(true)
                        }
                        onMouseLeave={() =>
                            setIsCategorySliderPaused(false)
                        }
                        onTouchStart={() =>
                            setIsCategorySliderPaused(true)
                        }
                        onTouchEnd={() =>
                            setIsCategorySliderPaused(false)
                        }
                        onTouchCancel={() =>
                            setIsCategorySliderPaused(false)
                        }
                        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        style={{
                            scrollBehavior: "smooth",
                            WebkitOverflowScrolling: "touch",
                        }}
                    >

                        {/* Duplicate categories to create a continuous loop */}
                        {[...categories, ...categories].map(
                            (category, index) => {
                                const imageUrl = getItemImage(category);
                                return (
                                    <Link
                                        key={`${category.id}-${index}`}
                                        to={`/categories/${category.id}`}
                                        data-category-card
                                        className="group relative h-[350px] w-[270px] flex-none snap-start overflow-hidden border border-[#353630] bg-[#191a19] transition duration-500 hover:border-[#c9a96e] sm:h-[400px] sm:w-[330px]"
                                    >

                                        {/* CATEGORY IMAGE */}
                                        {imageUrl && (
                                            <img
                                                src={imageUrl}
                                                alt={category.name}
                                                onError={(event) => {
                                                    event.currentTarget.style.display =
                                                        "none";
                                                }}
                                                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                            />
                                        )}

                                        {/* IMAGE OVERLAY */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0d]/95 via-[#0c0d0d]/25 to-transparent" />

                                        {/* CATEGORY DETAILS */}
                                        <div className="absolute bottom-0 left-0 right-0 p-7">

                                            <span className="text-[9px] font-semibold tracking-[3px] text-[#c9a96e]">
                                                NOVA COLLECTION
                                            </span>

                                            <h3 className="mt-3 font-serif text-3xl transition group-hover:text-[#c9a96e]">
                                                {category.name}
                                            </h3>

                                            <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-4">
                                                <span className="text-[10px] tracking-[2px] text-[#c2c0b8]">
                                                    EXPLORE COLLECTION
                                                </span>

                                                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a96e]/60 text-[#c9a96e] transition group-hover:bg-[#c9a96e] group-hover:text-[#101113]">
                                                    ↗
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            }
                        )}

                    </div>
                )}

                <div className="mt-5 flex items-center justify-between text-[9px] tracking-[2px] text-[#85847d]">
                    <span>DISCOVER NOVA COLLECTIONS</span>

                    <span className="text-[#c9a96e]">
                        {isCategorySliderPaused
                            ? "PAUSED"
                            : "AUTO EXPLORING →"}
                    </span>
                </div>
            </section>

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

export default Home;

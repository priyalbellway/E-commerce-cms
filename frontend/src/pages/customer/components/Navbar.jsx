
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Search,
    ChevronDown,
    X,
    ArrowRight,
    ShoppingBag,
    UserRound,
    Heart,
    ShoppingCart,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";
import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getCart } from "../../../services/cartService";
import { getWishlistCount } from "../../../services/wishlistService";

function Navbar() {
    const { user, logout, isAuthenticated, authType } = useAuth();
    const navigate = useNavigate();

    const isCustomerAuthenticated =
        isAuthenticated && authType === "customer";

    const [profileOpen, setProfileOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);

    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState(null);

    const [search, setSearch] = useState("");
    const [products, setProducts] = useState([]);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

    // --------------------------------------------------
    // REFS FOR OUTSIDE CLICK
    // --------------------------------------------------

    const profileRef = useRef(null);
    const megaMenuRef = useRef(null);
    const categoryNavRef = useRef(null);
    const desktopSearchRef = useRef(null);
    const mobileSearchRef = useRef(null);

    // --------------------------------------------------
    // CLOSE DROPDOWNS ON OUTSIDE CLICK
    // --------------------------------------------------

    useEffect(() => {
        const handleOutsideClick = (event) => {
            const target = event.target;

            // PROFILE
            if (
                profileRef.current &&
                !profileRef.current.contains(target)
            ) {
                setProfileOpen(false);
            }

            // CATEGORY MEGA MENU
            const clickedCategoryNav =
                categoryNavRef.current?.contains(target);

            const clickedMegaMenu =
                megaMenuRef.current?.contains(target);

            if (!clickedCategoryNav && !clickedMegaMenu) {
                setActiveCategory(null);
            }

            // DESKTOP SEARCH
            if (
                desktopSearchRef.current &&
                !desktopSearchRef.current.contains(target)
            ) {
                setSuggestionsOpen(false);
            }

            // MOBILE SEARCH
            if (
                mobileSearchRef.current &&
                !mobileSearchRef.current.contains(target)
            ) {
                setSuggestionsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("touchstart", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
        };
    }, []);

    // --------------------------------------------------
    // RESPONSE HELPER
    // --------------------------------------------------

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

    // --------------------------------------------------
    // FETCH CATEGORIES AND PRODUCTS
    // --------------------------------------------------

    useEffect(() => {
        let isMounted = true;

        const fetchNavbarData = async () => {
            try {
                const [categoryResponse, productResponse] =
                    await Promise.all([
                        getCategories(),
                        getProducts(),
                    ]);

                if (!isMounted) return;

                setCategories(getRecords(categoryResponse));
                setProducts(getRecords(productResponse));
            } catch (error) {
                console.error("Navbar data error:", error);
            }
        };

        fetchNavbarData();

        return () => {
            isMounted = false;
        };
    }, []);

    // --------------------------------------------------
    // CART COUNT
    // --------------------------------------------------

    useEffect(() => {
        let isMounted = true;

        const fetchCartCount = async () => {
            if (!isCustomerAuthenticated) {
                setCartCount(0);
                return;
            }

            try {
                const response = await getCart();

                const items = Array.isArray(response?.data?.data)
                    ? response.data.data
                    : [];

                const totalQuantity = items.reduce(
                    (total, item) =>
                        total + Number(item.quantity || 0),
                    0
                );

                if (isMounted) {
                    setCartCount(totalQuantity);
                }
            } catch (error) {
                console.error("Navbar cart error:", error);

                if (isMounted) {
                    setCartCount(0);
                }
            }
        };

        fetchCartCount();

        window.addEventListener("cartUpdated", fetchCartCount);

        return () => {
            isMounted = false;
            window.removeEventListener("cartUpdated", fetchCartCount);
        };
    }, [isCustomerAuthenticated]);


// WISHLIST COUNT
useEffect(() => {
    let isMounted = true;

    const fetchWishlistCount = async () => {
        if (!isCustomerAuthenticated) {
            setWishlistCount(0);
            return;
        }

        try {
            const response = await getWishlistCount();

            if (isMounted) {
                setWishlistCount(Number(response?.data?.count || 0));
            }
        } catch (error) {
            console.error("Navbar wishlist error:", error);

            if (isMounted) {
                setWishlistCount(0);
            }
        }
    };

    const handleStorageChange = (event) => {
        if (event.key === "wishlistUpdated") {
            fetchWishlistCount();
        }
    };

    fetchWishlistCount();

    window.addEventListener("wishlistUpdated", fetchWishlistCount);
    window.addEventListener("storage", handleStorageChange);

    return () => {
        isMounted = false;
        window.removeEventListener("wishlistUpdated", fetchWishlistCount);
        window.removeEventListener("storage", handleStorageChange);
    };
}, [isCustomerAuthenticated]);


    // --------------------------------------------------
    // ACTIVE CATEGORIES
    // --------------------------------------------------

    const activeCategories = categories.filter(
        (category) => category.status !== false
    );

    // --------------------------------------------------
    // SEARCH
    // --------------------------------------------------

    const normalizeText = (text) =>
        (text || "").toLowerCase().replace(/[^a-z0-9]/g, "");

    const filteredProducts = products
        .filter((product) =>
            normalizeText(product.name).includes(
                normalizeText(search.trim())
            )
        )
        .slice(0, 6);

    const handleSearchChange = (value) => {
        setSearch(value);
        setSuggestionsOpen(true);
        setProfileOpen(false);
        closeMegaMenu();
    };

    const handleSearch = (event) => {
        event.preventDefault();

        const searchValue = search.trim();

        if (!searchValue) return;

        navigate(
            `/products?search=${encodeURIComponent(searchValue)}`
        );

        setSearch("");
        setSuggestionsOpen(false);
        setMobileSearchOpen(false);
        closeMegaMenu();
        setProfileOpen(false);
    };

    const handleSuggestionClick = (product) => {
        navigate(`/products/${product.id}`);

        setSearch("");
        setSuggestionsOpen(false);
        setMobileSearchOpen(false);
        closeMegaMenu();
        setProfileOpen(false);
    };

    const closeSuggestions = () => {
        setTimeout(() => {
            setSuggestionsOpen(false);
        }, 150);
    };

    // --------------------------------------------------
    // CATEGORY MEGA MENU
    // --------------------------------------------------

    const handleCategoryClick = (category) => {
        setActiveCategory((previous) =>
            previous?.id === category.id ? null : category
        );

        setProfileOpen(false);
        setSuggestionsOpen(false);
        setMobileSearchOpen(false);
    };

    const closeMegaMenu = () => {
        setActiveCategory(null);
    };

    // --------------------------------------------------
    // PROFILE
    // --------------------------------------------------

    const handleProfileClick = () => {
        setProfileOpen((previous) => !previous);
        closeMegaMenu();
        setSuggestionsOpen(false);
        setMobileSearchOpen(false);
    };

    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            logout();
            setCartCount(0);
            setProfileOpen(false);
            navigate("/login");
        }
    };

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    return (
        <header className="fixed left-0 top-0 z-[1000] w-full bg-[#f8f7f4] text-[#24231f] shadow-[0_2px_18px_rgba(0,0,0,0.045)]">

            {/* MAIN NAVIGATION */}

            <div className="mx-auto grid h-[76px] max-w-[1600px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 sm:px-7 lg:h-[86px] lg:px-10 xl:px-14">

                {/* LOGO */}

                <Link
                    to="/"
                    onClick={() => {
                        closeMegaMenu();
                        setProfileOpen(false);
                        setSuggestionsOpen(false);
                    }}
                    className="group flex w-fit flex-col leading-none"
                >
                    <span className="font-serif text-[29px] font-semibold tracking-[0.16em] text-[#24231f] transition-colors duration-300 group-hover:text-[#a88b5b] sm:text-[33px]">
                        NOVA<span className="text-[#b99b68]">.</span>
                    </span>

                    <span className="mt-1.5 text-[7px] font-medium tracking-[0.38em] text-[#918a7d] sm:text-[8px]">
                        THE ART OF STYLE
                    </span>
                </Link>

                {/* CENTER CATEGORY NAVIGATION */}

                <nav
                    ref={categoryNavRef}
                    className="flex min-w-0 items-center justify-center gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 lg:gap-7 xl:gap-9"
                >
                    {activeCategories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => handleCategoryClick(category)}
                            aria-expanded={activeCategory?.id === category.id}
                            className={`group relative flex h-[76px] flex-none items-center gap-1.5 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300 sm:text-[10px] lg:h-[86px] lg:gap-2 lg:text-[11px] lg:tracking-[0.14em] ${
                                activeCategory?.id === category.id
                                    ? "text-[#a88b5b]"
                                    : "text-[#48443c] hover:text-[#a88b5b]"
                            }`}
                        >
                            {category.name}

                            <ChevronDown
                                size={13}
                                strokeWidth={1.7}
                                className={`transition-transform duration-300 ${
                                    activeCategory?.id === category.id
                                        ? "rotate-180"
                                        : "group-hover:translate-y-0.5"
                                }`}
                            />

                            <span
                                className={`absolute bottom-0 left-0 h-[2px] bg-[#b99b68] transition-all duration-300 ${
                                    activeCategory?.id === category.id
                                        ? "w-full"
                                        : "w-0 group-hover:w-full"
                                }`}
                            />
                        </button>
                    ))}
                </nav>

                {/* RIGHT NAVIGATION */}

                <div className="flex flex-none items-center justify-end gap-2 sm:gap-3 lg:gap-4">

                    {/* DESKTOP SEARCH */}

                    <div
                        ref={desktopSearchRef}
                        className="relative hidden w-[175px] lg:block xl:w-[230px]"
                    >
                        <form
                            onSubmit={handleSearch}
                            className="group flex h-[42px] w-full items-center gap-3 rounded-full border border-[#ded9cf] bg-[#f9f8f5] px-4 transition-all duration-300 hover:border-[#b99b68]/60 focus-within:border-[#b99b68] focus-within:bg-white"
                        >
                            <Search
                                size={17}
                                strokeWidth={1.7}
                                className="shrink-0 text-[#8e7957] transition-transform duration-300 group-focus-within:scale-110"
                            />

                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={(event) =>
                                    handleSearchChange(event.target.value)
                                }
                                onFocus={() => {
                                    setSuggestionsOpen(true);
                                    closeMegaMenu();
                                }}
                                onBlur={closeSuggestions}
                                className="w-full min-w-0 bg-transparent text-[12px] tracking-wide text-[#292720] outline-none placeholder:text-[#99948b]"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setSuggestionsOpen(false);
                                    }}
                                    aria-label="Clear search"
                                    className="shrink-0 text-[#99948b] transition hover:text-[#a88b5b]"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </form>

                        {/* DESKTOP SEARCH SUGGESTIONS */}

                        {suggestionsOpen && search.trim() && (
                            <div className="absolute left-0 top-full z-[1300] mt-3 max-h-[350px] w-full overflow-y-auto rounded-xl border border-[#e7e2d8] bg-white shadow-[0_15px_45px_rgba(0,0,0,0.12)]">
                                <div className="border-b border-[#eeeae3] px-4 py-3">
                                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a88b5b]">
                                        Search Results
                                    </p>
                                </div>

                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => (
                                        <button
                                            key={product.id}
                                            type="button"
                                            onMouseDown={(event) =>
                                                event.preventDefault()
                                            }
                                            onClick={() =>
                                                handleSuggestionClick(product)
                                            }
                                            className="group flex w-full items-center justify-between gap-3 border-b border-[#f0ede7] px-4 py-3 text-left transition hover:bg-[#f8f6f1]"
                                        >
                                            <span className="flex min-w-0 items-center gap-3 text-[12px] text-[#454139]">
                                                <Search
                                                    size={13}
                                                    className="shrink-0 text-[#ad9468]"
                                                />
                                                <span className="truncate">
                                                    {product.name}
                                                </span>
                                            </span>

                                            <ArrowRight
                                                size={14}
                                                className="shrink-0 text-[#a88b5b] transition-transform group-hover:translate-x-1"
                                            />
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-4 py-5 text-[12px] text-[#99948b]">
                                        No products found.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* MOBILE SEARCH BUTTON */}

                    <button
                        type="button"
                        onClick={() => {
                            setMobileSearchOpen((previous) => !previous);
                            setProfileOpen(false);
                            setSuggestionsOpen(false);
                            closeMegaMenu();
                        }}
                        aria-label="Open search"
                        className="flex h-9 w-9 items-center justify-center text-[#39362f] transition hover:text-[#a88b5b] lg:hidden"
                    >
                        {mobileSearchOpen ? (
                            <X size={20} strokeWidth={1.6} />
                        ) : (
                            <Search size={20} strokeWidth={1.6} />
                        )}
                    </button>

                    {/* PROFILE */}

                    <div ref={profileRef} className="relative">
                        <button
                            type="button"
                            onClick={handleProfileClick}
                            aria-label="Customer account"
                            aria-expanded={profileOpen}
                            className={`flex h-9 w-9 items-center justify-center transition duration-300 ${
                                profileOpen
                                    ? "text-[#a88b5b]"
                                    : "text-[#39362f] hover:text-[#a88b5b]"
                            }`}
                        >
                            <UserRound size={21} strokeWidth={1.5} />
                        </button>

                        {/* PROFILE DROPDOWN */}

                        {profileOpen && (
                            <div className="absolute right-0 top-[48px] z-[1300] w-[260px] border border-[#e7e2d8] bg-white p-5 shadow-[0_15px_45px_rgba(0,0,0,0.12)] animate-[dropReveal_0.25s_ease-out]">
                                <p className="mb-4 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#a88b5b]">
                                    MY ACCOUNT
                                </p>

                                {isCustomerAuthenticated ? (
    <>
        <div className="border-b border-[#eeeae3] pb-4">
            <p className="text-sm font-semibold text-[#292720]">
                {user?.name}
            </p>

            <p className="mt-1 break-all text-[11px] text-[#89847b]">
                {user?.email}
            </p>
        </div>

        <div className="flex flex-col gap-1 py-3">
            <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center justify-between px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#554b3b] transition hover:bg-[#f8f6f1] hover:text-[#a88b5b]"
            >
                My Profile
                <ArrowRight size={15} />
            </Link>

            <Link
                to="/addresses"
                onClick={() => setProfileOpen(false)}
                className="flex items-center justify-between px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#554b3b] transition hover:bg-[#f8f6f1] hover:text-[#a88b5b]"
            >
                My Addresses
                <ArrowRight size={15} />
            </Link>
            
        </div>

        <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-between border border-[#e5dfd3] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#554b3b] transition hover:border-[#b99b68] hover:bg-[#f8f6f1] hover:text-[#a88b5b]"
        >
            Logout
            <ArrowRight size={15} />
        </button>
    </>
) : (
                                    <div className="flex flex-col gap-3">
                                        <p className="text-[12px] leading-5 text-[#89847b]">
                                            Sign in to continue shopping.
                                        </p>

                                        <Link
                                            to="/login"
                                            onClick={() => setProfileOpen(false)}
                                            className="!flex items-center justify-center !bg-[#24231f] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] !text-white transition hover:!bg-[#a88b5b] hover:!text-white"
                                        >
                                            Login
                                        </Link>

                                        <Link
                                            to="/register"
                                            onClick={() => setProfileOpen(false)}
                                            className="flex items-center justify-center border border-[#ded8cd] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#554b3b] transition hover:border-[#b99b68] hover:text-[#a88b5b]"
                                        >
                                            Create Account
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* VERTICAL DIVIDER */}

                    <span className="hidden h-6 w-px bg-[#ded9cf] sm:block" />

                           {/* WISHLIST */}
<Link
    to="/wishlist"
    onClick={() => {
        closeMegaMenu();
        setProfileOpen(false);
        setSuggestionsOpen(false);
        setMobileSearchOpen(false);
    }}
    aria-label={`Wishlist, ${wishlistCount} items`}
    className="relative flex h-9 w-9 items-center justify-center text-[#39362f] transition duration-300 hover:text-[#a88b5b]"
>
    <Heart size={21} strokeWidth={1.5} />

    {wishlistCount > 0 && (
        <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#b99b68] px-1 text-[9px] font-bold text-white">
            {wishlistCount > 99 ? "99+" : wishlistCount}
        </span>
    )}
</Link>

                    {/* SHOPPING BAG */}

                    <Link
                        to="/cart"
                        onClick={() => {
                            closeMegaMenu();
                            setProfileOpen(false);
                            setSuggestionsOpen(false);
                            setMobileSearchOpen(false);
                        }}
                        aria-label={`Shopping bag, ${cartCount} items`}
                        className="relative flex h-9 w-9 items-center justify-center text-[#39362f] transition duration-300 hover:text-[#a88b5b]"
                    >
                        <ShoppingBag size={21} strokeWidth={1.5} />

                        {cartCount > 0 && (
                            <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#b99b68] px-1 text-[9px] font-bold text-white">
                                {cartCount > 99 ? "99+" : cartCount}
                            </span>
                        )}
                    </Link>

                    {/* MY ORDERS */}

{isCustomerAuthenticated && (
    <Link
        to="/orders"
        onClick={() => {
            closeMegaMenu();
            setProfileOpen(false);
            setSuggestionsOpen(false);
            setMobileSearchOpen(false);
        }}
        aria-label="My Orders"
        title="My Orders"
        className="flex h-9 w-9 items-center justify-center text-[#39362f] transition duration-300 hover:text-[#a88b5b]"
    >
        <ShoppingCart size={21} strokeWidth={1.5} />
    </Link>
)}
                </div>
            </div>

            {/* MOBILE SEARCH PANEL */}

            <div
                className={`border-t border-[#e9e5dd] bg-[#f8f7f4] transition-all duration-300 lg:hidden ${
                    mobileSearchOpen
                        ? "max-h-[120px] overflow-visible opacity-100"
                        : "pointer-events-none max-h-0 overflow-hidden opacity-0"
                }`}
            >
                <div
                    ref={mobileSearchRef}
                    className="relative px-4 py-3 sm:px-7"
                >
                    <form
                        onSubmit={handleSearch}
                        className="group flex h-[42px] w-full items-center gap-3 rounded-full border border-[#ded9cf] bg-[#f9f8f5] px-4 transition-all duration-300 focus-within:border-[#b99b68] focus-within:bg-white"
                    >
                        <Search
                            size={17}
                            strokeWidth={1.7}
                            className="shrink-0 text-[#8e7957]"
                        />

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(event) =>
                                handleSearchChange(event.target.value)
                            }
                            onFocus={() => {
                                setSuggestionsOpen(true);
                                closeMegaMenu();
                            }}
                            onBlur={closeSuggestions}
                            className="w-full min-w-0 bg-transparent text-[12px] tracking-wide text-[#292720] outline-none placeholder:text-[#99948b]"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSuggestionsOpen(false);
                                }}
                                aria-label="Clear search"
                                className="shrink-0 text-[#99948b] transition hover:text-[#a88b5b]"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </form>

                    {/* MOBILE SEARCH SUGGESTIONS */}

                    {suggestionsOpen && search.trim() && (
                        <div className="absolute left-4 right-4 top-full z-[1300] max-h-[300px] overflow-y-auto border border-[#e7e2d8] bg-white shadow-[0_15px_45px_rgba(0,0,0,0.12)] sm:left-7 sm:right-7">
                            <div className="border-b border-[#eeeae3] px-4 py-3">
                                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a88b5b]">
                                    Search Results
                                </p>
                            </div>

                            {filteredProducts.length > 0 ? (
                                filteredProducts.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onMouseDown={(event) =>
                                            event.preventDefault()
                                        }
                                        onClick={() =>
                                            handleSuggestionClick(product)
                                        }
                                        className="flex w-full items-center justify-between gap-3 border-b border-[#f0ede7] px-4 py-3 text-left transition hover:bg-[#f8f6f1]"
                                    >
                                        <span className="flex min-w-0 items-center gap-3 text-[12px] text-[#454139]">
                                            <Search
                                                size={13}
                                                className="shrink-0 text-[#ad9468]"
                                            />
                                            <span className="truncate">
                                                {product.name}
                                            </span>
                                        </span>

                                        <ArrowRight
                                            size={14}
                                            className="shrink-0 text-[#a88b5b]"
                                        />
                                    </button>
                                ))
                            ) : (
                                <p className="px-4 py-5 text-[12px] text-[#99948b]">
                                    No products found.
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* MEGA MENU */}

            <div
                ref={megaMenuRef}
                className={`absolute left-0 top-full w-full overflow-hidden border-t border-[#e9e5dd] bg-[#fbfaf7] shadow-[0_20px_40px_rgba(0,0,0,0.12)] transition-all duration-500 ease-in-out ${
                    activeCategory
                        ? "max-h-[75vh] translate-y-0 opacity-100"
                        : "pointer-events-none max-h-0 -translate-y-2 opacity-0"
                }`}
            >
                {activeCategory && (
                    <>
                        {/* MEGA MENU HEADER */}

                        <div className="flex items-center justify-between border-b border-[#e9e5dd] px-5 py-5 sm:px-10 lg:px-[7%]">
                            <div>
                                <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#a88b5b]">
                                    EXPLORE NOVA
                                </p>

                                <h2 className="font-serif text-2xl text-[#292720] sm:text-3xl">
                                    {activeCategory.name}
                                    <span className="text-[#b99b68]">
                                        {" "}Collection
                                    </span>
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeMegaMenu}
                                className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#77736b] transition hover:text-[#a88b5b]"
                            >
                                Close
                                <X size={17} />
                            </button>
                        </div>

                        {/* MEGA MENU CONTENT */}

                        <div className="mx-auto grid max-h-[calc(75vh-125px)] w-full max-w-[1450px] grid-cols-4 gap-10 overflow-y-auto px-5 py-8 sm:px-10 lg:px-[7%] max-lg:grid-cols-3 max-md:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-7">

                            {/* DISCOVER COLUMN */}

                            <div className="border-r border-[#e9e5dd] pr-6 max-sm:border-r-0">
                                <p className="mb-5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#999187]">
                                    DISCOVER
                                </p>

                                <Link
                                    to={`/products?category_id=${activeCategory.id}`}
                                    onClick={closeMegaMenu}
                                    className="group mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#a88b5b] transition hover:text-[#292720]"
                                >
                                    SHOP ALL {activeCategory.name.toUpperCase()}

                                    <ArrowRight
                                        size={15}
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                </Link>

                                <p className="mb-5 max-w-[190px] text-[12px] leading-6 text-[#89847b]">
                                    Discover the latest styles and
                                    collections from NOVA.
                                </p>

                                <Link
                                    to="/products"
                                    onClick={closeMegaMenu}
                                    className="inline-block border-b border-[#c8b28e] pb-1 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#655d50] transition hover:text-[#a88b5b]"
                                >
                                    Explore All Products
                                </Link>
                            </div>

                            {/* DYNAMIC SUBCATEGORY GROUPS */}

                            {(activeCategory.subcategory_groups || [])
                                .filter((group) => group.status !== false)
                                .map((group) => (
                                    <div key={group.id}>
                                        <Link
                                            to={`/products?category_id=${activeCategory.id}&subcategory_group_id=${group.id}`}
                                            onClick={closeMegaMenu}
                                            className="mb-5 inline-block border-b border-[#c8b28e] pb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#a88b5b] transition hover:text-[#292720]"
                                        >
                                            {group.name}
                                        </Link>

                                        <div className="flex flex-col items-start gap-3.5">
                                            {(group.subcategories || [])
                                                .filter(
                                                    (subcategory) =>
                                                        subcategory.status !== false
                                                )
                                                .map((subcategory) => (
                                                    <Link
                                                        key={subcategory.id}
                                                        to={`/products?category_id=${activeCategory.id}&subcategory_group_id=${group.id}&subcategory_id=${subcategory.id}`}
                                                        onClick={closeMegaMenu}
                                                        className="text-[12px] text-[#6e695f] transition-all duration-300 hover:translate-x-1 hover:text-[#a88b5b]"
                                                    >
                                                        {subcategory.name}
                                                    </Link>
                                                ))}
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* MEGA MENU FOOTER */}

                        <div className="border-t border-[#e9e5dd] px-5 py-4 sm:px-10 lg:px-[7%]">
                            <Link
                                to={`/products?category_id=${activeCategory.id}`}
                                onClick={closeMegaMenu}
                                className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a88b5b] transition hover:text-[#292720]"
                            >
                                VIEW ALL {activeCategory.name.toUpperCase()} PRODUCTS →
                            </Link>
                        </div>
                    </>
                )}
            </div>

            {/* ANIMATIONS */}

            <style>
                {`
                    @keyframes dropReveal {
                        from {
                            opacity: 0;
                            transform: translateY(8px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                `}
            </style>
        </header>
    );
}

export default Navbar;

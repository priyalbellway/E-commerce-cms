
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Search,
    ChevronDown,
    X,
    ArrowRight,
    ShoppingBag,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";
import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getCart } from "../../../services/cartService";

function Navbar() {
    const { user, logout, isAuthenticated, authType } = useAuth();
    const navigate = useNavigate();

    const isCustomerAuthenticated =
        isAuthenticated && authType === "customer";

    const [profileOpen, setProfileOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState(null);

    const [search, setSearch] = useState("");
    const [products, setProducts] = useState([]);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);

    // Fetch categories and products
    useEffect(() => {
        const fetchNavbarData = async () => {
            try {
                const [categoryResponse, productResponse] =
                    await Promise.all([
                        getCategories(),
                        getProducts(),
                    ]);

                const categoryData = Array.isArray(categoryResponse)
                    ? categoryResponse
                    : categoryResponse?.data || [];

                const productData = Array.isArray(productResponse)
                    ? productResponse
                    : productResponse?.data || [];

                setCategories(categoryData);
                setProducts(productData);
            } catch (error) {
                console.error("Navbar data error:", error);
            }
        };

        fetchNavbarData();
    }, []);

    // Fetch cart count
    useEffect(() => {
        const fetchCartCount = async () => {
            if (!isCustomerAuthenticated) {
                setCartCount(0);
                return;
            }

            try {
                const response = await getCart();
                const items = response.data.data || [];

                const totalQuantity = items.reduce(
                    (total, item) => total + Number(item.quantity || 0),
                    0
                );

                setCartCount(totalQuantity);
            } catch (error) {
                console.error("Navbar cart error:", error);
                setCartCount(0);
            }
        };

        fetchCartCount();

        window.addEventListener("cartUpdated", fetchCartCount);

        return () => {
            window.removeEventListener("cartUpdated", fetchCartCount);
        };
    }, [isCustomerAuthenticated]);

    const activeCategories = categories.filter(
        (category) => category.status !== false
    );

    const normalizeText = (text) =>
        text.toLowerCase().replace(/[^a-z0-9]/g, "");

    const filteredProducts = products
        .filter((product) =>
            normalizeText(product.name || "").includes(
                normalizeText(search.trim())
            )
        )
        .slice(0, 6);

    // Toggle mega menu
    const handleCategoryClick = (category) => {
        setActiveCategory((previous) =>
            previous?.id === category.id ? null : category
        );

        setProfileOpen(false);
        setSuggestionsOpen(false);
    };

    const closeMegaMenu = () => {
        setActiveCategory(null);
    };

    // Search submit
    const handleSearch = (e) => {
        e.preventDefault();

        if (!search.trim()) return;

        navigate(`/products?search=${encodeURIComponent(search.trim())}`);

        setSearch("");
        setSuggestionsOpen(false);
        closeMegaMenu();
    };

    // Search suggestion click
    const handleSuggestionClick = (product) => {
        navigate(`/products/${product.id}`);

        setSearch("");
        setSuggestionsOpen(false);
        closeMegaMenu();
    };

    // Logout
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

    return (
        <header className="fixed left-0 top-0 z-[1000] w-full border-b border-[#292a2c] bg-[#101113]">

            {/* MAIN NAVBAR */}
            <div className="relative flex h-[82px] items-center justify-between px-[6%] max-sm:h-[70px] max-sm:px-4">

                {/* LEFT CATEGORY NAVIGATION */}
                <nav className="flex h-full items-center gap-8 max-sm:gap-3">
                    {activeCategories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => handleCategoryClick(category)}
                            aria-expanded={activeCategory?.id === category.id}
                            className={`relative flex h-full items-center gap-2 text-[12px] font-semibold tracking-[1.8px] transition-all duration-300 max-sm:text-[10px] ${
                                activeCategory?.id === category.id
                                    ? "text-[#c9a96e]"
                                    : "text-[#d0d0d0] hover:text-[#c9a96e]"
                            }`}
                        >
                            {category.name.toUpperCase()}

                            <ChevronDown
                                size={14}
                                className={`transition-transform duration-300 ${
                                    activeCategory?.id === category.id
                                        ? "rotate-180"
                                        : ""
                                }`}
                            />

                            <span
                                className={`absolute bottom-0 left-0 h-[2px] bg-[#c9a96e] transition-all duration-300 ${
                                    activeCategory?.id === category.id
                                        ? "w-full"
                                        : "w-0"
                                }`}
                            />
                        </button>
                    ))}
                </nav>

                {/* CENTER LOGO */}
                <Link
                    to="/"
                    onClick={closeMegaMenu}
                    className="absolute left-1/2 -translate-x-1/2 font-serif text-[34px] font-bold tracking-[3px] text-white max-sm:text-2xl"
                >
                    NOVA<span className="text-[#c9a96e]">.</span>
                </Link>

                {/* RIGHT NAVIGATION */}
                <div className="flex items-center gap-5 max-sm:gap-3">

                    {/* SEARCH */}
                    <div className="relative max-sm:hidden">
                        <form
                            onSubmit={handleSearch}
                            className="flex h-[40px] w-[230px] items-center gap-2 rounded-sm border border-[#343538] bg-[#1b1c1f] px-3 transition-all duration-300 focus-within:border-[#c9a96e] max-md:w-[170px]"
                        >
                            <Search
                                size={17}
                                className="shrink-0 text-[#c9a96e]"
                            />

                            <input
                                type="search"
                                placeholder="Search products..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setSuggestionsOpen(true);
                                    closeMegaMenu();
                                }}
                                onFocus={() => {
                                    setSuggestionsOpen(true);
                                    closeMegaMenu();
                                }}
                                onBlur={() => {
                                    setTimeout(
                                        () => setSuggestionsOpen(false),
                                        150
                                    );
                                }}
                                className="w-full bg-transparent text-[12px] text-white outline-none placeholder:text-[#888]"
                            />
                        </form>

                        {/* SEARCH SUGGESTIONS */}
                        {suggestionsOpen && search.trim() && (
                            <div className="absolute left-0 top-full z-[1200] mt-2 w-full overflow-hidden rounded-sm border border-[#37383b] bg-[#1b1c1f] shadow-2xl">
                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => (
                                        <button
                                            key={product.id}
                                            type="button"
                                            onMouseDown={(e) =>
                                                e.preventDefault()
                                            }
                                            onClick={() =>
                                                handleSuggestionClick(product)
                                            }
                                            className="flex w-full items-center gap-3 border-b border-[#303134] px-4 py-3 text-left text-[12px] text-[#ddd] transition hover:bg-[#292a2c] hover:text-[#c9a96e]"
                                        >
                                            <Search
                                                size={13}
                                                className="text-[#c9a96e]"
                                            />
                                            {product.name}
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-4 py-3 text-[12px] text-[#999]">
                                        No products found.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* SHOPPING BAG */}
                    <Link
                        to="/cart"
                        onClick={() => {
                            closeMegaMenu();
                            setProfileOpen(false);
                            setSuggestionsOpen(false);
                        }}
                        aria-label={`Shopping bag, ${cartCount} items`}
                        className="relative grid h-[40px] w-[40px] place-items-center rounded-full border border-[#343538] bg-[#1b1c1f] text-white transition-all duration-300 hover:border-[#c9a96e] hover:text-[#c9a96e]"
                    >
                        <ShoppingBag size={19} strokeWidth={1.6} />

                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#c9a96e] px-1 text-[10px] font-bold text-[#101113]">
                                {cartCount > 99 ? "99+" : cartCount}
                            </span>
                        )}
                    </Link>

                    {/* PROFILE */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setProfileOpen(!profileOpen);
                                closeMegaMenu();
                                setSuggestionsOpen(false);
                            }}
                            aria-label="Customer account"
                            aria-expanded={profileOpen}
                            className="grid h-[40px] w-[40px] place-items-center rounded-full border border-[#343538] bg-[#1b1c1f] text-white transition-all duration-300 hover:border-[#c9a96e] hover:text-[#c9a96e]"
                        >
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                            >
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                            </svg>
                        </button>

                        {/* PROFILE DROPDOWN */}
                        {profileOpen && (
                            <div className="absolute right-0 top-[50px] z-[1200] min-w-[240px] rounded-sm border border-[#37383b] bg-[#1b1c1f] p-5 shadow-2xl">
                                <p className="mb-4 text-[10px] tracking-[2px] text-[#c9a96e]">
                                    MY ACCOUNT
                                </p>

                                {isCustomerAuthenticated ? (
                                    <>
                                        <div className="flex flex-col gap-1 border-b border-[#333] pb-4">
                                            <strong className="text-sm text-white">
                                                {user?.name}
                                            </strong>

                                            <span className="break-all text-[11px] text-[#999]">
                                                {user?.email}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="mt-4 w-full rounded-sm border border-[#57462d] bg-[#302a22] p-3 text-sm text-[#d6b77c] transition hover:bg-[#493a29]"
                                        >
                                            Logout →
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        <p className="text-[12px] text-[#aaa]">
                                            Sign in to continue shopping.
                                        </p>

                                        <Link
                                            to="/login"
                                            onClick={() =>
                                                setProfileOpen(false)
                                            }
                                            className="rounded-sm bg-[#c9a96e] p-3 text-center text-[13px] font-semibold text-[#101113] transition hover:bg-[#e0c28a]"
                                        >
                                            Login
                                        </Link>

                                        <Link
                                            to="/register"
                                            onClick={() =>
                                                setProfileOpen(false)
                                            }
                                            className="rounded-sm border border-[#57462d] p-3 text-center text-[13px] text-[#d6b77c] transition hover:bg-[#302a22]"
                                        >
                                            Create Account
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ANIMATED FULL WIDTH MEGA MENU */}
            <div
                className={`absolute left-0 top-full w-full overflow-hidden border-t border-[#292a2c] bg-[#17181b] shadow-2xl transition-all duration-500 ease-in-out ${
                    activeCategory
                        ? "max-h-[75vh] translate-y-0 opacity-100"
                        : "pointer-events-none max-h-0 -translate-y-2 opacity-0"
                }`}
            >
                {activeCategory && (
                    <>
                        {/* MENU HEADER */}
                        <div className="flex items-center justify-between border-b border-[#303134] px-[7%] py-5">
                            <div>
                                <p className="mb-1 text-[10px] tracking-[2px] text-[#888]">
                                    EXPLORE NOVA
                                </p>

                                <h2 className="font-serif text-[23px] tracking-wide text-white">
                                    {activeCategory.name}
                                    <span className="text-[#c9a96e]">
                                        {" "}Collection
                                    </span>
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeMegaMenu}
                                className="flex items-center gap-2 text-[11px] tracking-[1px] text-[#999] transition hover:text-[#c9a96e]"
                            >
                                CLOSE
                                <X size={17} />
                            </button>
                        </div>

                        {/* MENU CONTENT */}
                        <div className="mx-auto grid max-h-[calc(75vh-130px)] w-full max-w-[1400px] grid-cols-4 gap-10 overflow-y-auto px-[7%] py-8 max-lg:grid-cols-3 max-md:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-7">

                            {/* SHOP ALL COLUMN */}
                            <div className="border-r border-[#303134] pr-6 max-sm:border-r-0">
                                <p className="mb-5 text-[10px] font-semibold tracking-[2px] text-[#777]">
                                    DISCOVER
                                </p>

                                <Link
                                    to={`/products?category_id=${activeCategory.id}`}
                                    onClick={closeMegaMenu}
                                    className="group mb-5 flex items-center gap-2 text-[13px] font-bold tracking-[1px] text-[#c9a96e] transition hover:text-white"
                                >
                                    SHOP ALL {activeCategory.name.toUpperCase()}
                                    <ArrowRight
                                        size={15}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>

                                <p className="mb-5 max-w-[180px] text-[12px] leading-6 text-[#858585]">
                                    Discover the latest styles and collections from NOVA.
                                </p>

                                <Link
                                    to="/products"
                                    onClick={closeMegaMenu}
                                    className="inline-block border-b border-[#57462d] pb-1 text-[11px] tracking-[1px] text-[#aaa] transition hover:text-[#c9a96e]"
                                >
                                    EXPLORE ALL PRODUCTS
                                </Link>
                            </div>

                            {/* DYNAMIC GROUPS */}
                            {(activeCategory.subcategory_groups || [])
                                .filter((group) => group.status !== false)
                                .map((group) => (
                                    <div key={group.id}>
                                        <Link
                                            to={`/products?category_id=${activeCategory.id}&subcategory_group_id=${group.id}`}
                                            onClick={closeMegaMenu}
                                            className="mb-5 inline-block border-b border-[#57462d] pb-2 text-[12px] font-bold tracking-[1.5px] text-[#c9a96e] transition hover:text-white"
                                        >
                                            {group.name.toUpperCase()}
                                        </Link>

                                        <div className="flex flex-col items-start gap-4">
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
                                                        className="text-[13px] text-[#b5b5b5] transition-all duration-300 hover:translate-x-1 hover:text-[#c9a96e]"
                                                    >
                                                        {subcategory.name}
                                                    </Link>
                                                ))}
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* BOTTOM LINK */}
                        <div className="border-t border-[#303134] px-[7%] py-4">
                            <Link
                                to={`/products?category_id=${activeCategory.id}`}
                                onClick={closeMegaMenu}
                                className="text-[10px] font-semibold tracking-[2px] text-[#c9a96e] transition hover:text-white"
                            >
                                VIEW ALL {activeCategory.name.toUpperCase()} PRODUCTS →
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </header>
    );
}

export default Navbar;

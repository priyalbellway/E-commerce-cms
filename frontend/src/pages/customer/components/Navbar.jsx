
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";
import { getProducts } from "../../../services/productService";

function Navbar() {
    const { user, logout, isAuthenticated, authType } = useAuth();
    // Only show customer authentication on public website
    const isCustomerAuthenticated =
    isAuthenticated && authType === "customer";
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const [search, setSearch] = useState("");
    const [products, setProducts] = useState([]);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);

    // Fetch products for search suggestions
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getProducts();
                setProducts(Array.isArray(data) ? data : data.data || []);
            } catch (error) {
                console.error("Search products error:", error);
            }
        };

        fetchProducts();
    }, []);

    // Filter products based on search input
    
    const normalizeText = (text) => {
    return text.toLowerCase().replace(/[^a-z0-9]/g, "");
};

    const filteredProducts = products
    .filter((product) =>
        normalizeText(product.name || "").includes(
            normalizeText(search.trim())
        )
    )
    .slice(0, 6);

    // Search submit
    const handleSearch = (e) => {
        e.preventDefault();

        if (!search.trim()) return;

        navigate(`/products?search=${encodeURIComponent(search.trim())}`);
        setSearch("");
        setSuggestionsOpen(false);
    };

    // Select a suggestion
    const handleSuggestionClick = (product) => {
        navigate(`/products/${product.id}`);
        setSearch("");
        setSuggestionsOpen(false);
    };

    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            logout();
            setProfileOpen(false);
            navigate("/login");
        }
    };

    return (
        <header className="fixed top-0 left-0 z-[1000] flex h-[82px] w-full items-center justify-between border-b border-[#292a2c] bg-[#101113] px-[5%] max-sm:h-[70px] max-sm:px-[3%]">

            {/* LEFT NAVIGATION */}
            <div className="flex items-center gap-7 max-sm:gap-2">

                {/* MENU */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setMenuOpen(!menuOpen);
                            setProfileOpen(false);
                        }}
                        className="flex items-center gap-2.5 bg-transparent text-[13px] text-[#d1d1d1] transition hover:text-[#c9a96e]"
                        aria-expanded={menuOpen}
                    >
                        <span className="flex w-[19px] flex-col gap-[5px]">
                            <span className="h-[1.5px] w-[19px] bg-white" />
                            <span className={`h-[1.5px] bg-white transition-all ${menuOpen ? "w-3" : "w-[19px]"}`} />
                            <span className="h-[1.5px] w-[19px] bg-white" />
                        </span>

                        <span className="max-sm:hidden">Menu</span>
                    </button>

                    {menuOpen && (
                        <div className="absolute left-0 top-[48px] min-w-[210px] rounded-lg border border-[#37383b] bg-[#1b1c1f] p-[17px] shadow-xl">
                            <p className="mb-[13px] text-[10px] tracking-[1.5px] text-[#c9a96e]">
                                EXPLORE NOVA
                            </p>

                            <Link to="/" onClick={() => setMenuOpen(false)}
                                className="block border-b border-[#303134] px-[5px] py-[11px] text-[13px] text-[#dedede] hover:text-[#c9a96e]">
                                Home
                            </Link>

                            <Link to="/products" onClick={() => setMenuOpen(false)}
                                className="block border-b border-[#303134] px-[5px] py-[11px] text-[13px] text-[#dedede] hover:text-[#c9a96e]">
                                All Products
                            </Link>

                            <Link to="/categories" onClick={() => setMenuOpen(false)}
                                className="block px-[5px] py-[11px] text-[13px] text-[#dedede] hover:text-[#c9a96e]">
                                All Categories
                            </Link>
                        </div>
                    )}
                </div>

                {/* DESKTOP LINKS */}
                <nav className="flex items-center gap-6 max-sm:hidden">
                    <Link to="/products" className="text-[13px] text-[#d1d1d1] transition hover:text-[#c9a96e]">
                        Products
                    </Link>

                    <Link to="/categories" className="text-[13px] text-[#d1d1d1] transition hover:text-[#c9a96e]">
                        Categories
                    </Link>
                </nav>
            </div>

            {/* CENTER LOGO */}
            <Link to="/" className="absolute left-1/2 -translate-x-1/2 font-serif text-[32px] font-bold tracking-[2px] text-white max-sm:text-2xl">
                NOVA<span className="text-[#c9a96e]">.</span>
            </Link>

            {/* RIGHT NAVIGATION */}
            <div className="flex items-center gap-7 max-sm:gap-2">

                {/* SEARCH WITH AUTOCOMPLETE */}
                <div className="relative max-sm:hidden">

                    <form
                        onSubmit={handleSearch}
                        className="flex h-[39px] w-[220px] items-center gap-2 rounded-[5px] border border-[#333538] bg-[#202124] px-[10px] transition focus-within:border-[#c9a96e] max-md:w-[170px]"
                    >
                        <Search size={19} className="shrink-0 text-[#c9a96e]" />

                        <input
                            type="search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setSuggestionsOpen(true);
                            }}
                            onFocus={() => setSuggestionsOpen(true)}
                            onBlur={() => {
                                setTimeout(() => setSuggestionsOpen(false), 150);
                            }}
                            className="min-w-0 w-full bg-transparent text-[12px] text-white outline-none placeholder:text-[#888]"
                        />
                    </form>

                   
{/* SUGGESTIONS DROPDOWN */}
{suggestionsOpen && search.trim() && (
    <div className="absolute left-0 top-full z-[1100] mt-1 w-full overflow-hidden rounded-md border border-[#37383b] bg-[#1b1c1f] shadow-xl">

        {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
                <button
                    key={product.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSuggestionClick(product)}
                    className="flex w-full items-center gap-3 border-b border-[#303134] px-3 py-3 text-left text-[12px] text-[#dedede] transition last:border-b-0 hover:bg-[#292a2c] hover:text-[#c9a96e]"
                >
                    <Search
                        size={14}
                        className="shrink-0 text-[#c9a96e]"
                    />

                    <span>{product.name}</span>
                </button>
            ))
        ) : (
            <p className="px-3 py-3 text-[12px] text-[#999]">
                No products found.
            </p>
        )}
    </div>
)}

                </div>

                {/* PROFILE */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setProfileOpen(!profileOpen);
                            setMenuOpen(false);
                        }}
                        aria-label="Customer account"
                        aria-expanded={profileOpen}
                        className="grid h-[39px] w-[39px] place-items-center rounded-full border border-[#333538] bg-[#202124] text-white transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                    >
                        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                        </svg>
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 top-[48px] min-w-[235px] rounded-lg border border-[#37383b] bg-[#1b1c1f] p-[17px] shadow-xl">
                            <p className="mb-[13px] text-[10px] tracking-[1.5px] text-[#c9a96e]">
                                MY ACCOUNT
                            </p>

                            {isCustomerAuthenticated ? (
                                <>
                                    <div className="flex flex-col gap-[6px] py-2 pb-[15px]">
                                        <strong className="text-[14px] text-white">
                                            {user?.name}
                                        </strong>

                                        <span className="break-all text-[11px] text-[#999]">
                                            {user?.email}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full rounded-[5px] border border-[#57462d] bg-[#302a22] p-[10px] text-[#d6b77c] transition hover:bg-[#493a29]"
                                    >
                                        Logout →
                                    </button>
                                </>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    <p className="text-[12px] text-[#aaa]">
                                        Sign in to continue shopping.
                                    </p>

                                    <Link to="/login" onClick={() => setProfileOpen(false)}
                                        className="rounded-[5px] bg-[#c9a96e] p-[10px] text-center text-[13px] font-semibold text-[#101113] hover:bg-[#e0c28a]">
                                        Login
                                    </Link>

                                    <Link to="/register" onClick={() => setProfileOpen(false)}
                                        className="rounded-[5px] border border-[#57462d] p-[10px] text-center text-[13px] text-[#d6b77c] hover:bg-[#302a22]">
                                        Create Account
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    Award,
    Image,
    ImageOff,
    CheckCircle,
    XCircle,
} from "lucide-react";

import {getBrands,  deleteBrand } from "../../../services/brandService";




function Brands() {
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Fetch brands
    const fetchBrands = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getBrands();

            const brandData =
                response?.data?.data ??
                response?.data ??
                [];

            setBrands(
                Array.isArray(brandData) ? brandData : []
            );
        } catch (err) {
            console.error("Brand fetch error:", err);
            setError("Unable to load brands. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    // Summary calculations
    const totalBrands = brands.length;

    const activeBrands = brands.filter(
        (brand) => brand.status === true
    ).length;

    const inactiveBrands = totalBrands - activeBrands;

    const brandsWithLogos = brands.filter(
        (brand) => brand.logo
    ).length;

    const brandsWithoutLogos =
        totalBrands - brandsWithLogos;

    // Search brands
    const filteredBrands = brands.filter((brand) =>
        brand.name
            ?.toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    // Delete brand
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this brand?"
        );

        if (!confirmDelete) return;

        try {
            await deleteBrand(id);

            alert("Brand deleted successfully!");

            await fetchBrands();
        } catch (err) {
            console.error("Delete brand error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete brand."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#101113] p-5 text-[#f4f1e9] sm:p-8">

            {/* PAGE HEADER */}
            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

                <div>
                    <p className="text-xs font-semibold tracking-[3px] text-[#c9a96e]">
                        NOVA / CATALOG
                    </p>

                    <h1 className="mt-3 font-serif text-3xl font-semibold">
                        Brand Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Organize and manage your store brands.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchBrands}
                        disabled={loading}
                        className="flex items-center gap-2 border border-white/15 px-4 py-3 text-sm text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/brands/add")}
                        className="flex items-center gap-2 bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#ddbd85]"
                    >
                        <Plus size={18} />
                        Add Brand
                    </button>

                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-[#c9a96e]/50">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">Total Brands</p>
                        <Award size={17} className="text-[#c9a96e]" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold">
                        {loading ? "..." : totalBrands}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Brands in your store
                    </p>
                </div>

                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-green-500/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">Active Brands</p>
                        <CheckCircle size={17} className="text-green-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-green-400">
                        {loading ? "..." : activeBrands}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Currently active brands
                    </p>
                </div>

                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-red-500/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">Inactive Brands</p>
                        <XCircle size={17} className="text-red-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-red-400">
                        {loading ? "..." : inactiveBrands}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Currently inactive brands
                    </p>
                </div>

                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-blue-400/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">With Logos</p>
                        <Image size={17} className="text-blue-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-blue-400">
                        {loading ? "..." : brandsWithLogos}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        {brandsWithoutLogos} brands without logos
                    </p>
                </div>

            </div>

            {/* BRAND LIST */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

                <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-serif text-base font-semibold">
                            All Brands
                        </h2>

                        <p className="mt-0.5 text-[10px] text-gray-500">
                            View and manage your store brands
                        </p>
                    </div>

                    <p className="text-[11px] text-gray-400">
                        Showing {filteredBrands.length} of {totalBrands} brands
                    </p>
                </div>

                {/* SEARCH */}
                <div className="border-b border-white/10 p-4">
                    <div className="relative max-w-md">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search brand name..."
                            className="h-10 w-full border border-white/10 bg-[#222426] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-gray-500 focus:border-[#c9a96e]"
                        />
                    </div>
                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading brands...
                    </div>

                ) : error ? (
                    <div className="p-16 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={fetchBrands}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>

                ) : filteredBrands.length === 0 ? (
                    <div className="p-16 text-center">
                        <Award
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No brands found.
                        </p>

                        <p className="mt-2 text-xs text-gray-600">
                            Try another search or add a new brand.
                        </p>
                    </div>

                ) : (

                    <div className="divide-y divide-white/10">

                        {filteredBrands.map((brand) => (

                            <div
                                key={brand.id}
                                className="flex flex-col gap-3 px-4 py-3 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
                            >

                                {/* BRAND INFORMATION */}
                                <div className="flex min-w-0 items-center gap-4">

                                    <div className="grid h-[55px] w-[55px] shrink-0 place-items-center overflow-hidden border border-white/10 bg-[#222426]">
                                        {brand.logo ? (
                                            <img
                                                src={
                                                    brand.logo.startsWith("http")
                                                        ? brand.logo
                                                        : `http://127.0.0.1:8000/storage/${brand.logo}`
                                                }
                                                alt={brand.name}
                                                className="h-full w-full object-contain p-1"
                                            />
                                        ) : (
                                            <Award
                                                size={25}
                                                className="text-gray-500"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="mb-1 text-[10px] tracking-wider text-gray-500">
                                            BRAND #{brand.id}
                                        </p>

                                        <h3 className="truncate text-sm font-semibold text-[#f4f1e9]">
                                            {brand.name}
                                        </h3>

                                        <p className="mt-1 max-w-[350px] truncate text-xs text-gray-500">
                                            {brand.description || "No description available"}
                                        </p>

                                        <p className="mt-1 text-[10px] text-gray-600">
                                            Slug: {brand.slug}
                                        </p>
                                    </div>
                                </div>

                                {/* BRAND STATUS AND ACTIONS */}
                                <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end sm:gap-8">

                                    <div className="min-w-[90px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Logo Status
                                        </p>

                                        <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${
                                            brand.logo
                                                ? "bg-green-500/10 text-green-400"
                                                : "bg-red-500/10 text-red-400"
                                        }`}>
                                            {brand.logo ? "Uploaded" : "Missing"}
                                        </span>
                                    </div>

                                    <div className="min-w-[90px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Brand Status
                                        </p>

                                        <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${
                                            brand.status
                                                ? "bg-green-500/10 text-green-400"
                                                : "bg-red-500/10 text-red-400"
                                        }`}>
                                            {brand.status ? "Active" : "Inactive"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-3 border-l border-white/10 pl-4">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/admin/brands/edit/${brand.id}`)
                                            }
                                            title="Edit Brand"
                                            className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(brand.id)}
                                            title="Delete Brand"
                                            className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-red-400 hover:text-red-400"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {!loading && !error && brands.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500">
                    <p>Total {totalBrands} brands in your store</p>
                    <p>NOVA Brand Management</p>
                </div>
            )}
        </div>
    );
}

export default Brands;

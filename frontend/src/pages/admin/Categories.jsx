
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    FolderOpen,
    Package,
    Image,
    ImageOff,
} from "lucide-react";

import {
    getCategories,
    deleteCategory,
} from "../../services/categoryService";

function Categories() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Fetch categories
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getCategories();

            const categoryData =
                response?.data?.data ??
                response?.data ??
                [];

            setCategories(
                Array.isArray(categoryData) ? categoryData : []
            );
        } catch (err) {
            console.error("Category fetch error:", err);
            setError("Unable to load categories. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Summary calculations
    const totalCategories = categories.length;

    const totalProducts = categories.reduce(
        (total, category) =>
            total + Number(category.products_count || 0),
        0
    );

    const categoriesWithImages = categories.filter(
        (category) => category.image_url
    ).length;

    const categoriesWithoutImages =
        totalCategories - categoriesWithImages;

    // Search categories
    const filteredCategories = categories.filter((category) =>
        category.name
            ?.toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    // Delete category
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) return;

        try {
            await deleteCategory(id);

            alert("Category deleted successfully!");

            await fetchCategories();
        } catch (err) {
            console.error("Delete category error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete category."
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
                        Category Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Organize and manage your store categories.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchCategories}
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
                        onClick={() => navigate("/admin/categories/add")}
                        className="flex items-center gap-2 bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#ddbd85]"
                    >
                        <Plus size={18} />
                        Add Category
                    </button>

                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                {/* Total Categories */}
                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-[#c9a96e]/50">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Total Categories
                        </p>

                        <FolderOpen
                            size={17}
                            className="text-[#c9a96e]"
                        />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold">
                        {loading ? "..." : totalCategories}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Categories in your store
                    </p>
                </div>

                {/* Total Products */}
                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-blue-400/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Total Products
                        </p>

                        <Package
                            size={17}
                            className="text-blue-400"
                        />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-blue-400">
                        {loading ? "..." : totalProducts}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Products across all categories
                    </p>
                </div>

                {/* Categories With Images */}
                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-green-500/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            With Images
                        </p>

                        <Image
                            size={17}
                            className="text-green-400"
                        />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-green-400">
                        {loading ? "..." : categoriesWithImages}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Categories with uploaded images
                    </p>
                </div>

                {/* Categories Without Images */}
                <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-red-500/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Without Images
                        </p>

                        <ImageOff
                            size={17}
                            className="text-red-400"
                        />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-red-400">
                        {loading ? "..." : categoriesWithoutImages}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Categories without images
                    </p>
                </div>

            </div>

            {/* CATEGORY LIST SECTION */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

                {/* SECTION HEADER */}
                <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">

                    <div>
                        <h2 className="font-serif text-base font-semibold">
                            All Categories
                        </h2>

                        <p className="mt-0.5 text-[10px] text-gray-500">
                            View and manage your store categories
                        </p>
                    </div>

                    <p className="text-[11px] text-gray-400">
                        Showing {filteredCategories.length} of {totalCategories} categories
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
                            placeholder="Search category name..."
                            className="h-10 w-full border border-white/10 bg-[#222426] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-gray-500 focus:border-[#c9a96e]"
                        />
                    </div>

                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading categories...
                    </div>

                ) : error ? (
                    <div className="p-16 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={fetchCategories}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>

                ) : filteredCategories.length === 0 ? (
                    <div className="p-16 text-center">

                        <FolderOpen
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No categories found.
                        </p>

                        <p className="mt-2 text-xs text-gray-600">
                            Try another search or add a new category.
                        </p>

                    </div>

                ) : (

                    /* CATEGORY ROWS */
                    <div className="divide-y divide-white/10">

                        {filteredCategories.map((category) => (

                            <div
                                key={category.id}
                                className="flex flex-col gap-3 px-4 py-3 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
                            >

                                {/* CATEGORY INFORMATION */}
                                <div className="flex min-w-0 items-center gap-4">

                                    {/* CATEGORY IMAGE */}
                                    <div className="h-[55px] w-[55px] shrink-0 overflow-hidden border border-white/10 bg-[#222426]">

                                        {category.image_url ? (
                                            <img
                                                src={category.image_url}
                                                alt={category.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="grid h-full w-full place-items-center">
                                                <FolderOpen
                                                    size={25}
                                                    className="text-gray-500"
                                                />
                                            </div>
                                        )}

                                    </div>

                                    {/* CATEGORY DETAILS */}
                                    <div className="min-w-0">

                                        <p className="mb-1 text-[10px] tracking-wider text-gray-500">
                                            CATEGORY #{category.id}
                                        </p>

                                        <h3 className="truncate text-sm font-semibold text-[#f4f1e9]">
                                            {category.name}
                                        </h3>

                                        <p className="mt-1 max-w-[350px] truncate text-xs text-gray-500">
                                            {category.description || "No description available"}
                                        </p>

                                        <p className="mt-2 text-xs text-[#c9a96e] sm:hidden">
                                            {category.products_count ?? 0} Products
                                        </p>

                                    </div>
                                </div>

                                {/* CATEGORY PRODUCTS AND ACTIONS */}
                                <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end sm:gap-8">

                                    {/* PRODUCT COUNT */}
                                    <div className="min-w-[90px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Products
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-white">
                                            {category.products_count ?? 0} items
                                        </p>
                                    </div>

                                    {/* IMAGE STATUS */}
                                    <div className="min-w-[90px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Image Status
                                        </p>

                                        <span
                                            className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${
                                                category.image_url
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-red-500/10 text-red-400"
                                            }`}
                                        >
                                            {category.image_url ? "Uploaded" : "Missing"}
                                        </span>
                                    </div>

                                    {/* ACTIONS */}
                                    <div className="flex items-center gap-3 border-l border-white/10 pl-4">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/admin/categories/edit/${category.id}`)
                                            }
                                            title="Edit Category"
                                            className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(category.id)
                                            }
                                            title="Delete Category"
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

            {/* FOOTER INFORMATION */}
            {!loading && !error && categories.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500">
                    <p>
                        Total {totalCategories} categories in your store
                    </p>

                    <p>
                        NOVA Category Management
                    </p>
                </div>
            )}

        </div>
    );
}

export default Categories;

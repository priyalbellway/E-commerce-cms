
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    Package,
    Boxes,
    CheckCircle,
    XCircle,
    Filter,
    Sparkles
} from "lucide-react";

import {
    getAdminProducts,
    deleteProduct,
     updateProduct
} from "../../../services/productService";

import { useAuth } from "../../../context/AuthContext";


function Products() {
    const navigate = useNavigate();
    const { hasPermission } = useAuth();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const canCreate = hasPermission("create-products");
    const canEdit = hasPermission("edit-products");
    const canDelete = hasPermission("delete-products");

    // Check product status
    const isActive = (product) => {
        return (
            product.status === "active" ||
            product.status === 1 ||
            product.status === true
        );
    };

    // Fetch products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminProducts();

            const productData =
                response?.data?.data ??
                response?.data ??
                [];

            setProducts(
                Array.isArray(productData) ? productData : []
            );

        } catch (error) {
            console.error("Product fetch error:", error);
            setError("Unable to load products. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);


    // Check whether product is trending
const isTrending = (product) =>
    product.is_trending === true ||
    product.is_trending === 1 ||
    product.is_trending === "1";

// Toggle Trending status
const handleTrendingToggle = async (product) => {
    const newTrendingStatus = !isTrending(product);

    try {
        const formData = new FormData();

        // Laravel PUT method spoofing
        formData.append("_method", "PUT");
        formData.append("is_trending", newTrendingStatus ? "1" : "0");

        await updateProduct(product.id, formData);

        setProducts((prevProducts) =>
            prevProducts.map((item) =>
                item.id === product.id
                    ? { ...item, is_trending: newTrendingStatus }
                    : item
            )
        );
    } catch (error) {
        console.error("Trending status update failed:", error);
        alert(
            error.response?.data?.message ||
            "Unable to update Trending status."
        );
    }
};
    // Get unique categories
    const categories = [
        ...new Set(
            products
                .map((product) =>
                    product.category?.name || product.category_name
                )
                .filter(Boolean)
        )
    ];

    // Summary calculations
    const totalProducts = products.length;

    const activeProducts = products.filter(isActive).length;

    const inactiveProducts = totalProducts - activeProducts;

    const totalStock = products.reduce(
        (total, product) => total + Number(product.stock || 0),
        0
    );

    // Search and filter products
    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            ?.toLowerCase()
            .includes(search.trim().toLowerCase());

        const categoryName =
            product.category?.name ||
            product.category_name ||
            "";

        const matchesCategory =
            categoryFilter === "all" ||
            categoryName === categoryFilter;

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && isActive(product)) ||
            (statusFilter === "inactive" && !isActive(product));

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Delete product
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await deleteProduct(id);
            alert("Product deleted successfully!");
            await fetchProducts();
        } catch (error) {
            console.error("Delete product error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete product."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#101113] p-5 text-[#f4f1e9] sm:p-8">

            {/* PAGE HEADER */}
            <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                <div>
                    <p className="text-xs font-semibold tracking-[3px] text-[#c9a96e]">
                        NOVA / CATALOG
                    </p>

                    <h1 className="mt-3 font-serif text-3xl font-semibold">
                        Product Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Organize, manage and monitor your store products.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchProducts}
                        disabled={loading}
                        className="flex items-center gap-2 border border-white/15 px-4 py-3 text-sm text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    {canCreate && (
                        <button
                            type="button"
                            onClick={() => navigate("/admin/products/add")}
                            className="flex items-center gap-2 bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#ddbd85]"
                        >
                            <Plus size={18} />
                            Add Product
                        </button>
                    )}

                </div>
            </div>

           {/* SUMMARY CARDS */}
<div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

    {/* Total Products */}
    <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-[#c9a96e]/50">
        <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">Total Products</p>
            <Package size={17} className="text-[#c9a96e]" />
        </div>

        <h2 className="mt-2 font-serif text-2xl font-semibold">
            {loading ? "..." : totalProducts}
        </h2>

        <p className="mt-1 text-[10px] text-gray-500">
            Products in your catalog
        </p>
    </div>

    {/* Active Products */}
    <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-green-500/40">
        <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">Active Products</p>
            <CheckCircle size={17} className="text-green-400" />
        </div>

        <h2 className="mt-2 font-serif text-2xl font-semibold text-green-400">
            {loading ? "..." : activeProducts}
        </h2>

        <p className="mt-1 text-[10px] text-gray-500">
            Currently available products
        </p>
    </div>

    {/* Inactive Products */}
    <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-red-500/40">
        <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">Inactive Products</p>
            <XCircle size={17} className="text-red-400" />
        </div>

        <h2 className="mt-2 font-serif text-2xl font-semibold text-red-400">
            {loading ? "..." : inactiveProducts}
        </h2>

        <p className="mt-1 text-[10px] text-gray-500">
            Currently unavailable products
        </p>
    </div>

    {/* Total Stock */}
    <div className="border border-white/10 bg-[#18191b] p-3 transition hover:border-blue-400/40">
        <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">Total Stock</p>
            <Boxes size={17} className="text-blue-400" />
        </div>

        <h2 className="mt-2 font-serif text-2xl font-semibold text-blue-400">
            {loading ? "..." : totalStock}
        </h2>

        <p className="mt-1 text-[10px] text-gray-500">
            Total available inventory units
        </p>
    </div>

</div>

            {/* PRODUCT LIST SECTION */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

               {/* SECTION HEADER */}
<div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">

    <div>
        <h2 className="font-serif text-base font-semibold">
            All Products
        </h2>

        <p className="mt-0.5 text-[10px] text-gray-500">
            View and manage your product inventory
        </p>
    </div>

    <p className="text-[11px] text-gray-400">
        Showing {filteredProducts.length} of {totalProducts} products
    </p>

</div>

                {/* SEARCH AND FILTERS */}
                <div className="grid grid-cols-1 gap-3 border-b border-white/10 p-5 md:grid-cols-3">

                    {/* Search */}
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search product name..."
                            className="h-11 w-full border border-white/10 bg-[#222426] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-[#c9a96e]"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="relative">
                        <Filter
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="h-11 w-full appearance-none border border-white/10 bg-[#222426] px-10 text-sm text-gray-300 outline-none focus:border-[#c9a96e]"
                        >
                            <option value="all">All Categories</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-11 w-full border border-white/10 bg-[#222426] px-3 text-sm text-gray-300 outline-none focus:border-[#c9a96e]"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading products...
                    </div>

                ) : error ? (
                    <div className="p-16 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={fetchProducts}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>

                ) : filteredProducts.length === 0 ? (
                    <div className="p-16 text-center">
                        <Package
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No products found.
                        </p>

                        <p className="mt-2 text-xs text-gray-600">
                            Try changing your search or filters.
                        </p>
                    </div>

                ) : (

                    /* PRODUCT ROWS */
                    <div className="divide-y divide-white/10">

                        {filteredProducts.map((product, index) => {
                            const active = isActive(product);

                            return (
                                <div
    key={product.id}
    className="flex flex-col gap-3 px-4 py-3 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3"
>

                                    {/* PRODUCT INFORMATION */}
                                    <div className="flex min-w-0 items-center gap-4">

                                       
{/* PRODUCT IMAGE */}
<div className="h-[55px] w-[55px] shrink-0 overflow-hidden border border-white/10 bg-[#222426]">
    {product.image_url || product.images?.[0]?.image_url ? (
        <img
            src={
                product.image_url ||
                product.images[0].image_url
            }
            alt={product.name}
            className="h-full w-full object-cover"
        />
    ) : (
        <div className="grid h-full w-full place-items-center">
            <Package
                size={25}
                className="text-gray-500"
            />
        </div>
    )}
</div>


                                        {/* PRODUCT DETAILS */}
                                        <div className="min-w-0">
                                            <p className="mb-1 text-[10px] tracking-wider text-gray-500">
                                                PRODUCT #{product.id}
                                            </p>

                                            <h3 className="truncate text-sm font-semibold text-[#f4f1e9]">
                                                {product.name}
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {product.category?.name ||
                                                    product.category_name ||
                                                    "Uncategorized"}
                                            </p>

                                           <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                   <span className="text-sm font-semibold text-[#c9a96e]">
              ₹{Number(product.price || 0).toFixed(2)}
    </span>

    {Number(product.discount) > 0 && (
        <>
            <span className="text-xs text-gray-500 line-through">
                ₹{Number(product.mrp || 0).toFixed(2)}
            </span>

            <span className="text-[10px] text-green-400">
                {Number(product.discount)}% OFF
            </span>
        </>
    )}
</div>
                                        </div>
                                    </div>

                                    {/* PRODUCT STOCK AND PRICE */}
                                    <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end sm:gap-8">

                                        <div className="min-w-[75px]">
                                            <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                                Price
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-white">
                                                ₹{Number(product.price || 0).toFixed(2)}
                                            </p>
                                        </div>

                                        <div className="min-w-[65px]">
                                            <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                                Stock
                                            </p>

                                            <p className="mt-2 text-sm font-semibold text-white">
                                                {product.stock ?? 0} units
                                            </p>
                                        </div>

                                        {/* STATUS */}
                                        <div className="min-w-[75px]">
                                            <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                                Status
                                            </p>

                                            <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${
                                                active
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-red-500/10 text-red-400"
                                            }`}>
                                                {active ? "Active" : "Inactive"}
                                            </span>
                                        </div>


{/* TRENDING STATUS */}
<div className="min-w-[110px]">
    <p className="text-[10px] uppercase tracking-wider text-gray-500">
        Trending
    </p>

    {canEdit ? (
        <button
            type="button"
            onClick={() => handleTrendingToggle(product)}
            title={isTrending(product) ? "Remove from Trending" : "Add to Trending"}
            className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-medium transition ${
                isTrending(product)
                    ? "border-[#c9a96e]/40 bg-[#c9a96e]/10 text-[#c9a96e]"
                    : "border-white/10 bg-white/5 text-gray-400 hover:border-[#c9a96e] hover:text-[#c9a96e]"
            }`}
        >
            <Sparkles size={12} />
            {isTrending(product) ? "Trending ON" : "Trending OFF"}
        </button>
    ) : (
        <span className="mt-2 inline-flex text-[10px] text-gray-400">
            {isTrending(product) ? "Trending ON" : "Trending OFF"}
        </span>
    )}
</div>


                                        {/* ACTIONS */}
                                        <div className="flex items-center gap-3 border-l border-white/10 pl-4">

                                            {canEdit && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(`/admin/products/edit/${product.id}`)
                                                    }
                                                    title="Edit Product"
                                                    className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            )}

                                            {canDelete && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product.id)}
                                                    title="Delete Product"
                                                    className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-red-400 hover:text-red-400"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}

                                        </div>
                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* FOOTER INFORMATION */}
            {!loading && !error && products.length > 0 && (
                <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
                    <p>
                        Total {totalProducts} products in your catalog
                    </p>

                    <p>
                        NOVA Product Management
                    </p>
                </div>
            )}

        </div>
    );
}

export default Products;

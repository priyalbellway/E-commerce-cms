
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    Layers,
    Package,
    FolderTree,
} from "lucide-react";

import {
    getSubcategoryGroups,
    deleteSubcategoryGroup,
} from "../../../services/subcategoryGroupService";

function SubcategoryGroups() {
    const navigate = useNavigate();

    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Fetch subcategory groups
    const fetchGroups = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSubcategoryGroups();

            const groupData =
                response?.data?.data ??
                response?.data ??
                [];

            setGroups(Array.isArray(groupData) ? groupData : []);
        } catch (err) {
            console.error("Subcategory group fetch error:", err);
            setError("Unable to load subcategory groups. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    // Summary calculations
    const totalGroups = groups.length;

    const totalSubcategories = groups.reduce(
        (total, group) =>
            total + Number(group.subcategories_count || 0),
        0
    );

    const totalProducts = groups.reduce(
        (total, group) =>
            total + Number(group.products_count || 0),
        0
    );

    const activeGroups = groups.filter(
        (group) => group.status
    ).length;

    // Search groups
    const filteredGroups = groups.filter((group) =>
        `${group.name} ${group.category?.name || ""}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    // Delete group
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this subcategory group?"
        );

        if (!confirmed) return;

        try {
            await deleteSubcategoryGroup(id);

            alert("Subcategory group deleted successfully!");

            await fetchGroups();
        } catch (err) {
            console.error("Delete group error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete subcategory group."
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
                        Subcategory Group Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Organize subcategory groups under main categories.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchGroups}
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
                        onClick={() => navigate("/admin/subcategory-groups/add")}
                        className="flex items-center gap-2 bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#ddbd85]"
                    >
                        <Plus size={18} />
                        Add Group
                    </button>

                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                {/* Total Groups */}
                <div className="border border-white/10 bg-[#18191b] p-4 transition hover:border-[#c9a96e]/50">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Total Groups
                        </p>

                        <FolderTree size={18} className="text-[#c9a96e]" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold">
                        {loading ? "..." : totalGroups}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Groups in your catalog
                    </p>
                </div>

                {/* Total Subcategories */}
                <div className="border border-white/10 bg-[#18191b] p-4 transition hover:border-blue-400/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Total Subcategories
                        </p>

                        <Layers size={18} className="text-blue-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-blue-400">
                        {loading ? "..." : totalSubcategories}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Subcategories across all groups
                    </p>
                </div>

                {/* Total Products */}
                <div className="border border-white/10 bg-[#18191b] p-4 transition hover:border-purple-400/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Total Products
                        </p>

                        <Package size={18} className="text-purple-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-purple-400">
                        {loading ? "..." : totalProducts}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Products assigned to groups
                    </p>
                </div>

                {/* Active Groups */}
                <div className="border border-white/10 bg-[#18191b] p-4 transition hover:border-green-500/40">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                            Active Groups
                        </p>

                        <FolderTree size={18} className="text-green-400" />
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-green-400">
                        {loading ? "..." : activeGroups}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                        Currently active groups
                    </p>
                </div>

            </div>

            {/* GROUP LIST SECTION */}
            <div className="overflow-hidden border border-white/10 bg-[#18191b]">

                {/* SECTION HEADER */}
                <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center">

                    <div>
                        <h2 className="font-serif text-base font-semibold">
                            All Subcategory Groups
                        </h2>

                        <p className="mt-0.5 text-[10px] text-gray-500">
                            View and manage groups under main categories
                        </p>
                    </div>

                    <p className="text-[11px] text-gray-400">
                        Showing {filteredGroups.length} of {totalGroups} groups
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
                            placeholder="Search group or category..."
                            className="h-10 w-full border border-white/10 bg-[#222426] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-gray-500 focus:border-[#c9a96e]"
                        />
                    </div>

                </div>

                {/* LOADING / ERROR / EMPTY / DATA */}
                {loading ? (
                    <div className="p-16 text-center text-sm text-gray-400">
                        Loading subcategory groups...
                    </div>

                ) : error ? (
                    <div className="p-16 text-center text-sm text-red-400">
                        {error}

                        <button
                            type="button"
                            onClick={fetchGroups}
                            className="mx-auto mt-3 block text-[#c9a96e] underline"
                        >
                            Try Again
                        </button>
                    </div>

                ) : filteredGroups.length === 0 ? (
                    <div className="p-16 text-center">

                        <FolderTree
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No subcategory groups found.
                        </p>

                        <p className="mt-2 text-xs text-gray-600">
                            Try another search or add a new group.
                        </p>

                    </div>

                ) : (

                    /* GROUP ROWS */
                    <div className="divide-y divide-white/10">

                        {filteredGroups.map((group) => (

                            <div
                                key={group.id}
                                className="flex flex-col gap-3 px-4 py-4 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
                            >

                                {/* GROUP INFORMATION */}
                                <div className="flex min-w-0 items-center gap-4">

                                    <div className="grid h-[55px] w-[55px] shrink-0 place-items-center border border-white/10 bg-[#222426]">
                                        <FolderTree
                                            size={25}
                                            className="text-[#c9a96e]"
                                        />
                                    </div>

                                    <div className="min-w-0">

                                        <p className="mb-1 text-[10px] tracking-wider text-gray-500">
                                            GROUP #{group.id}
                                        </p>

                                        <h3 className="truncate text-sm font-semibold text-[#f4f1e9]">
                                            {group.name}
                                        </h3>

                                        <p className="mt-1 text-xs text-gray-400">
                                            Category:{" "}
                                            <span className="text-[#c9a96e]">
                                                {group.category?.name || "—"}
                                            </span>
                                        </p>

                                    </div>
                                </div>

                                {/* COUNTS AND ACTIONS */}
                                <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end sm:gap-8">

                                    {/* SUBCATEGORY COUNT */}
                                    <div className="min-w-[100px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Subcategories
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-white">
                                            {group.subcategories_count ?? 0}
                                        </p>
                                    </div>

                                    {/* PRODUCT COUNT */}
                                    <div className="min-w-[80px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Products
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-white">
                                            {group.products_count ?? 0}
                                        </p>
                                    </div>

                                    {/* STATUS */}
                                    <div className="min-w-[80px]">
                                        <p className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Status
                                        </p>

                                        <span
                                            className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${
                                                group.status
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-red-500/10 text-red-400"
                                            }`}
                                        >
                                            {group.status ? "Active" : "Inactive"}
                                        </span>
                                    </div>

                                    {/* ACTIONS */}
                                    <div className="flex items-center gap-3 border-l border-white/10 pl-4">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/admin/subcategory-groups/edit/${group.id}`)
                                            }
                                            title="Edit Group"
                                            className="rounded-md border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(group.id)
                                            }
                                            title="Delete Group"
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

            {/* FOOTER */}
            {!loading && !error && groups.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500">
                    <p>
                        Total {totalGroups} subcategory groups in your store
                    </p>

                    <p>
                        NOVA Subcategory Group Management
                    </p>
                </div>
            )}

        </div>
    );
}

export default SubcategoryGroups;

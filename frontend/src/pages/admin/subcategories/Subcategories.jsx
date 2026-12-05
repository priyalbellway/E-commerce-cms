
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Layers, RefreshCw } from "lucide-react";

import {
    getSubcategories,
    deleteSubcategory,
} from "../../../services/subcategoryService";

function Subcategories() {
    const [subcategories, setSubcategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchSubcategories = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSubcategories();

            const data =
                response?.data?.data ??
                response?.data ??
                [];

            setSubcategories(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Subcategory fetching error:", err);
            setError("Unable to load subcategories.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubcategories();
    }, []);

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this subcategory?"
        );

        if (!confirmed) return;

        try {
            await deleteSubcategory(id);
            alert("Subcategory deleted successfully!");
            await fetchSubcategories();
        } catch (err) {
            console.error("Delete error:", err);

            alert(
                err.response?.data?.message ||
                "Failed to delete subcategory."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#101113] p-6 text-white md:p-8">

            {/* PAGE HEADER */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c9a96e]">
                        Catalog Management
                    </p>

                    <h1 className="text-3xl font-semibold">
                        Subcategories
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Manage subcategories under each subcategory group.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={fetchSubcategories}
                        disabled={loading}
                        className="inline-flex items-center gap-2 border border-white/15 px-4 py-3 text-sm text-gray-300 hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <Link
                        to="/admin/subcategories/add"
                        className="inline-flex items-center justify-center gap-2 bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d8bb86]"
                    >
                        <Plus size={18} />
                        Add Subcategory
                    </Link>
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="mb-5 border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}

                    <button
                        type="button"
                        onClick={fetchSubcategories}
                        className="ml-3 underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* SUBCATEGORY TABLE */}
            <div className="overflow-hidden border border-white/10 bg-[#17181b]">

                <div className="border-b border-white/10 px-6 py-5">
                    <h2 className="font-medium">
                        All Subcategories
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        {subcategories.length} subcategories in your store
                    </p>
                </div>

                {loading ? (
                    <p className="p-8 text-center text-gray-400">
                        Loading subcategories...
                    </p>
                ) : subcategories.length === 0 ? (
                    <div className="p-12 text-center">
                        <Layers
                            className="mx-auto mb-3 text-gray-500"
                            size={35}
                        />

                        <p className="text-gray-300">
                            No subcategories found.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">

                            <thead className="bg-white/5 text-xs uppercase tracking-wider text-gray-400">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Subcategory Name</th>
                                    <th className="px-6 py-4">Subcategory Group</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-white/10">
                                {subcategories.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-white/[0.03]"
                                    >
                                        <td className="px-6 py-4 text-gray-500">
                                            #{item.id}
                                        </td>

                                        <td className="px-6 py-4 font-medium">
                                            {item.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-400">
                                            {item.subcategory_group?.name ??
                                                item.subcategoryGroup?.name ??
                                                "—"}
                                        </td>

                                        <td className="px-6 py-4 text-gray-400">
                                            {item.subcategory_group?.category?.name ??
                                                item.subcategoryGroup?.category?.name ??
                                                "—"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs ${
                                                    item.status
                                                        ? "bg-green-500/10 text-green-400"
                                                        : "bg-red-500/10 text-red-400"
                                                }`}
                                            >
                                                {item.status ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-3">

                                                <Link
                                                    to={`/admin/subcategories/edit/${item.id}`}
                                                    className="text-[#c9a96e] hover:text-white"
                                                    title="Edit"
                                                >
                                                    <Pencil size={18} />
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(item.id)}
                                                    className="text-red-400 hover:text-red-300"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Subcategories;

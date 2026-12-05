
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getCategories } from "../../../services/categoryService";
import {
    getSubcategoryGroupById,
    updateSubcategoryGroup,
} from "../../../services/subcategoryGroupService";

function EditSubcategoryGroup() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        category_id: "",
        name: "",
        status: true,
    });

    // Fetch categories and existing group
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categoryResponse, groupResponse] =
                    await Promise.all([
                        getCategories(),
                        getSubcategoryGroupById(id),
                    ]);

                setCategories(categoryResponse?.data ?? []);

                const group = groupResponse?.data;

                if (!group) {
                    setError("Subcategory group not found.");
                    return;
                }

                setFormData({
                    category_id: String(group.category_id ?? ""),
                    name: group.name ?? "",
                    status: Boolean(group.status),
                });

            } catch (err) {
                console.error("Fetching error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load subcategory group."
                );
            } finally {
                setFetching(false);
            }
        };

        fetchData();
    }, [id]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.category_id || !formData.name.trim()) {
            setError("Please select a category and enter group name.");
            return;
        }

        try {
            setLoading(true);

            const response = await updateSubcategoryGroup(id, {
                category_id: formData.category_id,
                name: formData.name.trim(),
                status: formData.status,
            });

            setSuccess(
                response?.message || "Subcategory group updated successfully!"
            );

            setTimeout(() => {
                navigate("/admin/subcategory-groups");
            }, 1000);

        } catch (err) {
            console.error("Group update error:", err);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                setError(Object.values(validationErrors).flat().join(" "));
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to update subcategory group."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-sm border border-white/10 bg-[#17181b] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c9a96e]";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-300";

    return (
        <div className="min-h-screen bg-[#101113] p-6 text-white md:p-8">

            {/* Header */}
            <div className="mb-8">
                <Link
                    to="/admin/subcategory-groups"
                    className="mb-5 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={17} />
                    Back to Subcategory Groups
                </Link>

                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c9a96e]">
                    Catalog Management
                </p>

                <h1 className="text-3xl font-semibold">
                    Edit Subcategory Group
                </h1>

                <p className="mt-2 text-sm text-gray-400">
                    Update the selected group information.
                </p>
            </div>

            {/* Messages */}
            {error && (
                <div className="mb-5 border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-5 border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
                    {success}
                </div>
            )}

            {fetching ? (
                <p className="text-sm text-gray-400">
                    Loading group information...
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="max-w-4xl">

                    {/* Group Information */}
                    <div className="mb-6 border border-white/10 bg-[#17181b] p-6">

                        <h2 className="mb-6 text-lg font-medium">
                            Group Information
                        </h2>

                        <div className="grid gap-6 md:grid-cols-2">

                            {/* Main Category */}
                            <div>
                                <label className={labelClass}>
                                    Main Category
                                    <span className="text-[#c9a96e]"> *</span>
                                </label>

                                <select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">
                                        Select Main Category
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Group Name */}
                            <div>
                                <label className={labelClass}>
                                    Group Name
                                    <span className="text-[#c9a96e]"> *</span>
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Topwear"
                                    required
                                    maxLength={255}
                                    className={inputClass}
                                />
                            </div>

                        </div>
                    </div>

                    {/* Status */}
                    <div className="mb-6 border border-white/10 bg-[#17181b] p-6">

                        <h2 className="mb-5 text-lg font-medium">
                            Group Status
                        </h2>

                        <label className="flex cursor-pointer items-center gap-3">
                            <input
                                type="checkbox"
                                checked={formData.status}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        status: e.target.checked,
                                    }))
                                }
                                className="h-4 w-4 accent-[#c9a96e]"
                            />

                            <span className="text-sm text-gray-300">
                                Active Group
                            </span>
                        </label>

                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap justify-end gap-4">

                        <Link
                            to="/admin/subcategory-groups"
                            className="border border-white/20 px-6 py-3 text-sm text-gray-300 transition hover:bg-white/5"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#c9a96e] px-8 py-3 text-sm font-semibold text-black transition hover:bg-[#d8bb86] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Update Group"}
                        </button>

                    </div>

                </form>
            )}
        </div>
    );
}

export default EditSubcategoryGroup;

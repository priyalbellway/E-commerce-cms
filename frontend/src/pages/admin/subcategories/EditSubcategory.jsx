
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getSubcategoryGroups } from "../../../services/subcategoryGroupService";
import {
    getSubcategoryById,
    updateSubcategory,
} from "../../../services/subcategoryService";

const EditSubcategory = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        subcategory_group_id: "",
        name: "",
        status: true,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const [groupResponse, subcategoryResponse] =
                    await Promise.all([
                        getSubcategoryGroups(),
                        getSubcategoryById(id),
                    ]);

                const groupList = groupResponse?.data ?? [];
                const subcategory =
                    subcategoryResponse?.data ?? subcategoryResponse;

                setGroups(groupList);

                setFormData({
                    subcategory_group_id:
                        subcategory.subcategory_group_id ?? "",
                    name: subcategory.name ?? "",
                    status: Boolean(subcategory.status),
                });

            } catch (err) {
                console.error("Fetching error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load subcategory details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.subcategory_group_id ||
            !formData.name.trim()
        ) {
            setError("Please select a group and enter subcategory name.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                subcategory_group_id: formData.subcategory_group_id,
                name: formData.name.trim(),
                status: formData.status,
            };

            const response = await updateSubcategory(id, payload);

            setSuccess(
                response?.message || "Subcategory updated successfully!"
            );

            setTimeout(() => {
                navigate("/admin/subcategories");
            }, 1000);

        } catch (err) {
            console.error("Update error:", err);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                setError(Object.values(validationErrors).flat().join(" "));
            } else {
                setError(
                    err.response?.data?.message ||
                    "Failed to update subcategory."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const labelClass = "mb-2 block text-sm font-medium text-gray-300";

    const inputClass =
        "w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm text-white outline-none focus:border-[#c9a96e]";

    if (loading) {
        return (
            <div className="p-8 text-gray-300">
                Loading subcategory details...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101113] p-6 text-white md:p-8">

            {/* Header */}
            <div className="mb-8">
                <Link
                    to="/admin/subcategories"
                    className="mb-5 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={17} />
                    Back to Subcategories
                </Link>

                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#c9a96e]">
                    Catalog Management
                </p>

                <h1 className="text-3xl font-semibold">
                    Edit Subcategory
                </h1>

                <p className="mt-2 text-sm text-gray-400">
                    Update your subcategory information.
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

            <form onSubmit={handleSubmit} className="max-w-4xl">

                {/* Subcategory Information */}
                <div className="mb-6 border border-white/10 bg-[#17181b] p-6">

                    <h2 className="mb-6 text-lg font-medium">
                        Subcategory Information
                    </h2>

                    <div className="grid gap-6 md:grid-cols-2">

                        {/* Subcategory Group */}
                        <div>
                            <label className={labelClass}>
                                Select Subcategory Group
                                <span className="text-[#c9a96e]"> *</span>
                            </label>

                            <select
                                name="subcategory_group_id"
                                value={formData.subcategory_group_id}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            >
                                <option value="">
                                    Select Subcategory Group
                                </option>

                                {groups.map((group) => (
                                    <option
                                        key={group.id}
                                        value={group.id}
                                    >
                                        {group.name}
                                        {group.category?.name
                                            ? ` (${group.category.name})`
                                            : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Subcategory Name */}
                        <div>
                            <label className={labelClass}>
                                Subcategory Name
                                <span className="text-[#c9a96e]"> *</span>
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. T-shirt"
                                required
                                className={inputClass}
                            />
                        </div>

                    </div>
                </div>

                {/* Status */}
                <div className="mb-6 border border-white/10 bg-[#17181b] p-6">

                    <h2 className="mb-5 text-lg font-medium">
                        Subcategory Status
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
                            Active Subcategory
                        </span>
                    </label>

                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4">

                    <Link
                        to="/admin/subcategories"
                        className="border border-white/10 px-6 py-3 text-sm text-gray-300 hover:border-white/30"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-[#c9a96e] px-7 py-3 text-sm font-medium text-black hover:bg-[#d8bb86] disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Subcategory"}
                    </button>

                </div>

            </form>
        </div>
    );
};

export default EditSubcategory;


import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    Upload,
    FolderPen,
    ImagePlus,
} from "lucide-react";

import {
    getCategories,
    updateCategory,
} from "../../services/categoryService";

function EditCategory() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        image: null,
    });

    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const inputClass =
        "w-full rounded-md border border-[#353630] bg-[#101113] px-3 py-2.5 text-sm text-[#f4f1e9] outline-none transition placeholder:text-gray-600 focus:border-[#c9a96e]";

    const labelClass =
        "mb-2 block text-xs font-medium text-gray-400";

    // Fetch existing category
    useEffect(() => {
        const fetchCategory = async () => {
            try {
                setLoading(true);

                const response = await getCategories();

                const categories = response.data || [];

                const category = categories.find(
                    (item) => String(item.id) === String(id)
                );

                if (!category) {
                    setError("Category not found.");
                    return;
                }

                setFormData({
                    name: category.name || "",
                    description: category.description || "",
                    image: null,
                });

                setPreview(category.image_url || "");
            } catch (err) {
                console.error("Fetch category error:", err);
                setError("Unable to load category details.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategory();
    }, [id]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle image upload
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setFormData((prev) => ({
                ...prev,
                image: file,
            }));

            setPreview(URL.createObjectURL(file));
        }
    };

    // Update category
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            const data = new FormData();

            data.append("name", formData.name);
            data.append("description", formData.description);

            if (formData.image) {
                data.append("image", formData.image);
            }

            // Laravel method spoofing for multipart update
            data.append("_method", "PUT");

            await updateCategory(id, data);

            alert("Category updated successfully!");

            navigate("/admin/categories");
        } catch (err) {
            console.error("Update category error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update category."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#101113] text-[#c9a96e]">
                Loading category details...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101113] p-5 text-[#f4f1e9] md:p-8">

            {/* Header */}
            <div className="mb-7">

                <Link
                    to="/admin/categories"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={16} />
                    Back to Categories
                </Link>

                <div className="flex items-center justify-between">

                    <div>
                        <h1 className="text-2xl font-semibold">
                            Edit Category
                        </h1>

                        <p className="mt-2 text-sm text-gray-400">
                            Update your NOVA category information.
                        </p>
                    </div>

                    <FolderPen
                        size={32}
                        className="text-[#c9a96e]"
                    />

                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 max-w-4xl rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Form */}
            <form
                onSubmit={handleSubmit}
                className="max-w-4xl rounded-lg border border-[#353630] bg-[#18191b] p-5 sm:p-7"
            >

                {/* Category Information */}
                <div className="mb-7">

                    <h2 className="mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide">
                        Category Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        {/* Category Name */}
                        <div>
                            <label className={labelClass}>
                                Category Name *
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter category name"
                                className={inputClass}
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className={labelClass}>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Enter category description"
                                className={`${inputClass} resize-none`}
                            />
                        </div>

                    </div>
                </div>

                {/* Category Image */}
                <div>

                    <h2 className="mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide">
                        Category Image
                    </h2>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">

                        {/* Image Upload */}
                        <div>
                            <label className={labelClass}>
                                Upload Image
                            </label>

                            <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Category preview"
                                        className="h-[190px] w-full rounded-md object-contain"
                                    />
                                ) : (
                                    <>
                                        <ImagePlus
                                            size={32}
                                            className="mb-3 text-[#c9a96e]"
                                        />

                                        <span className="text-sm text-gray-300">
                                            Upload category image
                                        </span>

                                        <span className="mt-2 text-xs text-gray-500">
                                            Click to select or change image
                                        </span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />

                            </label>
                        </div>

                        {/* Image Guidelines */}
                        <div className="rounded-md border border-[#353630] bg-[#101113] p-4">

                            <h3 className="mb-3 text-xs font-semibold text-[#c9a96e]">
                                IMAGE GUIDELINES
                            </h3>

                            <ul className="space-y-3 text-xs leading-5 text-gray-400">
                                <li>• Use high-quality images.</li>
                                <li>• Supported formats: PNG, JPG, JPEG.</li>
                                <li>• Use a clear category image.</li>
                                <li>• Prefer square or landscape images.</li>
                            </ul>

                        </div>

                    </div>
                </div>

                {/* Buttons */}
                <div className="mt-7 flex justify-end gap-3 border-t border-[#353630] pt-5">

                    <button
                        type="button"
                        onClick={() => navigate("/admin/categories")}
                        className="rounded-md border border-[#555044] px-5 py-2.5 text-sm text-gray-300 transition hover:border-[#c9a96e]"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-[#c9a96e] px-6 py-2.5 text-sm font-semibold text-[#101113] transition hover:bg-[#dfc18a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Category"}
                    </button>

                </div>

            </form>
        </div>
    );
}

export default EditCategory;

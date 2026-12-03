
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    Upload,
    Package,
    ImagePlus,
    X,
} from "lucide-react";

import {
    getProductById,
    updateProduct,
} from "../../../services/productService";

import { getCategories } from "../../../services/categoryService";

function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        category_id: "",
        status: "1",
        image: null,
    });

    const [preview, setPreview] = useState("");

    // Fetch product and categories
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const [productResponse, categoryResponse] =
                    await Promise.all([
                        getProductById(id),
                        getCategories(),
                    ]);

                const product =
                    productResponse?.data?.data ??
                    productResponse?.data;

                const categoryData =
                    categoryResponse?.data?.data ??
                    categoryResponse?.data ??
                    [];

                setCategories(
                    Array.isArray(categoryData) ? categoryData : []
                );

                setFormData({
                    name: product.name || "",
                    description: product.description || "",
                    price: product.price ?? "",
                    stock: product.stock ?? "",
                    category_id: product.category_id || "",
                    status: String(Number(product.status)),
                    image: null,
                });

                setPreview(product.image_url || "");
            } catch (err) {
                console.error("Fetch product error:", err);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Clean up temporary image preview
    useEffect(() => {
        return () => {
            if (preview && preview.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            image: file,
        }));

        setPreview(URL.createObjectURL(file));
    };

    // Remove selected image
    const removeImage = () => {
        setFormData((prev) => ({
            ...prev,
            image: null,
        }));

        setPreview("");
    };

    // Update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            const data = new FormData();

            data.append("name", formData.name);
            data.append("description", formData.description);
            data.append("price", formData.price);
            data.append("stock", formData.stock);
            data.append("category_id", formData.category_id);
            data.append("status", formData.status);

            if (formData.image) {
                data.append("image", formData.image);
            }

            // Laravel method spoofing for multipart update
            data.append("_method", "PUT");

            await updateProduct(id, data);

            alert("Product updated successfully!");

            navigate("/admin/products");
        } catch (err) {
            console.error("Update product error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update product."
            );
        } finally {
            setSaving(false);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#101113] text-sm text-[#c9a96e]">
                Loading product details...
            </div>
        );
    }

    // Common styling
    const inputClass =
        "w-full rounded-md border border-[#353630] bg-[#101113] px-3 py-2.5 text-sm text-[#f4f1e9] outline-none transition placeholder:text-gray-600 focus:border-[#c9a96e]";

    const labelClass =
        "mb-2 block text-xs font-medium text-gray-400";

    const sectionTitleClass =
        "mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide";

    return (
        <div className="min-h-screen bg-[#101113] px-4 py-7 text-[#f4f1e9] sm:px-6 lg:px-9">

            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <Link
                        to="/admin/products"
                        className="mb-3 inline-flex items-center gap-2 text-xs text-gray-400 transition hover:text-[#c9a96e]"
                    >
                        <ArrowLeft size={14} />
                        Back to Products
                    </Link>

                    <h1 className="text-2xl font-semibold">
                        Edit Product
                    </h1>

                    <p className="mt-1 text-xs text-gray-500">
                        Update your NOVA product information.
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center border border-[#c9a96e]/20 bg-[#c9a96e]/10">
                    <Package size={20} className="text-[#c9a96e]" />
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Main Form */}
            <form
                onSubmit={handleSubmit}
                className="rounded-lg border border-[#353630] bg-[#18191b] p-5 sm:p-7"
            >

                {/* 1. Product Information - 2 Column Grid */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        {/* Product Name */}
                        <div>
                            <label className={labelClass}>
                                Product Name <span className="text-[#c9a96e]">*</span>
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter product name"
                                className={inputClass}
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className={labelClass}>
                                Product Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Write product description..."
                                className={`${inputClass} resize-y leading-5`}
                            />
                        </div>
                    </div>
                </section>

                {/* 2. Pricing & Inventory - 4 Column Grid */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Pricing & Inventory
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {/* Price */}
                        <div>
                            <label className={labelClass}>
                                Price (₹) <span className="text-[#c9a96e]">*</span>
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                placeholder="0.00"
                                className={inputClass}
                            />
                        </div>

                        {/* Stock */}
                        <div>
                            <label className={labelClass}>
                                Stock Quantity <span className="text-[#c9a96e]">*</span>
                            </label>

                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                min="0"
                                required
                                placeholder="Enter stock"
                                className={inputClass}
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className={labelClass}>
                                Category <span className="text-[#c9a96e]">*</span>
                            </label>

                            <select
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            >
                                <option value="">Select Category</option>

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

                        {/* Status */}
                        <div>
                            <label className={labelClass}>
                                Product Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* 3. Product Image - Full Width Section */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Image
                    </h2>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">

                        {/* Image Preview and Upload */}
                        <div>
                            <label className="group relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Product preview"
                                        className="absolute inset-0 h-full w-full object-contain p-3"
                                    />
                                ) : (
                                    <>
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/20 bg-[#c9a96e]/10">
                                            <ImagePlus
                                                size={23}
                                                className="text-[#c9a96e]"
                                            />
                                        </div>

                                        <p className="text-sm font-medium text-gray-300">
                                            Upload Product Image
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Click to browse your image
                                        </p>

                                        <span className="mt-4 rounded-md border border-[#555044] px-4 py-2 text-xs text-[#c9a96e] transition group-hover:border-[#c9a96e]">
                                            <Upload size={13} className="mr-2 inline" />
                                            Choose Image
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

                            <p className="mt-2 text-[10px] text-gray-600">
                                Supported formats: JPG, JPEG and PNG.
                            </p>
                        </div>

                        {/* Image Guidelines */}
                        <div className="flex flex-col justify-center rounded-md border border-[#353630] bg-[#101113] p-4">

                            <ImagePlus
                                size={22}
                                className="mb-3 text-[#c9a96e]"
                            />

                            <p className="text-xs font-medium text-gray-300">
                                Image Guidelines
                            </p>

                            <p className="mt-2 text-[11px] leading-5 text-gray-500">
                                Use a clear, high-quality product image.
                                Keep the product centered with a clean background.
                            </p>

                            {preview && (
                                <div className="mt-4 border-t border-[#353630] pt-3">
                                    <p className="mb-2 text-[10px] text-gray-400">
                                        {formData.image
                                            ? formData.image.name
                                            : "Current product image"}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="flex items-center gap-1 text-xs text-red-400 transition hover:text-red-300"
                                    >
                                        <X size={13} />
                                        Remove Image
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Bottom Actions */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-[#353630] pt-5">

                    <button
                        type="button"
                        onClick={() => navigate("/admin/products")}
                        className="rounded-md border border-[#555044] px-5 py-2.5 text-xs font-medium text-gray-300 transition hover:border-[#c9a96e] hover:text-white"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-[#c9a96e] px-6 py-2.5 text-xs font-semibold text-[#101113] transition hover:bg-[#dfc18a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Product"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default EditProduct;

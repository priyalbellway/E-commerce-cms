
import { useEffect, useMemo, useState } from "react";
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

import { getBrands } from "../../../services/brandService";
import { getCategories } from "../../../services/categoryService";
import { getSubcategories } from "../../../services/subcategoryService";
import { getSubcategoryGroups } from "../../../services/subcategoryGroupService";

// Extract arrays from API responses
const extractArray = (response) => {
    const payload = response?.data ?? response;

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;

    return [];
};

function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [groups, setGroups] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

   const [formData, setFormData] = useState({
    name: "",
    description: "",
    mrp: "",
    discount: "0",
    price: "",
    stock: "",
    brand_id: "",
    category_id: "",
    subcategory_group_id: "",
    subcategory_id: "",
    status: "1",
    image: null,
});

    const [preview, setPreview] = useState("");
    const [existingImage, setExistingImage] = useState("");

    // Filter groups according to selected category
    const filteredGroups = useMemo(() => {
        return groups.filter(
            (group) =>
                String(group.category_id) ===
                String(formData.category_id)
        );
    }, [groups, formData.category_id]);

    // Filter subcategories according to selected group
    const filteredSubcategories = useMemo(() => {
        return subcategories.filter(
            (subcategory) =>
                String(subcategory.subcategory_group_id) ===
                String(formData.subcategory_group_id)
        );
    }, [subcategories, formData.subcategory_group_id]);

    // Fetch product and all dropdown data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    productResponse,
                    brandResponse,
                    categoryResponse,
                    groupResponse,
                    subcategoryResponse,
                ] = await Promise.all([
                    getProductById(id),
                    getBrands(),
                    getCategories(),
                    getSubcategoryGroups(),
                    getSubcategories(),
                ]);

                const productPayload =
                    productResponse?.data ?? productResponse;

                const product =
                    productPayload?.data ?? productPayload;

                if (!product || !product.id) {
                    throw new Error("Product not found.");
                }

                setBrands(extractArray(brandResponse));
                setCategories(extractArray(categoryResponse));
                setGroups(extractArray(groupResponse));
                setSubcategories(extractArray(subcategoryResponse));

                // Populate existing product information
                setFormData({
                    name: product.name || "",
                    description: product.description || "",
                    mrp: product.mrp ?? "",
                    discount: product.discount ?? "0",
                    price: product.price ?? "",
                    stock: product.stock ?? "",
                    brand_id: String(product.brand_id ?? ""),
                    category_id: String(product.category_id ?? ""),
                    subcategory_group_id: String(
                        product.subcategory_group_id ?? ""
                    ),
                    subcategory_id: String(
                        product.subcategory_id ?? ""
                    ),
                    status: String(Number(product.status ?? 1)),
                    image: null,
                });

                setExistingImage(product.image_url || "");
                setPreview(product.image_url || "");

            } catch (err) {
                console.error("Fetch product error:", err);
                setError(
                    err.message || "Unable to load product details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Clean up temporary image preview
    useEffect(() => {
        return () => {
            if (preview?.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    // Handle input and cascading dropdown changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => {
            if (name === "category_id") {
                return {
                    ...prev,
                    category_id: value,
                    subcategory_group_id: "",
                    subcategory_id: "",
                };
            }

            if (name === "subcategory_group_id") {
                return {
                    ...prev,
                    subcategory_group_id: value,
                    subcategory_id: "",
                };
            }

            return {
                ...prev,
                [name]: value,
            };
        });
    };

    const handlePricingChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
        const updatedData = {
            ...prev,
            [name]: value,
        };

        const mrp = Number(updatedData.mrp) || 0;
        const discount = Number(updatedData.discount) || 0;

        updatedData.price = (
            mrp - (mrp * discount) / 100
        ).toFixed(2);

        return updatedData;
    });
};

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            image: file,
        }));

        setPreview(URL.createObjectURL(file));
    };

    // Remove newly selected image and restore existing image
    const removeSelectedImage = () => {
        setFormData((prev) => ({
            ...prev,
            image: null,
        }));

        setPreview(existingImage);

        const fileInput = document.getElementById("product-image");
        if (fileInput) fileInput.value = "";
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
            data.append("mrp", formData.mrp);
            data.append("discount", formData.discount || 0);
            data.append("price", formData.price);
            data.append("stock", formData.stock);

            data.append("brand_id", formData.brand_id);
            data.append("category_id", formData.category_id);
            data.append(
                "subcategory_group_id",
                formData.subcategory_group_id
            );
            data.append("subcategory_id", formData.subcategory_id);

            data.append("status", formData.status);

            if (formData.image) {
                data.append("image", formData.image);
            }

            // Laravel method spoofing for image upload
            data.append("_method", "PUT");

            await updateProduct(id, data);

            alert("Product updated successfully!");
            navigate("/admin/products");

        } catch (err) {
            console.error("Update product error:", err);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                setError(
                    Object.values(validationErrors)
                        .flat()
                        .join(" ")
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Failed to update product."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#101113] text-sm text-[#c9a96e]">
                Loading product details...
            </div>
        );
    }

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

            <form
                onSubmit={handleSubmit}
                className="rounded-lg border border-[#353630] bg-[#18191b] p-5 sm:p-7"
            >

                {/* Product Information */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Product Name *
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

                {/* Product Classification */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Classification
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">

                        {/* Brand */}
                        <div>
                            <label className={labelClass}>
                                Brand *
                            </label>

                            <select
                                name="brand_id"
                                value={formData.brand_id}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            >
                                <option value="">Select Brand</option>

                                {brands.map((brand) => (
                                    <option
                                        key={brand.id}
                                        value={brand.id}
                                    >
                                        {brand.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Main Category */}
                        <div>
                            <label className={labelClass}>
                                Main Category *
                            </label>

                            <select
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            >
                                <option value="">Select Main Category</option>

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

                        {/* Subcategory Group */}
                        <div>
                            <label className={labelClass}>
                                Subcategory Group *
                            </label>

                            <select
                                name="subcategory_group_id"
                                value={formData.subcategory_group_id}
                                onChange={handleChange}
                                required
                                disabled={!formData.category_id}
                                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <option value="">
                                    Select Subcategory Group
                                </option>

                                {filteredGroups.map((group) => (
                                    <option
                                        key={group.id}
                                        value={group.id}
                                    >
                                        {group.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Subcategory */}
                        <div>
                            <label className={labelClass}>
                                Subcategory *
                            </label>

                            <select
                                name="subcategory_id"
                                value={formData.subcategory_id}
                                onChange={handleChange}
                                required
                                disabled={!formData.subcategory_group_id}
                                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <option value="">Select Subcategory</option>

                                {filteredSubcategories.map((subcategory) => (
                                    <option
                                        key={subcategory.id}
                                        value={subcategory.id}
                                    >
                                        {subcategory.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </section>

                {/* Pricing and Inventory */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Pricing & Inventory
                    </h2>

                   <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

    {/* MRP */}
    <div>
        <label className={labelClass}>MRP (₹) *</label>
        <input
            type="number"
            name="mrp"
            value={formData.mrp}
            onChange={handlePricingChange}
            min="0"
            step="0.01"
            required
            placeholder="Enter MRP"
            className={inputClass}
        />
    </div>

    {/* Discount */}
    <div>
        <label className={labelClass}>Discount (%)</label>
        <input
            type="number"
            name="discount"
            value={formData.discount}
            onChange={handlePricingChange}
            min="0"
            max="100"
            step="0.01"
            required
            className={inputClass}
        />
    </div>

    {/* Selling Price */}
    <div>
        <label className={labelClass}>Selling Price (₹)</label>
        <input
            type="number"
            value={formData.price}
            readOnly
            className={`${inputClass} cursor-not-allowed text-[#c9a96e]`}
        />
    </div>

    {/* Stock */}
    <div>
        <label className={labelClass}>Stock Quantity *</label>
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

    {/* Status */}
    <div>
        <label className={labelClass}>Product Status</label>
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

                {/* Product Image */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Image
                    </h2>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">

                        <div>
                            <label
                                htmlFor="product-image"
                                className="group relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]"
                            >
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
                            </label>

                            <input
                                id="product-image"
                                type="file"
                                accept="image/png,image/jpeg,image/jpg"
                                onChange={handleImageChange}
                                className="hidden"
                            />

                            <p className="mt-2 text-[10px] text-gray-600">
                                Supported formats: JPG, JPEG and PNG.
                            </p>
                        </div>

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
                                    <p className="mb-2 break-all text-[10px] text-gray-400">
                                        {formData.image
                                            ? formData.image.name
                                            : "Current product image"}
                                    </p>

                                    {formData.image && (
                                        <button
                                            type="button"
                                            onClick={removeSelectedImage}
                                            className="flex items-center gap-1 text-xs text-red-400 transition hover:text-red-300"
                                        >
                                            <X size={13} />
                                            Remove Selected Image
                                        </button>
                                    )}

                                    <p className="mt-2 text-[10px] text-gray-600">
                                        Select another image to replace the current one.
                                    </p>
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

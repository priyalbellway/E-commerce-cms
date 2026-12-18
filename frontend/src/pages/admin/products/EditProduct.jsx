
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    ImagePlus,
    X,
} from "lucide-react";

import {
     getAdminProductById,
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
        color: "",
        design: "",
        description: "",
        mrp: "",
        discount: "0",
        price: "",
        gst_rate: "0",
        stock: "",
        brand_id: "",
        category_id: "",
        subcategory_group_id: "",
        subcategory_id: "",
        status: "1",
        image: null,
    });

    // Existing common product images
    const [existingImages, setExistingImages] = useState([]);

    // Newly selected common images
    const [commonImages, setCommonImages] = useState([]);
    const [commonImagePreviews, setCommonImagePreviews] = useState([]);

    // Track images and variants to delete
    const [deletedVariantImageIds, setDeletedVariantImageIds] = useState([]);
    const [deletedImageIds, setDeletedImageIds] = useState([]);
    const [deletedVariantIds, setDeletedVariantIds] = useState([]);

    // Existing and new variants
    const [variants, setVariants] = useState([]);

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

    // Fetch product and dropdown data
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
                    getAdminProductById(id),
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
                    color: product.color || "",
                    design: product.design || "",
                    description: product.description || "",
                    mrp: product.mrp ?? "",
                    discount: product.discount ?? "0",
                    gst_rate: String(Number(product.gst_rate ?? 0)),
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

                // Load existing common product images
                setExistingImages(product.images || []);

                // Load existing variants and their images
                setVariants(
                    (product.variants || []).map((variant) => ({
                        id: variant.id,
                        sku: variant.sku || "",
                        color: variant.color || "",
                        design: variant.design || "",
                        mrp: variant.mrp ?? "",
                        discount: variant.discount ?? "0",
                        price: variant.price ?? "",
                        stock: variant.stock ?? "0",
                        status: String(Number(variant.status ?? 1)),
                        existingImages: variant.images || [],
                        images: [],
                        imagePreviews: [],
                    }))
                );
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

    // Handle pricing changes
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

    // Handle new common product images
    const handleCommonImagesChange = (e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        setCommonImages((prev) => [...prev, ...files]);

        const previews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setCommonImagePreviews((prev) => [
            ...prev,
            ...previews,
        ]);

        e.target.value = "";
    };

    // Remove newly selected common image
    const removeCommonImage = (index) => {
        URL.revokeObjectURL(commonImagePreviews[index]);

        setCommonImages((prev) =>
            prev.filter((_, i) => i !== index)
        );

        setCommonImagePreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Remove existing common image
    const removeExistingImage = (imageId) => {
        setExistingImages((prev) =>
            prev.filter((image) => image.id !== imageId)
        );

        setDeletedImageIds((prev) => [...prev, imageId]);
    };


// Update existing common product image status
const handleCommonImageStatus = (imageId, status) => {
    setExistingImages((prev) =>
        prev.map((image) =>
            image.id === imageId
                ? { ...image, is_active: status === "1" }
                : image
        )
    );
};

// Update existing variant image status
const handleVariantImageStatus = (variantIndex, imageId, status) => {
    setVariants((prev) =>
        prev.map((variant, index) =>
            index === variantIndex
                ? {
                      ...variant,
                      existingImages: variant.existingImages.map((image) =>
                          image.id === imageId
                              ? { ...image, is_active: status === "1" }
                              : image
                      ),
                  }
                : variant
        )
    );
};


    // Add a new product variant
    const addVariant = () => {
        setVariants((prev) => [
            ...prev,
            {
                id: null,
                sku: "",
                color: "",
                design: "",
                mrp: "",
                discount: "0",
                price: "",
                stock: "0",
                status: "1",
                existingImages: [],
                images: [],
                imagePreviews: [],
            },
        ]);
    };

    // Remove a product variant
    const removeVariant = (index) => {
        const variant = variants[index];

        if (variant.id) {
            setDeletedVariantIds((prev) => [
                ...prev,
                variant.id,
            ]);
        }

        variant.imagePreviews.forEach((url) => {
            URL.revokeObjectURL(url);
        });

        setVariants((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Update variant field
    const handleVariantChange = (index, field, value) => {
        setVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? { ...variant, [field]: value }
                    : variant
            )
        );
    };

    // Select new images for a variant
    const handleVariantImagesChange = (index, e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        const previews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? {
                          ...variant,
                          images: [...variant.images, ...files],
                          imagePreviews: [
                              ...variant.imagePreviews,
                              ...previews,
                          ],
                      }
                    : variant
            )
        );

        e.target.value = "";
    };

    // Remove existing variant image
    const removeExistingVariantImage = (variantIndex, imageId) => {
        setVariants((prev) =>
            prev.map((variant, index) =>
                index === variantIndex
                    ? {
                          ...variant,
                          existingImages: variant.existingImages.filter(
                              (image) => image.id !== imageId
                          ),
                      }
                    : variant
            )
        );

        setDeletedVariantImageIds((prev) => [
            ...prev,
            imageId,
        ]);
    };

    // Remove newly selected variant image
    const removeVariantImage = (variantIndex, imageIndex) => {
        setVariants((prev) =>
            prev.map((variant, i) => {
                if (i !== variantIndex) return variant;

                URL.revokeObjectURL(
                    variant.imagePreviews[imageIndex]
                );

                return {
                    ...variant,
                    images: variant.images.filter(
                        (_, j) => j !== imageIndex
                    ),
                    imagePreviews: variant.imagePreviews.filter(
                        (_, j) => j !== imageIndex
                    ),
                };
            })
        );
    };

    // Update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            const data = new FormData();

            // Main product information
            data.append("name", formData.name);
            data.append("color", formData.color);
            data.append("design", formData.design);
            data.append("description", formData.description);

            // Product pricing and stock
            data.append("mrp", formData.mrp);
            data.append("discount", formData.discount || 0);
            data.append("gst_rate", formData.gst_rate);
            data.append("price", formData.price);
            data.append("stock", formData.stock);

            // Product classification
            data.append("brand_id", formData.brand_id);
            data.append("category_id", formData.category_id);
            data.append(
                "subcategory_group_id",
                formData.subcategory_group_id
            );
            data.append("subcategory_id", formData.subcategory_id);
            data.append("status", formData.status);

            // New common product images
            commonImages.forEach((file, index) => {
                data.append(`images[${index}]`, file);
            });

            // Existing variant images to delete
            deletedVariantImageIds.forEach((imageId, index) => {
                data.append(
                    `delete_variant_image_ids[${index}]`,
                    imageId
                );
            });

            // Existing common images to delete
            deletedImageIds.forEach((imageId, index) => {
                data.append(
                    `delete_image_ids[${index}]`,
                    imageId
                );
            });


// Send existing common product image statuses
existingImages.forEach((image) => {
    data.append(
        `image_statuses[${image.id}]`,
        image.is_active ? "1" : "0"
    );
});

// Send existing variant image statuses
variants.forEach((variant) => {
    variant.existingImages.forEach((image) => {
        data.append(
            `image_statuses[${image.id}]`,
            image.is_active ? "1" : "0"
        );
    });
});


            // Existing variants to delete
            deletedVariantIds.forEach((variantId, index) => {
                data.append(
                    `delete_variant_ids[${index}]`,
                    variantId
                );
            });

            // Product variants
            variants.forEach((variant, index) => {
                if (variant.id) {
                    data.append(
                        `variants[${index}][id]`,
                        variant.id
                    );
                }

                data.append(
                    `variants[${index}][sku]`,
                    variant.sku.trim()
                );

                data.append(
                    `variants[${index}][color]`,
                    variant.color
                );

                data.append(
                    `variants[${index}][design]`,
                    variant.design
                );

                data.append(
                    `variants[${index}][mrp]`,
                    variant.mrp
                );

                data.append(
                    `variants[${index}][discount]`,
                    variant.discount || 0
                );

                data.append(
                    `variants[${index}][stock]`,
                    variant.stock
                );

                data.append(
                    `variants[${index}][status]`,
                    variant.status
                );

                // New images for this variant
                variant.images.forEach((file, imageIndex) => {
                    data.append(
                        `variants[${index}][images][${imageIndex}]`,
                        file
                    );
                });
            });

            // Laravel method spoofing for multipart form data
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

                        {/* Parent Product Color */}
                        <div>
                            <label className={labelClass}>
                                Product Colour
                            </label>

                            <input
                                type="text"
                                name="color"
                                value={formData.color}
                                onChange={handleChange}
                                placeholder="Example: Black"
                                className={inputClass}
                            />
                        </div>

                        {/* Parent Product Design */}
                        <div>
                            <label className={labelClass}>
                                Product Design
                            </label>

                            <input
                                type="text"
                                name="design"
                                value={formData.design}
                                onChange={handleChange}
                                placeholder="Example: Classic"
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

                        <div>
    <label className={labelClass}>GST Rate (%)</label>

    <select
        name="gst_rate"
        value={formData.gst_rate}
        onChange={handleChange}
        className={inputClass}
    >
        <option value="0">0% - No GST</option>
        <option value="5">5%</option>
        <option value="12">12%</option>
        <option value="18">18%</option>
        <option value="28">28%</option>
    </select>

    <p className="mt-1 text-[10px] text-gray-500">
        GST will be added over the selling price.
    </p>
</div>

                        <div>
                            <label className={labelClass}>Selling Price (₹)</label>
                            <input
                                type="number"
                                value={formData.price}
                                readOnly
                                className={`${inputClass} cursor-not-allowed text-[#c9a96e]`}
                            />
                        </div>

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

                {/* Product Gallery */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Gallery
                    </h2>

                    {/* Existing Images */}
                    {existingImages.length > 0 && (
                        <div className="mb-6">
                            <p className="mb-3 text-xs font-medium text-gray-400">
                                Existing Product Images
                            </p>

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {existingImages.map((image) => (
                                    <div
                                        key={image.id}
                                        className="relative overflow-hidden rounded-md border border-[#353630] bg-[#101113]"
                                    >
                                        <img
                                            src={image.image_url}
                                            alt="Product"
                                            className="h-36 w-full object-contain p-2"
                                        />

                                        {image.is_primary && (
                                            <span className="absolute bottom-2 left-2 rounded bg-[#c9a96e] px-2 py-1 text-[10px] text-[#101113]">
                                                Primary
                                            </span>
                                        )}


<div className="border-t border-[#353630] p-2">
    <label className="mb-1 block text-[10px] text-gray-400">
        Image Status
    </label>

    <select
        value={image.is_active === false ? "0" : "1"}
        onChange={(e) =>
            handleCommonImageStatus(image.id, e.target.value)
        }
        className="w-full rounded border border-[#353630] bg-[#18191b] px-2 py-1.5 text-xs text-white outline-none focus:border-[#c9a96e]"
    >
        <option value="1">Active</option>
        <option value="0">Inactive</option>
    </select>
</div>


                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeExistingImage(image.id)
                                            }
                                            className="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Upload New Images */}
                    <div>
                        <label className="mb-3 block text-xs font-medium text-gray-400">
                            Upload More Images
                        </label>

                        <label
                            htmlFor="product-images"
                            className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]"
                        >
                            <ImagePlus
                                size={28}
                                className="mb-3 text-[#c9a96e]"
                            />

                            <p className="text-sm text-gray-300">
                                Click to upload product images
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                You can select multiple images
                            </p>
                        </label>

                        <input
                            id="product-images"
                            type="file"
                            accept="image/png,image/jpeg,image/jpg"
                            multiple
                            onChange={handleCommonImagesChange}
                            className="hidden"
                        />
                    </div>

                    {/* New Image Previews */}
                    {commonImagePreviews.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-xs font-medium text-gray-400">
                                Newly Selected Images
                            </p>

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {commonImagePreviews.map((preview, index) => (
                                    <div
                                        key={index}
                                        className="relative overflow-hidden rounded-md border border-[#353630] bg-[#101113]"
                                    >
                                        <img
                                            src={preview}
                                            alt={`New product ${index + 1}`}
                                            className="h-36 w-full object-contain p-2"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeCommonImage(index)
                                            }
                                            className="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* Product Variants */}
                <section className="mb-7">
                    <div className="mb-5 flex items-center justify-between border-b border-[#353630] pb-3">
                        <div>
                            <h2 className="text-sm font-semibold tracking-wide">
                                Product Variants
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Manage product colours, designs, prices and stock.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addVariant}
                            className="rounded-md border border-[#c9a96e] px-4 py-2 text-xs font-medium text-[#c9a96e] transition hover:bg-[#c9a96e] hover:text-[#101113]"
                        >
                            + Add Variant
                        </button>
                    </div>

                    {variants.length === 0 ? (
                        <div className="rounded-md border border-dashed border-[#353630] p-8 text-center">
                            <Package
                                size={28}
                                className="mx-auto mb-3 text-gray-500"
                            />
                            <p className="text-sm text-gray-400">
                                No variants added yet.
                            </p>
                            <p className="mt-1 text-xs text-gray-600">
                                Click Add Variant to create a colour or design option.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {variants.map((variant, index) => (
                                <div
                                    key={variant.id || `new-${index}`}
                                    className="rounded-md border border-[#353630] bg-[#101113] p-4 sm:p-5"
                                >
                                    {/* Variant Header */}
                                    <div className="mb-5 flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-[#c9a96e]">
                                            Variant {index + 1}
                                            {variant.id && (
                                                <span className="ml-2 text-[10px] text-gray-500">
                                                    (Existing)
                                                </span>
                                            )}
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeVariant(index)
                                            }
                                            className="text-xs text-red-400 transition hover:text-red-300"
                                        >
                                            <X size={14} className="mr-1 inline" />
                                            Remove Variant
                                        </button>
                                    </div>

                                    {/* Variant Details */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                        <div>
                                            <label className={labelClass}>SKU *</label>
                                            <input
                                                type="text"
                                                value={variant.sku}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "sku",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                                placeholder="Enter SKU"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Color</label>
                                            <input
                                                type="text"
                                                value={variant.color}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "color",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g. Black"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Design</label>
                                            <input
                                                type="text"
                                                value={variant.design}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "design",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g. Classic"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>MRP (₹) *</label>
                                            <input
                                                type="number"
                                                value={variant.mrp}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "mrp",
                                                        e.target.value
                                                    )
                                                }
                                                min="0"
                                                step="0.01"
                                                required
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Discount (%)</label>
                                            <input
                                                type="number"
                                                value={variant.discount}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "discount",
                                                        e.target.value
                                                    )
                                                }
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Selling Price (₹)</label>
                                            <input
                                                type="text"
                                                readOnly
                                                value={(
                                                    (Number(variant.mrp) || 0) -
                                                    ((Number(variant.mrp) || 0) *
                                                        (Number(variant.discount) || 0)) / 100
                                                ).toFixed(2)}
                                                className={`${inputClass} cursor-not-allowed text-[#c9a96e]`}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Stock Quantity *</label>
                                            <input
                                                type="number"
                                                value={variant.stock}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "stock",
                                                        e.target.value
                                                    )
                                                }
                                                min="0"
                                                required
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Status</label>
                                            <select
                                                value={variant.status}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "status",
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                            >
                                                <option value="1">Active</option>
                                                <option value="0">Inactive</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Existing Variant Images */}
                                    {variant.existingImages?.length > 0 && (
                                        <div className="mt-6">
                                            <p className="mb-3 text-xs font-medium text-gray-400">
                                                Existing Variant Images
                                            </p>

                                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                                {variant.existingImages.map((image) => (
                                                    <div
                                                        key={image.id}
                                                        className="group relative overflow-hidden rounded-md border border-[#353630]"
                                                    >
                                                        <img
                                                            src={image.image_url}
                                                            alt="Variant"
                                                            className="h-32 w-full bg-[#18191b] object-contain p-2"
                                                             
                                                        />


<div className="border-t border-[#353630] p-2">
    <label className="mb-1 block text-[10px] text-gray-400">
        Image Status
    </label>

    <select
        value={image.is_active === false ? "0" : "1"}
        onChange={(e) =>
            handleVariantImageStatus(index, image.id, e.target.value)
        }
        className="w-full rounded border border-[#353630] bg-[#18191b] px-2 py-1.5 text-xs text-white outline-none focus:border-[#c9a96e]"
    >
        <option value="1">Active</option>
        <option value="0">Inactive</option>
    </select>
</div>


                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeExistingVariantImage(
                                                                    index,
                                                                    image.id
                                                                )
                                                            }
                                                            className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white opacity-100 transition hover:bg-red-700"
                                                            title="Remove image"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Upload New Variant Images */}
                                    <div className="mt-6">
                                        <label
                                            htmlFor={`variant-images-${index}`}
                                            className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#555044] p-4 text-xs text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                        >
                                            <ImagePlus size={17} />
                                            Upload More Variant Images
                                        </label>

                                        <input
                                            id={`variant-images-${index}`}
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg"
                                            multiple
                                            onChange={(e) =>
                                                handleVariantImagesChange(index, e)
                                            }
                                            className="hidden"
                                        />

                                        {/* New Variant Image Previews */}
                                        {variant.imagePreviews.length > 0 && (
                                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                                {variant.imagePreviews.map(
                                                    (preview, imageIndex) => (
                                                        <div
                                                            key={imageIndex}
                                                            className="relative overflow-hidden rounded-md border border-[#353630]"
                                                        >
                                                            <img
                                                                src={preview}
                                                                alt="New variant"
                                                                className="h-32 w-full bg-[#18191b] object-contain p-2"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeVariantImage(
                                                                        index,
                                                                        imageIndex
                                                                    )
                                                                }
                                                                className="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                                            >
                                                                <X size={13} />
                                                            </button>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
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

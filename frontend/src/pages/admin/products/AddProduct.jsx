
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    ArrowLeft,
    Upload,
    PackagePlus,
    ImagePlus,
    X,
} from "lucide-react";

import { createProduct } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getBrands } from "../../../services/brandService";
import { getSubcategories } from "../../../services/subcategoryService";
import { getSubcategoryGroups } from "../../../services/subcategoryGroupService";

function AddProduct() {
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [groups, setGroups] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");

    // Main product form data
    const [formData, setFormData] = useState({
        name: "",
        color: "",
        design: "",
        description: "",
        mrp: "",
        discount: "",
        price: "",
        gst_rate: "18",
        stock: "",
        brand_id: "",
        category_id: "",
        subcategory_group_id: "",
        subcategory_id: "",
        status: "1",
        image: null,
    });

    // Multiple common product images
    const [commonImages, setCommonImages] = useState([]);
    const [commonImagePreviews, setCommonImagePreviews] = useState([]);

    // Optional product variants
    const [variants, setVariants] = useState([]);

    // Fetch dropdown data
    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                const [
                    brandResponse,
                    categoryResponse,
                    groupResponse,
                    subcategoryResponse,
                ] = await Promise.all([
                    getBrands(),
                    getCategories(),
                    getSubcategoryGroups(),
                    getSubcategories(),
                ]);

                setBrands(brandResponse?.data ?? []);
                setCategories(categoryResponse?.data ?? []);
                setGroups(groupResponse?.data ?? []);
                setSubcategories(subcategoryResponse?.data ?? []);
            } catch (err) {
                console.error("Dropdown data error:", err);
                setError("Unable to load catalog data.");
            } finally {
                setFetching(false);
            }
        };

        fetchDropdownData();
    }, []);

    // Filter groups according to selected category
    const filteredGroups = groups.filter(
        (group) =>
            String(group.category_id) === String(formData.category_id)
    );

    // Filter subcategories according to selected group
    const filteredSubcategories = subcategories.filter(
        (subcategory) =>
            String(subcategory.subcategory_group_id) ===
            String(formData.subcategory_group_id)
    );

    // Handle normal input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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

            const sellingPrice = mrp - (mrp * discount) / 100;

            updatedData.price = sellingPrice.toFixed(2);

            return updatedData;
        });
    };

    // Handle category selection
    const handleCategoryChange = (e) => {
        const categoryId = e.target.value;

        setFormData((prev) => ({
            ...prev,
            category_id: categoryId,
            subcategory_group_id: "",
            subcategory_id: "",
        }));
    };

    // Handle group selection
    const handleGroupChange = (e) => {
        const groupId = e.target.value;

        setFormData((prev) => ({
            ...prev,
            subcategory_group_id: groupId,
            subcategory_id: "",
        }));
    };

    // Handle multiple common product images
    const handleCommonImagesChange = (e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        setCommonImages((prev) => [...prev, ...files]);

        const newPreviews = files.map((file) =>
            URL.createObjectURL(file)
        );

        setCommonImagePreviews((prev) => [
            ...prev,
            ...newPreviews,
        ]);

        e.target.value = "";
    };

    // Remove a common product image
    const removeCommonImage = (index) => {
        URL.revokeObjectURL(commonImagePreviews[index]);

        setCommonImages((prev) =>
            prev.filter((_, i) => i !== index)
        );

        setCommonImagePreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Add a new product variant
    const addVariant = () => {
        setVariants((prev) => [
            ...prev,
            {
                sku: "",
                color: "",
                design: "",
                mrp: "",
                discount: "0",
                stock: "0",
                status: "1",
                images: [],
                imagePreviews: [],
            },
        ]);
    };

    // Remove a product variant
    const removeVariant = (index) => {
        variants[index].imagePreviews.forEach((url) => {
            URL.revokeObjectURL(url);
        });

        setVariants((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Handle variant input changes
    const handleVariantChange = (index, e) => {
        const { name, value } = e.target;

        setVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? { ...variant, [name]: value }
                    : variant
            )
        );
    };

    // Handle multiple images for a variant
    const handleVariantImagesChange = (index, e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        const newPreviews = files.map((file) =>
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
                              ...newPreviews,
                          ],
                      }
                    : variant
            )
        );

        e.target.value = "";
    };

    // Remove one image from a variant
    const removeVariantImage = (variantIndex, imageIndex) => {
        const variant = variants[variantIndex];

        URL.revokeObjectURL(
            variant.imagePreviews[imageIndex]
        );

        setVariants((prev) =>
            prev.map((item, i) =>
                i === variantIndex
                    ? {
                          ...item,
                          images: item.images.filter(
                              (_, j) => j !== imageIndex
                          ),
                          imagePreviews: item.imagePreviews.filter(
                              (_, j) => j !== imageIndex
                          ),
                      }
                    : item
            )
        );
    };

    // Submit product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (
            !formData.brand_id ||
            !formData.category_id ||
            !formData.subcategory_group_id ||
            !formData.subcategory_id
        ) {
            setError("Please select all product classification fields.");
            return;
        }

        try {
            setLoading(true);

            const data = new FormData();

            // Main product information
            data.append("name", formData.name.trim());
            data.append("color", formData.color);
            data.append("design", formData.design);
            data.append("description", formData.description);

            // Product pricing and stock
            data.append("mrp", formData.mrp);
            data.append("discount", formData.discount || 0);
            data.append("gst_rate", formData.gst_rate);
            data.append("stock", formData.stock);

            // Product classification
            data.append("brand_id", formData.brand_id);
            data.append("category_id", formData.category_id);
            data.append(
                "subcategory_group_id",
                formData.subcategory_group_id
            );
            data.append("subcategory_id", formData.subcategory_id);

            // Product status
            data.append("status", formData.status);

            // Multiple common product images
            commonImages.forEach((file, index) => {
                data.append(`images[${index}]`, file);
            });

            // Optional product variants
            variants.forEach((variant, index) => {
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

                // Multiple images for each variant
                variant.images.forEach((file, imageIndex) => {
                    data.append(
                        `variants[${index}][images][${imageIndex}]`,
                        file
                    );
                });
            });

            // Send data to Laravel
            await createProduct(data);

            alert("Product added successfully!");
            navigate("/admin/products");
        } catch (err) {
            console.error("Product creation error:", err);

            const validationErrors = err.response?.data?.errors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).flat().join(" ")
                    : err.response?.data?.message ||
                      "Failed to add product. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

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
                        Add New Product
                    </h1>

                    <p className="mt-1 text-xs text-gray-500">
                        Add product details to your NOVA store.
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center border border-[#c9a96e]/20 bg-[#c9a96e]/10">
                    <PackagePlus size={20} className="text-[#c9a96e]" />
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {fetching && (
                <p className="mb-5 text-sm text-gray-400">
                    Loading catalog information...
                </p>
            )}

            {/* Main Form */}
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

                        {/* Product Name */}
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

                        {/* Product Description */}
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

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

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
                                disabled={fetching}
                                className={inputClass}
                            >
                                <option value="">Select Brand</option>

                                {brands.map((brand) => (
                                    <option key={brand.id} value={brand.id}>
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
                                onChange={handleCategoryChange}
                                required
                                disabled={fetching}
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

                        {/* Subcategory Group */}
                        <div>
                            <label className={labelClass}>
                                Subcategory Group *
                            </label>

                            <select
                                name="subcategory_group_id"
                                value={formData.subcategory_group_id}
                                onChange={handleGroupChange}
                                required
                                disabled={
                                    !formData.category_id || fetching
                                }
                                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <option value="">
                                    {formData.category_id
                                        ? "Select Group"
                                        : "Select Category First"}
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

                            {formData.category_id &&
                                filteredGroups.length === 0 && (
                                    <p className="mt-2 text-xs text-yellow-500">
                                        No groups found for this category.
                                    </p>
                                )}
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
                                disabled={
                                    !formData.subcategory_group_id ||
                                    fetching
                                }
                                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <option value="">
                                    {formData.subcategory_group_id
                                        ? "Select Subcategory"
                                        : "Select Group First"}
                                </option>

                                {filteredSubcategories.map((subcategory) => (
                                    <option
                                        key={subcategory.id}
                                        value={subcategory.id}
                                    >
                                        {subcategory.name}
                                    </option>
                                ))}
                            </select>

                            {formData.subcategory_group_id &&
                                filteredSubcategories.length === 0 && (
                                    <p className="mt-2 text-xs text-yellow-500">
                                        No subcategories found for this group.
                                    </p>
                                )}
                        </div>
                    </div>
                </section>

                {/* Pricing & Inventory */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Pricing & Inventory
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

                        {/* MRP */}
                        <div>
                            <label className={labelClass}>
                                MRP (₹) *
                            </label>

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
                            <label className={labelClass}>
                                Discount (%)
                            </label>

                            <input
                                type="number"
                                name="discount"
                                value={formData.discount}
                                onChange={handlePricingChange}
                                min="0"
                                max="100"
                                step="0.01"
                                placeholder="Enter discount"
                                className={inputClass}
                            />
                        </div>


{/* GST Rate */}
<div>
    <label className={labelClass}>
        GST Rate (%)
    </label>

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


                        {/* Selling Price */}
                        <div>
                            <label className={labelClass}>
                                Total Price / Selling Price (₹)
                            </label>

                            <input
                                type="number"
                                value={formData.price}
                                readOnly
                                className={`${inputClass} cursor-not-allowed text-[#c9a96e]`}
                            />
                        </div>

                        {/* Stock */}
                        <div>
                            <label className={labelClass}>
                                Stock Quantity *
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

                {/* Multiple Product Images */}
                <section className="mb-7">
                    <h2 className={sectionTitleClass}>
                        Product Gallery
                    </h2>

                    <div className="rounded-md border border-dashed border-[#555044] bg-[#101113] p-5">

                        <label className="flex cursor-pointer flex-col items-center justify-center py-6 transition hover:opacity-80">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/20 bg-[#c9a96e]/10">
                                <ImagePlus
                                    size={23}
                                    className="text-[#c9a96e]"
                                />
                            </div>

                            <p className="text-sm font-medium text-gray-300">
                                Upload Product Images
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                Select multiple images for this product
                            </p>

                            <span className="mt-4 rounded-md border border-[#555044] px-4 py-2 text-xs text-[#c9a96e] transition hover:border-[#c9a96e]">
                                <Upload size={13} className="mr-2 inline" />
                                Choose Images
                            </span>

                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                multiple
                                onChange={handleCommonImagesChange}
                                className="hidden"
                            />
                        </label>

                        {/* Image Preview */}
                        {commonImagePreviews.length > 0 && (
                            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                {commonImagePreviews.map((image, index) => (
                                    <div
                                        key={index}
                                        className="group relative h-36 overflow-hidden rounded-md border border-[#353630] bg-[#18191b]"
                                    >
                                        <img
                                            src={image}
                                            alt={`Product ${index + 1}`}
                                            className="h-full w-full object-contain p-2"
                                        />

                                        {index === 0 && (
                                            <span className="absolute bottom-2 left-2 rounded bg-[#c9a96e] px-2 py-1 text-[10px] font-semibold text-[#101113]">
                                                Primary Image
                                            </span>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => removeCommonImage(index)}
                                            className="absolute right-2 top-2 rounded-full bg-black/80 p-2 text-white transition hover:text-red-400"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {commonImages.length === 0 && (
                            <p className="mt-3 text-center text-xs text-gray-600">
                                No images selected yet.
                            </p>
                        )}
                    </div>

                    <p className="mt-2 text-[10px] text-gray-600">
                        Images are optional. Supported formats: JPG, JPEG, PNG, WEBP.
                    </p>
                </section>

                {/* Product Variants */}
                <section className="mb-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#353630] pb-3">
                        <div>
                            <h2 className="text-sm font-semibold tracking-wide">
                                Product Variants
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Optional — Add different colours or designs with separate pricing and stock.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addVariant}
                            className="rounded-md border border-[#c9a96e]/50 px-4 py-2 text-xs font-medium text-[#c9a96e] transition hover:bg-[#c9a96e]/10"
                        >
                            + Add Variant
                        </button>
                    </div>

                    {variants.length === 0 && (
                        <div className="rounded-md border border-dashed border-[#555044] bg-[#101113] p-8 text-center">
                            <PackagePlus
                                size={28}
                                className="mx-auto mb-3 text-[#c9a96e]"
                            />

                            <p className="text-sm text-gray-300">
                                No variants added
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                Your product will be created without variants.
                            </p>
                        </div>
                    )}

                    <div className="space-y-5">
                        {variants.map((variant, index) => {
                            const mrp = Number(variant.mrp) || 0;
                            const discount = Number(variant.discount) || 0;

                            const sellingPrice = (
                                mrp - (mrp * discount) / 100
                            ).toFixed(2);

                            return (
                                <div
                                    key={index}
                                    className="rounded-lg border border-[#353630] bg-[#101113] p-5"
                                >
                                    {/* Variant Header */}
                                    <div className="mb-5 flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-[#c9a96e]">
                                            Variant {index + 1}
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={() => removeVariant(index)}
                                            className="text-xs text-red-400 transition hover:text-red-300"
                                        >
                                            Remove Variant
                                        </button>
                                    </div>

                                    {/* Variant Details */}
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

                                        <div>
                                            <label className={labelClass}>
                                                SKU *
                                            </label>

                                            <input
                                                type="text"
                                                name="sku"
                                                value={variant.sku}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                required
                                                placeholder="Example: SHOE-BLK-01"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Colour
                                            </label>

                                            <input
                                                type="text"
                                                name="color"
                                                value={variant.color}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                placeholder="Example: Black"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Design
                                            </label>

                                            <input
                                                type="text"
                                                name="design"
                                                value={variant.design}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                placeholder="Example: Classic"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                MRP (₹) *
                                            </label>

                                            <input
                                                type="number"
                                                name="mrp"
                                                value={variant.mrp}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                min="0"
                                                step="0.01"
                                                required
                                                placeholder="Enter MRP"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Discount (%)
                                            </label>

                                            <input
                                                type="number"
                                                name="discount"
                                                value={variant.discount}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Selling Price (₹)
                                            </label>

                                            <input
                                                type="text"
                                                value={`₹${sellingPrice}`}
                                                readOnly
                                                className={`${inputClass} cursor-not-allowed text-[#c9a96e]`}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Stock Quantity *
                                            </label>

                                            <input
                                                type="number"
                                                name="stock"
                                                value={variant.stock}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                min="0"
                                                required
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Variant Status
                                            </label>

                                            <select
                                                name="status"
                                                value={variant.status}
                                                onChange={(e) =>
                                                    handleVariantChange(index, e)
                                                }
                                                className={inputClass}
                                            >
                                                <option value="1">Active</option>
                                                <option value="0">Inactive</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Variant Images */}
                                    <div className="mt-6 border-t border-[#353630] pt-5">
                                        <label className={labelClass}>
                                            Variant Images
                                        </label>

                                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#555044] bg-[#18191b] p-5 transition hover:border-[#c9a96e]">
                                            <ImagePlus
                                                size={22}
                                                className="mb-2 text-[#c9a96e]"
                                            />

                                            <span className="text-xs text-gray-300">
                                                Upload images for this variant
                                            </span>

                                            <span className="mt-2 text-[10px] text-gray-500">
                                                You can select multiple images
                                            </span>

                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                                multiple
                                                onChange={(e) =>
                                                    handleVariantImagesChange(index, e)
                                                }
                                                className="hidden"
                                            />
                                        </label>

                                        {variant.imagePreviews.length > 0 && (
                                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                                {variant.imagePreviews.map(
                                                    (image, imageIndex) => (
                                                        <div
                                                            key={imageIndex}
                                                            className="group relative h-32 overflow-hidden rounded-md border border-[#353630] bg-[#18191b]"
                                                        >
                                                            <img
                                                                src={image}
                                                                alt={`Variant ${index + 1} image ${imageIndex + 1}`}
                                                                className="h-full w-full object-contain p-2"
                                                            />

                                                            {imageIndex === 0 && (
                                                                <span className="absolute bottom-2 left-2 rounded bg-[#c9a96e] px-2 py-1 text-[10px] font-semibold text-[#101113]">
                                                                    Primary
                                                                </span>
                                                            )}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeVariantImage(
                                                                        index,
                                                                        imageIndex
                                                                    )
                                                                }
                                                                className="absolute right-2 top-2 rounded-full bg-black/80 p-2 text-white transition hover:text-red-400"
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
                            );
                        })}
                    </div>
                </section>

                {/* Buttons */}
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
                        disabled={loading || fetching}
                        className="rounded-md bg-[#c9a96e] px-6 py-2.5 text-xs font-semibold text-[#101113] transition hover:bg-[#dfc18a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Saving Product..." : "Save Product"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddProduct;

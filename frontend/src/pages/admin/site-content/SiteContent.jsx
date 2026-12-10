
import { useEffect, useState } from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    ImagePlus,
    X,
    Save,
    Globe,
    FileText,
    Link as LinkIcon,
    Code,
    Loader2,
    Eye,
    EyeOff,
    RefreshCw,
    Images,
    Package,
    Layers,
    Building2,
    Check,
    Upload,
    Image as ImageIcon,
} from "lucide-react";

import {
    getAdminSiteContents,
    createSiteContent,
    updateSiteContent,
    deleteSiteContent,
} from "../../../services/siteContentService";

import { getProducts } from "../../../services/productService";
import { getCategories } from "../../../services/categoryService";
import { getBrands } from "../../../services/brandService";


const initialForm = {
    section: "",
    key: "",
    value: "",
    type: "text",
    is_active: true,
    sort_order: 0,
    image: null,
    currentImageUrl: "",
};


const getList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    return [];
};


function SiteContent() {
    const [contents, setContents] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Image library states
    const [pickerOpen, setPickerOpen] = useState(false);
    const [imageLibrary, setImageLibrary] = useState([]);
    const [imageLoading, setImageLoading] = useState(false);
    const [imageSearch, setImageSearch] = useState("");
    const [imageSource, setImageSource] = useState("all");
    const [pickerError, setPickerError] = useState("");

    // Fetch website content
    const fetchContents = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminSiteContents();

            setContents(getList(response));
        } catch (err) {
            console.error("Site content fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load website content."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContents();
    }, []);

    // Update form fields
    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;

        if (type === "file") {
            setForm((prev) => ({
                ...prev,
                image: files?.[0] || null,
                value: "",
            }));
            return;
        }

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Open add form
    const handleAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Add a new banner slide
    const handleAddBannerSlide = () => {
        const existingSlides = contents.filter(
            (item) => item.section === "hero_slider"
        );

        const nextOrder =
            existingSlides.length > 0
                ? Math.max(...existingSlides.map((item) => Number(item.sort_order) || 0)) + 1
                : 1;

        setEditingId(null);

        setForm({
            ...initialForm,
            section: "hero_slider",
            key: `hero_slide_${Date.now()}`,
            type: "image",
            sort_order: nextOrder,
        });

        setError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Open edit form
    const handleEdit = (content) => {
        setEditingId(content.id);

        setForm({
            section: content.section || "",
            key: content.key || "",
            value:
                content.type === "image"
                    ? (
                        content.value?.startsWith("http")
                            ? content.value
                            : ""
                    )
                    : content.value || "",
            type: content.type || "text",
            is_active: Boolean(content.is_active),
            sort_order: content.sort_order ?? 0,
            image: null,
            currentImageUrl: content.image_url || "",
        });

        setError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Close form
    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
    };

    // Fetch images from products, categories and brands
    const fetchImageLibrary = async () => {
        try {
            setImageLoading(true);
            setPickerError("");

            const results = await Promise.allSettled([
                getProducts(),
                getCategories(),
                getBrands(),
            ]);

            const images = [];

            // Product images
            if (results[0].status === "fulfilled") {
                const products = getList(results[0].value);

                products.forEach((product) => {
                    (product.images || []).forEach((item) => {
                        const url = item.image_url;

                        if (url) {
                            images.push({
                                id: `product-${item.id}`,
                                name: product.name || "Product",
                                detail: "Product Image",
                                url,
                                source: "product",
                            });
                        }
                    });

                    // Fallback for products having a direct image
                    if (
                        product.image_url &&
                        !(product.images || []).some(
                            (item) => item.image_url === product.image_url
                        )
                    ) {
                        images.push({
                            id: `product-main-${product.id}`,
                            name: product.name || "Product",
                            detail: "Product Image",
                            url: product.image_url,
                            source: "product",
                        });
                    }

                    // Variant images, if available
                    (product.variants || []).forEach((variant) => {
                        (variant.images || []).forEach((item) => {
                            if (item.image_url) {
                                images.push({
                                    id: `variant-${item.id}`,
                                    name: `${product.name || "Product"} - ${variant.name || "Variant"}`,
                                    detail: "Variant Image",
                                    url: item.image_url,
                                    source: "product",
                                });
                            }
                        });
                    });
                });
            }

            // Category images
            if (results[1].status === "fulfilled") {
                const categories = getList(results[1].value);

                categories.forEach((category) => {
                    if (category.image_url) {
                        images.push({
                            id: `category-${category.id}`,
                            name: category.name || "Category",
                            detail: "Category Image",
                            url: category.image_url,
                            source: "category",
                        });
                    }
                });
            }

            // Brand logo and banner images
            if (results[2].status === "fulfilled") {
                const brands = getList(results[2].value);

                brands.forEach((brand) => {
                    if (brand.logo_url) {
                        images.push({
                            id: `brand-logo-${brand.id}`,
                            name: brand.name || "Brand",
                            detail: "Brand Logo",
                            url: brand.logo_url,
                            source: "brand",
                        });
                    }

                    if (brand.banner_image_url) {
                        images.push({
                            id: `brand-banner-${brand.id}`,
                            name: brand.name || "Brand",
                            detail: "Brand Banner",
                            url: brand.banner_image_url,
                            source: "brand",
                        });
                    }
                });
            }

            setImageLibrary(images);

            if (images.length === 0) {
                setPickerError(
                    "No existing images found. You can upload a new image instead."
                );
            }

            if (results.every((item) => item.status === "rejected")) {
                setPickerError(
                    "Unable to load images. Please check your API permissions."
                );
            }

        } catch (err) {
            console.error("Image library error:", err);
            setPickerError("Unable to load image library.");
        } finally {
            setImageLoading(false);
        }
    };

    // Open image picker
    const openImagePicker = () => {
        setPickerOpen(true);
        setImageSearch("");
        setImageSource("all");
        fetchImageLibrary();
    };

    // Select image from library
    const handleSelectImage = (image) => {
        setForm((prev) => ({
            ...prev,
            value: image.url,
            image: null,
            currentImageUrl: image.url,
        }));

        setPickerOpen(false);
    };

    // Create FormData for API
    const buildFormData = () => {
        const formData = new FormData();

        formData.append("section", form.section.trim());
        formData.append("key", form.key.trim());
        formData.append("type", form.type);
        formData.append("is_active", form.is_active ? "1" : "0");
        formData.append("sort_order", String(form.sort_order));

        if (form.type === "image") {
            if (form.image) {
                formData.append("image", form.image);
            }

            if (form.value.trim()) {
                formData.append("value", form.value.trim());
            }
        } else {
            formData.append("value", form.value);
        }

        return formData;
    };

    // Save content
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.section.trim() || !form.key.trim()) {
            setError("Section and content key are required.");
            return;
        }

        if (
            form.type === "image" &&
            !form.image &&
            !form.value.trim() &&
            !form.currentImageUrl &&
            !editingId
        ) {
            setError("Please upload or select an image.");
            return;
        }

        try {
            setSaving(true);

            const formData = buildFormData();

            if (editingId) {
                await updateSiteContent(editingId, formData);
                setSuccess("Website content updated successfully.");
            } else {
                await createSiteContent(formData);
                setSuccess("Website content created successfully.");
            }

            setShowForm(false);
            setEditingId(null);
            setForm(initialForm);

            await fetchContents();

        } catch (err) {
            console.error("Site content save error:", err);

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
                    "Unable to save website content."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Delete content
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this website content?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            await deleteSiteContent(id);

            setContents((prev) =>
                prev.filter((item) => item.id !== id)
            );

            setSuccess("Website content deleted successfully.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete website content."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Search content
    const filteredContents = contents.filter((item) => {
        const searchText = search.toLowerCase();

        return (
            item.section?.toLowerCase().includes(searchText) ||
            item.key?.toLowerCase().includes(searchText) ||
            item.value?.toLowerCase().includes(searchText)
        );
    });

    const sections = [
        ...new Set(contents.map((item) => item.section)),
    ];

    const bannerSlides = contents
        .filter((item) => item.section === "hero_slider")
        .sort(
            (a, b) =>
                Number(a.sort_order || 0) - Number(b.sort_order || 0)
        );

    const getTypeIcon = (type) => {
        switch (type) {
            case "image":
                return ImagePlus;
            case "link":
                return LinkIcon;
            case "json":
                return Code;
            default:
                return FileText;
        }
    };

    const filteredImages = imageLibrary.filter((image) => {
        const matchesSource =
            imageSource === "all" || image.source === imageSource;

        const searchText = imageSearch.toLowerCase();

        const matchesSearch =
            image.name.toLowerCase().includes(searchText) ||
            image.detail.toLowerCase().includes(searchText);

        return matchesSource && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-[#101113] px-4 py-6 text-[#f4f1e9] md:px-8 md:py-9">

            {/* Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs tracking-[2px] text-[#c9a96e]">
                        <Globe size={15} />
                        WEBSITE MANAGEMENT
                    </div>

                    <h1 className="font-serif text-3xl font-semibold">
                        Website Content
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Manage your website branding, banners and content.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={fetchContents}
                        className="flex items-center gap-2 border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-[#c9a96e] px-4 py-3 text-sm font-semibold text-[#171819] transition hover:bg-[#ddbd87]"
                    >
                        <Plus size={17} />
                        Add Content
                    </button>

                </div>
            </div>

            {/* Banner Slider Management */}
            <div className="mb-7 border border-white/10 bg-[#191a1c] p-5 md:p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-[#c9a96e]">
                            <Images size={19} />
                            <span className="text-xs tracking-[2px]">
                                HOMEPAGE BANNERS
                            </span>
                        </div>

                        <h2 className="font-serif text-xl">
                            Banner Slider
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Manage multiple homepage banner images and their display order.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddBannerSlide}
                        className="flex items-center gap-2 bg-[#c9a96e] px-4 py-3 text-sm font-semibold text-[#171819] transition hover:bg-[#ddbd87]"
                    >
                        <Plus size={17} />
                        Add Banner Slide
                    </button>

                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

                    <div className="border border-white/10 bg-[#101113] p-4">
                        <p className="text-xs text-gray-500">
                            TOTAL SLIDES
                        </p>
                        <p className="mt-1 text-2xl font-semibold">
                            {bannerSlides.length}
                        </p>
                    </div>

                    <div className="border border-white/10 bg-[#101113] p-4">
                        <p className="text-xs text-gray-500">
                            ACTIVE SLIDES
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-green-400">
                            {bannerSlides.filter((item) => item.is_active).length}
                        </p>
                    </div>

                    <div className="border border-white/10 bg-[#101113] p-4">
                        <p className="text-xs text-gray-500">
                            INACTIVE SLIDES
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-gray-400">
                            {bannerSlides.filter((item) => !item.is_active).length}
                        </p>
                    </div>

                </div>

                {bannerSlides.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        {bannerSlides.map((slide) => (
                            <div
                                key={slide.id}
                                className="overflow-hidden border border-white/10 bg-[#101113]"
                            >
                                {slide.image_url ? (
                                    <img
                                        src={slide.image_url}
                                        alt={slide.key}
                                        className="h-36 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-36 items-center justify-center text-gray-500">
                                        <ImageIcon size={30} />
                                    </div>
                                )}

                                <div className="flex items-center justify-between gap-3 p-3">

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {slide.key}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Order: {slide.sort_order}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 gap-2">

                                        <button
                                            type="button"
                                            onClick={() => handleEdit(slide)}
                                            className="flex h-9 w-9 items-center justify-center border border-white/10 text-gray-300 hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                            title="Edit slide"
                                        >
                                            <Pencil size={15} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(slide.id)}
                                            disabled={deletingId === slide.id}
                                            className="flex h-9 w-9 items-center justify-center border border-white/10 text-gray-400 hover:border-red-500/50 hover:text-red-400"
                                            title="Delete slide"
                                        >
                                            {deletingId === slide.id ? (
                                                <Loader2 size={15} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={15} />
                                            )}
                                        </button>

                                    </div>

                                </div>
                            </div>
                        ))}

                    </div>
                )}

                {bannerSlides.length === 0 && (
                    <div className="mt-5 border border-dashed border-white/10 py-8 text-center">
                        <Images size={28} className="mx-auto mb-2 text-gray-600" />
                        <p className="text-sm text-gray-400">
                            No banner slides added yet.
                        </p>
                        <p className="mt-1 text-xs text-gray-600">
                            Add your first slide to start managing the homepage slider.
                        </p>
                    </div>
                )}

            </div>

            {/* Statistics */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="border border-white/10 bg-[#191a1c] p-5">
                    <p className="text-xs tracking-wider text-gray-400">
                        TOTAL CONTENT
                    </p>
                    <p className="mt-2 text-3xl font-semibold">
                        {contents.length}
                    </p>
                </div>

                <div className="border border-white/10 bg-[#191a1c] p-5">
                    <p className="text-xs tracking-wider text-gray-400">
                        ACTIVE CONTENT
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-green-400">
                        {contents.filter((item) => item.is_active).length}
                    </p>
                </div>

                <div className="border border-white/10 bg-[#191a1c] p-5">
                    <p className="text-xs tracking-wider text-gray-400">
                        CONTENT SECTIONS
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-[#c9a96e]">
                        {sections.length}
                    </p>
                </div>

            </div>

            {/* Alerts */}
            {error && (
                <div className="mb-5 border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-5 border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
                    {success}
                </div>
            )}

            {/* Add / Edit Form */}
            {showForm && (
                <div className="mb-8 border border-white/10 bg-[#191a1c] p-5 md:p-7">

                    <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">

                        <div>
                            <h2 className="font-serif text-xl">
                                {editingId ? "Edit Website Content" : "Add Website Content"}
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Add or update your website content.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleCancel}
                            className="text-gray-400 transition hover:text-white"
                        >
                            <X size={22} />
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            {/* Section */}
                            <div>
                                <label className="mb-2 block text-xs tracking-wider text-gray-400">
                                    SECTION *
                                </label>

                                <input
                                    type="text"
                                    name="section"
                                    value={form.section}
                                    onChange={handleChange}
                                    placeholder="Example: hero, navbar, footer"
                                    required
                                    className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none transition focus:border-[#c9a96e]"
                                />
                            </div>

                            {/* Key */}
                            <div>
                                <label className="mb-2 block text-xs tracking-wider text-gray-400">
                                    CONTENT KEY *
                                </label>

                                <input
                                    type="text"
                                    name="key"
                                    value={form.key}
                                    onChange={handleChange}
                                    placeholder="Example: hero_title"
                                    required
                                    className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none transition focus:border-[#c9a96e]"
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label className="mb-2 block text-xs tracking-wider text-gray-400">
                                    CONTENT TYPE *
                                </label>

                                <select
                                    name="type"
                                    value={form.type}
                                    onChange={handleChange}
                                    className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                >
                                    <option value="text">Text</option>
                                    <option value="image">Image</option>
                                    <option value="link">Link</option>
                                    <option value="json">JSON</option>
                                </select>
                            </div>

                            {/* Sort Order */}
                            <div>
                                <label className="mb-2 block text-xs tracking-wider text-gray-400">
                                    SORT ORDER
                                </label>

                                <input
                                    type="number"
                                    name="sort_order"
                                    min="0"
                                    value={form.sort_order}
                                    onChange={handleChange}
                                    className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                />
                            </div>

                            {/* Value */}
                            {form.type !== "image" && (
                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-xs tracking-wider text-gray-400">
                                        CONTENT VALUE
                                    </label>

                                    <textarea
                                        name="value"
                                        value={form.value}
                                        onChange={handleChange}
                                        rows={form.type === "json" ? 7 : 4}
                                        placeholder={
                                            form.type === "json"
                                                ? '{"title":"Welcome to NOVA"}'
                                                : form.type === "link"
                                                ? "https://example.com"
                                                : "Enter website content..."
                                        }
                                        className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none transition focus:border-[#c9a96e]"
                                    />
                                </div>
                            )}

                            {/* Image Selection */}
                            {form.type === "image" && (
                                <div className="md:col-span-2">

                                    <label className="mb-3 block text-xs tracking-wider text-gray-400">
                                        SELECT IMAGE
                                    </label>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                                        {/* Upload */}
                                        <label className="flex cursor-pointer items-center gap-3 border border-dashed border-white/20 bg-[#101113] p-4 transition hover:border-[#c9a96e]">
                                            <div className="flex h-11 w-11 items-center justify-center bg-[#c9a96e]/10 text-[#c9a96e]">
                                                <Upload size={21} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-medium">
                                                    Upload New Image
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    JPG, PNG, WEBP • Max 5 MB
                                                </p>
                                            </div>

                                            <input
                                                type="file"
                                                name="image"
                                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                                onChange={handleChange}
                                                className="hidden"
                                            />
                                        </label>

                                        {/* Existing image library */}
                                        <button
                                            type="button"
                                            onClick={openImagePicker}
                                            className="flex items-center gap-3 border border-white/10 bg-[#101113] p-4 text-left transition hover:border-[#c9a96e]"
                                        >
                                            <div className="flex h-11 w-11 items-center justify-center bg-[#c9a96e]/10 text-[#c9a96e]">
                                                <Images size={21} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-medium">
                                                    Choose Existing Image
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Products, Categories and Brands
                                                </p>
                                            </div>
                                        </button>

                                    </div>

                                    {form.image && (
                                        <div className="mt-3 flex items-center justify-between border border-green-500/20 bg-green-500/5 p-3">
                                            <p className="min-w-0 truncate text-xs text-green-400">
                                                Selected upload: {form.image.name}
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        image: null,
                                                    }))
                                                }
                                                className="ml-3 text-gray-400 hover:text-red-400"
                                            >
                                                <X size={17} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Selected image preview */}
                                    {(form.value || form.currentImageUrl) && !form.image && (
                                        <div className="mt-4 flex flex-wrap items-center gap-4 border border-white/10 bg-[#101113] p-3">

                                            <img
                                                src={form.value || form.currentImageUrl}
                                                alt="Selected"
                                                className="h-24 w-36 object-cover"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm text-green-400">
                                                    <Check size={15} className="mr-1 inline" />
                                                    Image selected
                                                </p>

                                                <p className="mt-1 break-all text-xs text-gray-500">
                                                    {form.value || "Current saved image"}
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setForm((prev) => ({
                                                            ...prev,
                                                            value: "",
                                                            currentImageUrl: "",
                                                        }))
                                                    }
                                                    className="mt-2 text-xs text-red-400 hover:text-red-300"
                                                >
                                                    Clear selected image
                                                </button>
                                            </div>

                                        </div>
                                    )}

                                    <div className="mt-4">
                                        <label className="mb-2 block text-xs text-gray-400">
                                            OR ENTER IMAGE URL
                                        </label>

                                        <input
                                            type="url"
                                            name="value"
                                            value={form.value}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    value: e.target.value,
                                                    image: null,
                                                    currentImageUrl: "",
                                                }))
                                            }
                                            placeholder="https://example.com/image.jpg"
                                            className="w-full border border-white/10 bg-[#101113] px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                        />
                                    </div>

                                </div>
                            )}

                            {/* Active Status */}
                            <div className="flex items-center gap-3 md:col-span-2">

                                <input
                                    type="checkbox"
                                    id="is_active"
                                    name="is_active"
                                    checked={form.is_active}
                                    onChange={handleChange}
                                    className="h-4 w-4 accent-[#c9a96e]"
                                />

                                <label
                                    htmlFor="is_active"
                                    className="text-sm text-gray-300"
                                >
                                    Show this content on the website
                                </label>

                            </div>

                        </div>

                        {/* Form Actions */}
                        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">

                            <button
                                type="button"
                                onClick={handleCancel}
                                className="border border-white/15 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 bg-[#c9a96e] px-6 py-3 text-sm font-semibold text-[#171819] transition hover:bg-[#ddbd87] disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader2 size={17} className="animate-spin" />
                                ) : (
                                    <Save size={17} />
                                )}

                                {saving
                                    ? "Saving..."
                                    : editingId
                                    ? "Update Content"
                                    : "Save Content"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Image Library Modal */}
            {pickerOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 md:p-6">

                    <div className="flex max-h-[90vh] w-full max-w-6xl flex-col border border-white/10 bg-[#191a1c]">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-white/10 p-5">

                            <div>
                                <div className="mb-1 flex items-center gap-2 text-[#c9a96e]">
                                    <Images size={18} />
                                    <span className="text-xs tracking-[2px]">
                                        IMAGE LIBRARY
                                    </span>
                                </div>

                                <h2 className="font-serif text-xl">
                                    Choose Existing Image
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setPickerOpen(false)}
                                className="text-gray-400 hover:text-white"
                            >
                                <X size={23} />
                            </button>

                        </div>

                        {/* Search */}
                        <div className="border-b border-white/10 p-4">

                            <div className="flex items-center gap-3 border border-white/10 bg-[#101113] px-3">
                                <Search size={17} className="text-gray-500" />

                                <input
                                    type="text"
                                    value={imageSearch}
                                    onChange={(e) => setImageSearch(e.target.value)}
                                    placeholder="Search images by name..."
                                    className="w-full bg-transparent py-3 text-sm outline-none"
                                />
                            </div>

                            {/* Source Filters */}
                            <div className="mt-4 flex flex-wrap gap-2">

                                {[
                                    { value: "all", label: "All Images", icon: Images },
                                    { value: "product", label: "Products", icon: Package },
                                    { value: "category", label: "Categories", icon: Layers },
                                    { value: "brand", label: "Brands", icon: Building2 },
                                ].map((filter) => {
                                    const FilterIcon = filter.icon;

                                    return (
                                        <button
                                            key={filter.value}
                                            type="button"
                                            onClick={() => setImageSource(filter.value)}
                                            className={`flex items-center gap-2 border px-3 py-2 text-xs transition ${
                                                imageSource === filter.value
                                                    ? "border-[#c9a96e] bg-[#c9a96e]/10 text-[#c9a96e]"
                                                    : "border-white/10 text-gray-400 hover:border-white/30"
                                            }`}
                                        >
                                            <FilterIcon size={14} />
                                            {filter.label}
                                        </button>
                                    );
                                })}

                            </div>

                        </div>

                        {/* Image Grid */}
                        <div className="min-h-[250px] flex-1 overflow-y-auto p-4">

                            {imageLoading ? (
                                <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-400">
                                    <Loader2 size={21} className="animate-spin text-[#c9a96e]" />
                                    Loading image library...
                                </div>
                            ) : pickerError && imageLibrary.length === 0 ? (
                                <div className="py-14 text-center text-sm text-gray-400">
                                    {pickerError}
                                </div>
                            ) : filteredImages.length === 0 ? (
                                <div className="py-14 text-center text-sm text-gray-400">
                                    No matching images found.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">

                                    {filteredImages.map((image) => (
                                        <button
                                            key={image.id}
                                            type="button"
                                            onClick={() => handleSelectImage(image)}
                                            className="group overflow-hidden border border-white/10 bg-[#101113] text-left transition hover:border-[#c9a96e]"
                                        >
                                            <div className="relative h-32 overflow-hidden bg-[#242528]">

                                                <img
                                                    src={image.url}
                                                    alt={image.name}
                                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                />

                                                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/40">
                                                    <span className="scale-90 bg-[#c9a96e] p-2 text-[#101113] opacity-0 transition group-hover:scale-100 group-hover:opacity-100">
                                                        <Check size={19} />
                                                    </span>
                                                </div>

                                            </div>

                                            <div className="p-3">
                                                <p className="truncate text-xs font-medium text-gray-200">
                                                    {image.name}
                                                </p>

                                                <p className="mt-1 text-[10px] uppercase tracking-wider text-[#c9a96e]">
                                                    {image.detail}
                                                </p>
                                            </div>
                                        </button>
                                    ))}

                                </div>
                            )}

                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-between border-t border-white/10 p-4">

                            <p className="text-xs text-gray-500">
                                {filteredImages.length} images found
                            </p>

                            <button
                                type="button"
                                onClick={() => setPickerOpen(false)}
                                className="border border-white/15 px-5 py-2 text-sm text-gray-300 hover:bg-white/5"
                            >
                                Close
                            </button>

                        </div>

                    </div>
                </div>
            )}

            {/* Search */}
            <div className="mb-5 flex items-center gap-3 border border-white/10 bg-[#191a1c] px-4">

                <Search size={18} className="text-gray-500" />

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by section, key or content..."
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-500"
                />

            </div>

            {/* Content List */}
            <div className="border border-white/10 bg-[#191a1c]">

                <div className="border-b border-white/10 px-5 py-4">
                    <h2 className="font-serif text-lg">
                        All Website Content
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        {filteredContents.length} content entries found
                    </p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-400">
                        <Loader2 size={20} className="animate-spin text-[#c9a96e]" />
                        Loading website content...
                    </div>
                ) : filteredContents.length === 0 ? (
                    <div className="py-16 text-center">

                        <Globe
                            size={35}
                            className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="text-sm text-gray-400">
                            No website content found.
                        </p>

                        <button
                            type="button"
                            onClick={handleAdd}
                            className="mt-4 text-sm text-[#c9a96e] hover:underline"
                        >
                            Add your first content
                        </button>

                    </div>
                ) : (

                    <div className="divide-y divide-white/10">

                        {filteredContents.map((content) => {

                            const TypeIcon = getTypeIcon(content.type);

                            return (
                                <div
                                    key={content.id}
                                    className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] md:flex-row md:items-center"
                                >

                                    <div className="flex min-w-0 flex-1 items-center gap-4">

                                        {content.type === "image" && content.image_url ? (
                                            <img
                                                src={content.image_url}
                                                alt={content.key}
                                                className="h-16 w-20 shrink-0 border border-white/10 object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-16 w-20 shrink-0 items-center justify-center border border-white/10 bg-[#101113] text-[#c9a96e]">
                                                <TypeIcon size={23} />
                                            </div>
                                        )}

                                        <div className="min-w-0">

                                            <div className="mb-1 flex flex-wrap items-center gap-2">

                                                <h3 className="break-all text-sm font-semibold text-gray-100">
                                                    {content.key}
                                                </h3>

                                                <span className="border border-white/10 px-2 py-1 text-[9px] uppercase tracking-wider text-[#c9a96e]">
                                                    {content.type}
                                                </span>

                                            </div>

                                            <p className="text-xs text-gray-500">
                                                Section: {content.section}
                                            </p>

                                            {content.type !== "image" && (
                                                <p className="mt-1 max-w-xl truncate text-xs text-gray-400">
                                                    {content.value || "No value"}
                                                </p>
                                            )}

                                        </div>

                                    </div>

                                    {/* Status */}
                                    <div className="flex items-center gap-2">

                                        {content.is_active ? (
                                            <>
                                                <Eye size={15} className="text-green-400" />
                                                <span className="text-xs text-green-400">
                                                    Active
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <EyeOff size={15} className="text-gray-500" />
                                                <span className="text-xs text-gray-500">
                                                    Inactive
                                                </span>
                                            </>
                                        )}

                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2">

                                        <button
                                            type="button"
                                            onClick={() => handleEdit(content)}
                                            title="Edit content"
                                            className="flex h-10 w-10 items-center justify-center border border-white/10 text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(content.id)}
                                            disabled={deletingId === content.id}
                                            title="Delete content"
                                            className="flex h-10 w-10 items-center justify-center border border-white/10 text-gray-400 transition hover:border-red-500/50 hover:text-red-400 disabled:opacity-50"
                                        >
                                            {deletingId === content.id ? (
                                                <Loader2 size={16} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}
                                        </button>

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

        </div>
    );
}

export default SiteContent;

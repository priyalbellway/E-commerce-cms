
import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Upload,
    Image as ImageIcon,
    Eye,
    EyeOff,
    RefreshCw,
    Layers,
    CheckCircle2,
    AlertCircle,
    ExternalLink,
} from "lucide-react";

import {
    getAdminBanners,
    createBanner,
    updateBanner,
    deleteBanner,
} from "../../../services/bannerService";

const PLACEMENTS = [
    { label: "Hero Section", value: "hero" },
    { label: "Dynamic Brand Showcase", value: "brand_showcase" },
    { label: "Above Hero", value: "above_hero" },
    { label: "Below Hero", value: "below_hero" },
    { label: "Below Benefits", value: "below_benefits" },
    { label: "Below Categories", value: "below_categories" },
    { label: "Below Brand Banner", value: "below_brand_banner" },
    { label: "Below Trending Now", value: "below_trending" },
    { label: "Above Footer", value: "above_footer" },
];

const DISPLAY_TYPES = [
    { label: "Single Banner", value: "single" },
    { label: "Slider", value: "slider" },
    { label: "Multiple Banners", value: "multiple" },
];

const initialForm = {
    name: "",
    heading: "",
    description: "",
    button_text: "",
    button_link: "",
    placement_key: "hero",
    custom_placement: "",
    display_type: "single",
    sort_order: 0,
    is_active: true,
};

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
];

const createEmptyImageDetail = () => ({
    heading: "",
    description: "",
    button_text: "",
    button_link: "",
    is_active: true,
});

function Banners() {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingBanner, setEditingBanner] = useState(null);

    const [form, setForm] = useState({ ...initialForm });

    // Newly selected images
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [imageDetails, setImageDetails] = useState([]);

    // Existing saved images
    const [existingImages, setExistingImages] = useState([]);
    const [existingImageDetails, setExistingImageDetails] = useState({});

    // Existing images selected for deletion
    const [removedImageIds, setRemovedImageIds] = useState([]);

    // Filters
    const [search, setSearch] = useState("");
    const [placementFilter, setPlacementFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    // Notifications
    const [message, setMessage] = useState({
        type: "",
        text: "",
    });

    const inputClass =
        "w-full rounded-sm border border-white/10 bg-[#111213] px-4 py-3 text-sm text-[#f4f1e9] outline-none transition focus:border-[#c9a96e]";

    const totalModalImages = existingImages.length + images.length;

    // --------------------------------------------------
    // Load Banners
    // --------------------------------------------------

    const loadBanners = async () => {
        try {
            setLoading(true);

            const data = await getAdminBanners();

            setBanners(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Banner loading error:", error);

            setMessage({
                type: "error",
                text:
                    error.response?.data?.message ||
                    "Unable to load banners.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBanners();
    }, []);

    // --------------------------------------------------
    // Filtered Banners
    // --------------------------------------------------

    const filteredBanners = useMemo(() => {
        return banners.filter((banner) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                banner.name?.toLowerCase().includes(searchText) ||
                banner.heading?.toLowerCase().includes(searchText);

            const matchesPlacement =
                placementFilter === "all" ||
                banner.placement_key === placementFilter;

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && banner.is_active) ||
                (statusFilter === "inactive" && !banner.is_active);

            return (
                matchesSearch &&
                matchesPlacement &&
                matchesStatus
            );
        });
    }, [banners, search, placementFilter, statusFilter]);

    const activeCount = banners.filter(
        (banner) => banner.is_active
    ).length;

    const inactiveCount = banners.length - activeCount;

    const placementCount = new Set(
        banners.map((banner) => banner.placement_key)
    ).size;

    // --------------------------------------------------
    // Helpers
    // --------------------------------------------------

    const getPlacementLabel = (key) => {
        const found = PLACEMENTS.find(
            (item) => item.value === key
        );

        return found?.label || key?.replaceAll("_", " ");
    };

    const showMessage = (type, text) => {
        setMessage({ type, text });
    };

    const revokePreviews = (previews) => {
        previews.forEach((preview) => {
            if (preview?.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        });
    };

    const resetImageState = () => {
        revokePreviews(imagePreviews);

        setImages([]);
        setImagePreviews([]);
        setImageDetails([]);
        setExistingImages([]);
        setExistingImageDetails({});
        setRemovedImageIds([]);
    };

    // --------------------------------------------------
    // Open Add Modal
    // --------------------------------------------------

    const openAddModal = () => {
        resetImageState();

        setEditingBanner(null);
        setForm({ ...initialForm });
        setShowModal(true);
    };

    // --------------------------------------------------
    // Open Edit Modal
    // --------------------------------------------------

    const openEditModal = (banner) => {
        resetImageState();

        const isCustom = !PLACEMENTS.some(
            (item) => item.value === banner.placement_key
        );

        setEditingBanner(banner);

        setForm({
            name: banner.name || "",
            heading: banner.heading || "",
            description: banner.description || "",
            button_text: banner.button_text || "",
            button_link: banner.button_link || "",
            placement_key: isCustom
                ? "custom"
                : banner.placement_key,
            custom_placement: isCustom
                ? banner.placement_key
                : "",
            display_type: banner.display_type || "single",
            sort_order: banner.sort_order ?? 0,
            is_active: Boolean(banner.is_active),
        });

        const savedImages =
            Array.isArray(banner.images) && banner.images.length
                ? banner.images
                : banner.image_url
                    ? [
                        {
                            id: null,
                            image_url: banner.image_url,
                        },
                    ]
                    : [];

        const details = {};

        savedImages.forEach((image) => {
            if (image.id !== null && image.id !== undefined) {
                details[image.id] = {
                    heading: image.heading || "",
                    description: image.description || "",
                    button_text: image.button_text || "",
                    button_link: image.button_link || "",
                    is_active: image.is_active !== false,
                };
            }
        });

        setExistingImages(savedImages);
        setExistingImageDetails(details);
        setImageDetails([]);
        setRemovedImageIds([]);

        setShowModal(true);
    };

    // --------------------------------------------------
    // Close Modal
    // --------------------------------------------------

    const closeModal = () => {
        resetImageState();

        setShowModal(false);
        setEditingBanner(null);
        setForm({ ...initialForm });
    };

    // --------------------------------------------------
    // Image Upload
    // --------------------------------------------------

    const handleImageChange = (event) => {
        const selectedFiles = Array.from(
            event.target.files || []
        );

        if (!selectedFiles.length) return;

        for (const file of selectedFiles) {
            if (!allowedImageTypes.includes(file.type)) {
                showMessage(
                    "error",
                    "Only JPG, PNG and WebP images are allowed."
                );

                event.target.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showMessage(
                    "error",
                    `${file.name} exceeds the 5 MB size limit.`
                );

                event.target.value = "";
                return;
            }
        }

        const totalImages =
            existingImages.length +
            images.length +
            selectedFiles.length;

        if (
            form.display_type === "single" &&
            totalImages > 1
        ) {
            showMessage(
                "error",
                "Single Banner mode allows only one image. Remove the existing image before adding another."
            );

            event.target.value = "";
            return;
        }

        const newPreviews = selectedFiles.map((file) =>
            URL.createObjectURL(file)
        );

        setImages((previous) => [
            ...previous,
            ...selectedFiles,
        ]);

        setImagePreviews((previous) => [
            ...previous,
            ...newPreviews,
        ]);

        setImageDetails((previous) => [
            ...previous,
            ...selectedFiles.map(() => createEmptyImageDetail()),
        ]);

        event.target.value = "";
    };

    // --------------------------------------------------
    // Update Existing Image Details
    // --------------------------------------------------

    const updateExistingImageDetail = (imageId, field, value) => {
        setExistingImageDetails((previous) => ({
            ...previous,
            [imageId]: {
                ...previous[imageId],
                [field]: value,
            },
        }));
    };

    // --------------------------------------------------
    // Update New Image Details
    // --------------------------------------------------

    const updateNewImageDetail = (index, field, value) => {
        setImageDetails((previous) =>
            previous.map((detail, i) =>
                i === index
                    ? {
                        ...detail,
                        [field]: value,
                    }
                    : detail
            )
        );
    };

    // --------------------------------------------------
    // Remove Existing Image
    // --------------------------------------------------

    const removeExistingImage = (image) => {
        setExistingImages((previous) =>
            previous.filter((item) => {
                if (image.id !== null && image.id !== undefined) {
                    return item.id !== image.id;
                }

                return item !== image;
            })
        );

        if (image.id !== null && image.id !== undefined) {
            setRemovedImageIds((previous) =>
                previous.includes(image.id)
                    ? previous
                    : [...previous, image.id]
            );

            setExistingImageDetails((previous) => {
                const updated = { ...previous };
                delete updated[image.id];
                return updated;
            });
        }
    };

    // --------------------------------------------------
    // Remove Newly Selected Image
    // --------------------------------------------------

    const removeSelectedImage = (index) => {
        setImages((previous) =>
            previous.filter((_, i) => i !== index)
        );

        setImagePreviews((previous) => {
            const removedPreview = previous[index];

            revokePreviews([removedPreview]);

            return previous.filter((_, i) => i !== index);
        });

        setImageDetails((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // --------------------------------------------------
    // Save Banner
    // --------------------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();

        const totalImages =
            existingImages.length + images.length;

        if (totalImages === 0) {
            showMessage(
                "error",
                "Please upload at least one banner image."
            );
            return;
        }

        if (
            form.display_type === "single" &&
            totalImages !== 1
        ) {
            showMessage(
                "error",
                "Single Banner mode must contain exactly one image."
            );
            return;
        }

        if (
            ["slider", "multiple"].includes(form.display_type) &&
            totalImages < 2
        ) {
            showMessage(
                "error",
                "Slider or Multiple mode must contain at least two images."
            );
            return;
        }

        const finalPlacement =
            form.placement_key === "custom"
                ? form.custom_placement.trim()
                : form.placement_key;

        if (!finalPlacement) {
            showMessage(
                "error",
                "Please enter a placement key."
            );
            return;
        }

        if (!form.name.trim()) {
            showMessage(
                "error",
                "Please enter a banner name."
            );
            return;
        }

        const formData = new FormData();

        // Banner-level details
        formData.append("name", form.name.trim());
        formData.append("heading", form.heading);
        formData.append("description", form.description);
        formData.append("button_text", form.button_text);
        formData.append("button_link", form.button_link);
        formData.append("placement_key", finalPlacement);
        formData.append("display_type", form.display_type);

        formData.append(
            "sort_order",
            String(form.sort_order)
        );

        formData.append(
            "is_active",
            form.is_active ? "1" : "0"
        );

        // New images and their individual details
        images.forEach((file, index) => {
            formData.append("images[]", file);

            if (form.display_type !== "single") {
                const detail =
                    imageDetails[index] || createEmptyImageDetail();

                formData.append(
                    `image_details[${index}][heading]`,
                    detail.heading || ""
                );

                formData.append(
                    `image_details[${index}][description]`,
                    detail.description || ""
                );

                formData.append(
                    `image_details[${index}][button_text]`,
                    detail.button_text || ""
                );

                formData.append(
                    `image_details[${index}][button_link]`,
                    detail.button_link || ""
                );

                formData.append(
                    `image_details[${index}][is_active]`,
                    detail.is_active === false ? "0" : "1"
                );
            }
        });

        // Existing images and their individual details
        if (form.display_type !== "single") {
            existingImages.forEach((image) => {
                if (
                    image.id === null ||
                    image.id === undefined
                ) {
                    return;
                }

                const detail =
                    existingImageDetails[image.id] || {};

                formData.append(
                    `existing_image_details[${image.id}][heading]`,
                    detail.heading || ""
                );

                formData.append(
                    `existing_image_details[${image.id}][description]`,
                    detail.description || ""
                );

                formData.append(
                    `existing_image_details[${image.id}][button_text]`,
                    detail.button_text || ""
                );

                formData.append(
                    `existing_image_details[${image.id}][button_link]`,
                    detail.button_link || ""
                );

                formData.append(
                    `existing_image_details[${image.id}][is_active]`,
                    detail.is_active === false ? "0" : "1"
                );
            });
        }

        // Removed image IDs
        removedImageIds.forEach((id) => {
            formData.append(
                "removed_image_ids[]",
                String(id)
            );
        });

        try {
            setSaving(true);

            if (editingBanner) {
                await updateBanner(
                    editingBanner.id,
                    formData
                );

                showMessage(
                    "success",
                    "Banner and its images updated successfully."
                );
            } else {
                await createBanner(formData);

                showMessage(
                    "success",
                    "Banner created successfully."
                );
            }

            closeModal();
            await loadBanners();
        } catch (error) {
            console.error("Banner save error:", error);

            const validationErrors =
                error.response?.data?.errors;

            const firstValidationError = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            showMessage(
                "error",
                firstValidationError ||
                    error.response?.data?.message ||
                    "Unable to save banner."
            );
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // Delete Banner
    // --------------------------------------------------

    const handleDelete = async (banner) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${banner.name}" and all its images?`
        );

        if (!confirmed) return;

        try {
            await deleteBanner(banner.id);

            showMessage(
                "success",
                "Banner deleted successfully."
            );

            await loadBanners();
        } catch (error) {
            showMessage(
                "error",
                error.response?.data?.message ||
                    "Unable to delete banner."
            );
        }
    };

    // --------------------------------------------------
    // Toggle Banner Status
    // --------------------------------------------------

    const handleToggleStatus = async (banner) => {
        const formData = new FormData();

        formData.append(
            "is_active",
            banner.is_active ? "0" : "1"
        );

        try {
            await updateBanner(banner.id, formData);

            showMessage(
                "success",
                banner.is_active
                    ? "Banner deactivated successfully."
                    : "Banner activated successfully."
            );

            await loadBanners();
        } catch (error) {
            showMessage(
                "error",
                error.response?.data?.message ||
                    "Unable to update banner status."
            );
        }
    };

    // --------------------------------------------------
    // Individual Image Content Fields
    // --------------------------------------------------

    const renderImageDetailsFields = (
        detail,
        onChange,
        disabled = false
    ) => (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
                <label className="mb-2 block text-xs text-gray-400">
                    Image Heading
                </label>

                <input
                    type="text"
                    maxLength={255}
                    value={detail.heading || ""}
                    disabled={disabled}
                    onChange={(e) =>
                        onChange("heading", e.target.value)
                    }
                    placeholder="Enter image heading"
                    className={inputClass}
                />
            </div>

            <div>
                <label className="mb-2 block text-xs text-gray-400">
                    Button Text
                </label>

                <input
                    type="text"
                    maxLength={100}
                    value={detail.button_text || ""}
                    disabled={disabled}
                    onChange={(e) =>
                        onChange("button_text", e.target.value)
                    }
                    placeholder="e.g. Shop Now"
                    className={inputClass}
                />
            </div>

            <div className="md:col-span-2">
                <label className="mb-2 block text-xs text-gray-400">
                    Image Description
                </label>

                <textarea
                    rows={2}
                    value={detail.description || ""}
                    disabled={disabled}
                    onChange={(e) =>
                        onChange("description", e.target.value)
                    }
                    placeholder="Enter image description"
                    className={inputClass}
                />
            </div>

            <div className="md:col-span-2">
                <label className="mb-2 block text-xs text-gray-400">
                    Button Link
                </label>

                <input
                    type="text"
                    maxLength={2048}
                    value={detail.button_link || ""}
                    disabled={disabled}
                    onChange={(e) =>
                        onChange("button_link", e.target.value)
                    }
                    placeholder="/products"
                    className={inputClass}
                />
            </div>
        </div>
    );

    // --------------------------------------------------
    // Render
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-[#101113] p-5 text-[#f4f1e9] md:p-8">

            {/* Header */}
            <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-[10px] font-semibold tracking-[3px] text-[#c9a96e]">
                        WEBSITE MANAGEMENT
                    </p>

                    <h1 className="font-serif text-3xl font-semibold md:text-4xl">
                        Banner Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Manage promotional banners and their website placements.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddModal}
                   className="flex items-center justify-center gap-2 rounded-sm bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] shadow-md shadow-[#c9a96e]/20 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:bg-[#dfc18b] hover:shadow-lg hover:shadow-[#c9a96e]/40 active:translate-y-0 active:scale-95"  >
                    <Plus size={18} />
                    Add New Banner
                </button>
            </div>

            {/* Notification */}
            {message.text && (
                <div
                    className={`mb-6 flex items-center justify-between gap-3 rounded-sm border p-4 text-sm ${
                        message.type === "success"
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-red-500/20 bg-red-500/10 text-red-400"
                    }`}
                >
                    <div className="flex items-center gap-2">
                        {message.type === "success" ? (
                            <CheckCircle2 size={18} />
                        ) : (
                            <AlertCircle size={18} />
                        )}

                        {message.text}
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setMessage({ type: "", text: "" })
                        }
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Total Banners",
                        value: banners.length,
                        icon: ImageIcon,
                    },
                    {
                        label: "Active Banners",
                        value: activeCount,
                        icon: Eye,
                    },
                    {
                        label: "Inactive Banners",
                        value: inactiveCount,
                        icon: EyeOff,
                    },
                    {
                        label: "Total Placements",
                        value: placementCount,
                        icon: Layers,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="border border-white/10 bg-[#191a1b] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs tracking-wide text-gray-400">
                                    {item.label}
                                </p>

                                <Icon
                                    size={19}
                                    className="text-[#c9a96e]"
                                />
                            </div>

                            <h2 className="mt-4 font-serif text-3xl">
                                {item.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="mb-6 grid grid-cols-1 gap-3 rounded-sm border border-white/10 bg-[#191a1b] p-4 md:grid-cols-3">
                <div className="relative">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                        type="text"
                        placeholder="Search banners..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={`${inputClass} pl-10`}
                    />
                </div>

                <select
                    value={placementFilter}
                    onChange={(e) =>
                        setPlacementFilter(e.target.value)
                    }
                    className={inputClass}
                >
                    <option value="all">All Placements</option>

                    {Array.from(
                        new Set(
                            banners.map(
                                (banner) => banner.placement_key
                            )
                        )
                    ).map((key) => (
                        <option key={key} value={key}>
                            {getPlacementLabel(key)}
                        </option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(e.target.value)
                    }
                    className={inputClass}
                >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {/* Banner List */}
            <div className="overflow-hidden border border-white/10 bg-[#191a1b]">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                    <div>
                        <h2 className="font-serif text-xl">
                            All Banners
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            {filteredBanners.length} banners found
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadBanners}
                        className="rounded-sm border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                        title="Refresh"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                    </button>
                </div>

                {loading ? (
                    <div className="flex min-h-[250px] items-center justify-center text-gray-400">
                        <RefreshCw
                            size={22}
                            className="mr-3 animate-spin"
                        />
                        Loading banners...
                    </div>
                ) : filteredBanners.length === 0 ? (
                    <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
                        <ImageIcon
                            size={42}
                            className="mb-4 text-gray-600"
                        />

                        <h3 className="font-serif text-xl">
                            No Banners Found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Add a new banner to get started.
                        </p>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="mt-5 flex items-center gap-2 text-sm text-[#c9a96e] hover:text-[#dfc18b]"
                        >
                            <Plus size={17} />
                            Create Banner
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-white/10 bg-[#141516] text-[10px] uppercase tracking-[1.5px] text-gray-500">
                                    <th className="px-5 py-4">Banner</th>
                                    <th className="px-5 py-4">Placement</th>
                                    <th className="px-5 py-4">Display Type</th>
                                    <th className="px-5 py-4">Order</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBanners.map((banner) => {
                                    const bannerImages =
                                        Array.isArray(banner.images)
                                            ? banner.images
                                            : [];

                                    const imageCount =
                                        bannerImages.length ||
                                        (banner.image_url ? 1 : 0);

                                    return (
                                        <tr
                                            key={banner.id}
                                            className="border-b border-white/5 transition hover:bg-white/[0.02]"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative shrink-0">
                                                        <img
                                                            src={
                                                                bannerImages[0]?.image_url ||
                                                                banner.image_url
                                                            }
                                                            alt={banner.name}
                                                            className="h-16 w-24 rounded-sm border border-white/10 object-cover"
                                                        />

                                                        {imageCount > 1 && (
                                                            <span className="absolute -right-2 -top-2 rounded-full bg-[#c9a96e] px-2 py-1 text-[10px] font-bold text-[#101113]">
                                                                {imageCount}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-medium">
                                                            {banner.name}
                                                        </p>

                                                        <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                                                            {banner.heading || "No heading"}
                                                        </p>

                                                        <p className="mt-1 text-[10px] text-gray-500">
                                                            {imageCount} image(s)
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-sm border border-[#c9a96e]/20 bg-[#c9a96e]/10 px-3 py-1.5 text-xs text-[#c9a96e]">
                                                    {getPlacementLabel(
                                                        banner.placement_key
                                                    )}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm capitalize text-gray-300">
                                                {banner.display_type}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-400">
                                                {banner.sort_order}
                                            </td>

                                            <td className="px-5 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggleStatus(banner)
                                                    }
                                                    className={`rounded-sm px-3 py-1.5 text-xs ${
                                                        banner.is_active
                                                            ? "bg-green-500/10 text-green-400"
                                                            : "bg-red-500/10 text-red-400"
                                                    }`}
                                                >
                                                    {banner.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </button>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {banner.button_link && (
                                                        <a
                                                            href={banner.button_link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            title="Open link"
                                                            className="rounded-sm border border-white/10 p-2 text-gray-400 hover:text-[#c9a96e]"
                                                        >
                                                            <ExternalLink size={16} />
                                                        </a>
                                                    )}

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(banner)
                                                        }
                                                        title="Edit banner"
                                                        className="rounded-sm border border-white/10 p-2 text-gray-400 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(banner)
                                                        }
                                                        title="Delete banner"
                                                        className="rounded-sm border border-white/10 p-2 text-gray-400 transition hover:border-red-500/40 hover:text-red-400"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
                    <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-white/10 bg-[#191a1b] shadow-2xl">

                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#191a1b] px-6 py-5">
                            <div>
                                <p className="text-[10px] tracking-[2px] text-[#c9a96e]">
                                    WEBSITE MANAGEMENT
                                </p>

                                <h2 className="mt-1 font-serif text-2xl">
                                    {editingBanner
                                        ? "Edit Banner"
                                        : "Add New Banner"}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-sm border border-white/10 p-2 text-gray-400 hover:text-white"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 p-6"
                        >

                            {/* Image Upload */}
                            <div>
                                <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                    <label className="block text-xs font-medium tracking-wide text-gray-300">
                                        Banner Image(s) *
                                    </label>

                                    <span className="text-xs text-[#c9a96e]">
                                        {form.display_type === "single"
                                            ? "Exactly 1 image required"
                                            : "At least 2 images required"}
                                    </span>
                                </div>

                                <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center overflow-hidden border border-dashed border-white/20 bg-[#111213] p-6 transition hover:border-[#c9a96e]">
                                    <Upload
                                        size={30}
                                        className="mb-3 text-[#c9a96e]"
                                    />

                                    <p className="text-sm text-gray-300">
                                        Click to upload images
                                    </p>

                                    <p className="mt-2 text-xs text-gray-500">
                                        JPG, PNG or WebP · Maximum 5 MB per image
                                    </p>

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/jpg,image/webp"
                                        multiple={form.display_type !== "single"}
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>

                                <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                                    <span>
                                        {totalModalImages} image(s) selected
                                    </span>

                                    <span>
                                        {existingImages.length} saved · {images.length} new
                                    </span>
                                </div>

                                {totalModalImages > 0 && (
                                    <div className="mt-4 space-y-4">

                                        {/* Existing Images */}
                                        {existingImages.map((image, index) => {
                                            const detail =
                                                existingImageDetails[image.id] ||
                                                createEmptyImageDetail();

                                            const hasDatabaseRecord =
                                                image.id !== null &&
                                                image.id !== undefined;

                                            return (
                                                <div
                                                    key={`existing-${image.id ?? index}`}
                                                    className="border border-white/10 bg-[#111213] p-4"
                                                >
                                                    <div className="mb-4 flex items-start gap-4">
                                                        <img
                                                            src={image.image_url}
                                                            alt={`Existing banner ${index + 1}`}
                                                            className="h-24 w-32 shrink-0 object-cover"
                                                        />

                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm text-gray-300">
                                                                Existing Image {index + 1}
                                                            </p>

                                                            {form.display_type !== "single" && hasDatabaseRecord && (
                                                                <label className="mt-3 flex items-center gap-2 text-xs text-gray-300">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={detail.is_active !== false}
                                                                        onChange={(e) =>
                                                                            updateExistingImageDetail(
                                                                                image.id,
                                                                                "is_active",
                                                                                e.target.checked
                                                                            )
                                                                        }
                                                                        className="h-4 w-4 accent-[#c9a96e]"
                                                                    />
                                                                    Active Image
                                                                </label>
                                                            )}

                                                            {form.display_type !== "single" && !hasDatabaseRecord && (
                                                                <p className="mt-3 text-xs leading-5 text-amber-400">
                                                                    This is a legacy image without an individual image record. Remove and upload it again to manage its individual content.
                                                                </p>
                                                            )}
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeExistingImage(image)
                                                            }
                                                            className="rounded-full bg-red-600 p-1.5 text-white hover:bg-red-500"
                                                            title="Remove existing image"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>

                                                    {form.display_type !== "single" && hasDatabaseRecord && (
                                                        renderImageDetailsFields(
                                                            detail,
                                                            (field, value) =>
                                                                updateExistingImageDetail(
                                                                    image.id,
                                                                    field,
                                                                    value
                                                                )
                                                        )
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {/* Newly Selected Images */}
                                        {imagePreviews.map((preview, index) => {
                                            const detail =
                                                imageDetails[index] ||
                                                createEmptyImageDetail();

                                            return (
                                                <div
                                                    key={`new-${index}`}
                                                    className="border border-[#c9a96e]/30 bg-[#111213] p-4"
                                                >
                                                    <div className="mb-4 flex items-start gap-4">
                                                        <img
                                                            src={preview}
                                                            alt={`New banner ${index + 1}`}
                                                            className="h-24 w-32 shrink-0 object-cover"
                                                        />

                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm text-gray-300">
                                                                {images[index]?.name || "New image"}
                                                            </p>

                                                            {form.display_type !== "single" && (
                                                                <label className="mt-3 flex items-center gap-2 text-xs text-gray-300">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={detail.is_active !== false}
                                                                        onChange={(e) =>
                                                                            updateNewImageDetail(
                                                                                index,
                                                                                "is_active",
                                                                                e.target.checked
                                                                            )
                                                                        }
                                                                        className="h-4 w-4 accent-[#c9a96e]"
                                                                    />
                                                                    Active Image
                                                                </label>
                                                            )}
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeSelectedImage(index)
                                                            }
                                                            className="rounded-full bg-red-600 p-1.5 text-white hover:bg-red-500"
                                                            title="Remove selected image"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>

                                                    {form.display_type !== "single" && (
                                                        renderImageDetailsFields(
                                                            detail,
                                                            (field, value) =>
                                                                updateNewImageDetail(
                                                                    index,
                                                                    field,
                                                                    value
                                                                )
                                                        )
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Basic Details */}
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
    <label className="mb-2 block text-xs font-medium tracking-wide text-gray-300">
        Button Text
    </label>

    <input
        type="text"
        maxLength={100}
        value={form.button_text}
        onChange={(e) =>
            setForm({
                ...form,
                button_text: e.target.value,
            })
        }
        placeholder="e.g. Shop Now"
        className={inputClass}
    />
</div>

                                {form.display_type === "single" ? (
                                    <>
                                        <div className="md:col-span-2">
                                            <label className="mb-2 block text-xs text-gray-400">
                                                Heading
                                            </label>

                                            <input
                                                type="text"
                                                maxLength={255}
                                                value={form.heading}
                                                onChange={(e) =>
                                                    setForm({
                                                        ...form,
                                                        heading: e.target.value,
                                                    })
                                                }
                                                placeholder="Enter banner heading"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="mb-2 block text-xs text-gray-400">
                                                Description
                                            </label>

                                            <textarea
                                                rows={3}
                                                value={form.description}
                                                onChange={(e) =>
                                                    setForm({
                                                        ...form,
                                                        description: e.target.value,
                                                    })
                                                }
                                                placeholder="Enter banner description"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label >
                                                Button Text
                                            </label>

                                            <input
                                                type="text"
                                                maxLength={100}
                                                value={form.button_text}
                                                onChange={(e) =>
                                                    setForm({
                                                        ...form,
                                                        button_text: e.target.value,
                                                    })
                                                }
                                                placeholder="e.g. Shop Now"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs text-gray-400">
                                                Button Link
                                            </label>

                                            <input
                                                type="text"
                                                maxLength={2048}
                                                value={form.button_link}
                                                onChange={(e) =>
                                                    setForm({
                                                        ...form,
                                                        button_link: e.target.value,
                                                    })
                                                }
                                                placeholder="/products"
                                                className={inputClass}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div className="md:col-span-2 border border-[#c9a96e]/20 bg-[#c9a96e]/5 p-4">
                                        <p className="text-sm text-[#c9a96e]">
                                            Individual Image Content
                                        </p>

                                        <p className="mt-2 text-xs leading-5 text-gray-400">
                                            Each image has its own heading,
                                            description, button text, button
                                            link and active status. Manage
                                            these details inside the image
                                            cards above.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Placement Settings */}
                            <div className="border-t border-white/10 pt-5">
                                <h3 className="mb-4 font-serif text-lg">
                                    Display Settings
                                </h3>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-xs text-gray-400">
                                            Website Placement *
                                        </label>

                                        <select
                                            value={form.placement_key}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    placement_key: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        >
                                            {PLACEMENTS.map((item) => (
                                                <option
                                                    key={item.value}
                                                    value={item.value}
                                                >
                                                    {item.label}
                                                </option>
                                            ))}

                                            <option value="custom">
                                                Custom Placement
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs text-gray-400">
                                            Display Type *
                                        </label>

                                        <select
                                            value={form.display_type}
                                            onChange={(e) => {
                                                const nextType = e.target.value;

                                                const totalImages =
                                                    existingImages.length +
                                                    images.length;

                                                if (
                                                    nextType === "single" &&
                                                    totalImages > 1
                                                ) {
                                                    showMessage(
                                                        "error",
                                                        "Remove extra images before selecting Single Banner."
                                                    );
                                                    return;
                                                }

                                                setForm({
                                                    ...form,
                                                    display_type: nextType,
                                                });
                                            }}
                                            className={inputClass}
                                        >
                                            {DISPLAY_TYPES.map((item) => (
                                                <option
                                                    key={item.value}
                                                    value={item.value}
                                                >
                                                    {item.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {form.placement_key === "custom" && (
                                        <div className="md:col-span-2">
                                            <label className="mb-2 block text-xs text-gray-400">
                                                Custom Placement Key *
                                            </label>

                                            <input
                                                required
                                                type="text"
                                                value={form.custom_placement}
                                                onChange={(e) =>
                                                    setForm({
                                                        ...form,
                                                        custom_placement:
                                                            e.target.value
                                                                .toLowerCase()
                                                                .replace(
                                                                    /[^a-z0-9_]/g,
                                                                    "_"
                                                                ),
                                                    })
                                                }
                                                placeholder="e.g. below_new_arrivals"
                                                className={inputClass}
                                            />

                                            <p className="mt-2 text-xs text-gray-500">
                                                Use lowercase letters, numbers and underscores.
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label className="mb-2 block text-xs text-gray-400">
                                            Sort Order
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            value={form.sort_order}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    sort_order: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="flex items-center gap-3 self-end border border-white/10 bg-[#111213] px-4 py-3">
                                        <input
                                            id="banner-active"
                                            type="checkbox"
                                            checked={form.is_active}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    is_active: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 accent-[#c9a96e]"
                                        />

                                        <label
                                            htmlFor="banner-active"
                                            className="cursor-pointer text-sm text-gray-300"
                                        >
                                            Active Banner
                                        </label>
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-5 text-gray-500">
                                    All banners in the same placement must use the same display type.
                                </p>
                            </div>

                            {/* Footer Buttons */}
                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-sm border border-white/10 px-6 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-sm bg-[#c9a96e] px-7 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#dfc18b] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && (
                                        <RefreshCw
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingBanner
                                            ? "Update Banner"
                                            : "Create Banner"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Banners;


import { useEffect, useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Award,
    ImagePlus,
} from "lucide-react";

import {
    getBrandById,
    updateBrand,
} from "../../../services/brandService";

function EditBrand() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        logo: null,
        status: true,
        banner_image: null,
        banner_title: "",
        banner_description: "",
    });

    const [preview, setPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");

    const inputClass =
        "w-full rounded-md border border-[#353630] bg-[#101113] px-3 py-2.5 text-sm text-[#f4f1e9] outline-none transition placeholder:text-gray-600 focus:border-[#c9a96e]";

    const labelClass =
        "mb-2 block text-xs font-medium text-gray-400";

    // Load existing brand details
    useEffect(() => {
        const fetchBrand = async () => {
            try {
                const response = await getBrandById(id);
                const brand = response?.data?.data ?? response?.data;

                setFormData({
                    name: brand.name || "",
                    description: brand.description || "",
                    logo: null,
                    status: Boolean(brand.status),
                    banner_image: null,
                    banner_title: brand.banner_title || "",
                    banner_description: brand.banner_description || "",
                });

                if (brand.logo_url || brand.logo) {
                    const logoUrl = brand.logo_url ||
                        (brand.logo.startsWith("http")
                            ? brand.logo
                            : `http://127.0.0.1:8000/storage/${brand.logo}`);

                    setPreview(logoUrl);
                }

                if (brand.banner_image_url || brand.banner_image) {
                    const imageUrl = brand.banner_image_url ||
                        (brand.banner_image.startsWith("http")
                            ? brand.banner_image
                            : `http://127.0.0.1:8000/storage/${brand.banner_image}`);

                    setBannerPreview(imageUrl);
                }
            } catch (err) {
                console.error("Brand fetch error:", err);
                setError(
                    err.response?.data?.message ||
                    "Failed to load brand details."
                );
            } finally {
                setFetching(false);
            }
        };

        fetchBrand();
    }, [id]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle new logo upload
    const handleLogoChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setFormData((prev) => ({
                ...prev,
                logo: file,
            }));

            setPreview(URL.createObjectURL(file));
        }
    };

    // Handle new banner image upload
    const handleBannerChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setFormData((prev) => ({
                ...prev,
                banner_image: file,
            }));

            setBannerPreview(URL.createObjectURL(file));
        }
    };

    // Update brand
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const data = new FormData();

            data.append("name", formData.name);
            data.append("description", formData.description || "");
            data.append("status", formData.status ? "1" : "0");

            // Update logo only if a new file is selected
            if (formData.logo) {
                data.append("logo", formData.logo);
            }

            // Homepage banner information
            data.append("banner_title", formData.banner_title);
            data.append(
                "banner_description",
                formData.banner_description
            );

            // Update banner image only if a new file is selected
            if (formData.banner_image) {
                data.append("banner_image", formData.banner_image);
            }

            await updateBrand(id, data);

            alert("Brand updated successfully!");

            navigate("/admin/brands");
        } catch (err) {
            console.error("Brand update error:", err);

            const validationErrors = err.response?.data?.errors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).flat().join(" ")
                    : err.response?.data?.message ||
                      "Failed to update brand. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#101113] text-sm text-gray-400">
                Loading brand details...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101113] p-5 text-[#f4f1e9] md:p-8">

            {/* Header */}
            <div className="mb-7">
                <Link
                    to="/admin/brands"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={16} />
                    Back to Brands
                </Link>

                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Edit Brand
                        </h1>

                        <p className="mt-2 text-sm text-gray-400">
                            Update brand details, logo, and homepage banner.
                        </p>
                    </div>

                    <Award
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

                {/* Brand Information */}
                <div className="mb-7">
                    <h2 className="mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide">
                        Brand Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        {/* Brand Name */}
                        <div>
                            <label className={labelClass}>
                                Brand Name *
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter brand name"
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
                                placeholder="Enter brand description"
                                className={`${inputClass} resize-none`}
                            />
                        </div>

                        {/* Brand Status */}
                        <div>
                            <label className={labelClass}>
                                Brand Status
                            </label>

                            <select
                                name="status"
                                value={formData.status ? "1" : "0"}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        status: e.target.value === "1",
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>

                    </div>
                </div>

                {/* Brand Logo */}
                <div className="mb-7">
                    <h2 className="mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide">
                        Brand Logo
                    </h2>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">

                        {/* Logo Upload */}
                        <div>
                            <label className={labelClass}>
                                Upload New Brand Logo
                            </label>

                            <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Brand logo preview"
                                        className="h-[190px] w-full rounded-md object-contain"
                                    />
                                ) : (
                                    <>
                                        <ImagePlus
                                            size={32}
                                            className="mb-3 text-[#c9a96e]"
                                        />

                                        <span className="text-sm text-gray-300">
                                            Click to upload brand logo
                                        </span>

                                        <span className="mt-2 text-xs text-gray-500">
                                            PNG, JPG or WEBP
                                        </span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    onChange={handleLogoChange}
                                    className="hidden"
                                />
                            </label>

                            <p className="mt-2 text-xs text-gray-500">
                                Leave empty to keep the existing logo.
                            </p>
                        </div>

                        {/* Guidelines */}
                        <div className="rounded-md border border-[#353630] bg-[#101113] p-4">
                            <h3 className="mb-3 text-xs font-semibold text-[#c9a96e]">
                                LOGO GUIDELINES
                            </h3>

                            <ul className="space-y-3 text-xs leading-5 text-gray-400">
                                <li>• Use a high-quality brand logo.</li>
                                <li>• Supported formats: PNG, JPG, WEBP.</li>
                                <li>• Maximum file size: 2 MB.</li>
                                <li>• Prefer transparent PNG logos.</li>
                                <li>• Leave empty to keep current logo.</li>
                            </ul>
                        </div>

                    </div>
                </div>

                {/* Homepage Banner */}
                <div>

                    <h2 className="mb-5 border-b border-[#353630] pb-3 text-sm font-semibold tracking-wide">
                        Homepage Banner
                    </h2>

                    <p className="mb-5 text-xs text-gray-400">
                        This banner will appear in the main NOVA homepage slider.
                    </p>

                    <div className="mb-5 grid grid-cols-1 gap-5">

                        {/* Banner Title */}
                        <div>
                            <label className={labelClass}>
                                Banner Title *
                            </label>

                            <input
                                type="text"
                                name="banner_title"
                                value={formData.banner_title}
                                onChange={handleChange}
                                required
                                maxLength={255}
                                placeholder="Example: Elevate Your Everyday Style"
                                className={inputClass}
                            />
                        </div>

                        {/* Banner Description */}
                        <div>
                            <label className={labelClass}>
                                Banner Description *
                            </label>

                            <textarea
                                name="banner_description"
                                value={formData.banner_description}
                                onChange={handleChange}
                                required
                                rows={3}
                                placeholder="Write a short description for the homepage banner"
                                className={`${inputClass} resize-none`}
                            />
                        </div>

                    </div>

                    {/* Banner Image Upload */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">

                        <div>
                            <label className={labelClass}>
                                Upload New Banner Image
                            </label>

                            <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-[#555044] bg-[#101113] p-5 transition hover:border-[#c9a96e]">

                                {bannerPreview ? (
                                    <img
                                        src={bannerPreview}
                                        alt="Homepage banner preview"
                                        className="h-[220px] w-full rounded-md object-cover"
                                    />
                                ) : (
                                    <>
                                        <ImagePlus
                                            size={32}
                                            className="mb-3 text-[#c9a96e]"
                                        />

                                        <span className="text-sm text-gray-300">
                                            Click to upload banner image
                                        </span>

                                        <span className="mt-2 text-xs text-gray-500">
                                            PNG, JPG or WEBP
                                        </span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    onChange={handleBannerChange}
                                    className="hidden"
                                />
                            </label>

                            <p className="mt-2 text-xs text-gray-500">
                                Leave empty to keep the existing banner image.
                            </p>
                        </div>

                        {/* Banner Guidelines */}
                        <div className="rounded-md border border-[#353630] bg-[#101113] p-4">

                            <h3 className="mb-3 text-xs font-semibold text-[#c9a96e]">
                                BANNER GUIDELINES
                            </h3>

                            <ul className="space-y-3 text-xs leading-5 text-gray-400">
                                <li>• Use a high-quality landscape image.</li>
                                <li>• Supported formats: PNG, JPG, WEBP.</li>
                                <li>• Maximum file size: 5 MB.</li>
                                <li>• Choose an image suitable for a large screen.</li>
                                <li>• Leave empty to keep current banner image.</li>
                            </ul>

                        </div>

                    </div>
                </div>

                {/* Buttons */}
                <div className="mt-7 flex justify-end gap-3 border-t border-[#353630] pt-5">

                    <button
                        type="button"
                        onClick={() => navigate("/admin/brands")}
                        className="rounded-md border border-[#555044] px-5 py-2.5 text-sm text-gray-300 transition hover:border-[#c9a96e]"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-md bg-[#c9a96e] px-6 py-2.5 text-sm font-semibold text-[#101113] transition hover:bg-[#dfc18a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Updating..." : "Update Brand"}
                    </button>

                </div>

            </form>
        </div>
    );
}

export default EditBrand;


import { useEffect, useRef, useState } from "react";
import { Camera, UserRound, Save, LoaderCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../../../customer/components/Navbar";
import { getProfile, updateProfile } from "../../../../services/profileService";

const Profile = () => {
    const fileInputRef = useRef(null);

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "",
    });

    const [profileImage, setProfileImage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getProfile();

            if (response.status) {
                setProfile({
                    name: response.user.name || "",
                    email: response.user.email || "",
                    phone: response.user.phone || "",
                    date_of_birth: response.user.date_of_birth || "",
                    gender: response.user.gender || "",
                });

                setProfileImage(response.user.profile_image || "");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your profile."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image size must be less than 2 MB.");
            return;
        }

        setError("");
        setSelectedImage(file);
        setProfileImage(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const formData = new FormData();

            Object.entries(profile).forEach(([key, value]) => {
                formData.append(key, value || "");
            });

            if (selectedImage) {
                formData.append("profile_image", selectedImage);
            }

            const response = await updateProfile(formData);

            if (response.status) {
                setMessage(response.message);
                setSelectedImage(null);

                if (response.user?.profile_image) {
                    setProfileImage(response.user.profile_image);
                }
            }
        } catch (err) {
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
                    "Profile update failed. Please try again."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="flex min-h-[70vh] items-center justify-center">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-[#c9a96e]"
                    />
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#f8f7f4] px-4 pb-20 pt-32 sm:px-8">
                <div className="mx-auto max-w-5xl">

                    {/* Header */}
                    <div className="mb-10">
                        <Link
                            to="/home"
                            className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 transition hover:text-[#a88952]"
                        >
                            <ArrowLeft size={15} />
                            Back to Shopping
                        </Link>

                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#a88952]">
                            My Account
                        </p>

                        <h1 className="font-serif text-4xl text-[#24231f] sm:text-5xl">
                            My Profile
                        </h1>

                        <p className="mt-3 text-sm text-gray-500">
                            Manage your personal information and account details.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">

                            {/* Profile Image Card */}
                            <div className="h-fit border border-[#e9e5dc] bg-white p-7 text-center shadow-sm">

                                <div className="relative mx-auto mb-5 h-32 w-32">
                                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-[#f3eee4] bg-[#f3f0e9]">
                                        {profileImage ? (
                                            <img
                                                src={profileImage}
                                                alt="Profile"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <UserRound
                                                size={55}
                                                className="text-[#b9a47d]"
                                            />
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#24231f] text-white transition hover:bg-[#a88952]"
                                        aria-label="Upload profile image"
                                    >
                                        <Camera size={17} />
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </div>

                                <h2 className="font-serif text-xl text-[#24231f]">
                                    {profile.name || "Your Name"}
                                </h2>

                                <p className="mt-1 break-all text-xs text-gray-500">
                                    {profile.email}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a88952] transition hover:text-[#24231f]"
                                >
                                    Change Profile Photo
                                </button>

                                <p className="mt-3 text-[10px] text-gray-400">
                                    JPG, PNG or WEBP · Max 2 MB
                                </p>
                            </div>

                            {/* Profile Details */}
                            <div className="border border-[#e9e5dc] bg-white p-6 shadow-sm sm:p-9">

                                <div className="mb-8 border-b border-[#eeeae2] pb-5">
                                    <h2 className="font-serif text-2xl text-[#24231f]">
                                        Personal Information
                                    </h2>
                                    <p className="mt-2 text-xs text-gray-500">
                                        Keep your account information up to date.
                                    </p>
                                </div>

                                {message && (
                                    <div className="mb-6 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                        {error}
                                    </div>
                                )}

                                <div className="grid gap-6 sm:grid-cols-2">

                                    {/* Full Name */}
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55534d]">
                                            Full Name *
                                        </label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={profile.name}
                                            onChange={handleChange}
                                            required
                                            maxLength={255}
                                            className="w-full border border-[#e6e2d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#24231f] outline-none transition focus:border-[#c9a96e]"
                                            placeholder="Enter your full name"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55534d]">
                                            Email Address *
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            onChange={handleChange}
                                            required
                                            maxLength={255}
                                            className="w-full border border-[#e6e2d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#24231f] outline-none transition focus:border-[#c9a96e]"
                                            placeholder="Enter your email"
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55534d]">
                                            Phone Number
                                        </label>

                                        <input
                                            type="tel"
                                            name="phone"
                                            value={profile.phone}
                                            onChange={handleChange}
                                            maxLength={20}
                                            className="w-full border border-[#e6e2d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#24231f] outline-none transition focus:border-[#c9a96e]"
                                            placeholder="Enter your phone number"
                                        />
                                    </div>

                                    {/* Date of Birth */}
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55534d]">
                                            Date of Birth
                                        </label>

                                        <input
                                            type="date"
                                            name="date_of_birth"
                                            value={profile.date_of_birth}
                                            onChange={handleChange}
                                            max={new Date().toISOString().split("T")[0]}
                                            className="w-full border border-[#e6e2d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#24231f] outline-none transition focus:border-[#c9a96e]"
                                        />
                                    </div>

                                    {/* Gender */}
                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55534d]">
                                            Gender
                                        </label>

                                        <select
                                            name="gender"
                                            value={profile.gender}
                                            onChange={handleChange}
                                            className="w-full border border-[#e6e2d9] bg-[#fdfcf9] px-4 py-3 text-sm text-[#24231f] outline-none transition focus:border-[#c9a96e]"
                                        >
                                            <option value="">
                                                Select Gender
                                            </option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="mt-9 border-t border-[#eeeae2] pt-7">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#24231f] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition duration-300 hover:bg-[#a88952] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <>
                                                <LoaderCircle
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={16} />
                                                Save Changes
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </>
    );
};

export default Profile;

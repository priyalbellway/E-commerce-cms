
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    Plus,
    Pencil,
    Trash2,
    Star,
    Home,
    Briefcase,
    MapPinned,
    X,
    LoaderCircle,
    CheckCircle2,
} from "lucide-react";

import Navbar from "../../../customer/components/Navbar";

import {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
} from "../../../../services/profileService";

const initialForm = {
    type: "Home",
    custom_label: "",
    full_name: "",
    phone: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    is_default: false,
};

const Addresses = () => {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [defaultLoadingId, setDefaultLoadingId] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // LOAD ADDRESSES
    const loadAddresses = async () => {
        try {
            setLoading(true);

            const response = await getAddresses();

            setAddresses(response.addresses || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to load your addresses."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAddresses();
    }, []);

    // OPEN ADD FORM
    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...initialForm });
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // OPEN EDIT FORM
    const openEditModal = (address) => {
        setEditingId(address.id);

        setForm({
            type: address.type || "Home",
            custom_label: address.custom_label || "",
            full_name: address.full_name || "",
            phone: address.phone || "",
            address_line_1: address.address_line_1 || "",
            address_line_2: address.address_line_2 || "",
            city: address.city || "",
            state: address.state || "",
            postal_code: address.postal_code || "",
            country: address.country || "India",
            is_default: Boolean(address.is_default),
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // CLOSE MODAL
    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setError("");
        setEditingId(null);
        setForm({ ...initialForm });
    };

    // FORM INPUT CHANGE
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // SAVE ADDRESS
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.type === "Other" && !form.custom_label.trim()) {
            setError("Please enter a custom address label.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                is_default: form.is_default ? 1 : 0,
            };

            if (editingId) {
                await updateAddress(editingId, payload);
                setSuccess("Address updated successfully.");
            } else {
                await addAddress(payload);
                setSuccess("Address added successfully.");
            }

            setShowModal(false);
            setForm({ ...initialForm });
            setEditingId(null);

            await loadAddresses();
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                setError(
                    Object.values(validationErrors).flat().join(" ")
                );
            } else {
                setError(
                    err.response?.data?.message ||
                        "Something went wrong. Please try again."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // DELETE ADDRESS
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this address?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            await deleteAddress(id);

            setSuccess("Address deleted successfully.");

            await loadAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to delete this address."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // SET DEFAULT ADDRESS
    const handleSetDefault = async (id) => {
        try {
            setDefaultLoadingId(id);
            setError("");
            setSuccess("");

            await setDefaultAddress(id);

            setSuccess("Default address updated successfully.");

            await loadAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to update default address."
            );
        } finally {
            setDefaultLoadingId(null);
        }
    };

    // ADDRESS ICON
    const getAddressIcon = (type) => {
        if (type === "Office") return Briefcase;
        if (type === "Other") return MapPinned;

        return Home;
    };

    return (
        <div className="min-h-screen bg-[#f8f7f4] text-[#24231f]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 pb-20 pt-32 md:px-10">

                {/* PAGE HEADER */}
                <div className="mb-10">
                    <Link
                        to="/profile"
                        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#b18b4b]"
                    >
                        <ArrowLeft size={16} />
                        Back to Profile
                    </Link>

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#b18b4b]">
                                My Account
                            </p>

                            <h1 className="font-serif text-3xl tracking-wide sm:text-4xl">
                                My Addresses
                            </h1>

                            <p className="mt-3 text-sm text-gray-500">
                                Manage your saved delivery addresses.
                            </p>
                        </div>

                        {/* ADD ADDRESS BUTTON */}
                        <button
                            type="button"
                            onClick={openAddModal}
                            className="!inline-flex !min-h-[50px] !items-center !justify-center !gap-3 !border-2 !border-[#24231f] !bg-[#24231f] !px-7 !py-3 !text-sm !font-bold !text-white !opacity-100 !shadow-md transition-all duration-300 hover:!border-[#b18b4b] hover:!bg-[#b18b4b]"
                            style={{
                                color: "#ffffff",
                                backgroundColor: "#24231f",
                                borderColor: "#24231f",
                                visibility: "visible",
                            }}
                        >
                            <Plus
                                size={21}
                                strokeWidth={3}
                                className="!block !shrink-0 !text-white"
                                style={{ color: "#ffffff" }}
                            />

                            <span
                                className="!block !whitespace-nowrap !text-white"
                                style={{
                                    color: "#ffffff",
                                    fontSize: "14px",
                                }}
                            >
                                Add New Address
                            </span>
                        </button>
                    </div>
                </div>

                {/* SUCCESS MESSAGE */}
                {success && (
                    <div className="mb-6 flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <CheckCircle2 size={18} />
                        {success}
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {error && !showModal && (
                    <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* ADDRESS LIST */}
                {loading ? (
                    <div className="flex min-h-[300px] items-center justify-center">
                        <LoaderCircle
                            className="animate-spin text-[#b18b4b]"
                            size={32}
                        />
                    </div>
                ) : addresses.length === 0 ? (
                    <div className="flex min-h-[350px] flex-col items-center justify-center border border-dashed border-gray-300 bg-white px-5 text-center">
                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f7f4]">
                            <MapPin
                                size={28}
                                className="text-[#b18b4b]"
                            />
                        </div>

                        <h2 className="font-serif text-2xl">
                            No Saved Addresses
                        </h2>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            You haven't added any delivery addresses yet.
                            Add an address to make your checkout easier.
                        </p>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="!mt-6 !inline-flex !items-center !justify-center !gap-2 !border-2 !border-[#24231f] !bg-[#24231f] !px-6 !py-3 !text-sm !font-semibold !text-white"
                            style={{
                                color: "#ffffff",
                                backgroundColor: "#24231f",
                            }}
                        >
                            <Plus size={18} style={{ color: "#ffffff" }} />
                            <span style={{ color: "#ffffff" }}>
                                Add Your First Address
                            </span>
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mb-5 flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                {addresses.length} Saved{" "}
                                {addresses.length === 1
                                    ? "Address"
                                    : "Addresses"}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {addresses.map((address) => {
                                const AddressIcon = getAddressIcon(
                                    address.type
                                );

                                return (
                                    <div
                                        key={address.id}
                                        className={`relative border bg-white p-6 transition duration-300 hover:shadow-lg ${
                                            address.is_default
                                                ? "border-[#c9a96e]"
                                                : "border-gray-200"
                                        }`}
                                    >
                                        {/* CARD HEADER */}
                                        <div className="mb-5 flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 items-center justify-center bg-[#f8f7f4] text-[#b18b4b]">
                                                    <AddressIcon size={20} />
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold">
                                                        {address.type === "Other"
                                                            ? address.custom_label
                                                            : address.type}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Delivery Address
                                                    </p>
                                                </div>
                                            </div>

                                            {address.is_default && (
                                                <span className="inline-flex items-center gap-1 bg-[#f8f2e7] px-3 py-1.5 text-xs font-medium text-[#a27c3f]">
                                                    <Star
                                                        size={12}
                                                        fill="currentColor"
                                                    />
                                                    Default Address
                                                </span>
                                            )}
                                        </div>

                                        {/* ADDRESS DETAILS */}
                                        <div className="space-y-2 text-sm">
                                            <p className="font-semibold text-[#24231f]">
                                                {address.full_name}
                                            </p>

                                            <p className="leading-6 text-gray-500">
                                                {address.address_line_1}
                                                {address.address_line_2 && (
                                                    <>
                                                        , {address.address_line_2}
                                                    </>
                                                )}
                                                <br />
                                                {address.city}, {address.state} -{" "}
                                                {address.postal_code}
                                                <br />
                                                {address.country}
                                            </p>

                                            <p className="pt-1 text-gray-600">
                                                Phone: {address.phone}
                                            </p>
                                        </div>

                                        <div className="my-5 border-t border-gray-100" />

                                        {/* CARD ACTIONS */}
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(address)
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 transition hover:text-[#b18b4b]"
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(address.id)
                                                    }
                                                    disabled={
                                                        deletingId === address.id
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                                                >
                                                    {deletingId === address.id ? (
                                                        <LoaderCircle
                                                            size={14}
                                                            className="animate-spin"
                                                        />
                                                    ) : (
                                                        <Trash2 size={14} />
                                                    )}

                                                    Delete
                                                </button>
                                            </div>

                                            {!address.is_default && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleSetDefault(
                                                            address.id
                                                        )
                                                    }
                                                    disabled={
                                                        defaultLoadingId ===
                                                        address.id
                                                    }
                                                    className="text-xs font-semibold text-[#a27c3f] transition hover:text-[#24231f] disabled:opacity-50"
                                                >
                                                    {defaultLoadingId ===
                                                    address.id
                                                        ? "Updating..."
                                                        : "Set as Default"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </main>

            {/* ADD / EDIT ADDRESS MODAL */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-gray-200 bg-white shadow-2xl">

                        {/* MODAL HEADER */}
<div className="relative flex w-full shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-5 sm:px-7">

    {/* LEFT SIDE - HEADING */}
    <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#b18b4b]">
            Address Management
        </p>

        <h2 className="mt-1 font-serif text-xl font-semibold text-[#24231f] sm:text-2xl">
            {editingId ? "Edit Address" : "Add New Address"}
        </h2>
    </div>

   
</div>

                        {/* MODAL FORM */}
                        <form
                            onSubmit={handleSubmit}
                            className="overflow-y-auto bg-white px-6 py-6"
                        >
                            {error && (
                                <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            {/* ADDRESS TYPE */}
                            <div className="mb-6">
                                <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                                    Address Type
                                </label>

                                <div className="grid grid-cols-3 gap-3">
                                    {["Home", "Office", "Other"].map(
                                        (type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        type,
                                                        custom_label:
                                                            type === "Other"
                                                                ? prev.custom_label
                                                                : "",
                                                    }))
                                                }
                                                className={`border px-3 py-3 text-sm transition ${
                                                    form.type === type
                                                        ? "border-[#c9a96e] bg-[#f8f2e7] text-[#8d6c35]"
                                                        : "border-gray-200 text-gray-500 hover:border-gray-400"
                                                }`}
                                            >
                                                {type}
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* CUSTOM LABEL */}
                            {form.type === "Other" && (
                                <div className="mb-5">
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Custom Label *
                                    </label>

                                    <input
                                        name="custom_label"
                                        value={form.custom_label}
                                        onChange={handleChange}
                                        placeholder="e.g. Parents Home"
                                        required
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#c9a96e]"
                                    />
                                </div>
                            )}

                            {/* ADDRESS FIELDS */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Full Name *
                                    </label>

                                    <input
                                        name="full_name"
                                        value={form.full_name}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter full name"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Phone Number *
                                    </label>

                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter phone number"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Address Line 1 *
                                    </label>

                                    <input
                                        name="address_line_1"
                                        value={form.address_line_1}
                                        onChange={handleChange}
                                        required
                                        placeholder="House number, building, street"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Address Line 2
                                    </label>

                                    <input
                                        name="address_line_2"
                                        value={form.address_line_2}
                                        onChange={handleChange}
                                        placeholder="Area, landmark (optional)"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        City *
                                    </label>

                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter city"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        State *
                                    </label>

                                    <input
                                        name="state"
                                        value={form.state}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter state"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Postal Code *
                                    </label>

                                    <input
                                        name="postal_code"
                                        value={form.postal_code}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter postal code"
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Country *
                                    </label>

                                    <input
                                        name="country"
                                        value={form.country}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a96e]"
                                    />
                                </div>
                            </div>

                            {/* DEFAULT CHECKBOX */}
                            <label className="mt-6 flex cursor-pointer items-center gap-3 border border-gray-100 bg-[#f8f7f4] p-4">
                                <input
                                    type="checkbox"
                                    name="is_default"
                                    checked={form.is_default}
                                    onChange={handleChange}
                                    className="h-4 w-4 accent-[#b18b4b]"
                                />

                                <span className="text-sm text-gray-600">
                                    Set as my default delivery address
                                </span>
                            </label>

                            {/* FORM BUTTONS */}
                            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="!inline-flex !items-center !justify-center !gap-2 !border !border-[#24231f] !bg-[#24231f] !px-7 !py-3 !text-sm !font-semibold !text-white transition hover:!border-[#b18b4b] hover:!bg-[#b18b4b] disabled:!cursor-not-allowed disabled:!opacity-60"
                                    style={{
                                        backgroundColor: "#24231f",
                                        color: "#ffffff",
                                    }}
                                >
                                    {saving && (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                            style={{ color: "#ffffff" }}
                                        />
                                    )}

                                    <span style={{ color: "#ffffff" }}>
                                        {saving
                                            ? "Saving..."
                                            : editingId
                                              ? "Update Address"
                                              : "Save Address"}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Addresses;

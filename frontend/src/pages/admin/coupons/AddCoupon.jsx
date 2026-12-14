
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, TicketPercent } from "lucide-react";
import { createCoupon } from "../../../services/couponService";

function AddCoupon() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        code: "",
        discount_type: "percentage",
        discount_value: "",
        minimum_order_amount: "0",
        maximum_discount: "",
        usage_limit_per_user: "1",
        start_date: "",
        expiry_date: "",
        is_active: true,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const payload = {
            ...formData,
            code: formData.code.trim().toUpperCase(),
            discount_value: Number(formData.discount_value),
            minimum_order_amount: Number(formData.minimum_order_amount),
            maximum_discount:
                formData.discount_type === "percentage" &&
                formData.maximum_discount !== ""
                    ? Number(formData.maximum_discount)
                    : null,
            usage_limit_per_user: Number(formData.usage_limit_per_user),
        };

        try {
            setLoading(true);

            await createCoupon(payload);

            alert("Coupon created successfully!");
            navigate("/admin/coupons");
        } catch (error) {
            console.error("Coupon creation error:", error);

            const responseErrors = error?.response?.data?.errors;

            if (responseErrors) {
                const formattedErrors = {};

                Object.keys(responseErrors).forEach((key) => {
                    formattedErrors[key] = responseErrors[key][0];
                });

                setErrors(formattedErrors);
            } else {
                alert(
                    error?.response?.data?.message ||
                    "Failed to create coupon."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-lg border border-[#333] bg-[#101113] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c9a96e]";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-300";

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-6">

            {/* Header */}
            <div className="mb-7 flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => navigate("/admin/coupons")}
                    className="rounded-lg border border-[#333] p-2.5 text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e]"
                >
                    <ArrowLeft size={19} />
                </button>

                <div>
                    <h1 className="text-2xl font-semibold">
                        Create New Coupon
                    </h1>
                    <p className="mt-1 text-sm text-gray-400">
                        Add a discount coupon for your customers.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="max-w-4xl">

                <div className="rounded-xl border border-[#2a2b2d] bg-[#191a1c] p-5 sm:p-7">

                    <div className="mb-7 flex items-center gap-3 border-b border-[#2a2b2d] pb-5">
                        <div className="rounded-lg bg-[#c9a96e]/10 p-3 text-[#c9a96e]">
                            <TicketPercent size={23} />
                        </div>

                        <div>
                            <h2 className="font-semibold">Coupon Details</h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Enter the discount and validity information.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                        {/* Coupon Code */}
                        <div>
                            <label className={labelClass}>Coupon Code *</label>
                            <input
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                placeholder="e.g. NOVA20"
                                className={inputClass}
                                required
                            />
                            {errors.code && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.code}
                                </p>
                            )}
                        </div>

                        {/* Discount Type */}
                        <div>
                            <label className={labelClass}>Discount Type *</label>
                            <select
                                name="discount_type"
                                value={formData.discount_type}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="percentage">Percentage (%)</option>
                                <option value="fixed">Fixed Amount (₹)</option>
                            </select>
                        </div>

                        {/* Discount Value */}
                        <div>
                            <label className={labelClass}>
                                Discount Value *
                            </label>
                            <input
                                type="number"
                                name="discount_value"
                                value={formData.discount_value}
                                onChange={handleChange}
                                placeholder={
                                    formData.discount_type === "percentage"
                                        ? "e.g. 10"
                                        : "e.g. 200"
                                }
                                min="0.01"
                                step="0.01"
                                className={inputClass}
                                required
                            />
                            {errors.discount_value && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.discount_value}
                                </p>
                            )}
                        </div>

                        {/* Minimum Order */}
                        <div>
                            <label className={labelClass}>
                                Minimum Order Amount (₹) *
                            </label>
                            <input
                                type="number"
                                name="minimum_order_amount"
                                value={formData.minimum_order_amount}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                className={inputClass}
                                required
                            />
                            {errors.minimum_order_amount && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.minimum_order_amount}
                                </p>
                            )}
                        </div>

                        {/* Maximum Discount */}
                        {formData.discount_type === "percentage" && (
                            <div>
                                <label className={labelClass}>
                                    Maximum Discount (₹)
                                </label>
                                <input
                                    type="number"
                                    name="maximum_discount"
                                    value={formData.maximum_discount}
                                    onChange={handleChange}
                                    placeholder="e.g. 500"
                                    min="0"
                                    step="0.01"
                                    className={inputClass}
                                />
                                {errors.maximum_discount && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.maximum_discount}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Usage Limit */}
                        <div>
                            <label className={labelClass}>
                                Usage Limit Per User *
                            </label>
                            <input
                                type="number"
                                name="usage_limit_per_user"
                                value={formData.usage_limit_per_user}
                                onChange={handleChange}
                                min="1"
                                step="1"
                                className={inputClass}
                                required
                            />
                            {errors.usage_limit_per_user && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.usage_limit_per_user}
                                </p>
                            )}
                        </div>

                        {/* Start Date */}
                        <div>
                            <label className={labelClass}>Start Date *</label>
                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                            {errors.start_date && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.start_date}
                                </p>
                            )}
                        </div>

                        {/* Expiry Date */}
                        <div>
                            <label className={labelClass}>Expiry Date *</label>
                            <input
                                type="date"
                                name="expiry_date"
                                value={formData.expiry_date}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                            {errors.expiry_date && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.expiry_date}
                                </p>
                            )}
                        </div>

                    </div>

                    {/* Active Status */}
                    <div className="mt-7 rounded-lg border border-[#333] bg-[#101113] p-4">
                        <label className="flex cursor-pointer items-center gap-3">
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="h-4 w-4 accent-[#c9a96e]"
                            />

                            <div>
                                <span className="text-sm font-medium text-gray-200">
                                    Activate Coupon
                                </span>
                                <p className="mt-1 text-xs text-gray-500">
                                    Customers can use this coupon when it is active and within its validity period.
                                </p>
                            </div>
                        </label>
                    </div>

                    {/* Buttons */}
                    <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-[#2a2b2d] pt-6 sm:flex-row">
                        <button
                            type="button"
                            onClick={() => navigate("/admin/coupons")}
                            className="rounded-lg border border-[#444] px-6 py-3 text-sm text-gray-300 transition hover:bg-[#292929]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#c9a96e] px-6 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#dfbd83] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={17} />
                            {loading ? "Creating..." : "Create Coupon"}
                        </button>
                    </div>

                </div>
            </form>
        </div>
    );
}

export default AddCoupon;

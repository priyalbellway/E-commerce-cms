
import { useEffect, useState } from "react";
import {
    Settings,
    Truck,
    Save,
    RefreshCw,
} from "lucide-react";

import {
    getCheckoutSettings,
    updateCheckoutSettings,
} from "../../../services/checkoutSettingsService";

const CheckoutSettings = () => {
    const [shippingCharge, setShippingCharge] = useState("0.00");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchSettings = async () => {
        try {
            setLoading(true);

            const response = await getCheckoutSettings();

            const settings =
                response?.settings ??
                response?.data?.settings ??
                response?.data ??
                {};

            setShippingCharge(
                String(settings.shipping_charge ?? "0.00")
            );
        } catch (error) {
            console.error("Error fetching checkout settings:", error);

            alert(
                error?.response?.data?.message ||
                "Failed to load checkout settings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (shippingCharge === "" || Number(shippingCharge) < 0) {
            alert("Please enter a valid shipping charge.");
            return;
        }

        try {
            setSaving(true);

            const response = await updateCheckoutSettings({
                shipping_charge: Number(shippingCharge),
            });

            const settings = response?.settings;

            if (settings?.shipping_charge !== undefined) {
                setShippingCharge(String(settings.shipping_charge));
            }

            alert(
                response?.message ||
                "Checkout settings updated successfully."
            );
        } catch (error) {
            console.error("Error updating checkout settings:", error);

            alert(
                error?.response?.data?.message ||
                "Failed to update checkout settings."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#101113] p-4 text-[#f4f1e9] sm:p-6">

            {/* Header */}
            <div className="mb-7">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-[#c9a96e]/10 p-3 text-[#c9a96e]">
                        <Settings size={24} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-semibold tracking-wide">
                            Checkout Settings
                        </h1>

                        <p className="mt-1 text-sm text-gray-400">
                            Configure shipping charges for customer orders.
                        </p>
                    </div>
                </div>
            </div>

            {/* Settings Card */}
            <div className="max-w-2xl rounded-xl border border-[#2a2b2d] bg-[#191a1c]">

                <div className="border-b border-[#2a2b2d] p-5">
                    <h2 className="text-lg font-semibold">
                        Shipping Configuration
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                        Set the shipping charge applied during checkout.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-5">

                    <div className="mb-6">
                        <div className="mb-3 flex items-center gap-2">
                            <Truck size={19} className="text-[#c9a96e]" />

                            <label className="text-sm font-medium text-gray-200">
                                Shipping Charge (₹)
                            </label>
                        </div>

                        <input
                            type="number"
                            min="0"
                            max="100000"
                            step="0.01"
                            value={shippingCharge}
                            onChange={(e) =>
                                setShippingCharge(e.target.value)
                            }
                            disabled={loading || saving}
                            placeholder="Enter shipping charge"
                            className="w-full rounded-lg border border-[#333] bg-[#101113] px-4 py-3 text-sm text-white outline-none transition focus:border-[#c9a96e] disabled:opacity-50"
                            required
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            This charge will be added to the product total at checkout.
                        </p>
                    </div>

                    <div className="mb-6 rounded-lg border border-[#c9a96e]/20 bg-[#c9a96e]/5 p-4">
                        <p className="text-sm font-medium text-[#c9a96e]">
                            Important
                        </p>

                        <p className="mt-1 text-xs leading-5 text-gray-400">
                            Shipping charge is not subject to GST in the current checkout configuration.
                            Updated charges will apply to new orders only.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="submit"
                            disabled={loading || saving}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#101113] transition hover:bg-[#dfbd83] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Settings"}
                        </button>

                        <button
                            type="button"
                            onClick={fetchSettings}
                            disabled={loading || saving}
                            className="flex items-center justify-center gap-2 rounded-lg border border-[#3a3a3a] px-5 py-3 text-sm text-gray-300 transition hover:border-[#c9a96e] hover:text-[#c9a96e] disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default CheckoutSettings;

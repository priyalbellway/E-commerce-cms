
import api from "./api";

// ADMIN: Get checkout settings
export const getCheckoutSettings = async () => {
    const response = await api.get("/admin/checkout-settings");
    return response.data;
};

// ADMIN: Update checkout settings
export const updateCheckoutSettings = async (settingsData) => {
    const response = await api.put(
        "/admin/checkout-settings",
        settingsData
    );
    return response.data;
};

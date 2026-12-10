
import api from "./api";

// Get active banners for a specific website placement
export const getBanners = async (placementKey) => {
    const response = await api.get("/banners", {
        params: {
            placement_key: placementKey,
        },
    });

    return response.data;
};

// Get all banners for admin
export const getAdminBanners = async (placementKey = "") => {
    const response = await api.get("/admin/banners", {
        params: placementKey
            ? { placement_key: placementKey }
            : {},
    });

    return response.data.data;
};

// Create a new banner
export const createBanner = async (bannerData) => {
    const response = await api.post(
        "/admin/banners",
        bannerData
    );

    return response.data;
};

// Update an existing banner
export const updateBanner = async (id, bannerData) => {
    bannerData.append("_method", "PUT");

    const response = await api.post(
        `/admin/banners/${id}`,
        bannerData
    );

    return response.data;
};

// Delete a banner
export const deleteBanner = async (id) => {
    const response = await api.delete(
        `/admin/banners/${id}`
    );

    return response.data;
};

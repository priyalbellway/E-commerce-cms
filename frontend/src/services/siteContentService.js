
import api from "./api";

// Get active website content for public website
export const getSiteContents = async () => {
    const response = await api.get("/site-contents");
    return response.data;
};

// Get all website content for admin panel
export const getAdminSiteContents = async () => {
    const response = await api.get("/admin/site-contents");
    return response.data;
};

// Create website content
export const createSiteContent = async (contentData) => {
    const response = await api.post(
        "/admin/site-contents",
        contentData
    );

    return response.data;
};

// Update website content
export const updateSiteContent = async (id, contentData) => {
    const response = await api.post(
        `/admin/site-contents/${id}?_method=PUT`,
        contentData
    );

    return response.data;
};

// Delete website content
export const deleteSiteContent = async (id) => {
    const response = await api.delete(
        `/admin/site-contents/${id}`
    );

    return response.data;
};

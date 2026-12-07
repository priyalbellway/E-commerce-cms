import api from "./api";

// Get all brands
export const getBrands = async () => {
    const response = await api.get("/brands");
    return response.data;
};

// Get single brand
export const getBrandById = async (id) => {
    const response = await api.get(`/brands/${id}`);
    return response.data;
};

// Add brand
export const createBrand = async (brandData) => {
    const response = await api.post("/brands", brandData);
    return response.data;
};

// Update brand
export const updateBrand = async (id, brandData) => {
    const response = await api.post(
        `/brands/${id}?_method=PUT`,
        brandData
    );
    return response.data;
};

// Delete brand
export const deleteBrand = async (id) => {
    const response = await api.delete(`/brands/${id}`);
    return response.data;
};



// Get active brands for homepage banner slider
export const getActiveBrands = async () => {
    const response = await api.get("/active-brands");
    return response.data;
};
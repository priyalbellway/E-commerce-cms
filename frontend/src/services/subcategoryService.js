
import api from "./api";

// Get all subcategories
export const getSubcategories = async () => {
    const response = await api.get("/subcategories");
    return response.data;
};

// Get single subcategory
export const getSubcategoryById = async (id) => {
    const response = await api.get(`/subcategories/${id}`);
    return response.data;
};

// Create subcategory
export const createSubcategory = async (subcategoryData) => {
    const response = await api.post("/subcategories", subcategoryData);
    return response.data;
};

// Update subcategory
export const updateSubcategory = async (id, subcategoryData) => {
    const response = await api.post(
        `/subcategories/${id}?_method=PUT`,
        subcategoryData
    );
    return response.data;
};

// Delete subcategory
export const deleteSubcategory = async (id) => {
    const response = await api.delete(`/subcategories/${id}`);
    return response.data;
};

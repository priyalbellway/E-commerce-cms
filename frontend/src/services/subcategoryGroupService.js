
import api from "./api";

// Get all subcategory groups
export const getSubcategoryGroups = async () => {
    const response = await api.get("/subcategory-groups");
    return response.data;
};

// Get single subcategory group
export const getSubcategoryGroupById = async (id) => {
    const response = await api.get(`/subcategory-groups/${id}`);
    return response.data;
};

// Create subcategory group
export const createSubcategoryGroup = async (groupData) => {
    const response = await api.post("/subcategory-groups", groupData);
    return response.data;
};

// Update subcategory group
export const updateSubcategoryGroup = async (id, groupData) => {
    const response = await api.put(
        `/subcategory-groups/${id}`,
        groupData
    );
    return response.data;
};

// Delete subcategory group
export const deleteSubcategoryGroup = async (id) => {
    const response = await api.delete(`/subcategory-groups/${id}`);
    return response.data;
};

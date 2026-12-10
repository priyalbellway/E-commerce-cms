
import api from "./api";

// Get all products
export const getProducts = async () => {
    const response = await api.get("/products");
    return response.data;
};

// Get single product
export const getProductById = async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
};

// Add product
export const createProduct = async (productData) => {
    const response = await api.post("/products", productData);
    return response.data;
};

// Update product
export const updateProduct = async (id, productData) => {
    const response = await api.post(`/products/${id}`, productData);
    return response.data;
};

// Delete product
export const deleteProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
};



// ADMIN: Get all products (including inactive images)
export const getAdminProducts = async () => {
    const response = await api.get("/admin/products");
    return response.data;
};

// ADMIN: Get single product with all images and variants
export const getAdminProductById = async (id) => {
    const response = await api.get(`/admin/products/${id}`);
    return response.data;
};

// Get active trending products for homepage
export const getTrendingProducts = async () => {
    const response = await api.get("/products/trending");
    return response.data;
};


import api from "./api";

// Notify Navbar whenever cart changes
const notifyCartUpdated = () => {
    window.dispatchEvent(new Event("cartUpdated"));
};

// Add product to cart
export const addToCart = async (data) => {
    const response = await api.post("/cart/add", data);
    notifyCartUpdated();
    return response;
};

// Get logged-in user's cart
export const getCart = () => {
    return api.get("/cart");
};

// Update cart quantity
export const updateCart = async (id, data) => {
    const response = await api.put(`/cart/update/${id}`, data);
    notifyCartUpdated();
    return response;
};

// Remove item from cart
export const removeCartItem = async (id) => {
    const response = await api.delete(`/cart/remove/${id}`);
    notifyCartUpdated();
    return response;
};

// Clear entire cart
export const clearCart = async () => {
    const response = await api.delete("/cart/clear");
    notifyCartUpdated();
    return response;
};

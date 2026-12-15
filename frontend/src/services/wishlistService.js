
import api from "./api";

// Notify Navbar and other components whenever wishlist changes

const notifyWishlistUpdated = () => {
    window.dispatchEvent(new Event("wishlistUpdated"));
    localStorage.setItem("wishlistUpdated", Date.now().toString());
};


// Get logged-in customer's wishlist
export const getWishlist = () => {
    return api.get("/customer/wishlist");
};

// Add product to wishlist
export const addToWishlist = async (productId) => {
    const response = await api.post("/customer/wishlist", {
        product_id: productId,
    });

    notifyWishlistUpdated();
    return response;
};

// Remove product from wishlist
export const removeFromWishlist = async (wishlistId) => {
    const response = await api.delete(`/customer/wishlist/${wishlistId}`);

    notifyWishlistUpdated();
    return response;
};

// Get wishlist count
export const getWishlistCount = () => {
    return api.get("/customer/wishlist/count");
};

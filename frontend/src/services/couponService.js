
import api from "./api";

// Get all coupons for Admin
export const getCoupons = async () => {
    const response = await api.get("/admin/coupons");
    return response;
};

// Get single coupon for Admin
export const getCouponById = async (id) => {
    const response = await api.get(`/admin/coupons/${id}`);
    return response;
};

// Create new coupon
export const createCoupon = async (couponData) => {
    const response = await api.post("/admin/coupons", couponData);
    return response;
};

// Update existing coupon
export const updateCoupon = async (id, couponData) => {
    const response = await api.put(`/admin/coupons/${id}`, couponData);
    return response;
};

// Delete coupon
export const deleteCoupon = async (id) => {
    const response = await api.delete(`/admin/coupons/${id}`);
    return response;
};

// Get all coupons for logged-in customer
export const getCustomerCoupons = async () => {
    const response = await api.get("/customer/coupons");
    return response;
};

// Apply coupon to customer's cart
export const applyCoupon = async (couponId) => {
    const response = await api.post("/customer/coupons/apply", {
        coupon_id: couponId,
    });

    return response;
};

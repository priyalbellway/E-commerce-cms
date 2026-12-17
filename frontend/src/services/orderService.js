
import api from "./api";

// VALIDATE CHECKOUT AND CALCULATE PRICING
export const validateCheckout = async (checkoutData) => {
    const response = await api.post("/checkout", checkoutData);
    return response.data;
};

// CREATE ORDER AND INITIALIZE RAZORPAY PAYMENT
export const createOrder = async (orderData) => {
    const response = await api.post("/orders", orderData);
    return response.data;
};

// RETRY PAYMENT FOR EXISTING ORDER
export const retryPayment = async (orderId) => {
    const response = await api.post(
        `/orders/${orderId}/retry-payment`
    );

    return response.data;
};

// VERIFY RAZORPAY PAYMENT
export const verifyPayment = async (paymentData) => {
    const response = await api.post(
        "/orders/verify-payment",
        paymentData
    );

    return response.data;
};


// Get all orders of logged-in customer
export const getOrders = async () => {
    const response = await api.get("/orders");
    return response.data;
};

// Get details of a specific order
export const getOrderDetails = async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
};


 
// ADMIN: GET ALL ORDERS WITH SEARCH AND FILTERS
export const getAdminOrders = async (filters = {}) => {
    const response = await api.get("/admin/orders", {
        params: filters,
    });

    return response.data;
};

// ADMIN: GET SINGLE ORDER DETAILS
export const getAdminOrderDetails = async (id) => {
    const response = await api.get(`/admin/orders/${id}`);
    return response.data;
};

// ADMIN: UPDATE ORDER STATUS
export const updateAdminOrderStatus = async (orderId, statusData) => {
    const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        statusData
    );

    return response.data;
};

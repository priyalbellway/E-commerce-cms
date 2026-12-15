
import api from "./api";

// GET CUSTOMER PROFILE
export const getProfile = async () => {
    const response = await api.get("/user");
    return response.data;
};

// UPDATE CUSTOMER PROFILE
export const updateProfile = async (formData) => {
    const response = await api.post("/user/profile", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
        params: {
            _method: "PUT",
        },
    });

    return response.data;
};

// GET CUSTOMER ADDRESSES
export const getAddresses = async () => {
    const response = await api.get("/customer/addresses");
    return response.data;
};

// ADD CUSTOMER ADDRESS
export const addAddress = async (addressData) => {
    const response = await api.post("/customer/addresses", addressData);
    return response.data;
};

// UPDATE CUSTOMER ADDRESS
export const updateAddress = async (id, addressData) => {
    const response = await api.put(`/customer/addresses/${id}`, addressData);
    return response.data;
};

// DELETE CUSTOMER ADDRESS
export const deleteAddress = async (id) => {
    const response = await api.delete(`/customer/addresses/${id}`);
    return response.data;
};

// SET DEFAULT ADDRESS
export const setDefaultAddress = async (id) => {
    const response = await api.patch(`/customer/addresses/${id}/default`);
    return response.data;
};

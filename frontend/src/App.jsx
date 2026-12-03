
import { Routes, Route, Navigate } from "react-router-dom";


import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/customer/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLogin from "./pages/auth/AdminLogin";

import Dashboard from "./pages/admin/Dashboard";
import Products from "./pages/admin/Products";
import AddProduct from "./pages/admin/AddProduct";
import EditProduct from "./pages/admin/EditProduct";

import Categories from "./pages/admin/Categories";
import AddCategory from "./pages/admin/AddCategory";
import EditCategory from "./pages/admin/EditCategory";

import CustomerProducts from "./pages/customer/Products";
import ProductDetails from "./pages/customer/ProductDetails";
import CustomerCategories from "./pages/customer/Categories";
import CategoryProducts from "./pages/customer/CategoryProducts";

function App() {
    return (
        <Routes>

            {/* Public Customer Routes */}
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/products" element={<CustomerProducts />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/categories" element={<CustomerCategories />} />
            <Route path="/categories/:id" element={<CategoryProducts />} />

            {/* Authentication Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Customer Protected Routes */}
            {/* Add customer-only protected pages here when needed */}

            {/* Admin Protected Routes */}
            <Route element={<AdminRoute allowedRoles={["Admin"]} />}>
                <Route path="/admin" element={<AdminLayout />}>

                    <Route
                        index
                        element={<Navigate to="dashboard" replace />}
                    />

                    <Route path="dashboard" element={<Dashboard />} />

                    <Route path="products" element={<Products />} />
                    <Route path="products/add" element={<AddProduct />} />
                    <Route path="products/edit/:id" element={<EditProduct />} />

                    <Route path="categories" element={<Categories />} />
                    <Route path="categories/add" element={<AddCategory />} />
                    <Route path="categories/edit/:id" element={<EditCategory />} />

                </Route>
            </Route>

            {/* Invalid Routes */}
            <Route path="*" element={<Navigate to="/home" replace />} />

        </Routes>
    );
}

export default App;

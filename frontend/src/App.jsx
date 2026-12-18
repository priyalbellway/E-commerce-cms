
import { Routes, Route, Navigate } from "react-router-dom";

// Admin Components and Layout
import AdminRoute from "./pages/admin/components/AdminRoute";
import AdminLayout from "./layouts/admin/AdminLayout";

// Customer Pages
import Home from "./pages/customer/home/Home";
import CustomerProducts from "./pages/customer/products/Products";
import ProductDetails from "./pages/customer/products/ProductDetails";
import CustomerCategories from "./pages/customer/categories/Categories";
import CategoryProducts from "./pages/customer/categories/CategoryProducts";
import Checkout from "./pages/customer/checkout/Checkout";


// Customer Authentication
import Login from "./pages/auth/customer/Login";
import Register from "./pages/auth/customer/Register";
import GoogleCallback from "./pages/auth/customer/GoogleCallback";
import ForgotPassword from "./pages/auth/customer/ForgotPassword";
import ResetPassword from "./pages/auth/customer/ResetPassword";
import Cart from "./pages/customer/cart/Cart";
import Wishlist from "./pages/customer/wishlist/Wishlist";
import Profile from "./pages/auth/customer/profile/Profile";
import Addresses from "./pages/auth/customer/profile/Addresses";
import MyOrders from "./pages/customer/orders/MyOrders";
import OrderDetails from "./pages/customer/orders/OrderDetails";


// Admin Authentication
import AdminLogin from "./pages/auth/admin/AdminLogin";

// Admin Dashboard
import Dashboard from "./pages/admin/dashboard/Dashboard";

// Admin Product Management
import Products from "./pages/admin/products/Products";
import AddProduct from "./pages/admin/products/AddProduct";
import EditProduct from "./pages/admin/products/EditProduct";

// Admin Brand Management
import Brands from "./pages/admin/brands/Brands";
import AddBrand from "./pages/admin/brands/AddBrand";
import EditBrand from "./pages/admin/brands/EditBrand";

// Admin Coupon Management
import Coupons from "./pages/admin/coupons/Coupons";
import AddCoupon from "./pages/admin/coupons/AddCoupon";
import EditCoupon from "./pages/admin/coupons/EditCoupon";

// Admin Subcategory Management
import Subcategories from "./pages/admin/subcategories/Subcategories";
import AddSubcategory from "./pages/admin/subcategories/AddSubcategory";
import EditSubcategory from "./pages/admin/subcategories/EditSubcategory";

// Admin Subcategory Group Management
import SubcategoryGroups from "./pages/admin/subcategory-groups/SubcategoryGroups";
import AddSubcategoryGroup from "./pages/admin/subcategory-groups/AddSubcategoryGroup";
import EditSubcategoryGroup from "./pages/admin/subcategory-groups/EditSubcategoryGroup";

// Admin Category Management
import Categories from "./pages/admin/categories/Categories";
import AddCategory from "./pages/admin/categories/AddCategory";
import EditCategory from "./pages/admin/categories/EditCategory";

// Admin Order Management
import Orders from "./pages/admin/orders/Orders";
import AdminOrderDetails from "./pages/admin/orders/OrderDetails";
import CancellationRequests from "./pages/admin/orders/CancellationRequests";


// Admin Banner Management
import Banners from "./pages/admin/banners/Banners";

// Admin Checkout Settings
import CheckoutSettings from "./pages/admin/settings/CheckoutSettings";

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
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/auth/google/callback" element={<GoogleCallback />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/wishlist" element={<Wishlist />} />

                   {/* customer profile and address */}

            <Route path="/profile" element={<Profile />} />
            <Route path="/addresses" element={<Addresses />} />
            <Route path="/orders" element={<MyOrders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />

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

                    {/* Subcategory Group Management */}
                   <Route path="subcategory-groups" element={<SubcategoryGroups />} />
                   <Route path="subcategory-groups/add" element={<AddSubcategoryGroup />} />
                   <Route path="subcategory-groups/edit/:id" element={<EditSubcategoryGroup />} />

                    {/* Subcategory Management */}
                <Route path="subcategories" element={<Subcategories />} />
                <Route path="subcategories/add" element={<AddSubcategory />} />
                <Route path="subcategories/edit/:id" element={<EditSubcategory />} />

                   {/* Brand Management */}
                   <Route path="brands" element={<Brands />} />
                   <Route path="brands/add" element={<AddBrand />} />
                    <Route path="brands/edit/:id" element={<EditBrand />} />


                     {/* Admin Order Management */}
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:id" element={<AdminOrderDetails />} /> 


                    {/* Admin Cancellation Requests */}
                   <Route path="cancellation-requests" element={<CancellationRequests />} />       
            

                  {/* Banner Management */} 
               <Route path="banners" element={<Banners />} />

               {/* Checkout Settings */}
            <Route path="checkout-settings" element={<CheckoutSettings />}/>

               {/* Coupon Management */}
<Route path="coupons" element={<Coupons />} />
<Route path="coupons/add" element={<AddCoupon />} />
<Route path="coupons/edit/:id" element={<EditCoupon />} />


                  
                </Route>
            </Route>

            {/* Invalid Routes */}
            <Route path="*" element={<Navigate to="/home" replace />} />

        </Routes>
    );
}

export default App;

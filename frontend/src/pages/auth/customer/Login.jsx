
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import { addToCart } from "../../../services/cartService";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const location = useLocation();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setError("");
    };

    const handleGoogleLogin = () => {
        window.location.href =
            `${import.meta.env.VITE_BACKEND_URL}/auth/google/redirect`;
    };

        
const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
        const response = await api.post("/login", formData);

        const { token, user } = response.data;

        if (!token || !user) {
            throw new Error("Invalid login response from server.");
        }

        const roles = user.roles || [];

        const isCustomer =
            roles.length === 0 ||
            roles.some((role) => {
                const roleName =
                    typeof role === "string" ? role : role.name;

                return roleName?.toLowerCase() === "user";
            });

        if (!isCustomer) {
            setError(
                "Admin and staff accounts cannot access customer login. Please use the Admin Login page."
            );
            return;
        }

        // Login successful
        login(user, token, "customer");

        let cartAdded = false;
        let cartError = "";

        // Try adding pending product to cart separately
        if (location.state?.pendingCart) {
            try {
                await addToCart(location.state.pendingCart);
                cartAdded = true;
            } catch (err) {
                cartError =
                    err.response?.data?.message ||
                    "Unable to add this product to cart.";
            }
        }

        // Always navigate after successful login
        navigate(location.state?.from || "/home", {
            replace: true,
            state: {
                restoreCartSelection: location.state?.pendingCart || null,
                cartAdded,
                cartError,
            },
        });

    } catch (err) {
        setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to login. Please try again."
        );
    } finally {
        setLoading(false);
    }
};


    return (
        <div className="relative flex min-h-screen w-full items-stretch bg-[#101113] font-['DM_Sans']">

            {/* FULL SCREEN BACKGROUND */}
            <div className="absolute inset-0 bg-[url('/images/login-bg.jpg')] bg-cover bg-center bg-no-repeat" />

            <div className="absolute inset-0 bg-[#101113]/75" />

            {/* FULL SCREEN LOGIN LAYOUT */}
            <div className="relative z-10 grid min-h-screen w-full grid-cols-1 md:grid-cols-2">

                {/* LEFT BANNER */}
                <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden bg-[url('/images/login.jpg')] bg-cover bg-center px-8 py-12 text-center md:min-h-screen">

                    <div className="absolute inset-0 bg-[#101113]/65" />

                    <div className="relative z-10 flex max-w-[450px] flex-col items-center">

                        <h1 className="mb-8 font-['Playfair_Display'] text-4xl font-bold tracking-[4px] text-[#F4F1E9] md:text-6xl">
                            NOVA<span className="text-[#C9A96E]">.</span>
                        </h1>

                        <h2 className="mb-5 font-['Playfair_Display'] text-[30px] font-bold leading-tight text-[#F4F1E9] md:text-[48px]">
                            Discover products you'll love.
                        </h2>

                        <p className="max-w-[380px] text-[13px] leading-[1.9] text-[#E8D5AE] md:text-[16px]">
                            Your shopping journey starts here.
                            Explore quality products, discover new
                            collections and enjoy a seamless shopping
                            experience.
                        </p>

                        <div className="my-7 h-[2px] w-16 bg-[#C9A96E]" />

                        <p className="text-xs tracking-wide text-[#D0C8B8]">
                            © 2026 NOVA Store. All rights reserved.
                        </p>

                    </div>
                </div>

                {/* RIGHT LOGIN SECTION */}
                <div className="flex min-h-[600px] items-center justify-center bg-[#101113]/85 px-6 py-12 sm:px-12 md:min-h-screen md:px-14 lg:px-24">

                    <div className="w-full max-w-[440px]">

                        <div className="mb-8">

                            <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#C9A96E]">
                                Customer Account
                            </p>

                            <h2 className="mb-2.5 font-['Playfair_Display'] text-[32px] font-bold text-[#C9A96E] md:text-[40px]">
                                Welcome Back!
                            </h2>

                            <p className="text-sm text-[#9A9A96]">
                                Please enter your customer account details.
                            </p>

                        </div>

                        {location.state?.message && (
    <div className="mb-5 rounded-lg border border-[#C9A96E]/30 bg-[#C9A96E]/10 px-4 py-3 text-[13px] text-[#E8D5AE]">
        {location.state.message}
    </div>
)}

                        {/* ERROR MESSAGE */}
                        {error && (
                            <div
                                className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] leading-relaxed text-red-400"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        {/* LOGIN FORM */}
                        <form
                            className="flex flex-col gap-[19px]"
                            onSubmit={handleSubmit}
                        >

                            {/* EMAIL */}
                            <div className="flex flex-col gap-2">

                                <label className="text-[13px] font-semibold text-[#D6D0C4]">
                                    Email Address
                                </label>

                                <input
                                    className="h-[52px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                            {/* PASSWORD */}
                            <div className="flex flex-col gap-2">

                                <label className="text-[13px] font-semibold text-[#D6D0C4]">
                                    Password
                                </label>

                                <div className="relative">

                                    <input
                                        className="h-[52px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="absolute right-[13px] top-1/2 -translate-y-1/2 bg-transparent text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>

                                </div>

                            </div>

                            {/* FORGOT PASSWORD */}
                            <div className="-mt-2 flex justify-end">

                                <Link
                                    to="/forgot-password"
                                    className="text-xs font-semibold text-[#C9A96E] transition-colors hover:text-[#E8D5AE] hover:underline"
                                >
                                    Forgot Password?
                                </Link>

                            </div>

                            {/* SUBMIT BUTTON */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="h-[52px] w-full rounded-[9px] bg-[#C9A96E] text-sm font-semibold text-[#101113] transition-all hover:-translate-y-0.5 hover:bg-[#E8D5AE] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
                            >
                                {loading ? "Signing in..." : "Sign In →"}
                            </button>

                        </form>

                        {/* DIVIDER */}
                        <div className="my-6 flex items-center gap-4">

                            <div className="h-px flex-1 bg-[#3A3A38]" />

                            <span className="text-xs text-[#858585]">
                                OR
                            </span>

                            <div className="h-px flex-1 bg-[#3A3A38]" />

                        </div>

                        {/* GOOGLE LOGIN */}
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="flex h-[52px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#3A3A38] bg-[#202123] text-sm font-semibold text-[#F4F1E9] transition-all hover:border-[#C9A96E] hover:bg-[#292A2C]"
                        >
                            <img
                                src="https://www.google.com/favicon.ico"
                                alt="Google"
                                className="h-5 w-5"
                            />

                            Continue with Google
                        </button>

                        {/* REGISTER LINK */}
                        <div className="mt-8 text-center text-[13px] text-[#9A9A96]">

                            Don't have an account?{" "}

                            <Link
                                to="/register"
                                className="font-bold text-[#C9A96E] transition-colors hover:text-[#E8D5AE] hover:underline"
                            >
                                Create Account
                            </Link>

                        </div>

                        <div className="mt-5 text-center text-[11px] text-[#858585]">
                            Secure customer authentication powered by NOVA.
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Login;

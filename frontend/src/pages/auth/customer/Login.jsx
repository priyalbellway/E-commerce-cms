
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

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

            // Check user roles
            const roles = user.roles || [];

            const isCustomer = roles.length === 0 ||
                roles.some((role) => {
                    const roleName =
                        typeof role === "string" ? role : role.name;

                    return roleName?.toLowerCase() === "user";
                });

            // Only customer accounts are allowed
            if (!isCustomer) {
                setError(
                    "Admin and staff accounts cannot access customer login. Please use the Admin Login page."
                );
                return;
            }

            // Save customer authentication
            login(user, token, "customer");

            // Redirect customer to home
            navigate("/home", { replace: true });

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

        <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white bg-[url('/images/login-bg.jpg')] bg-cover bg-center bg-no-repeat px-5 py-9 font-['DM_Sans']">

            <div className="absolute inset-0 bg-[#101113]/75"></div>

            <div className="relative z-10 grid min-h-[630px] w-full max-w-[1050px] grid-cols-1 overflow-hidden rounded-[22px] border border-[#C9A96E]/20 bg-[#101113] shadow-[0_20px_80px_rgba(0,0,0,0.55)] md:grid-cols-2">

                {/* LEFT BANNER */}

                <div className="relative flex min-h-[380px] flex-col items-center justify-center bg-[url('/images/login.jpg')] bg-cover bg-center bg-no-repeat px-8 py-12 text-center md:min-h-full">

                    <div className="absolute inset-0 bg-[#101113]/65"></div>

                    <div className="relative z-10 flex max-w-[390px] flex-col items-center justify-center">

                        <h1 className="mb-8 font-['Playfair_Display'] text-4xl font-bold tracking-[4px] text-[#F4F1E9] md:text-5xl">
                            NOVA<span className="text-[#C9A96E]">.</span>
                        </h1>

                        <h2 className="mb-5 font-['Playfair_Display'] text-[30px] font-bold leading-tight text-[#F4F1E9] md:text-[43px]">
                            Discover products you'll love.
                        </h2>

                        <p className="max-w-[350px] text-[13px] leading-[1.9] text-[#E8D5AE] md:text-[15px]">
                            Your shopping journey starts here.
                            Explore quality products, discover new
                            collections and enjoy a seamless shopping
                            experience.
                        </p>

                        <div className="my-7 h-[2px] w-16 bg-[#C9A96E]"></div>

                        <p className="text-xs tracking-wide text-[#D0C8B8]">
                            © 2026 NOVA Store. All rights reserved.
                        </p>

                    </div>
                </div>

                {/* RIGHT USER LOGIN FORM */}

                <div className="flex flex-col justify-center bg-[#171819]/95 px-6 py-10 sm:px-12 md:px-[50px] md:py-[55px]">

                    <div className="mb-8">

                        <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#C9A96E]">
                            Customer Account
                        </p>

                        <h2 className="mb-2.5 font-['Playfair_Display'] text-[29px] font-bold text-[#C9A96E] md:text-[34px]">
                            Welcome Back!
                        </h2>

                        <p className="text-sm text-[#9A9A96]">
                            Please enter your customer account details.
                        </p>

                    </div>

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
                                className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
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
                                    className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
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

                        {/* SUBMIT BUTTON */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-[5px] h-[51px] w-full rounded-[9px] bg-[#C9A96E] text-sm font-semibold text-[#101113] transition-all hover:-translate-y-0.5 hover:bg-[#E8D5AE] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
                        >
                            {loading ? "Signing in..." : "Sign In →"}
                        </button>

                    </form>

                    {/* REGISTER LINK */}

                    <div className="mt-[27px] text-center text-[13px] text-[#9A9A96]">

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
    );
}

export default Login;

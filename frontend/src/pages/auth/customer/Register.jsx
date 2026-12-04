
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.password_confirmation) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/register", formData);

            const { token, user } = response.data;

            login(user, token, "customer");

            navigate("/home");

        } catch (err) {
            const errors = err.response?.data?.errors;

            if (errors) {
                setError(
                    Object.values(errors).flat().join(" ")
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Registration failed. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleRegister = () => {
        window.location.href =
            `${import.meta.env.VITE_BACKEND_URL}/auth/google/redirect`;
    };

    return (
        <div className="relative flex min-h-screen w-full items-stretch bg-[#101113] font-['DM_Sans']">

            {/* FULL SCREEN BACKGROUND */}
            <div className="absolute inset-0 bg-[url('/images/login-bg.jpg')] bg-cover bg-center bg-no-repeat" />

            <div className="absolute inset-0 bg-[#101113]/75" />

            {/* FULL SCREEN REGISTER LAYOUT */}
            <div className="relative z-10 grid min-h-screen w-full grid-cols-1 md:grid-cols-2">

                {/* LEFT BANNER */}
                <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-[url('https://img.magnific.com/free-photo/side-view-pair-silver-diamond-earrings-with-emerald-black-wall-black_140725-12860.jpg?semt=ais_hybrid&w=740&q=80')] bg-cover bg-center bg-no-repeat p-8 text-white md:min-h-screen md:p-12">

                    <div className="absolute inset-0 bg-[#101113]/55" />

                    <div className="relative z-10 font-['Playfair_Display'] text-3xl font-bold tracking-wide">
                        NOVA<span className="text-[#C9A96E]">.</span>
                    </div>

                    <div className="relative z-10 my-10 max-w-[420px] md:my-0">

                        <h1 className="mb-5 font-['Playfair_Display'] text-[32px] font-bold leading-tight md:text-[48px]">
                            Make every purchase special.
                        </h1>

                        <p className="text-[14px] leading-[1.9] text-[#E8D5AE] md:text-[16px]">
                            Join our shopping community and discover
                            products that match your style.
                            Create your account and start exploring today.
                        </p>

                        <div className="my-7 h-[2px] w-16 bg-[#C9A96E]" />

                        <p className="text-xs text-[#D0C8B8]">
                            Discover quality. Experience NOVA.
                        </p>

                    </div>

                    <div className="relative z-10 hidden text-xs text-[#D0C8B8] md:block">
                        © 2026 NOVA Store. All rights reserved.
                    </div>

                </div>

                {/* RIGHT REGISTER SECTION */}
                <div className="flex min-h-[650px] items-center justify-center bg-[#101113]/90 px-6 py-12 sm:px-12 md:min-h-screen md:px-14 lg:px-24">

                    <div className="w-full max-w-[440px]">

                        <div className="mb-7">

                            <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#C9A96E]">
                                Customer Account
                            </p>

                            <h2 className="mb-2.5 font-['Playfair_Display'] text-[32px] font-bold text-[#C9A96E] md:text-[40px]">
                                Create Account
                            </h2>

                            <p className="text-sm text-[#9A9A96]">
                                Join us today. It only takes a minute.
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

                        {/* REGISTER FORM */}
                        <form
                            className="flex flex-col gap-4"
                            onSubmit={handleSubmit}
                        >

                            {/* NAME */}
                            <div className="flex flex-col gap-2">

                                <label className="text-[13px] font-semibold text-[#D6D0C4]">
                                    Full Name
                                </label>

                                <input
                                    className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    required
                                />

                            </div>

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
                                        placeholder="Minimum 8 characters"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                        minLength={8}
                                    />

                                    <button
                                        type="button"
                                        className="absolute right-[13px] top-1/2 -translate-y-1/2 text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>

                                </div>

                            </div>

                            {/* CONFIRM PASSWORD */}
                            <div className="flex flex-col gap-2">

                                <label className="text-[13px] font-semibold text-[#D6D0C4]">
                                    Confirm Password
                                </label>

                                <div className="relative">

                                    <input
                                        className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="password_confirmation"
                                        placeholder="Re-enter your password"
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                        minLength={8}
                                    />

                                    <button
                                        type="button"
                                        className="absolute right-[13px] top-1/2 -translate-y-1/2 text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>

                                </div>

                            </div>

                            {/* SUBMIT BUTTON */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 h-[51px] w-full rounded-[9px] bg-[#C9A96E] text-sm font-semibold text-[#101113] transition-all hover:-translate-y-0.5 hover:bg-[#E8D5AE] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
                            >
                                {loading ? "Creating Account..." : "Create Account →"}
                            </button>

                        </form>

                        {/* DIVIDER */}
                        <div className="my-5 flex items-center gap-4">

                            <div className="h-px flex-1 bg-[#3A3A38]" />

                            <span className="text-xs text-[#858585]">
                                OR
                            </span>

                            <div className="h-px flex-1 bg-[#3A3A38]" />

                        </div>

                        {/* GOOGLE REGISTER */}
                        <button
                            type="button"
                            onClick={handleGoogleRegister}
                            className="flex h-[51px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#3A3A38] bg-[#202123] text-sm font-semibold text-[#F4F1E9] transition-all hover:border-[#C9A96E] hover:bg-[#292A2C]"
                        >
                            <img
                                src="https://www.google.com/favicon.ico"
                                alt="Google"
                                className="h-5 w-5"
                            />

                            Continue with Google
                        </button>

                        {/* LOGIN LINK */}
                        <div className="mt-7 text-center text-[13px] text-[#9A9A96]">

                            Already have an account?{" "}

                            <Link
                                to="/login"
                                className="font-bold text-[#C9A96E] transition-colors hover:text-[#E8D5AE] hover:underline"
                            >
                                Sign In
                            </Link>

                        </div>

                        <div className="mt-4 text-center text-[11px] text-[#858585]">
                            Your account is protected with secure authentication.
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Register;

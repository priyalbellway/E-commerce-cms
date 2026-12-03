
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

            login(user, token , "customer");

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

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#101113]/75 px-5 py-9 font-['DM_Sans']">

            <div className="grid w-full max-w-[1050px] min-h-[630px] grid-cols-1 overflow-hidden rounded-[22px] bg-[#101113]/75 shadow-[0_20px_60px_rgba(40,35,25,0.10)] md:grid-cols-2">

                {/* LEFT BANNER */}
                <div className="relative flex min-h-[220px] flex-col justify-between bg-[url('https://img.magnific.com/free-photo/side-view-pair-silver-diamond-earrings-with-emerald-black-wall-black_140725-12860.jpg?semt=ais_hybrid&w=740&q=80')] bg-cover bg-center bg-no-repeat p-6 text-white md:min-h-0 md:p-[45px]">

                    <div className="font-['Playfair_Display'] text-2xl font-bold tracking-wide md:text-[29px]">
                        NOVA<span className="text-[#d7c5a0]">.</span>
                    </div>

                    <div className="my-8 max-w-[380px] md:my-0">

                        <h1 className="mb-3 font-['Playfair_Display'] text-[29px] font-bold leading-tight md:mb-[18px] md:text-[43px]">
                            Make every purchase special.
                        </h1>

                        <p className="text-[13px] leading-[1.8] text-[#e0e3db] md:text-[15px]">
                            Join our shopping community and discover
                            products that match your style.
                            Create your account and start exploring today.
                        </p>

                    </div>

                    <div className="hidden text-xs text-[#d0d4ca] md:block">
                        © 2026 NOVA Store. All rights reserved.
                    </div>

                </div>

                {/* REGISTER FORM */}
                <div className="flex flex-col justify-center px-6 py-9 sm:px-12 md:px-[50px] md:py-10 bg-[#171819]">

                    <div className="mb-6">

                        <h2 className="mb-2.5 font-['Playfair_Display'] text-[29px] font-bold text-[#C9A96E] md:text-[34px]">
                            Create Account
                        </h2>

                        <p className="text-sm text-[#9A9A96]">
                            Join us today. It only takes a minute.
                        </p>

                    </div>

                    {error && (
                        <div
                            className="mb-5 rounded-lg border border-[#ffd5d1] bg-[#fff1f0] px-4 py-3 text-[13px] leading-relaxed text-[#c0392b]"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    <form
                        className="flex flex-col gap-4"
                        onSubmit={handleSubmit}
                    >

                        {/* NAME */}
                        <div className="flex flex-col gap-2">

                            <label className="text-[13px] font-semibold text-[#9A9A96]">
                                Full Name
                            </label>

                            <input
                                className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-white outline-none transition-all placeholder:text-[#a8aca4] focus:border-[#69785d] focus:bg-[#202123] focus:ring-[3px] focus:ring-[#69785d]/10"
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

                            <label className="text-[13px] font-semibold text-[#9A9A96]">
                                Email Address
                            </label>

                            <input
                                className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-white outline-none transition-all placeholder:text-[#a8aca4] focus:border-[#69785d] focus:bg-[#202123] focus:ring-[3px] focus:ring-[#69785d]/10"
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

                            <label className="text-[13px] font-semibold text-[#9A9A96]">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-white outline-none transition-all placeholder:text-[#a8aca4] focus:border-[#69785d]  focus:bg-[#202123] focus:ring-[3px] focus:ring-[#69785d]/10"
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
                                    className="absolute right-[13px] top-1/2 -translate-y-1/2 bg-transparent text-xs font-semibold text-[#69785d] hover:text-[#354432]"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div className="flex flex-col gap-2">

                            <label className="text-[13px] font-semibold text-[#9A9A96] ">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    className="h-[49px] w-full rounded-[9px]  border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-white outline-none transition-all placeholder:text-[#a8aca4] focus:border-bg-white focus:bg-[#202123] focus:ring-[3px] focus:ring-[#69785d]/10"
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="password_confirmation"
                                    placeholder="Re-enter your password"
                                    value={formData.password_confirmation}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="absolute right-[13px] top-1/2 -translate-y-1/2 bg-transparent text-xs font-semibold text-[#69785d] hover:text-[#354432]"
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
                            className="mt-1 h-[51px] w-full rounded-[9px]  text-sm font-semibold bg-[#C9A96E] text-[#101113] transition-all hover:-translate-y-0.5 hover:bg-[#E8D5AE] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
                        >
                            {loading ? "Creating Account..." : "Create Account →"}
                        </button>

                    </form>

                    <div className="mt-6 text-center text-[13px] text-[#858980]">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="font-bold text-[#40553b] hover:underline"
                        >
                            Sign In
                        </Link>

                    </div>

                    <div className="mt-4 text-center text-[11px] text-[#92968e]">
                        Your account is protected with secure authentication.
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Register;

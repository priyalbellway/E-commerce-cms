
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";



function AdminLogin() {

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

            // Separate Admin Login API
            const response = await api.post("/admin/login", formData);

            const { token, user } = response.data;

            if (!token || !user) {
                throw new Error("Invalid login response.");
            }

            // Verify Admin role
            const roles = user.roles || [];

            const isAdmin = roles.some((role) => {
                const roleName =
                    typeof role === "string" ? role : role.name;

                return roleName?.toLowerCase() === "admin";
            });

            if (!isAdmin) {
                throw new Error("Only Admin accounts are allowed.");
            }

            // Save Admin authentication
            login(user, token, "admin");

            // Redirect to Admin Dashboard
            navigate("/admin/dashboard", { replace: true });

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

        <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[url('/images/login-bg.jpg')] bg-cover bg-center bg-no-repeat px-5 py-9 font-['DM_Sans']">

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-[#101113]/85"></div>

            {/* Login Container */}
            <div className="relative z-10 w-full max-w-[480px] overflow-hidden rounded-[22px] border border-[#C9A96E]/25 bg-[#171819]/95 px-7 py-12 shadow-[0_20px_80px_rgba(0,0,0,0.6)] sm:px-12">

                {/* Logo */}
                <div className="mb-10 text-center">

                    <h1 className="mb-5 font-['Playfair_Display'] text-4xl font-bold tracking-[4px] text-[#F4F1E9]">
                        NOVA<span className="text-[#C9A96E]">.</span>
                    </h1>

                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A96E]/40 bg-[#C9A96E]/10">
                        <ShieldCheck
                            size={27}
                            className="text-[#C9A96E]"
                        />
                    </div>

                    <p className="mb-2 text-xs font-semibold uppercase tracking-[3px] text-[#C9A96E]">
                        Administration
                    </p>

                    <h2 className="mb-3 font-['Playfair_Display'] text-[30px] font-bold text-[#F4F1E9]">
                        Admin Login
                    </h2>

                    <p className="text-sm leading-relaxed text-[#9A9A96]">
                        Sign in to manage your NOVA store.
                    </p>

                </div>

                {/* Error Message */}
                {error && (
                    <div
                        className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] leading-relaxed text-red-400"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                {/* Admin Login Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                >

                    {/* Email */}
                    <div className="flex flex-col gap-2">

                        <label className="text-[13px] font-semibold text-[#D6D0C4]">
                            Admin Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter admin email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="username"
                            required
                            className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                        />

                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-2">

                        <label className="text-[13px] font-semibold text-[#D6D0C4]">
                            Password
                        </label>

                        <div className="relative">

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter admin password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                                className="h-[49px] w-full rounded-[9px] border border-[#3A3A38] bg-[#202123] px-[15px] pr-[75px] text-sm text-[#F4F1E9] outline-none transition-all placeholder:text-[#858585] focus:border-[#C9A96E] focus:ring-[3px] focus:ring-[#C9A96E]/10"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-[13px] top-1/2 -translate-y-1/2 text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 h-[51px] w-full rounded-[9px] bg-[#C9A96E] text-sm font-semibold text-[#101113] transition-all hover:-translate-y-0.5 hover:bg-[#E8D5AE] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-65"
                    >
                        {loading ? "Signing in..." : "Admin Sign In →"}
                    </button>

                </form>

                {/* Customer Login Link */}
                <div className="mt-8 border-t border-[#3A3A38] pt-6 text-center">

                    <p className="text-[13px] text-[#9A9A96]">
                        Are you a customer?
                    </p>

                    <Link
                        to="/login"
                        className="mt-2 inline-block text-[13px] font-bold text-[#C9A96E] hover:text-[#E8D5AE] hover:underline"
                    >
                        Go to Customer Login
                    </Link>

                </div>

                <p className="mt-6 text-center text-[11px] text-[#777773]">
                    Restricted access · NOVA Administration
                </p>

            </div>

        </div>
    );
}

export default AdminLogin;


import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../../../services/api";


function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Get token and email from reset URL
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [formData, setFormData] = useState({
        password: "",
        password_confirmation: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!token || !email) {
            setError("Invalid or missing password reset link.");
            return;
        }

        if (formData.password !== formData.password_confirmation) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/reset-password", {
                token,
                email,
                ...formData
            });

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#101113] px-5 py-10 font-['DM_Sans']">

            <div className="w-full max-w-md rounded-2xl border border-[#C9A96E]/20 bg-[#171819] p-7 shadow-2xl sm:p-10">

                <h1 className="text-center font-['Playfair_Display'] text-3xl font-bold tracking-widest text-[#F4F1E9]">
                    NOVA<span className="text-[#C9A96E]">.</span>
                </h1>

                <h2 className="mb-3 mt-8 text-center font-['Playfair_Display'] text-2xl font-bold text-[#C9A96E]">
                    Reset Password
                </h2>

                <p className="mb-7 text-center text-sm text-[#9A9A96]">
                    Create a new password for your account.
                </p>

                {message && (
                    <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                    <div className="flex flex-col gap-2">
                        <label className="text-[13px] font-semibold text-[#D6D0C4]">
                            New Password
                        </label>

                       <div className="relative">
    <input
        type={showPassword ? "text" : "password"}
        name="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Enter new password"
        autoComplete="new-password"
        minLength={8}
        className="h-[49px] w-full rounded-lg border border-[#3A3A38] bg-[#202123] px-4 pr-[75px] text-sm text-[#F4F1E9] outline-none placeholder:text-[#858585] focus:border-[#C9A96E]"
        required
    />

    <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
    >
        {showPassword ? "Hide" : "Show"}
    </button>
</div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[13px] font-semibold text-[#D6D0C4]">
                            Confirm New Password
                        </label>
          <div className="relative">
    <input
        type={showConfirmPassword ? "text" : "password"}
        name="password_confirmation"
        value={formData.password_confirmation}
        onChange={handleChange}
        placeholder="Confirm new password"
        autoComplete="new-password"
        minLength={8}
        className="h-[49px] w-full rounded-lg border border-[#3A3A38] bg-[#202123] px-4 pr-[75px] text-sm text-[#F4F1E9] outline-none placeholder:text-[#858585] focus:border-[#C9A96E]"
        required
    />

    <button
        type="button"
        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#C9A96E] hover:text-[#E8D5AE]"
    >
        {showConfirmPassword ? "Hide" : "Show"}
    </button>
</div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="h-[50px] w-full rounded-lg bg-[#C9A96E] text-sm font-semibold text-[#101113] transition hover:bg-[#E8D5AE] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>

                </form>

                <div className="mt-7 text-center">
                    <Link
                        to="/login"
                        className="text-sm font-semibold text-[#C9A96E] hover:text-[#E8D5AE] hover:underline"
                    >
                        ← Back to Login
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default ResetPassword;

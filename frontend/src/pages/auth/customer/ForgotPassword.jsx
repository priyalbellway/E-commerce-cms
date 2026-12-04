
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/forgot-password", {
                email
            });

            setMessage(response.data.message);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#101113] px-5 py-10 font-['DM_Sans']">

            <div className="w-full max-w-md rounded-2xl border border-[#C9A96E]/20 bg-[#171819] p-7 shadow-2xl sm:p-10">

                <h1 className="mb-2 text-center font-['Playfair_Display'] text-3xl font-bold tracking-widest text-[#F4F1E9]">
                    NOVA<span className="text-[#C9A96E]">.</span>
                </h1>

                <h2 className="mt-8 text-center font-['Playfair_Display'] text-2xl font-bold text-[#C9A96E]">
                    Forgot Password?
                </h2>

                <p className="mb-7 mt-3 text-center text-sm leading-relaxed text-[#9A9A96]">
                    Enter your registered email address.
                    We will send you a password reset link.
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
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your registered email"
                            className="h-[49px] w-full rounded-lg border border-[#3A3A38] bg-[#202123] px-4 text-sm text-[#F4F1E9] outline-none placeholder:text-[#858585] focus:border-[#C9A96E]"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="h-[50px] w-full rounded-lg bg-[#C9A96E] text-sm font-semibold text-[#101113] transition hover:bg-[#E8D5AE] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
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

export default ForgotPassword;

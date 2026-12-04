
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";



function GoogleCallback() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // Prevent duplicate API calls in React StrictMode
    const requestStarted = useRef(false);

    useEffect(() => {
        if (requestStarted.current) return;

        requestStarted.current = true;

        const handleGoogleCallback = async () => {
            try {
                const params = new URLSearchParams(window.location.search);

                const code = params.get("code");
                const googleError = params.get("error");

                if (googleError) {
                    throw new Error(
                        googleError === "staff_account"
                            ? "Staff accounts must use Admin Login."
                            : "Google login could not be completed."
                    );
                }

                if (!code) {
                    throw new Error("Google login code is missing.");
                }

                const response = await api.post(
                    "/auth/google/exchange",
                    { code }
                );

                const { token, user } = response.data;

                if (!token || !user) {
                    throw new Error("Invalid Google login response.");
                }

                login(user, token, "customer");

                navigate("/home", { replace: true });

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Google login failed. Please try again."
                );
                setLoading(false);
            }
        };

        handleGoogleCallback();
    }, [login, navigate]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#101113] px-5">
            <div className="w-full max-w-md rounded-2xl border border-[#C9A96E]/20 bg-[#171819] p-8 text-center">

                {loading ? (
                    <>
                        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#3A3A38] border-t-[#C9A96E]"></div>

                        <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#C9A96E]">
                            Signing you in...
                        </h2>

                        <p className="mt-3 text-sm text-[#9A9A96]">
                            Please wait while we verify your Google account.
                        </p>
                    </>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold text-red-400">
                            Login Failed
                        </h2>

                        <p className="mt-3 text-sm text-[#D6D0C4]">
                            {error}
                        </p>

                        <button
                            onClick={() => navigate("/login")}
                            className="mt-6 rounded-lg bg-[#C9A96E] px-6 py-3 text-sm font-semibold text-[#101113] hover:bg-[#E8D5AE]"
                        >
                            Back to Login
                        </button>
                    </>
                )}

            </div>
        </div>
    );
}

export default GoogleCallback;

import { type FormEvent, useState } from "react";
import { useLoginMutation, useRegisterMutation, useSendOtpMutation, useVerifyOtpMutation } from "../features/auth/auth.api";
import { useAppDispatch } from "../utils/useStore";
import { setCredentials } from "../store";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [registerMode, setRegisterMode] = useState(false);
    const [showOtpInput, setShowOtpInput] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    
    const [login, { isLoading: loggingIn }] = useLoginMutation();
    const [register, { isLoading: registering }] = useRegisterMutation();
    const [sendOtp, { isLoading: sendingOtp }] = useSendOtpMutation();
    const [verifyOtp, { isLoading: verifyingOtp }] = useVerifyOtpMutation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setMessage("");
        
        try {
            if (registerMode) {
                await register({ email, password }).unwrap();
                setMessage("Registration successful! Please check your email for verification code.");
                setShowOtpInput(true);
                return;
            }
            
            const res = await login({ email, password }).unwrap();
            dispatch(setCredentials(res));
            const role = res.user.role;
            if (role === "Admin") navigate("/admin");
            else if (role === "Supervisor") navigate("/supervisor");
            else navigate("/exam");
        } catch (err: any) {
            if (err?.data?.requiresVerification) {
                setError(err.data.message);
                setShowOtpInput(true);
            } else {
                setError(err?.data?.message || "An error occurred");
            }
        }
    }

    async function onVerifyOtp(e: FormEvent) {
        e.preventDefault();
        setError("");
        setMessage("");
        
        try {
            await verifyOtp({ email, code: otp, purpose: "EMAIL_VERIFY" }).unwrap();
            setMessage("Email verified successfully! You can now log in.");
            setShowOtpInput(false);
            setOtp("");
        } catch (err: any) {
            setError(err?.data?.message || "Invalid OTP");
        }
    }

    async function resendOtp() {
        setError("");
        setMessage("");
        
        try {
            await sendOtp({ email, purpose: "EMAIL_VERIFY" }).unwrap();
            setMessage("New verification code sent to your email!");
        } catch (err: any) {
            setError(err?.data?.message || "Failed to send OTP");
        }
    }

    const busy = loggingIn || registering || sendingOtp || verifyingOtp;

    return (
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6 mt-16">
            <h1 className="text-2xl font-semibold mb-6 text-center">
                {showOtpInput ? "Verify Your Email" : registerMode ? "Create your account" : "Welcome back"}
            </h1>
            
            {message && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded text-sm">
                    {message}
                </div>
            )}
            
            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded text-sm">
                    {error}
                </div>
            )}

            {showOtpInput ? (
                <form onSubmit={onVerifyOtp} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Verification Code</label>
                        <input 
                            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" 
                            placeholder="Enter 6-digit code" 
                            value={otp} 
                            onChange={(e) => setOtp(e.target.value)} 
                            type="text" 
                            maxLength={6}
                            required
                        />
                        <p className="text-xs text-gray-600 mt-1">Check your email ({email}) for the verification code</p>
                    </div>
                    <button 
                        className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2 rounded disabled:opacity-50" 
                        disabled={busy}
                    >
                        {verifyingOtp ? "Verifying..." : "Verify Email"}
                    </button>
                    <div className="text-center">
                        <button 
                            type="button"
                            className="text-blue-600 hover:underline text-sm"
                            onClick={resendOtp}
                            disabled={busy}
                        >
                            {sendingOtp ? "Sending..." : "Resend Code"}
                        </button>
                    </div>
                    <div className="text-center">
                        <button 
                            type="button"
                            className="text-gray-600 hover:underline text-sm"
                            onClick={() => {
                                setShowOtpInput(false);
                                setOtp("");
                                setError("");
                                setMessage("");
                            }}
                        >
                            Back to Login
                        </button>
                    </div>
                </form>
            ) : (
                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input 
                            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" 
                            placeholder="you@example.com" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            type="email" 
                            name="email" 
                            autoComplete="email" 
                            autoCapitalize="off" 
                            autoCorrect="off" 
                            spellCheck={false}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Password</label>
                        <input 
                            className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" 
                            placeholder="••••••••" 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            name="password" 
                            autoComplete={registerMode ? "new-password" : "current-password"}
                            required
                        />
                    </div>
                    <button 
                        className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2 rounded disabled:opacity-50" 
                        disabled={busy}
                    >
                        {busy ? (registerMode ? "Creating..." : "Signing in...") : registerMode ? "Create account" : "Sign in"}
                    </button>
                </form>
            )}
            
            {!showOtpInput && (
                <div className="mt-4 text-sm text-center">
                    <button 
                        className="text-blue-600 hover:underline" 
                        onClick={() => {
                            setRegisterMode((v) => !v);
                            setError("");
                            setMessage("");
                        }}
                    >
                        {registerMode ? "Already have an account? Sign in" : "New here? Create an account"}
                    </button>
                </div>
            )}
        </div>
    );
}
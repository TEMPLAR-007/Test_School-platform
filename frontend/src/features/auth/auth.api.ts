import { api } from "../../lib/api";

export type UserRole = "Admin" | "Student" | "Supervisor";
export interface AuthUser {
    id: string;
    email: string;
    role: UserRole;
    isEmailVerified: boolean;
}

export const authApi = api.injectEndpoints({
    endpoints: (build) => ({
        register: build.mutation<{ message: string }, { email: string; password: string; role?: UserRole }>({
            query: (body) => ({ url: "/auth/register", method: "POST", body }),
            invalidatesTags: ["Auth"],
        }),
        login: build.mutation<{ accessToken: string; refreshToken: string; user: AuthUser }, { email: string; password: string }>({
            query: (body) => ({ url: "/auth/login", method: "POST", body }),
            invalidatesTags: ["Auth"],
        }),
        refresh: build.mutation<{ accessToken: string; refreshToken: string }, { token: string }>({
            query: (body) => ({ url: "/auth/refresh", method: "POST", body }),
        }),
        sendOtp: build.mutation<{ message: string }, { email: string; purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA" }>({
            query: (body) => ({ url: "/auth/otp/send", method: "POST", body }),
        }),
        verifyOtp: build.mutation<{ message: string }, { email: string; code: string; purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA" }>({
            query: (body) => ({ url: "/auth/otp/verify", method: "POST", body }),
        }),
        forgotPassword: build.mutation<{ message: string }, { email: string }>({
            query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
        }),
        resetPassword: build.mutation<{ message: string }, { email: string; code: string; newPassword: string }>({
            query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
        }),
    }),
});

export const {
    useRegisterMutation,
    useLoginMutation,
    useRefreshMutation,
    useSendOtpMutation,
    useVerifyOtpMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
} = authApi;
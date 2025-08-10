import { api } from "../../lib/api";
import type { RootState } from "../../store";

export const certificatesApi = api.injectEndpoints({
    endpoints: (build) => ({
        issueCertificate: build.mutation<Blob, void>({
            queryFn: async (_arg, { getState }) => {
                try {
                    const state = getState() as RootState;
                    const token = state.auth.accessToken;
                    
                    const url = (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api") + "/certificates/issue";
                    const res = await fetch(url, { 
                        method: "POST", 
                        credentials: "include",
                        headers: token ? { Authorization: `Bearer ${token}` } : undefined
                    });
                    
                    if (!res.ok) {
                        const errorText = await res.text();
                        return { error: { status: res.status, data: errorText } };
                    }
                    
                    const blob = await res.blob();
                    return { data: blob };
                } catch (error) {
                    return { error: { status: 500, data: (error as Error).message } };
                }
            },
        }),
    }),
});

export const { useIssueCertificateMutation } = certificatesApi;
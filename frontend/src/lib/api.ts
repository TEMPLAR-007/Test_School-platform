import { createApi, type BaseQueryApi, type BaseQueryFn } from "@reduxjs/toolkit/query/react";
import axios, { AxiosError } from "axios";
import type { AxiosRequestConfig, AxiosResponse } from "axios";
import type { RootState } from "../store";

interface AxiosQueryArg {
    url: string;
    method?: AxiosRequestConfig["method"];
    body?: unknown;
    params?: Record<string, unknown>;
}

type AxiosErrorShape = { status: number; data: unknown };

const axiosBaseQuery = (baseUrl: string): BaseQueryFn<AxiosQueryArg, unknown, AxiosErrorShape> =>
    async (arg, api: BaseQueryApi) => {
        const state = api.getState() as RootState;
        const token = state.auth.accessToken;
        try {
            const res: AxiosResponse = await axios.request({
                baseURL: baseUrl,
                url: arg.url,
                method: arg.method ?? "GET",
                data: arg.body,
                params: arg.params,
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                withCredentials: true,
            });
            return { data: res.data };
        } catch (e) {
            const err = e as AxiosError;
            return {
                error: {
                    status: (err.response?.status as number) ?? 500,
                    data: (err.response?.data as unknown) ?? { message: err.message },
                },
            };
        }
    };

export const api = createApi({
    reducerPath: "api",
    baseQuery: axiosBaseQuery(import.meta.env.VITE_API_URL ?? "http://localhost:4000/api"),
    tagTypes: ["Auth", "Exam", "Questions", "QuestionStats", "Users", "UserStats", "ExamStats", "Settings", "UserAttempts"],
    endpoints: () => ({}),
});
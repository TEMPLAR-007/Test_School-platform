import { api } from "../../lib/api";

export interface AttemptListItem {
    _id: string;
    userEmail: string;
    userRole: "Admin" | "Student" | "Supervisor";
    step: 1 | 2 | 3;
    status: "IN_PROGRESS" | "COMPLETED" | "AUTO_SUBMITTED" | "CANCELLED";
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    certifiedLevelAtThisStep: null | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    canProceed: boolean;
    startedAt: string;
    endsAt: string;
    submittedAt?: string;
    durationSeconds?: number;
}

export interface AttemptDetailQuestion {
    id: string;
    text: string;
    competency: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    selectedOptionId?: string;
    isCorrect?: boolean;
}

export interface AttemptDetail {
    attempt: {
        id: string;
        userEmail: string;
        userRole: "Admin" | "Student" | "Supervisor";
        step: 1 | 2 | 3;
        status: "IN_PROGRESS" | "COMPLETED" | "AUTO_SUBMITTED" | "CANCELLED";
        totalQuestions: number;
        correctCount: number;
        scorePercent: number;
        certifiedLevelAtThisStep: null | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
        canProceed: boolean;
        startedAt: string;
        endsAt: string;
        submittedAt?: string;
    };
    questions: AttemptDetailQuestion[];
}

export const attemptsApi = api.injectEndpoints({
    endpoints: (build) => ({
        listAttempts: build.query<{ page: number; pageSize: number; total: number; items: AttemptListItem[] }, { page?: number; pageSize?: number; step?: number; status?: string; userEmail?: string } | void>({
            query: (params) => ({ url: "/attempts", params: params ?? {} }),
            providesTags: ["Exam"],
        }),
        getAttempt: build.query<AttemptDetail, { id: string }>({
            query: ({ id }) => ({ url: `/attempts/${id}` }),
            providesTags: ["Exam"],
        }),
    }),
});

export const { useListAttemptsQuery, useGetAttemptQuery } = attemptsApi;
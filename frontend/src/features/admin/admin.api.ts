import { api } from "../../lib/api";

export interface Question {
    _id: string;
    competency: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    text: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateQuestionRequest {
    competency: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    text: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
}

export interface UpdateQuestionRequest extends Partial<CreateQuestionRequest> {}

export interface QuestionsResponse {
    questions: Question[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

export interface QuestionStats {
    totalQuestions: number;
    targetQuestions: number;
    questionsByCompetency: { _id: string; count: number }[];
    questionsByLevel: { _id: string; count: number }[];
    missingCombinations: string[];
    completionPercentage: number;
}

export interface User {
    _id: string;
    email: string;
    role: "Admin" | "Student" | "Supervisor";
    isEmailVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UsersResponse {
    users: User[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

export interface UserStats {
    totalUsers: number;
    usersByRole: { _id: string; count: number }[];
    verifiedUsers: number;
    unverifiedUsers: number;
    recentUsers: number;
}

export interface ExamStats {
    totalAttempts: number;
    completedAttempts: number;
    activeAttempts: number;
    attemptsByStep: { _id: number; count: number; avgScore: number }[];
    certificationLevels: { _id: string; count: number }[];
    completionRate: number;
}

export const adminApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // Question Management
        getQuestions: builder.query<QuestionsResponse, {
            page?: number;
            limit?: number;
            competency?: string;
            level?: string;
            search?: string;
        }>({
            query: (params) => ({
                url: "/admin/questions",
                params
            }),
            providesTags: ["Questions"]
        }),

        createQuestion: builder.mutation<{ question: Question }, CreateQuestionRequest>({
            query: (body) => ({
                url: "/admin/questions",
                method: "POST",
                body
            }),
            invalidatesTags: ["Questions", "QuestionStats"]
        }),

        updateQuestion: builder.mutation<{ question: Question }, { id: string; data: UpdateQuestionRequest }>({
            query: ({ id, data }) => ({
                url: `/admin/questions/${id}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Questions", "QuestionStats"]
        }),

        deleteQuestion: builder.mutation<{ message: string }, string>({
            query: (id) => ({
                url: `/admin/questions/${id}`,
                method: "DELETE"
            }),
            invalidatesTags: ["Questions", "QuestionStats"]
        }),

        getQuestionStats: builder.query<QuestionStats, void>({
            query: () => ({
                url: "/admin/questions/stats"
            }),
            providesTags: ["QuestionStats"]
        }),

        // User Management
        getUsers: builder.query<UsersResponse, {
            page?: number;
            limit?: number;
            role?: string;
            search?: string;
        }>({
            query: (params) => ({
                url: "/admin/users",
                params
            }),
            providesTags: ["Users"]
        }),

        getUserStats: builder.query<UserStats, void>({
            query: () => ({
                url: "/admin/users/stats"
            }),
            providesTags: ["UserStats"]
        }),

        // Analytics
        getExamStats: builder.query<ExamStats, void>({
            query: () => ({
                url: "/admin/exam/stats"
            }),
            providesTags: ["ExamStats"]
        }),

        // User Attempts
        getUserAttempts: builder.query<{
            attempts: Array<{
                _id: string;
                userId: string;
                userEmail: string;
                step: number;
                status: string;
                scorePercent: number;
                certifiedLevelAtThisStep: string | null;
                startedAt: string;
                submittedAt?: string;
            }>;
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
                hasNext: boolean;
                hasPrev: boolean;
            };
        }, { page?: number; limit?: number }>({
            query: (params) => ({
                url: "/admin/attempts",
                params
            }),
            providesTags: ["UserAttempts"]
        }),

        // Settings
        getSettings: builder.query<{ key: string; value: any; updatedAt?: string }, string>({
            query: (key) => ({
                url: `/admin/settings/${key}`
            }),
            providesTags: ["Settings"]
        }),

        updateSettings: builder.mutation<{ key: string; value: any; updatedAt: string }, { key: string; value: any }>({
            query: ({ key, value }) => ({
                url: `/admin/settings/${key}`,
                method: "POST",
                body: { value }
            }),
            invalidatesTags: ["Settings"]
        })
    })
});

export const {
    useGetQuestionsQuery,
    useCreateQuestionMutation,
    useUpdateQuestionMutation,
    useDeleteQuestionMutation,
    useGetQuestionStatsQuery,
    useGetUsersQuery,
    useGetUserStatsQuery,
    useGetExamStatsQuery,
    useGetSettingsQuery,
    useUpdateSettingsMutation,
    useGetUserAttemptsQuery
} = adminApi;
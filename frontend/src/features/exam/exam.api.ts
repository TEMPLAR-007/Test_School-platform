import { api } from "../../lib/api";

export interface ExamQuestion {
    id: string;
    text: string;
    competency: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    options: { id: string; text: string }[];
    selectedOptionId?: string;
    isCorrect?: boolean;
}

export interface ExamAttempt {
    _id: string;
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
}

export const examApi = api.injectEndpoints({
    endpoints: (build) => ({
        startExam: build.mutation<{ attempt: ExamAttempt }, { step: 1 | 2 | 3 }>({
            query: (body) => ({ url: "/exam/start", method: "POST", body }),
            invalidatesTags: ["Exam"],
        }),
        getAttempt: build.query<{ attempt: ExamAttempt; questions: ExamQuestion[] }, { id: string }>({
            query: ({ id }) => ({ url: `/exam/attempt/${id}` }),
            providesTags: ["Exam"],
        }),
        submitExam: build.mutation<{ attempt: ExamAttempt }, { attemptId: string; answers: { questionId: string; selectedOptionId: string }[] }>({
            query: (body) => ({ url: "/exam/submit", method: "POST", body }),
            invalidatesTags: ["Exam"],
        }),
        saveAnswer: build.mutation<{ answeredCount: number }, { attemptId: string; questionId: string; selectedOptionId: string }>({
            query: (body) => ({ url: "/exam/answer", method: "POST", body }),
        }),
        saveAnswers: build.mutation<{ answeredCount: number }, { attemptId: string; answers: { questionId: string; selectedOptionId: string }[] }>({
            query: (body) => ({ url: "/exam/answers", method: "POST", body }),
        }),
    }),
});

export const { useStartExamMutation, useGetAttemptQuery, useSubmitExamMutation, useSaveAnswerMutation, useSaveAnswersMutation } = examApi;
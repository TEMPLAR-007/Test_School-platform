import { useEffect, useMemo, useRef, useState } from "react";
import { useStartExamMutation, useGetAttemptQuery, useSubmitExamMutation, useSaveAnswersMutation } from "../features/exam/exam.api";
import { useAppSelector } from "../utils/useStore";
import { skipToken } from "@reduxjs/toolkit/query";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";
import { useIssueCertificateMutation } from "../features/certificates/certificates.api";

function formatMmSs(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function Exam() {
    const user = useAppSelector((s) => s.auth.user);
    const navigate = useNavigate();
    const [step, setStep] = useState<1 | 2 | 3>(1);

    // Prevent admin/supervisor from taking exams
    if (user && (user.role === "Admin" || user.role === "Supervisor")) {
        return (
            <div className="max-w-2xl mx-auto mt-12 bg-yellow-50 border border-yellow-200 text-yellow-900 rounded p-4">
                <h2 className="font-semibold mb-2">Access Restricted</h2>
                <p className="text-sm mb-2">
                    {user.role === "Admin" ? "Administrators" : "Supervisors"} are not allowed to take exams.
                </p>
                <p className="text-xs text-gray-600">
                    Only students can participate in assessments. Please use a student account to take exams.
                </p>
                <button
                    onClick={() => navigate("/admin")}
                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Go to {user.role === "Admin" ? "Admin" : "Supervisor"} Panel
                </button>
            </div>
        );
    }
    const [startExam, { data: started, isLoading: starting, isError: startError, error: startErrorObj }] = useStartExamMutation();
    const startedAttemptId = started?.attempt?._id as string | undefined;
    const { data: attemptData, isFetching: loadingAttempt } = useGetAttemptQuery(
        startedAttemptId ? { id: startedAttemptId } : skipToken, 
        { 
            skip: !startedAttemptId
        }
    );
    const [submitExam, { isLoading: submitting }] = useSubmitExamMutation();
    const [saveAnswers] = useSaveAnswersMutation();

    const [answers, setAnswers] = useState<Record<string, string>>({});
    const endsAt = useMemo(() => (attemptData?.attempt?.endsAt ? new Date(attemptData.attempt.endsAt) : null), [attemptData]);
    const [secondsLeft, setSecondsLeft] = useState<number>(0);
    const lastSecondsLeftRef = useRef<number>(-1);
    const [lastResult, setLastResult] = useState<{ step: number; scorePercent: number; certified?: string | null; canProceed: boolean } | null>(null);
    const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
    const [examStartTime, setExamStartTime] = useState<number>(0);
    const [issueCertificate, { isLoading: issuingCert }] = useIssueCertificateMutation();

    // Show more questions per page since we removed the navigator
    const pageSize = 10;
    const [page, setPage] = useState(1);

    useEffect(() => {
        if (!user) navigate("/");
    }, [user, navigate]);

    useEffect(() => {
        if (!user) return;
        
        // Start the exam (backend will return existing attempt if available)
        startExam({ step });
        
        // Reset page and timer state
        setPage(1);
        setExamStartTime(Date.now());
    }, [user, step, startExam]);

    const attemptId = startedAttemptId ?? (attemptData?.attempt as { _id?: string; id?: string } | undefined)?._id ?? (attemptData?.attempt as { _id?: string; id?: string } | undefined)?.id;
    const attemptKey = attemptId ? `attempt_answers_${attemptId}` : undefined;

    // Load cached answers for this attempt (to survive reloads)
    useEffect(() => {
        if (!attemptKey) return;
        try {
            const raw = localStorage.getItem(attemptKey);
            if (raw) {
                const parsed = JSON.parse(raw) as Record<string, string>;
                setAnswers(parsed);
            }
        } catch {
            // ignore parsing issues
        }
    }, [attemptKey]);

    // Prefill answers from server (e.g., after submit); merge into cache/state
    useEffect(() => {
        if (!attemptData?.questions) return;
        setAnswers((prev) => {
            const merged = { ...prev } as Record<string, string>;
            for (const q of attemptData.questions) {
                if (q.selectedOptionId) merged[q.id] = q.selectedOptionId;
            }
            if (attemptKey) localStorage.setItem(attemptKey, JSON.stringify(merged));
            return merged;
        });
    }, [attemptData, attemptKey]);

    useEffect(() => {
        if (!endsAt) return;
        
        // Don't run timer for completed exams
        const isCompleted = attemptData?.attempt && (attemptData.attempt.status === "COMPLETED" || attemptData.attempt.status === "AUTO_SUBMITTED");
        if (isCompleted) {
            setSecondsLeft(0);
            return;
        }
        
        const tick = () => {
            const diff = Math.max(0, Math.floor((endsAt.getTime() - Date.now()) / 1000));
            setSecondsLeft(diff);
            if (diff > 0) lastSecondsLeftRef.current = diff;
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [endsAt, attemptData?.attempt?.status]);

    useEffect(() => {
        const timerInitialized = lastSecondsLeftRef.current > 0;
        const hasBeenRunningForAtLeast5Seconds = Date.now() - examStartTime > 5000; // Prevent immediate auto-submit
        const canAutoSubmit = secondsLeft === 0 && timerInitialized && attemptId && !submitting && !hasSubmitted && !!attemptData && attemptData.attempt?.status === "IN_PROGRESS" && hasBeenRunningForAtLeast5Seconds;
        if (!canAutoSubmit) return;
        const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({ questionId, selectedOptionId }));
        (async () => {
            try {
                setHasSubmitted(true);
                const res = await submitExam({ attemptId: attemptId!, answers: payload }).unwrap();
                if (attemptKey) localStorage.removeItem(attemptKey);
                const a = res.attempt;
                setLastResult({ step: a.step, scorePercent: a.scorePercent, certified: a.certifiedLevelAtThisStep ?? null, canProceed: a.canProceed });
                if (a.canProceed && a.step < 3) setStep((a.step + 1) as 1 | 2 | 3);
            } catch {
                // ignore
            }
        })();
    }, [secondsLeft, attemptId, submitting, answers, submitExam, hasSubmitted, attemptData, attemptKey]);

    async function onSubmit() {
        if (!attemptId || hasSubmitted) return;
        const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({ questionId, selectedOptionId }));
        setHasSubmitted(true);
        try {
            const res = await submitExam({ attemptId, answers: payload }).unwrap();
            if (attemptKey) localStorage.removeItem(attemptKey);
            const a = res.attempt;
            setLastResult({ step: a.step, scorePercent: a.scorePercent, certified: a.certifiedLevelAtThisStep ?? null, canProceed: a.canProceed });
            if (a.canProceed && a.step < 3) setStep((a.step + 1) as 1 | 2 | 3);
        } catch {
            // ignore duplicate submit
        }
    }

    // When selecting an option, persist to localStorage immediately
    const handleSelect = (questionId: string, optionId: string) => {
        setAnswers((s) => {
            const next = { ...s, [questionId]: optionId } as Record<string, string>;
            if (attemptKey) localStorage.setItem(attemptKey, JSON.stringify(next));
            return next;
        });
        
        // Only save to backend if exam is still in progress
        if (attemptId && attemptData?.attempt?.status === "IN_PROGRESS") {
            saveAnswers({ attemptId, answers: [{ questionId, selectedOptionId: optionId }] });
        }
    };

    const questions = attemptData?.questions ?? [];
    const total = questions.length;
    const startIdx = (page - 1) * pageSize;
    const visibleQuestions = questions.slice(startIdx, startIdx + pageSize);
    const answeredCount = Object.keys(answers).length;
    const showFinal = lastResult && !lastResult.canProceed && step === 3;
    
    // Check if the current attempt is already completed AND we have attempt data
    const isCompleted = attemptData?.attempt && (attemptData.attempt.status === "COMPLETED" || attemptData.attempt.status === "AUTO_SUBMITTED");
    

    
    const completedResult = isCompleted ? {
        step: attemptData.attempt.step,
        scorePercent: attemptData.attempt.scorePercent,
        certified: attemptData.attempt.certifiedLevelAtThisStep || null,
        canProceed: attemptData.attempt.canProceed
    } : null;

    if (starting || loadingAttempt) return (
        <div className="mt-16 flex justify-center">
            <Spinner label="Loading exam..." />
        </div>
    );

    if (startError) {
        const msg = (startErrorObj as { data?: { message?: string } } | undefined)?.data?.message ?? "You cannot start this step. Please contact the administrator.";
        return (
            <div className="max-w-2xl mx-auto mt-12 bg-yellow-50 border border-yellow-200 text-yellow-900 rounded p-4">
                <h2 className="font-semibold mb-2">Exam access blocked</h2>
                <p className="text-sm mb-2">{msg}</p>
                <p className="text-xs text-gray-600">If you believe this is an error, please contact support or an administrator.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-6">
            {/* Main Content */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-semibold">Exam Step {step}</h1>
                    {!isCompleted && (
                        <div className="text-sm px-3 py-1 rounded bg-gray-100">Time left: {formatMmSs(secondsLeft)}</div>
                    )}
                </div>

                {/* Simple Progress Bar */}
                {!isCompleted && (
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Progress</span>
                            <span className="text-sm font-medium">{answeredCount} / {total}</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded">
                            <div className="h-2 bg-blue-600 rounded transition-all" style={{ width: `${(answeredCount / Math.max(1, total)) * 100}%` }} />
                        </div>
                    </div>
                )}

                {(lastResult || completedResult) && (
                    <div className="mb-4 rounded bg-blue-50 border border-blue-200 text-blue-900 p-3 text-sm">
                        Step {(lastResult || completedResult)!.step} submitted. Score: {(lastResult || completedResult)!.scorePercent.toFixed(1)}%. Certified: {(lastResult || completedResult)!.certified ?? "None"}. {(lastResult || completedResult)!.canProceed ? "Proceeding to next step..." : "End."}
                    </div>
                )}

                {/* Show results for completed exam - only if we actually loaded this attempt */}
                {isCompleted && attemptData && (
                    <div className="mb-6 rounded bg-green-50 border border-green-200 text-green-900 p-4">
                        <h3 className="font-semibold mb-2">Exam Completed!</h3>
                        <div className="space-y-2 text-sm">
                            <p><strong>Step:</strong> {attemptData?.attempt?.step}</p>
                            <p><strong>Score:</strong> {attemptData?.attempt?.scorePercent.toFixed(1)}%</p>
                            <p><strong>Certification Level:</strong> {attemptData?.attempt?.certifiedLevelAtThisStep || "None"}</p>
                            <p><strong>Can Proceed:</strong> {attemptData?.attempt?.canProceed ? "Yes" : "No"}</p>
                            <p><strong>Status:</strong> {attemptData?.attempt?.status === "AUTO_SUBMITTED" ? "Auto-submitted (time expired)" : "Completed"}</p>
                        </div>
                        
                        {attemptData?.attempt?.canProceed && attemptData?.attempt?.step < 3 && (
                            <button
                                onClick={() => setStep((attemptData.attempt.step + 1) as 1 | 2 | 3)}
                                className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Proceed to Step {attemptData.attempt.step + 1}
                            </button>
                        )}
                        
                        {(!attemptData?.attempt?.canProceed || attemptData?.attempt?.step === 3) && (
                            <div className="mt-3">
                                <button
                                    onClick={async () => {
                                        try {
                                            const blob = await issueCertificate().unwrap();
                                            if (blob instanceof Blob) {
                                                const url = URL.createObjectURL(blob);
                                                const a = document.createElement("a");
                                                a.href = url;
                                                a.download = "certificate.pdf";
                                                document.body.appendChild(a);
                                                a.click();
                                                a.remove();
                                                URL.revokeObjectURL(url);
                                            } else {
                                                console.error("Invalid blob response:", blob);
                                                alert("Failed to download certificate - invalid response");
                                            }
                                        } catch (error) {
                                            console.error("Certificate download error:", error);
                                            alert("Failed to download certificate");
                                        }
                                    }}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                                    disabled={issuingCert}
                                >
                                    {issuingCert ? "Generating..." : "Download Certificate"}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {showFinal && (
                    <div className="mb-6 rounded bg-green-50 border border-green-200 text-green-900 p-3 text-sm">
                        Final result: {lastResult?.certified ?? "B2"}. Congratulations!
                        <div className="mt-3">
                            <button
                                onClick={async () => {
                                    const blob = await issueCertificate().unwrap();
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = "certificate.pdf";
                                    document.body.appendChild(a);
                                    a.click();
                                    a.remove();
                                    URL.revokeObjectURL(url);
                                }}
                                className="mt-2 px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
                                disabled={issuingCert}
                            >
                                {issuingCert ? "Generating..." : "Download Certificate"}
                            </button>
                        </div>
                    </div>
                )}

                {!isCompleted && (
                    visibleQuestions.length === 0 ? (
                        <div className="text-sm text-gray-600">No questions available.</div>
                    ) : (
                        <div className="space-y-6">
                            {visibleQuestions.map((q, idx) => (
                                <div key={q.id} className="bg-white rounded-xl shadow border p-5">
                                    <div className="mb-3 font-medium">{startIdx + idx + 1}. {q.text}</div>
                                    <div className="grid gap-2">
                                        {q.options.map((opt) => (
                                            <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    className="accent-blue-600"
                                                    type="radio"
                                                    name={q.id}
                                                    value={opt.id}
                                                    checked={answers[q.id] === opt.id}
                                                    onChange={() => handleSelect(q.id, opt.id)}
                                                />
                                                <span>{opt.text}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}

                {/* Simple Pagination */}
                {!isCompleted && total > pageSize && (
                    <div className="mt-6 flex justify-center items-center gap-4">
                        <button 
                            onClick={() => setPage((p) => Math.max(1, p - 1))} 
                            disabled={page <= 1} 
                            className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-600">
                            {page} of {Math.ceil(total / pageSize)}
                        </span>
                        <button 
                            onClick={() => setPage((p) => Math.min(Math.ceil(total / pageSize), p + 1))} 
                            disabled={page >= Math.ceil(total / pageSize)} 
                            className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* Simple Submit Button for Active Exams */}
            {!isCompleted && (
                <div className="mt-6 flex justify-center">
                    <button 
                        onClick={onSubmit} 
                        disabled={!attemptId || submitting || hasSubmitted} 
                        className="bg-green-600 hover:bg-green-700 transition text-white px-8 py-3 rounded-lg font-medium disabled:opacity-50"
                    >
                        {submitting ? "Submitting..." : hasSubmitted ? "Submitted" : "Submit Exam"}
                    </button>
                </div>
            )}
        </div>
    );
}
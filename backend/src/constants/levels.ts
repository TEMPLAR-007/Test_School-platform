export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type Step = 1 | 2 | 3;

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const STEP_TO_LEVELS: Record<Step, Level[]> = {
    1: ["A1", "A2"],
    2: ["B1", "B2"],
    3: ["C1", "C2"],
};

export const COMPETENCIES = Array.from({ length: 22 }, (_, i) => `COMP_${i + 1}`);

export function determineCertificationForStep(step: Step, scorePercent: number): {
    certifiedLevel: Level | null;
    proceed: boolean;
    lockedAt?: Level; // if fail locks
} {
    const p = scorePercent;
    if (step === 1) {
        if (p < 25) return { certifiedLevel: null, proceed: false, lockedAt: "A0" as unknown as Level };
        if (p < 50) return { certifiedLevel: "A1", proceed: false };
        if (p < 75) return { certifiedLevel: "A2", proceed: false };
        return { certifiedLevel: "A2", proceed: true };
    }
    if (step === 2) {
        if (p < 25) return { certifiedLevel: "A2", proceed: false };
        if (p < 50) return { certifiedLevel: "B1", proceed: false };
        if (p < 75) return { certifiedLevel: "B2", proceed: false };
        return { certifiedLevel: "B2", proceed: true };
    }
    // step 3
    if (p < 25) return { certifiedLevel: "B2", proceed: false };
    if (p < 50) return { certifiedLevel: "C1", proceed: false };
    return { certifiedLevel: "C2", proceed: false };
}

export function calculateDefaultDurationSeconds(numQuestions: number): number {
    // 1 minute per question by default
    return numQuestions * 60;
}
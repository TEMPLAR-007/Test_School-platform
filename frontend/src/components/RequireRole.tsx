import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../utils/useStore";

export default function RequireRole({ allow, children }: { allow: Array<"Admin" | "Student" | "Supervisor">; children: ReactNode }) {
    const user = useAppSelector((s) => s.auth.user);
    if (!user) return <Navigate to="/" replace />;
    if (!allow.includes(user.role)) return <Navigate to="/" replace />;
    return <>{children}</>;
}
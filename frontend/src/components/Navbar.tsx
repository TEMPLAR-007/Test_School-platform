import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../utils/useStore";
import { clearAuth } from "../store";

export default function Navbar() {
    const user = useAppSelector((s) => s.auth.user);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    function onLogout() {
        dispatch(clearAuth());
        navigate("/");
    }

    return (
        <header className="border-b bg-white">
            <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
                <Link to="/" className="font-semibold">Test_School</Link>
                <nav className="space-x-4 text-sm flex items-center">
                    <Link to="/exam">Exam</Link>
                    {user?.role === "Supervisor" && <Link to="/supervisor">Supervisor</Link>}
                    {user?.role === "Admin" && <Link to="/admin">Admin</Link>}
                    {user ? (
                        <>
                            <span className="text-gray-500">{user.email}</span>
                            <button onClick={onLogout} className="text-red-600">Logout</button>
                        </>
                    ) : (
                        <Link to="/">Login</Link>
                    )}
                </nav>
            </div>
        </header>
    );
}
import { useState, useEffect } from "react";
import { useGetUsersQuery, useGetExamStatsQuery, useGetSettingsQuery, useUpdateSettingsMutation, useGetUserAttemptsQuery } from "../features/admin/admin.api";

export default function Admin() {
    const [timerMinutes, setTimerMinutes] = useState(1);
    const [attemptsPage, setAttemptsPage] = useState(1);
    const { data: users } = useGetUsersQuery({ limit: 50 });
    const { data: examStats } = useGetExamStatsQuery();
    const { data: timerSetting } = useGetSettingsQuery("timer.minutesPerQuestion");
    const { data: userAttempts } = useGetUserAttemptsQuery({ page: attemptsPage, limit: 10 });
    const [updateSettings] = useUpdateSettingsMutation();

    useEffect(() => {
        if (timerSetting?.value) {
            setTimerMinutes(timerSetting.value);
        }
    }, [timerSetting]);

    const handleTimerUpdate = async () => {
        try {
            await updateSettings({ 
                key: "timer.minutesPerQuestion", 
                value: timerMinutes 
            }).unwrap();
            alert(`Timer updated to ${timerMinutes} minutes per question`);
        } catch (error) {
            alert("Failed to update timer setting");
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>
            
            {/* Timer Configuration */}
            <div className="bg-white p-4 rounded border mb-6">
                <h2 className="text-lg font-semibold mb-3">Timer Configuration</h2>
                <div className="flex items-center gap-4">
                    <label>Minutes per question:</label>
                    <input 
                        type="number" 
                        value={timerMinutes}
                        onChange={(e) => setTimerMinutes(Number(e.target.value))}
                        min="1" 
                        max="10"
                        className="border rounded px-2 py-1 w-20"
                    />
                    <button 
                        onClick={handleTimerUpdate}
                        className="bg-blue-500 text-white px-4 py-1 rounded"
                    >
                        Update
                    </button>
                </div>
            </div>

            {/* Exam Stats */}
            <div className="bg-white p-4 rounded border mb-6">
                <h2 className="text-lg font-semibold mb-3">Exam Overview</h2>
                <div className="grid grid-cols-4 gap-4 text-center">
                    <div>
                        <div className="text-2xl font-bold">{examStats?.totalAttempts || 0}</div>
                        <div className="text-sm text-gray-600">Total Attempts</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold">{examStats?.activeAttempts || 0}</div>
                        <div className="text-sm text-gray-600">Active Now</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold">{examStats?.completedAttempts || 0}</div>
                        <div className="text-sm text-gray-600">Completed</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold">{examStats?.completionRate || 0}%</div>
                        <div className="text-sm text-gray-600">Success Rate</div>
                    </div>
                </div>
            </div>

            {/* User Attempts */}
            <div className="bg-white p-4 rounded border mb-6">
                <h2 className="text-lg font-semibold mb-3">Recent Exam Attempts</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left p-2">Student</th>
                                <th className="text-left p-2">Step</th>
                                <th className="text-left p-2">Status</th>
                                <th className="text-left p-2">Score</th>
                                <th className="text-left p-2">Level</th>
                                <th className="text-left p-2">Started</th>
                                <th className="text-left p-2">Completed</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userAttempts?.attempts.map((attempt) => (
                                <tr key={attempt._id} className="border-b">
                                    <td className="p-2">{attempt.userEmail}</td>
                                    <td className="p-2">Step {attempt.step}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            attempt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                            attempt.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {attempt.status}
                                        </span>
                                    </td>
                                    <td className="p-2">{attempt.scorePercent.toFixed(1)}%</td>
                                    <td className="p-2">
                                        {attempt.certifiedLevelAtThisStep ? (
                                            <span className="px-2 py-1 rounded text-xs bg-purple-100 text-purple-800">
                                                {attempt.certifiedLevelAtThisStep}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">None</span>
                                        )}
                                    </td>
                                    <td className="p-2">{new Date(attempt.startedAt).toLocaleDateString()}</td>
                                    <td className="p-2">
                                        {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleDateString() : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                {userAttempts?.pagination && userAttempts.pagination.totalPages > 1 && (
                    <div className="mt-4 flex justify-center items-center gap-2">
                        <button
                            onClick={() => setAttemptsPage(p => Math.max(1, p - 1))}
                            disabled={!userAttempts.pagination.hasPrev}
                            className="px-3 py-1 rounded border bg-white disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-sm">
                            Page {userAttempts.pagination.page} of {userAttempts.pagination.totalPages}
                        </span>
                        <button
                            onClick={() => setAttemptsPage(p => p + 1)}
                            disabled={!userAttempts.pagination.hasNext}
                            className="px-3 py-1 rounded border bg-white disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* Users List */}
            <div className="bg-white p-4 rounded border">
                <h2 className="text-lg font-semibold mb-3">All Users</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left p-2">Email</th>
                                <th className="text-left p-2">Role</th>
                                <th className="text-left p-2">Status</th>
                                <th className="text-left p-2">Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users?.users.map((user) => (
                                <tr key={user._id} className="border-b">
                                    <td className="p-2">{user.email}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            user.role === 'Admin' ? 'bg-red-100 text-red-800' :
                                            user.role === 'Supervisor' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            user.isEmailVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                            {user.isEmailVerified ? 'Verified' : 'Unverified'}
                                        </span>
                                    </td>
                                    <td className="p-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
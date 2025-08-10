import { useListAttemptsQuery } from "../features/attempts/attempts.api";
import Spinner from "../components/Spinner";
import { useState } from "react";

export default function Supervisor() {
    const [page, setPage] = useState(1);
    const { data, isFetching } = useListAttemptsQuery({ page, pageSize: 10 });

    if (isFetching) return <div className="mt-10 flex justify-center"><Spinner label="Loading attempts..." /></div>;

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl font-semibold mb-4">Supervisor Panel</h1>
            <div className="overflow-x-auto bg-white rounded-xl shadow border">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="text-left p-2">User</th>
                            <th className="text-left p-2">Step</th>
                            <th className="text-left p-2">Status</th>
                            <th className="text-left p-2">Score</th>
                            <th className="text-left p-2">Started</th>
                            <th className="text-left p-2">Submitted</th>
                            <th className="text-left p-2">Duration (s)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data?.items.map((a) => (
                            <tr key={a._id} className="border-t">
                                <td className="p-2">{a.userEmail}</td>
                                <td className="p-2">{a.step}</td>
                                <td className="p-2">{a.status}</td>
                                <td className="p-2">{a.scorePercent.toFixed(1)}%</td>
                                <td className="p-2">{new Date(a.startedAt).toLocaleString()}</td>
                                <td className="p-2">{a.submittedAt ? new Date(a.submittedAt).toLocaleString() : "-"}</td>
                                <td className="p-2">{a.durationSeconds ? Math.max(0, Math.floor(a.durationSeconds)) : "-"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-3 flex items-center gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded border bg-white disabled:opacity-50">Prev</button>
                <div className="text-sm">Page {page} / {data ? Math.max(1, Math.ceil(data.total / (data.pageSize || 1))) : 1}</div>
                <button disabled={data ? page >= Math.ceil(data.total / data.pageSize) : true} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded border bg-white disabled:opacity-50">Next</button>
            </div>
        </div>
    );
}
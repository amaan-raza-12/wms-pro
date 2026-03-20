"use client";

import { useState, useEffect } from "react";
import { Plus, ClipboardCheck, Loader2, AlertTriangle } from "lucide-react";

export default function CycleCountsPage() {
  const [counts, setCounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCounts();
  }, []);

  const fetchCounts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cycle-counts");
      if (res.ok) {
        const data = await res.json();
        setCounts(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Cycle Counts</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> New Count
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-gray-600">{counts.length}</div>
          <div className="text-gray-500">Total Counts</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-yellow-600">
            {counts.filter((c: any) => c.status === "pending").length}
          </div>
          <div className="text-gray-500">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">
            {counts.filter((c: any) => c.status === "in_progress").length}
          </div>
          <div className="text-gray-500">In Progress</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {counts.filter((c: any) => c.status === "completed").length}
          </div>
          <div className="text-gray-500">Completed</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-8 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Count Number</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Warehouse</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Items</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Variances</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {counts.map((cc: any) => (
                <tr key={cc.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{cc.count_number}</td>
                  <td className="px-4 py-3 text-sm">{cc.warehouse?.name || "-"}</td>
                  <td className="px-4 py-3 text-sm">{cc.items?.length || 0}</td>
                  <td className="px-4 py-3 text-sm">
                    {cc.items?.filter((i: any) => i.variance !== 0).length || 0}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      cc.status === "completed" ? "bg-green-100 text-green-800" :
                      cc.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {cc.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(cc.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {counts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No cycle counts yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

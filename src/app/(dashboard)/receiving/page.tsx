"use client";

import { useState, useEffect } from "react";
import { Plus, Package, Loader2, CheckCircle } from "lucide-react";

export default function ReceivingPage() {
  const [receivings, setReceivings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReceiving();
  }, []);

  const fetchReceiving = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/receiving");
      if (res.ok) {
        const data = await res.json();
        setReceivings(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Receiving</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-3xl font-bold text-green-600">{receivings.length}</div>
          <div className="text-gray-500">Total Received</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-3xl font-bold text-blue-600">
            {receivings.filter((r: any) => r.status === "completed").length}
          </div>
          <div className="text-gray-500">Completed</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-3xl font-bold text-yellow-600">
            {receivings.filter((r: any) => r.status === "in_progress").length}
          </div>
          <div className="text-gray-500">In Progress</div>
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">RCV Number</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Supplier</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Warehouse</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Items</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {receivings.map((rcv: any) => (
                <tr key={rcv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{rcv.receive_number}</td>
                  <td className="px-4 py-3 text-sm">{rcv.supplier?.name || "-"}</td>
                  <td className="px-4 py-3 text-sm">{rcv.warehouse?.name || "-"}</td>
                  <td className="px-4 py-3 text-sm">{rcv.items?.length || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      rcv.status === "completed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {rcv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(rcv.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {receivings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No receiving records yet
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

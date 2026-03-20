"use client";

import { useState, useEffect } from "react";
import { Package, Loader2, CheckCircle, Clock } from "lucide-react";

export default function PickingPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/picking");
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const startPicking = async (taskId: string) => {
    try {
      const res = await fetch("/api/picking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: taskId, items: [] }),
      });
      if (res.ok) fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Picking Tasks</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div>
              <div className="text-2xl font-bold">{tasks.filter((t: any) => t.status === "pending").length}</div>
              <div className="text-gray-500">Pending</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-500" />
            <div>
              <div className="text-2xl font-bold">{tasks.filter((t: any) => t.status === "in_progress").length}</div>
              <div className="text-gray-500">In Progress</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-500" />
            <div>
              <div className="text-2xl font-bold">{tasks.filter((t: any) => t.status === "completed").length}</div>
              <div className="text-gray-500">Completed</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 p-8 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="col-span-2 p-8 text-center text-gray-500">
            No picking tasks
          </div>
        ) : (
          tasks.map((task: any) => (
            <div key={task.id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium">{task.pick_number}</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  task.status === "completed" ? "bg-green-100 text-green-800" :
                  task.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                  "bg-gray-100 text-gray-800"
                }`}>
                  {task.status}
                </span>
              </div>
              <div className="text-sm text-gray-500 mb-3">
                Order: {task.order?.order_number || "-"}
              </div>
              {task.status === "pending" && (
                <button
                  onClick={() => startPicking(task.order_id)}
                  className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Start Picking
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

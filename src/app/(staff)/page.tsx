"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Camera, ListTodo, ArrowLeftRight, Package, Clock } from "lucide-react";

interface Task {
  id: string;
  type: string;
  priority: number;
  status: string;
  created_at: string;
}

export default function StaffHomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/staff/tasks");
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === "pending").length;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Welcome, Staff</h2>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-900 rounded-lg p-4 border border-zinc-800">
          <div className="text-3xl font-bold text-blue-500">{pendingTasks}</div>
          <div className="text-zinc-400 text-sm">Pending Tasks</div>
        </div>
        <div className="bg-zinc-900 rounded-lg p-4 border border-zinc-800">
          <div className="text-3xl font-bold text-green-500">0</div>
          <div className="text-zinc-400 text-sm">Completed Today</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link
          href="/staff/scan"
          className="bg-blue-600 hover:bg-blue-700 rounded-lg p-6 flex flex-col items-center justify-center gap-3 transition"
        >
          <Camera className="w-10 h-10" />
          <span className="font-semibold">Scan Item</span>
        </Link>
        <Link
          href="/staff/tasks"
          className="bg-zinc-800 hover:bg-zinc-700 rounded-lg p-6 flex flex-col items-center justify-center gap-3 transition"
        >
          <ListTodo className="w-10 h-10" />
          <span className="font-semibold">View Tasks</span>
        </Link>
      </div>

      {/* Recent Tasks */}
      <div className="bg-zinc-900 rounded-lg border border-zinc-800">
        <div className="p-4 border-b border-zinc-800">
          <h3 className="font-semibold">Recent Tasks</h3>
        </div>
        <div className="divide-y divide-zinc-800">
          {loading ? (
            <div className="p-4 text-center text-zinc-500">Loading...</div>
          ) : tasks.length === 0 ? (
            <div className="p-4 text-center text-zinc-500">No tasks assigned</div>
          ) : (
            tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-zinc-500" />
                  <div>
                    <div className="font-medium capitalize">{task.type}</div>
                    <div className="text-sm text-zinc-500">
                      {task.status} · Priority {task.priority}
                    </div>
                  </div>
                </div>
                <Clock className="w-4 h-4 text-zinc-500" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

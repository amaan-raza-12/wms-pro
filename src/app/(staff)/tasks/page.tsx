"use client";

import { useState, useEffect } from "react";
import { ListTodo, Package, Clock, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";

interface Task {
  id: string;
  type: string;
  priority: number;
  status: string;
  reference: string;
  items_count: number;
  created_at: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "in_progress" | "completed">("all");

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

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      const res = await fetch(`/api/staff/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const filteredTasks = tasks.filter((t) =>
    filter === "all" ? true : t.status === filter
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pick":
        return <Package className="w-5 h-5 text-blue-500" />;
      case "receive":
        return <Package className="w-5 h-5 text-green-500" />;
      default:
        return <ListTodo className="w-5 h-5 text-zinc-500" />;
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority <= 2) return "text-red-500";
    if (priority <= 4) return "text-yellow-500";
    return "text-zinc-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Tasks</h2>
        <button
          onClick={fetchTasks}
          className="p-2 hover:bg-zinc-800 rounded-lg"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(["all", "pending", "in_progress", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${
              filter === f
                ? "bg-blue-600"
                : "bg-zinc-800 hover:bg-zinc-700"
            }`}
          >
            {f.replace("_", " ").toUpperCase()}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8 text-zinc-500">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">No tasks found</div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-zinc-900 rounded-lg border border-zinc-800 p-4"
            >
              <div className="flex items-start gap-4">
                {getTypeIcon(task.type)}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold capitalize">{task.type} Task</h3>
                    <span className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
                      P{task.priority}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-sm mt-1">{task.reference}</p>
                  <p className="text-zinc-400 text-sm">{task.items_count} items</p>
                  <div className="flex items-center gap-2 mt-3">
                    <Clock className="w-4 h-4 text-zinc-500" />
                    <span className="text-zinc-500 text-sm">
                      {new Date(task.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Task Actions */}
              <div className="flex gap-2 mt-4">
                {task.status === "pending" && (
                  <button
                    onClick={() => updateTaskStatus(task.id, "in_progress")}
                    className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium"
                  >
                    Start Task
                  </button>
                )}
                {task.status === "in_progress" && (
                  <button
                    onClick={() => updateTaskStatus(task.id, "completed")}
                    className="flex-1 py-2 bg-green-600 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

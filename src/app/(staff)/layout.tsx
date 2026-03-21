"use client";

import { useState } from "react";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-gray-800">
        <h1 className="text-lg font-bold">WMS Pro - Staff</h1>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded bg-gray-700"
        >
          {isMobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Desktop Sidebar + Content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className={`${isMobileMenuOpen ? "block" : "hidden"} lg:block w-64 bg-gray-800 min-h-screen p-4`}>
          <h1 className="text-xl font-bold mb-8">WMS Pro</h1>
          <nav className="space-y-2">
            <a href="/staff" className="block p-2 rounded hover:bg-gray-700">Dashboard</a>
            <a href="/staff/scan" className="block p-2 rounded hover:bg-gray-700">📷 Scan</a>
            <a href="/staff/tasks" className="block p-2 rounded hover:bg-gray-700">📋 Tasks</a>
            <a href="/staff/transfer" className="block p-2 rounded hover:bg-gray-700">🔄 Transfer</a>
            <hr className="my-4 border-gray-700" />
            <a href="/dashboard" className="block p-2 rounded hover:bg-gray-700">← Back to Admin</a>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

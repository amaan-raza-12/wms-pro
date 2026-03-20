"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, ListTodo, ArrowLeftRight, Home, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/staff", icon: Home, label: "Home" },
  { href: "/staff/scan", icon: Camera, label: "Scan" },
  { href: "/staff/tasks", icon: ListTodo, label: "Tasks" },
  { href: "/staff/transfer", icon: ArrowLeftRight, label: "Transfer" },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(console.error);
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-blue-500">WMS Staff</h1>
          <button onClick={handleSignOut} className="p-2 hover:bg-zinc-800 rounded">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 pb-20">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800">
        <div className="flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center py-3 px-4 ${
                  isActive ? "text-blue-500" : "text-zinc-500"
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs mt-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

const staffNav = [
  { href: "/staff", label: "Home", icon: "🏠" },
  { href: "/staff/scan", label: "Scan", icon: "📷" },
  { href: "/staff/tasks", label: "Tasks", icon: "📋" },
  { href: "/staff/transfer", label: "Transfer", icon: "🔄" },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/login");
      else setUser(data.user);
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gray-900 text-white p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-bold">📱 Staff Portal</h1>
          <button onClick={handleSignOut} className="text-sm bg-red-500 px-3 py-1 rounded">Sign Out</button>
        </div>
        <nav className="flex gap-2 mt-3 overflow-x-auto">
          {staffNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded text-sm whitespace-nowrap ${
                pathname === item.href ? "bg-blue-600" : "bg-gray-800"
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}

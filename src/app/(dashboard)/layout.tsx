"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/items", label: "Items", icon: "📦" },
  { href: "/inventory", label: "Inventory", icon: "🏭" },
  { href: "/orders", label: "Orders", icon: "📋" },
  { href: "/customers", label: "Customers", icon: "👥" },
  { href: "/suppliers", label: "Suppliers", icon: "🚚" },
  { href: "/warehouses", label: "Warehouses", icon: "🏢" },
  { href: "/purchase-orders", label: "Purchase Orders", icon: "🛒" },
  { href: "/receiving", label: "Receiving", icon: "📥" },
  { href: "/picking", label: "Picking", icon: "📤" },
  { href: "/cycle-counts", label: "Cycle Counts", icon: "🔢" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
      } else {
        setUser(data.user);
        setLoading(false);
      }
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-gray-900 text-white p-4 overflow-y-auto">
        <h1 className="text-xl font-bold mb-6">WMS Pro</h1>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-800 ${
                pathname === item.href ? "bg-gray-800 text-blue-400" : ""
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">
        <header className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Welcome, {user?.email}</h2>
          <button onClick={handleSignOut} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
            Sign Out
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/items", label: "Items", icon: "📦" },
  { href: "/inventory", label: "Inventory", icon: "📋" },
  { href: "/orders", label: "Orders", icon: "🛒" },
  { href: "/customers", label: "Customers", icon: "👥" },
  { href: "/suppliers", label: "Suppliers", icon: "🏭" },
  { href: "/warehouses", label: "Warehouses", icon: "🏢" },
  { href: "/purchase-orders", label: "Purchase Orders", icon: "📄" },
  { href: "/receiving", label: "Receiving", icon: "📥" },
  { href: "/picking", label: "Picking", icon: "📤" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 min-h-screen p-4 hidden lg:block">
        <h1 className="text-2xl font-bold mb-8 text-blue-400">WMS Pro</h1>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                pathname === item.href
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-700"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}

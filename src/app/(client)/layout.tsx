"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Clock, User, LogOut } from "lucide-react";

const navItems = [
  { href: "/track", label: "Track Order", icon: Package },
  { href: "/history", label: "Order History", icon: Clock },
  { href: "/account", label: "Account", icon: User },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-600">WMS Pro Client Portal</h1>
          <Link href="/api/auth/signout" className="text-gray-500 hover:text-gray-700">
            <LogOut className="w-5 h-5" />
          </Link>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={`/client${item.href}`}
                className={`flex items-center gap-2 py-3 border-b-2 ${
                  pathname === `/client${item.href}`
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

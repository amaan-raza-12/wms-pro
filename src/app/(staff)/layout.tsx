"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, ClipboardList, Truck, Settings, LogOut, Menu } from "lucide-react";

const navItems = [
  { href: "/staff", label: "Dashboard", icon: Package },
  { href: "/staff/tasks", label: "Tasks", icon: ClipboardList },
  { href: "/staff/scan", label: "Scan", icon: Package },
  { href: "/staff/transfer", label: "Transfer", icon: Truck },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();

  useEffect(() => {
    const userData = localStorage.getItem("wms_user");
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem("wms_user");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/staff" className="font-bold text-xl text-blue-600">WMS Staff</Link>
              <div className="hidden md:flex ml-10 space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === item.href ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <span className="mr-4 text-sm text-gray-600">{user?.email || "Staff"}</span>
              <button onClick={handleSignOut} className="flex items-center text-sm text-gray-600 hover:text-red-600">
                <LogOut className="w-4 h-4 mr-1" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}

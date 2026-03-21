"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/client/track" className="font-bold text-xl text-blue-600">WMS Client Portal</Link>
            <div className="flex space-x-6">
              <Link href="/client/track" className={`text-sm font-medium ${pathname === "/client/track" ? "text-blue-600" : "text-gray-600"}`}>Track Order</Link>
              <Link href="/client/history" className={`text-sm font-medium ${pathname === "/client/history" ? "text-blue-600" : "text-gray-600"}`}>Order History</Link>
              <Link href="/client/account" className={`text-sm font-medium ${pathname === "/client/account" ? "text-blue-600" : "text-gray-600"}`}>Account</Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

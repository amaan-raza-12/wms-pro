"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

const clientNav = [
  { href: "/track", label: "Track Order", icon: "📍" },
  { href: "/history", label: "Order History", icon: "📋" },
  { href: "/account", label: "Account", icon: "👤" },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <h1 className="text-lg font-bold">🏭 Client Portal</h1>
          <button onClick={handleSignOut} className="text-sm bg-red-500 px-3 py-1 rounded">Sign Out</button>
        </div>
      </header>
      <nav className="bg-white border-b">
        <div className="max-w-2xl mx-auto flex gap-1 p-2">
          {clientNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 text-center py-2 rounded ${
                pathname === item.href ? "bg-blue-100 text-blue-600 font-medium" : "text-gray-600"
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="max-w-2xl mx-auto p-4">{children}</main>
    </div>
  );
}

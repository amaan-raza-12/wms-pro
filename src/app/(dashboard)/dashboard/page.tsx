"use client";

import { useState, useEffect } from "react";
import { Package, Boxes, ShoppingCart, Users, TrendingUp, AlertTriangle, Loader2 } from "lucide-react";

interface Stats {
  items: number;
  inventory: number;
  orders: number;
  customers: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ items: 0, inventory: 0, orders: 0, customers: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [items, orders, customers] = await Promise.all([
          fetch("/api/items").then(r => r.ok ? r.json() : []),
          fetch("/api/orders").then(r => r.ok ? r.json() : []),
          fetch("/api/customers").then(r => r.ok ? r.json() : []),
        ]);
        setStats({
          items: Array.isArray(items) ? items.length : 0,
          orders: Array.isArray(orders) ? orders.length : 0,
          customers: Array.isArray(customers) ? customers.length : 0,
          inventory: 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { name: "Total Items", value: stats.items, icon: Package, color: "bg-blue-500", change: "+12%" },
    { name: "Low Stock", value: 5, icon: Boxes, color: "bg-orange-500", change: "-3%" },
    { name: "Pending Orders", value: stats.orders, icon: ShoppingCart, color: "bg-purple-500", change: "+8%" },
    { name: "Customers", value: stats.customers, icon: Users, color: "bg-green-500", change: "+5%" },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {loading ? (
          <div className="col-span-4 flex justify-center py-12"><Loader2 className="animate-spin" size={32} /></div>
        ) : (
          cards.map((card) => (
            <div key={card.name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{card.name}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <card.icon className="text-white" size={24} />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <TrendingUp size={16} className="text-green-500 mr-1" />
                <span className="text-green-500">{card.change}</span>
                <span className="text-gray-500 ml-2">vs last month</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <div><p className="font-medium">ORD-001</p><p className="text-sm text-gray-500">Acme Corp</p></div>
              <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded">Pending</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <div><p className="font-medium">ORD-002</p><p className="text-sm text-gray-500">TechStart Inc</p></div>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded">Delivered</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div><p className="font-medium">ORD-003</p><p className="text-sm text-gray-500">Global Motors</p></div>
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">Shipped</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Low Stock Alerts</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <div className="flex items-center gap-2"><AlertTriangle size={16} className="text-red-500" /><span>Brake Pads Set</span></div>
              <span className="text-red-500 font-medium">2 left</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <div className="flex items-center gap-2"><AlertTriangle size={16} className="text-red-500" /><span>Oil Filter</span></div>
              <span className="text-red-500 font-medium">5 left</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div className="flex items-center gap-2"><AlertTriangle size={16} className="text-orange-500" /><span>Spark Plugs</span></div>
              <span className="text-orange-500 font-medium">8 left</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

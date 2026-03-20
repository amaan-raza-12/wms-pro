"use client";

import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Package, ShoppingCart, Users, AlertTriangle } from "lucide-react";

export default function ReportsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [summaryRes, lowStockRes] = await Promise.all([
        fetch("/api/reports?type=summary"),
        fetch("/api/reports?type=low-stock"),
      ]);
      if (summaryRes.ok) setSummary(await summaryRes.json());
      if (lowStockRes.ok) setLowStock(await lowStockRes.json());
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Reports & Analytics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">{summary?.total_items || 0}</div>
              <div className="text-gray-500 text-sm">Total Items</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">{summary?.total_orders || 0}</div>
              <div className="text-gray-500 text-sm">Total Orders</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">{summary?.total_customers || 0}</div>
              <div className="text-gray-500 text-sm">Customers</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">{lowStock.length}</div>
              <div className="text-gray-500 text-sm">Low Stock Items</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Low Stock Alerts</h2>
          {lowStock.length === 0 ? (
            <p className="text-gray-500">No low stock items</p>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 10).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{item.item?.name || "Unknown"}</div>
                    <div className="text-sm text-gray-500">SKU: {item.item?.sku}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-red-600">{item.quantity_on_hand}</div>
                    <div className="text-sm text-gray-500">in stock</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 text-left">
              <BarChart3 className="w-6 h-6 text-blue-600 mb-2" />
              <div className="font-medium">Inventory Report</div>
              <div className="text-sm text-gray-500">Full stock levels</div>
            </button>
            <button className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 text-left">
              <TrendingUp className="w-6 h-6 text-green-600 mb-2" />
              <div className="font-medium">Sales Report</div>
              <div className="text-sm text-gray-500">30 day trends</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

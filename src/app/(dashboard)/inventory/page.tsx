"use client";

import { useState } from "react";
import { Plus, Search, Package } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const mockInventory = [
  { id: "1", sku: "BRK-PAD-001", name: "Brake Pads Set", warehouse: "Main Warehouse", bin: "A-01-03", quantity: 145, reserved: 12, available: 133, value: 3625.00 },
  { id: "2", sku: "OIL-FLT-005", name: "Oil Filter", warehouse: "Main Warehouse", bin: "A-02-01", quantity: 312, reserved: 25, available: 287, value: 2652.00 },
  { id: "3", sku: "SPK-PLG-010", name: "Spark Plug", warehouse: "Main Warehouse", bin: "B-01-05", quantity: 89, reserved: 10, available: 79, value: 289.25 },
  { id: "4", sku: "TIR-205-001", name: "All-Season Tire", warehouse: "Secondary", bin: "C-03-02", quantity: 45, reserved: 5, available: 40, value: 3825.00 },
  { id: "5", sku: "BAT-12V-001", name: "12V Car Battery", warehouse: "Secondary", bin: "D-01-01", quantity: 23, reserved: 8, available: 15, value: 1495.00 },
];

export default function InventoryPage() {
  const [search, setSearch] = useState("");

  const filteredInventory = mockInventory.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">Track stock levels across warehouses</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={18} />
          Adjust Stock
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Warehouse</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Bin</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">On Hand</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Reserved</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Available</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-blue-600">{item.sku}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{item.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.warehouse}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.bin}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">{item.quantity}</td>
                  <td className="px-6 py-4 text-sm text-orange-600 text-right">{item.reserved}</td>
                  <td className="px-6 py-4 text-sm text-green-600 text-right font-medium">{item.available}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 text-right">{formatCurrency(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

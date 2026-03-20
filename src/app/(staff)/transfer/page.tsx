"use client";

import { useState, useEffect } from "react";
import { ArrowLeftRight, Package, MapPin, CheckCircle, Search } from "lucide-react";

interface Warehouse {
  id: string;
  name: string;
  code: string;
}

interface Item {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  bin_location: string;
}

export default function TransferPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [fromWarehouse, setFromWarehouse] = useState("");
  const [toWarehouse, setToWarehouse] = useState("");
  const [sku, setSku] = useState("");
  const [item, setItem] = useState<Item | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const res = await fetch("/api/warehouses");
      if (res.ok) {
        const data = await res.json();
        setWarehouses(data.warehouses || []);
      }
    } catch (error) {
      console.error("Failed to fetch warehouses:", error);
    }
  };

  const lookupItem = async () => {
    if (!sku || !fromWarehouse) return;
    try {
      const res = await fetch(`/api/items/lookup?sku=${encodeURIComponent(sku)}&warehouse=${fromWarehouse}`);
      if (res.ok) {
        const data = await res.json();
        setItem(data);
        setQuantity(1);
      } else {
        setItem(null);
      }
    } catch {
      setItem(null);
    }
  };

  const handleTransfer = async () => {
    if (!item || !fromWarehouse || !toWarehouse || quantity <= 0) return;
    if (fromWarehouse === toWarehouse) {
      setResult({ success: false, message: "Source and destination cannot be the same" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_warehouse_id: fromWarehouse,
          to_warehouse_id: toWarehouse,
          sku: item.sku,
          quantity,
        }),
      });

      if (res.ok) {
        setResult({ success: true, message: "Transfer completed successfully" });
        setItem(null);
        setSku("");
        setQuantity(1);
      } else {
        setResult({ success: false, message: "Transfer failed" });
      }
    } catch {
      setResult({ success: false, message: "Transfer failed" });
    }
    setLoading(false);
    setTimeout(() => setResult(null), 3000);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Transfer Stock</h2>

      {result && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          result.success ? "bg-green-900" : "bg-red-900"
        }`}>
          {result.success ? <CheckCircle className="w-5 h-5" /> : null}
          {result.message}
        </div>
      )}

      {/* Warehouse Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm text-zinc-400">From Warehouse</label>
          <select
            value={fromWarehouse}
            onChange={(e) => setFromWarehouse(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select...</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.code})
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm text-zinc-400">To Warehouse</label>
          <select
            value={toWarehouse}
            onChange={(e) => setToWarehouse(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select...</option>
            {warehouses
              .filter((w) => w.id !== fromWarehouse)
              .map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Item Lookup */}
      <div className="space-y-2">
        <label className="text-sm text-zinc-400">Item SKU</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="Enter SKU"
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={lookupItem}
            className="px-6 py-3 bg-zinc-800 rounded-lg flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Item Details */}
      {item && (
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-4 space-y-4">
          <div className="flex items-start gap-4">
            <Package className="w-10 h-10 text-blue-500" />
            <div className="flex-1">
              <h3 className="font-bold">{item.name}</h3>
              <p className="text-zinc-500">SKU: {item.sku}</p>
              <p className="text-zinc-500 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {item.bin_location || "Not in bin"}
              </p>
              <p className="text-lg font-semibold mt-2">Available: {item.quantity}</p>
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center"
            >
              -
            </button>
            <span className="text-3xl font-bold w-20 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(item.quantity, quantity + 1))}
              className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center"
            >
              +
            </button>
          </div>

          <button
            onClick={handleTransfer}
            disabled={loading || !toWarehouse}
            className="w-full py-4 bg-blue-600 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ArrowLeftRight className="w-5 h-5" />
            {loading ? "Processing..." : "Confirm Transfer"}
          </button>
        </div>
      )}
    </div>
  );
}

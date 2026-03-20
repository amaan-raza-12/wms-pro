"use client";

import { useState, useEffect, useRef } from "react";
import { Camera, Package, Plus, Minus, CheckCircle, XCircle, Flashlight } from "lucide-react";

interface ScannedItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  bin_location: string;
}

export default function ScanPage() {
  const [scanning, setScanning] = useState(false);
  const [scannedItem, setScannedItem] = useState<ScannedItem | null>(null);
  const [manualSku, setManualSku] = useState("");
  const [action, setAction] = useState<"receive" | "pick" | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [torchOn, setTorchOn] = useState(false);

  const handleScan = async (sku: string) => {
    try {
      const res = await fetch(`/api/items/lookup?sku=${encodeURIComponent(sku)}`);
      if (res.ok) {
        const data = await res.json();
        setScannedItem(data);
        setQuantity(1);
      } else {
        setResult({ success: false, message: "Item not found" });
        setTimeout(() => setResult(null), 3000);
      }
    } catch {
      setResult({ success: false, message: "Scan failed" });
      setTimeout(() => setResult(null), 3000);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualSku.trim()) {
      handleScan(manualSku.trim());
      setManualSku("");
    }
  };

  const handleAction = async () => {
    if (!scannedItem || !action) return;

    const endpoint = action === "receive" ? "/api/receiving" : "/api/picking";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: scannedItem.sku,
          quantity: action === "receive" ? quantity : -quantity,
        }),
      });

      if (res.ok) {
        setResult({ success: true, message: `${action === "receive" ? "Received" : "Picked"} ${quantity} items` });
        setScannedItem(null);
        setAction(null);
        setQuantity(1);
      } else {
        setResult({ success: false, message: "Action failed" });
      }
    } catch {
      setResult({ success: false, message: "Action failed" });
    }
    setTimeout(() => setResult(null), 3000);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Scan Item</h2>

      {/* Result Toast */}
      {result && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          result.success ? "bg-green-900" : "bg-red-900"
        }`}>
          {result.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          {result.message}
        </div>
      )}

      {/* Camera Scanner Placeholder */}
      <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
        <div className="aspect-square bg-zinc-950 relative flex items-center justify-center">
          {scanning ? (
            <div className="text-center">
              <div className="w-48 h-48 border-2 border-blue-500 rounded-lg mx-auto relative">
                <div className="absolute inset-0 border-2 border-blue-500 animate-pulse rounded-lg" />
              </div>
              <p className="mt-4 text-zinc-500">Point camera at barcode</p>
              <button
                onClick={() => setScanning(false)}
                className="mt-4 px-4 py-2 bg-zinc-800 rounded-lg"
              >
                Stop Scanning
              </button>
            </div>
          ) : (
            <div className="text-center">
              <Camera className="w-16 h-16 mx-auto text-zinc-600" />
              <p className="mt-4 text-zinc-500">Camera will activate on supported devices</p>
              <button
                onClick={() => setScanning(true)}
                className="mt-4 px-6 py-3 bg-blue-600 rounded-lg font-semibold"
              >
                Start Camera
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Manual SKU Entry */}
      <form onSubmit={handleManualSearch} className="flex gap-2">
        <input
          type="text"
          value={manualSku}
          onChange={(e) => setManualSku(e.target.value)}
          placeholder="Enter SKU manually"
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="px-6 py-3 bg-zinc-800 rounded-lg font-semibold hover:bg-zinc-700"
        >
          Search
        </button>
      </form>

      {/* Scanned Item Details */}
      {scannedItem && (
        <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-4 space-y-4">
          <div className="flex items-start gap-4">
            <Package className="w-10 h-10 text-blue-500" />
            <div className="flex-1">
              <h3 className="font-bold">{scannedItem.name}</h3>
              <p className="text-zinc-500">SKU: {scannedItem.sku}</p>
              <p className="text-zinc-500">Bin: {scannedItem.bin_location || "Not assigned"}</p>
              <p className="text-lg font-semibold mt-2">Qty: {scannedItem.quantity}</p>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center"
            >
              <Minus className="w-6 h-6" />
            </button>
            <span className="text-3xl font-bold w-16 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setAction("receive")}
              className={`py-4 rounded-lg font-semibold ${
                action === "receive"
                  ? "bg-green-600"
                  : "bg-zinc-800 hover:bg-zinc-700"
              }`}
            >
              Receive
            </button>
            <button
              onClick={() => setAction("pick")}
              className={`py-4 rounded-lg font-semibold ${
                action === "pick"
                  ? "bg-blue-600"
                  : "bg-zinc-800 hover:bg-zinc-700"
              }`}
            >
              Pick
            </button>
          </div>

          {action && (
            <button
              onClick={handleAction}
              className="w-full py-4 bg-blue-600 rounded-lg font-bold text-lg"
            >
              Confirm {action === "receive" ? "Receive" : "Pick"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

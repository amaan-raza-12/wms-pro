"use client";

import { useState } from "react";
import { Search, Package, Truck, CheckCircle, Clock } from "lucide-react";

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);

  const searchOrder = async () => {
    if (!orderNumber.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/client/orders/${orderNumber}`);
      const data = await res.json();
      setOrder(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const statusSteps = ["Pending", "Confirmed", "Picking", "Shipped", "Delivered"];
  const currentStep = order ? statusSteps.indexOf(order.status) : -1;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Track Your Order</h2>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Enter order number"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg"
          />
          <button
            onClick={searchOrder}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Searching..." : "Track"}
          </button>
        </div>
      </div>

      {order && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-sm text-gray-500">Order Number</p>
              <p className="text-xl font-bold">{order.order_number}</p>
            </div>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {order.status}
            </span>
          </div>

          {order.tracking_number && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Tracking Number</p>
              <p className="font-mono">{order.tracking_number}</p>
              {order.tracking_url && (
                <a href={order.tracking_url} target="_blank" className="text-blue-600 text-sm">
                  Track on carrier site →
                </a>
              )}
            </div>
          )}

          <div className="mb-6">
            <div className="flex justify-between mb-2">
              {statusSteps.map((step, i) => (
                <div key={step} className="text-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                      i <= currentStep ? "bg-green-500 text-white" : "bg-gray-200"
                    }`}
                  >
                    {i < currentStep ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : i === currentStep ? (
                      <Truck className="w-5 h-5" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </div>
                  <p className="text-xs mt-1">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Order Items</h3>
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between py-2 border-b last:border-0">
                <span>{item.part_name} × {item.quantity_ordered}</span>
                <span className="font-medium">${Number(item.line_total).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between mt-4 font-bold">
              <span>Total</span>
              <span>${Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

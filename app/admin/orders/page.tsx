"use client";

import React, { useEffect, useState } from "react";
import { OrderData } from "@/lib/db-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ShoppingBag, Filter, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === "ALL") return true;
    return o.status === statusFilter;
  });

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Manage Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daftar pesanan tiket pelanggan, status transaksi Midtrans, dan rincian item kursi.
          </p>
        </div>

        {/* STATUS FILTER CONTROLS */}
        <div className="flex items-center p-1 rounded-2xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto">
          {["ALL", "PENDING", "PAID", "EXPIRED", "FAILED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap ${
                statusFilter === status
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* ORDERS TABLE */}
      <div className="bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-400 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">User</th>
                <th className="p-4">Pertunjukan</th>
                <th className="p-4">Kursi</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status Transaksi</th>
                <th className="p-4">Waktu Buat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-4 font-mono font-bold text-red-600">{order.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">{order.userName}</p>
                    <p className="text-[10px] text-slate-400">{order.userEmail}</p>
                  </td>
                  <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                    {order.showTitle}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {order.items.map((item) => (
                        <span
                          key={item.id}
                          className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-[10px]"
                        >
                          {item.seatNumber} ({item.seatType})
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 font-black text-slate-900 dark:text-white">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        order.status === "PAID"
                          ? "bg-emerald-500/20 text-emerald-500"
                          : order.status === "PENDING"
                          ? "bg-amber-500/20 text-amber-500"
                          : "bg-red-500/20 text-red-500"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">{formatDate(order.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

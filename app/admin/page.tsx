"use client";

import React, { useEffect, useState } from "react";
import { ShowData, OrderData, TicketData, UserData } from "@/lib/db-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Film, Users, Ticket, DollarSign, ArrowUpRight, TrendingUp, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function AdminOverviewPage() {
  const [shows, setShows] = useState<ShowData[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/shows").then((r) => r.json()),
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/tickets").then((r) => r.json()),
      fetch("/api/users").then((r) => r.json()),
    ])
      .then(([showsData, ordersData, ticketsData, usersData]) => {
        if (Array.isArray(showsData)) setShows(showsData);
        if (Array.isArray(ordersData)) setOrders(ordersData);
        if (Array.isArray(ticketsData)) setTickets(ticketsData);
        if (Array.isArray(usersData)) setUsers(usersData);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const paidOrders = orders.filter((o) => o.status === "PAID");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Dashboard Overview
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Ringkasan performa penjualan tiket pertunjukan teater Theaterly.
        </p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Shows
            </span>
            <div className="w-9 h-9 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center">
              <Film className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-slate-900 dark:text-white block">
            {shows.length}
          </span>
          <p className="text-[11px] text-slate-400 font-medium">Pertunjukan terdaftar</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Users
            </span>
            <div className="w-9 h-9 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-slate-900 dark:text-white block">
            {users.length}
          </span>
          <p className="text-[11px] text-slate-400 font-medium">Pelanggan terregistrasi</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Tickets
            </span>
            <div className="w-9 h-9 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-slate-900 dark:text-white block">
            {tickets.length}
          </span>
          <p className="text-[11px] text-slate-400 font-medium">Tiket digital diterbitkan</p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-emerald-500 block">
            {formatCurrency(totalRevenue)}
          </span>
          <p className="text-[11px] text-slate-400 font-medium">Total transaksi sukses</p>
        </div>
      </div>

      {/* RECENT ORDERS & UPCOMING SHOWS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* RECENT ORDERS TABLE */}
        <div className="lg:col-span-7 bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-red-500" />
              Recent Orders
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium">
              <thead className="text-slate-400 uppercase text-[10px] border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">User</th>
                  <th className="pb-3">Show</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 font-mono font-bold text-red-600">{order.orderNumber}</td>
                    <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {order.userName}
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-400">{order.showTitle}</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* UPCOMING SHOWS SUMMARY */}
        <div className="lg:col-span-5 bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-red-500" />
              Upcoming Shows
            </h3>
            <Link
              href="/admin/shows"
              className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
            >
              Manage <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {shows.map((show) => (
              <div
                key={show.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
              >
                <img
                  src={show.poster}
                  alt={show.title}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {show.title}
                  </h4>
                  <p className="text-xs text-slate-400">{formatDate(show.date)}</p>
                </div>
                <Link
                  href={`/admin/seats/${show.id}`}
                  className="px-3 py-1.5 rounded-xl bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold transition-colors"
                >
                  Seats
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

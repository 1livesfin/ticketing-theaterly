"use client";

import React, { useEffect, useState } from "react";
import { UserData } from "@/lib/db-store";
import { formatDate } from "@/lib/utils";
import { Users, Shield, User } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = () => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setUsers(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleRole = async (
    userId: string,
    currentRole: "USER" | "ADMIN" | "ORGANIZER"
  ) => {
    const nextRole =
      currentRole === "ADMIN" ? "USER" : currentRole === "USER" ? "ORGANIZER" : "ADMIN";
    await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: nextRole }),
    });
    loadUsers();
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Manage Users
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Daftar pengguna terdaftar di Theaterly beserta peranan (Role: USER / ADMIN).
        </p>
      </div>

      {/* USERS TABLE */}
      <div className="bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-400 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Tanggal Registrasi</th>
                <th className="p-4 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs">
                      {u.name.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                  </td>
                  <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">{u.email}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        u.role === "ADMIN"
                          ? "bg-amber-500/20 text-amber-500 border border-amber-500/40"
                          : u.role === "ORGANIZER"
                          ? "bg-red-500/20 text-red-500 border border-red-500/40"
                          : "bg-blue-500/20 text-blue-500"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">{formatDate(u.createdAt)}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleRole(u.id, u.role)}
                      className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/20 text-slate-700 dark:text-slate-300 hover:text-amber-500 text-[11px] font-bold transition-colors"
                    >
                      Ubah Role ({u.role})
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

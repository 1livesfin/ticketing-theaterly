"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  SessionProvider,
  useSession,
  signIn as nextAuthSignIn,
  signOut as nextAuthSignOut,
} from "next-auth/react";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN" | "ORGANIZER";
  organizationName?: string;
  image?: string;
  phone?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  loginWithGoogle: () => void;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; user?: UserSession }>;
  registerUser: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: "USER" | "ADMIN" | "ORGANIZER";
    organizationName?: string;
  }) => Promise<{ success: boolean; error?: string; user?: UserSession }>;
  registerOrganizer: (data: {
    name: string;
    organizationName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<{ success: boolean; error?: string; user?: UserSession }>;
  upgradeToOrganizer: (
    organizationName: string
  ) => Promise<{ success: boolean; error?: string; user?: UserSession }>;
  updateProfile: (data: {
    name?: string;
    phone?: string;
    image?: string;
    password?: string;
    currentPassword?: string;
    organizationName?: string;
  }) => Promise<{ success: boolean; error?: string; user?: UserSession }>;
  loginAsDemoUser: () => void;
  loginAsDemoAdmin: () => void;
  loginAsDemoOrganizer: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  loginWithGoogle: () => {},
  loginWithCredentials: async () => ({ success: false, error: "Not initialized" }),
  registerUser: async () => ({ success: false, error: "Not initialized" }),
  registerOrganizer: async () => ({ success: false, error: "Not initialized" }),
  upgradeToOrganizer: async () => ({ success: false, error: "Not initialized" }),
  updateProfile: async () => ({ success: false, error: "Not initialized" }),
  loginAsDemoUser: () => {},
  loginAsDemoAdmin: () => {},
  loginAsDemoOrganizer: () => {},
  logout: () => {},
});

function AuthProviderInternal({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [localUser, setLocalUser] = useState<UserSession | null>(null);
  const [isLocalLoading, setIsLocalLoading] = useState(true);

  useEffect(() => {
    // Check saved session in localStorage
    const saved = localStorage.getItem("theaterly_user_session");
    if (saved) {
      try {
        setLocalUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem("theaterly_user_session");
      }
    }
    setIsLocalLoading(false);
  }, []);

  // Determine active user:
  // Google NextAuth session takes precedence if authenticated
  let user: UserSession | null = null;
  if (session?.user) {
    const userRole =
      (session.user as unknown as { role?: "USER" | "ADMIN" | "ORGANIZER" }).role ||
      (session.user.email === "admin@theaterly.com" ? "ADMIN" : "USER");

    user = {
      id:
        session.user.id ||
        (session.user as unknown as { sub?: string }).sub ||
        session.user.email ||
        `usr_${Date.now()}`,
      name: session.user.name || "Google User",
      email: session.user.email || "",
      role: userRole,
      image: session.user.image || undefined,
      phone: (session.user as unknown as { phone?: string }).phone || "",
    };
  } else if (localUser) {
    user = localUser;
  }

  const isLoading = status === "loading" || isLocalLoading;

  const loginWithGoogle = () => {
    // Clear local session when triggering real Google login
    localStorage.removeItem("theaterly_user_session");
    setLocalUser(null);
    nextAuthSignIn("google");
  };

  const loginWithCredentials = async (email: string, password: string) => {
    try {
      if (session) {
        try {
          await nextAuthSignOut({ redirect: false });
        } catch {}
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Gagal masuk" };
      }

      const sessionUser: UserSession = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        organizationName: data.user.organizationName,
        image: data.user.image,
        phone: data.user.phone,
        createdAt: data.user.createdAt,
      };

      localStorage.setItem("theaterly_user_session", JSON.stringify(sessionUser));
      setLocalUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
      return { success: false, error: msg };
    }
  };

  const registerUser = async (formData: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: "USER" | "ADMIN" | "ORGANIZER";
    organizationName?: string;
  }) => {
    try {
      if (session) {
        try {
          await nextAuthSignOut({ redirect: false });
        } catch {}
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Gagal mendaftarkan akun" };
      }

      const sessionUser: UserSession = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        organizationName: data.user.organizationName,
        image: data.user.image,
        phone: data.user.phone,
        createdAt: data.user.createdAt,
      };

      localStorage.setItem("theaterly_user_session", JSON.stringify(sessionUser));
      setLocalUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
      return { success: false, error: msg };
    }
  };

  const registerOrganizer = async (formData: {
    name: string;
    organizationName: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    return registerUser({
      ...formData,
      role: "ORGANIZER",
    });
  };

  const upgradeToOrganizer = async (organizationName: string) => {
    if (!user) {
      return { success: false, error: "Silakan login terlebih dahulu." };
    }

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          role: "ORGANIZER",
          organizationName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Gagal memperbarui status ke Organizer" };
      }

      const updatedUser: UserSession = {
        ...user,
        role: "ORGANIZER",
        organizationName: organizationName || user.organizationName,
      };

      localStorage.setItem("theaterly_user_session", JSON.stringify(updatedUser));
      setLocalUser(updatedUser);

      return { success: true, user: updatedUser };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengupgrade ke Organizer.";
      return { success: false, error: msg };
    }
  };

  const updateProfile = async (updates: {
    name?: string;
    phone?: string;
    image?: string;
    password?: string;
    currentPassword?: string;
    organizationName?: string;
  }) => {
    if (!user) {
      return { success: false, error: "Silakan login terlebih dahulu." };
    }

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...updates,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || "Gagal memperbarui profil" };
      }

      const updatedUser: UserSession = {
        ...user,
        name: data.user.name ?? user.name,
        phone: data.user.phone ?? user.phone,
        image: data.user.image ?? user.image,
        organizationName: data.user.organizationName ?? user.organizationName,
      };

      localStorage.setItem("theaterly_user_session", JSON.stringify(updatedUser));
      setLocalUser(updatedUser);

      return { success: true, user: updatedUser };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan perubahan profil.";
      return { success: false, error: msg };
    }
  };

  const loginAsDemoUser = async () => {
    if (session) {
      try {
        await nextAuthSignOut({ redirect: false });
      } catch {}
    }
    const demo: UserSession = {
      id: "usr_demo",
      name: "Customer Theaterly",
      email: "user@theaterly.com",
      role: "USER",
      phone: "089876543210",
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=User",
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem("theaterly_user_session", JSON.stringify(demo));
    setLocalUser(demo);
  };

  const loginAsDemoAdmin = async () => {
    if (session) {
      try {
        await nextAuthSignOut({ redirect: false });
      } catch {}
    }
    const admin: UserSession = {
      id: "usr_admin",
      name: "Admin Theaterly",
      email: "admin@theaterly.com",
      role: "ADMIN",
      phone: "081234567890",
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem("theaterly_user_session", JSON.stringify(admin));
    setLocalUser(admin);
  };

  const loginAsDemoOrganizer = async () => {
    if (session) {
      try {
        await nextAuthSignOut({ redirect: false });
      } catch {}
    }
    const organizer: UserSession = {
      id: "usr_organizer",
      name: "Sanggar Teater Garajas",
      email: "organizer@theaterly.com",
      role: "ORGANIZER",
      organizationName: "Komunitas Seni Teater Garajas",
      phone: "081345678901",
      image: "https://api.dicebear.com/7.x/identicon/svg?seed=GarajasTeater",
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem("theaterly_user_session", JSON.stringify(organizer));
    setLocalUser(organizer);
  };

  const logout = async () => {
    localStorage.removeItem("theaterly_user_session");
    setLocalUser(null);
    if (session) {
      try {
        await nextAuthSignOut({ redirect: false });
      } catch {}
    }
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginWithGoogle,
        loginWithCredentials,
        registerUser,
        registerOrganizer,
        upgradeToOrganizer,
        updateProfile,
        loginAsDemoUser,
        loginAsDemoAdmin,
        loginAsDemoOrganizer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthProviderInternal>{children}</AuthProviderInternal>
    </SessionProvider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

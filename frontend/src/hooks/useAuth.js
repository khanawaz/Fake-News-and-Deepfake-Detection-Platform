"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuthStore } from "@/store/authStore";

export function useAuth(options = {}) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const isAuthorized = Boolean(user) && (!options.adminOnly || user.role === "ADMIN");

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }
    if (options.adminOnly && user.role !== "ADMIN") {
      router.push("/dashboard");
    }
  }, [hydrated, options.adminOnly, router, user]);

  return { user, hydrated, isAuthorized };
}

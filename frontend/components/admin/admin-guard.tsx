"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { canAccessAdminPage, getAdminUser, loadAdminSession, purgeLegacyAdminToken } from "@/lib/admin-auth";
import { permissionForAdminPath } from "@/lib/admin/permissions";
import { Skeleton } from "@/components/ui/card";

/** Redirects unauthenticated users away from protected admin routes. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (pathname === "/admin/login") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- gates render on a client-only auth check
      setReady(true);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- protected routes must wait for a fresh session check
    setReady(false);
    let cancelled = false;
    purgeLegacyAdminToken();
    void loadAdminSession().then((session) => {
      if (cancelled) return;
      if (!session.authenticated) {
        router.replace("/admin/login");
        return;
      }
      if (pathname.startsWith("/admin/access") && !session.user?.isSuperAdmin) {
        router.replace("/admin/profile");
        return;
      }
      const required = permissionForAdminPath(pathname);
      if (required && !canAccessAdminPage(required)) {
        const user = getAdminUser();
        if (user?.isSuperAdmin) setReady(true);
        else router.replace("/admin/profile");
        return;
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (pathname === "/admin/login") return <>{children}</>;

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-6">
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

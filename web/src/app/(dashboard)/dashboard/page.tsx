"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { PageLoader } from "@/components/ui/page-loader";
import { dashboardPathForRole } from "@/lib/client";

export default function DashboardIndexPage() {
  const user = useDashboardUser();
  const router = useRouter();

  useEffect(() => {
    router.replace(dashboardPathForRole(user.role));
  }, [router, user.role]);

  return <PageLoader label="Opening your dashboard..." className="min-h-[40vh]" />;
}

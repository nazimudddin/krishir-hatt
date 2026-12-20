"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { PageLoader } from "@/components/ui/page-loader";

function RegisterRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const next = new URLSearchParams(searchParams.toString());
    const requestedRole = (next.get("role") || "").toLowerCase();
    const legacyRole = next.get("accountType");
    const roleValue = requestedRole || legacyRole || "";

    if (["operator", "farmer"].includes(roleValue)) {
      next.set("role", "farmer");
    } else if (["user", "buyer"].includes(roleValue)) {
      next.set("role", "buyer");
    } else {
      next.delete("role");
    }
    next.delete("accountType");

    const query = next.toString();
    router.replace(`/sign-up${query ? `?${query}` : ""}`);
    // searchParams identity changes between renders; build from toString value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, searchParams.toString()]);

  return (
    <div className="grid min-h-screen place-items-center bg-ivory">
      <PageLoader label="Redirecting to registration..." />
    </div>
  );
}

export default function RegisterRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-ivory">
          <PageLoader label="Redirecting to registration..." />
        </div>
      }
    >
      <RegisterRedirect />
    </Suspense>
  );
}

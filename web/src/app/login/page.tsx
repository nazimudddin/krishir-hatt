"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { PageLoader } from "@/components/ui/page-loader";

function LoginRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    router.replace(`/sign-in${query ? `?${query}` : ""}`);
  }, [router, searchParams]);

  return (
    <div className="grid min-h-screen place-items-center bg-ivory">
      <PageLoader label="Redirecting to login..." />
    </div>
  );
}

export default function LoginRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-ivory">
          <PageLoader label="Redirecting to login..." />
        </div>
      }
    >
      <LoginRedirect />
    </Suspense>
  );
}

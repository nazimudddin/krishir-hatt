import { PageLoader } from "@/components/ui/page-loader";

export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory">
      <PageLoader label="Loading KrishiHaat..." />
    </div>
  );
}

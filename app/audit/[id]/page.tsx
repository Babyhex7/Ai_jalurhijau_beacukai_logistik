import { Suspense } from "react";
import { AuditDashboard } from "@/components/audit/AuditDashboard";

async function AuditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AuditDashboard id={id} />;
}

export default function AuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 py-10 text-[13.5px] text-[#66736E] sm:px-8">
          Loading audit workspace…
        </div>
      }
    >
      <AuditContent params={params} />
    </Suspense>
  );
}

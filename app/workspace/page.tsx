import { Suspense } from "react";
import { UploadWorkspace } from "@/components/documents/UploadWorkspace";

export default function WorkspacePage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-7 sm:px-8">
      <Suspense fallback={<div className="py-10 text-[13.5px] text-[#6D7F78]">Loading workspace…</div>}>
        <UploadWorkspace />
      </Suspense>
    </div>
  );
}

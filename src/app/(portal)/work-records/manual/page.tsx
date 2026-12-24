"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OutlineLink, RecordActions, RecordCard, RecordHeading, RecordLine, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function ManualUploadsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading manual uploads…</p>}>
      <ManualUploads />
    </Suspense>
  );
}

function ManualUploads() {
  const portal = usePortal();
  const params = useSearchParams();
  const [awaiting, setAwaiting] = useState(false);
  useEffect(() => { setAwaiting(params.get("upload") === "none"); }, [params]);
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Manual uploads" subtitle={`Contract staff · ${portal.workspaceName}`} />
      <RecordCard title="Upload schedule">
        <dl className="mt-2">
          <RecordLine label="Frequency" value="Weekly · Friday" />
          <RecordLine label="Earnings confirmed through" value={awaiting ? "No file confirmed" : "12 Nov 2026"} />
          <RecordLine label="Last confirmed upload" value={awaiting ? "No upload yet" : "13 Nov · 16:15 WAT"} />
          <RecordLine label="Next expected upload" value={awaiting ? "13 Nov 2026" : "20 Nov 2026"} />
          <RecordLine label="Accepted files" value="CSV or Excel · one row per employee and work date" />
        </dl>
        <RecordNote tone="blue">Employees see the confirmed-through date while they wait for the next upload.</RecordNote>
        <RecordActions>
          <OutlineLink href="/work-records">Work records</OutlineLink>
          <OutlineLink href="/work-records/manual/setup">Edit schedule</OutlineLink>
          <Link href="/work-records/upload" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-bold text-[#fffff4]">Upload records</Link>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

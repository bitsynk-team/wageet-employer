"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OutlineLink, RecordActions, RecordCard, RecordHeading, RecordIcon, RecordLine, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function PayrollSyncPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading payroll sync…</p>}>
      <PayrollSync />
    </Suspense>
  );
}

function PayrollSync() {
  const portal = usePortal();
  const params = useSearchParams();
  const [forceHealthy, setForceHealthy] = useState(false);
  useEffect(() => { setForceHealthy(params.get("held") === "0"); }, [params]);
  const held = forceHealthy ? 0 : portal.attention.filter((item) => item.source === "Payroll sync").length;
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Payroll sync" subtitle={`Hourly staff · ${portal.workspaceName}`} />
      <RecordCard title="Latest delivery">
        <dl className="mt-2">
          <RecordLine label="Connection" value="Payroll API · Connected" />
          <RecordLine label="Last successful delivery" value="13 Nov · 08:05 WAT" />
          <RecordLine label="Earnings confirmed through" value="12 Nov 2026" />
          <RecordLine label="Delivery result" value={held === 0 ? "All 10 rows reviewed" : "10 rows received · 8 posted · 2 held"} />
          <RecordLine label="Expected delivery" value="Daily · 08:00 WAT" />
        </dl>
        {held === 0 ? <RecordNote tone="green">All received rows have been reviewed.</RecordNote> : <RecordNote>Held records do not change the affected employee’s earnings until resolved.</RecordNote>}
        <RecordActions>
          <Link href="/work-records/sync/history" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm text-[#09090b]">
            <RecordIcon name="clock" />
            Delivery history
          </Link>
          <OutlineLink href="/work-records">Work records</OutlineLink>
          <OutlineLink href="/work-records/sync/connect">Edit schedule</OutlineLink>
          {held === 0 ? null : <Link href="/work-records/held" className="inline-flex h-9 items-center rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white">Review {held} held rows</Link>}
        </RecordActions>
      </RecordCard>
    </div>
  );
}

"use client";

import Link from "next/link";
import { OutlineLink, RecordActions, RecordCard, RecordHeading, RecordLine, RecordNote } from "@/components/portal/records-ui";

export default function OverdueDeliveryPage() {
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Payroll delivery overdue" subtitle="Hourly staff · Expected 14 Nov 2026 at 08:00 WAT" />
      <RecordCard title="Last confirmed delivery">
        <dl className="mt-2">
          <RecordLine label="Source" value="Payroll API" />
          <RecordLine label="Last received" value="13 Nov · 08:05 WAT" />
          <RecordLine label="Confirmed through" value="12 Nov 2026" />
          <RecordLine label="Issue" value="The stored credential was rejected." />
        </dl>
        <RecordNote>Employees retain their previously confirmed earnings. New work stays pending until the source is available.</RecordNote>
        <RecordActions>
          <OutlineLink href="/work-records">Work records</OutlineLink>
          <Link href="/work-records/sync/reconnect" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-bold text-[#fffff4]">Reconnect source</Link>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

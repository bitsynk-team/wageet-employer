"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RecordHeading, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

const rows = [
  { id: "emp020", who: "EMP020", reason: "No matching employee ID", date: "12 Nov 2026", action: "Match employee", href: "/work-records/attention/match" },
  { id: "tomi", who: "Tomi Adebayo · EMP002", reason: "Changed amount on an existing record", date: "12 Nov 2026", action: "Compare amounts", href: "/work-records/attention/conflict" },
];

export default function HeldRecordsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading held records…</p>}>
      <HeldRecords />
    </Suspense>
  );
}

function HeldRecords() {
  const portal = usePortal();
  const params = useSearchParams();
  const [cleared, setCleared] = useState(false);
  useEffect(() => { setCleared(params.get("cleared") === "1"); }, [params]);
  const open = cleared ? [] : rows.filter((row) => portal.attention.some((item) => item.id === row.id));
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Records needing attention" subtitle="Payroll API · Delivery received 13 Nov at 08:05 WAT" />
      <section className="mt-4 overflow-hidden rounded-[10px] border border-[#e3e7e5]">
        <div className="px-4 py-3">
          <h2 className="font-semibold text-[#09090b]">Held records</h2>
          {open.length === 0 ? null : <RecordNote>Approved records post automatically. Review the held items below.</RecordNote>}
        </div>
        {open.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-[#17803d]">All held records have been resolved.</p>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                  {["Employee or source ID", "Reason held", "Work date", "Action"].map((heading) => (
                    <th key={heading} className="px-4 py-2 font-medium">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {open.map((row) => (
                  <tr key={row.id} className="border-t border-[#f0f2f0]">
                    <td className="px-4 py-3 font-medium">{row.who}</td>
                    <td className="px-4 py-3">{row.reason}</td>
                    <td className="px-4 py-3">{row.date}</td>
                    <td className="px-4 py-3 text-right"><Link href={row.href} className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] px-3 text-sm font-medium text-[#09090b]">{row.action}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

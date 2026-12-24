"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { auditEvents } from "@/lib/audit-events";
import { usePortal } from "@/components/portal/store";

export default function AuditEventPage() {
  const params = useParams<{ id: string }>();
  const portal = usePortal();
  const event = auditEvents.find((item) => item.id === params.id);

  if (!event) {
    return (
      <div className="px-4 py-6 sm:px-7">
        <h1 className="text-[29px] font-semibold text-[#142e24]">Audit event</h1>
        <p className="mt-2 text-sm text-[#52665b]">This recorded change is no longer available.</p>
        <Link href="/settings/audit" className="mt-4 inline-flex text-sm font-medium text-[#1a6849]">Back to audit log</Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-7">
      <h1 className="text-[29px] font-semibold tracking-[-0.4px] text-[#142e24]">Audit event</h1>
      <p className="mt-1 text-[15px] text-[#52665b]">A read-only record of a change in {portal.workspaceName}.</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="rounded-[12px] border border-[#dce4dd] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#142e24]">Event details</h2>
          <div className="mt-3 h-px bg-[#e9ede8]" />
          <div className="mt-4 flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#e6f2e6]">
              <img src="/icons/settings/history.svg" alt="" className="size-4" />
            </span>
            <p className="text-base font-semibold text-[#142e24]">{event.action}</p>
          </div>
          <dl className="mt-4 divide-y divide-[#e9ede8] text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-[#52665b]">Administrator</dt><dd className="font-medium text-[#142e24]">{event.admin}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-[#52665b]">Resource</dt><dd className="font-medium text-[#142e24]">{event.id === "role-assignment" ? "Team access" : event.resource}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-[#52665b]">Recorded at</dt><dd className="font-medium text-[#142e24]">{event.recorded}</dd></div>
          </dl>
          <p className="mt-2 rounded-lg border border-[#dce4dd] px-3 py-3 text-sm text-[#142e24]">{event.summary}</p>
        </section>
        <aside className="rounded-[12px] border border-[#dce4dd] bg-white p-5">
          <h2 className="text-base font-semibold text-[#142e24]">Record status</h2>
          <p className="mt-3 inline-flex h-[25px] items-center gap-1.5 rounded-[7px] bg-[#e7f2e4] px-2 text-xs font-medium text-[#206a49]">
            <span className="size-1.5 rounded-[3px] bg-[#206a49]" />
            Recorded
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[#52665b]">Workspace</dt><dd className="font-medium text-[#142e24]">{portal.workspaceName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#52665b]">Time zone</dt><dd className="font-medium text-[#142e24]">Africa/Lagos</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

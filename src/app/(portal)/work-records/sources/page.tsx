"use client";

import Link from "next/link";
import { RecordHeading, RecordIcon } from "@/components/portal/records-ui";

const sources = [
  { href: "/work-records/salary", title: "Salary accrual", body: "Calculate fixed salary earnings automatically from salary and pay-cycle dates.", icon: "salary", tone: "bg-[#e1f4ef]" },
  { href: "/work-records/sync", title: "Payroll sync", body: "Import approved hours and earnings on a schedule from your payroll system.", icon: "sync", tone: "bg-[#eef3f8]" },
  { href: "/work-records/manual", title: "Manual uploads", body: "Submit a file covering several employees and work dates at once.", icon: "manual", tone: "bg-[#fff4e5]" },
];

export default function SourcesPage() {
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Earnings sources" subtitle="Choose a method for each group of employees. Each employee can have one active source." />
      <section className="mt-4 max-w-3xl rounded-[10px] border border-[#e3e7e5] bg-white p-4">
        <h2 className="px-2 text-sm font-semibold text-[#09090b]">Choose an earnings source</h2>
        <div className="mt-3 space-y-3">
          {sources.map((source) => (
            <Link key={source.href} href={source.href} className="flex items-center gap-3 rounded-xl border border-[#e3e7e5] px-3 py-3 hover:bg-[#f8f8f8]">
              <span className={`inline-flex size-10 items-center justify-center rounded-lg ${source.tone}`}>
                <RecordIcon name={source.icon} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#09090b]">{source.title}</span>
                <span className="block text-sm text-[#646a6b]">{source.body}</span>
              </span>
              <RecordIcon name="next" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

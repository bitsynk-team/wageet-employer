"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RecordHeading, RecordIcon } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

const sourceIcon: Record<string, { src: string; tone: string }> = {
  salary: { src: "salary", tone: "bg-[#e1f4ef]" },
  payroll: { src: "sync", tone: "bg-[#eef3f8]" },
  manual: { src: "manual", tone: "bg-[#fff4e5]" },
};

const sourceHref: Record<string, string> = {
  salary: "/work-records/salary",
  payroll: "/work-records/sync",
  manual: "/work-records/manual",
};

const attentionHref: Record<string, string> = {
  leave: "/work-records/attention/leave",
  emp020: "/work-records/attention/match",
  tomi: "/work-records/attention/conflict",
};

export default function WorkRecordsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading work records…</p>}>
      <Overview />
    </Suspense>
  );
}

function Overview() {
  const portal = usePortal();
  const params = useSearchParams();
  const [attentionEmpty, setAttentionEmpty] = useState(false);
  const [manualEmpty, setManualEmpty] = useState(false);
  const [sourcesEmpty, setSourcesEmpty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [posted, setPosted] = useState(false);
  const [overdue, setOverdue] = useState(false);

  useEffect(() => {
    setAttentionEmpty(params.get("attention") === "0" || params.get("saved") === "1" || params.get("sources") === "none");
    setManualEmpty(params.get("manual") === "none" || params.get("sources") === "salary");
    setSourcesEmpty(params.get("sources") === "none");
    setSaved(params.get("saved") === "1");
    setPosted(params.get("posted") === "amount");
    setOverdue(params.get("overdue") === "1");
  }, [params]);

  const attention = attentionEmpty ? [] : portal.attention;
  const sources = (sourcesEmpty ? [] : portal.sources).map((source) => {
    if (posted && source.id === "manual") return { ...source, confirmedThrough: "12 Nov 2026", summary: "2 confirmed · ₦15,000 posted" };
    if (overdue && source.id === "payroll") return { ...source, audience: "Hourly staff · Overdue" };
    if (source.id !== "manual" || !manualEmpty) return source;
    return { ...source, confirmedThrough: "No file confirmed", summary: "Waiting for first upload" };
  });
  const updates: Record<string, string> = {
    salary: "13 Nov · 00:05",
    payroll: "13 Nov · 08:05 WAT",
    manual: posted ? "13 Nov · 16:15 WAT" : manualEmpty ? "No upload yet" : "6 Nov · 16:10 WAT",
  };

  return (
    <div className="px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <RecordHeading title="Work records" subtitle={saved ? "Earnings correction saved." : posted ? "2 records posted. ₦15,000 added to confirmed earnings." : "See where earnings come from, how current they are and what needs your attention."} />
        <div className="flex flex-wrap gap-2">
          <Link href="/work-records/sources" className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#09090b]">
            <RecordIcon name="settings" />
            Manage sources
          </Link>
          <Link href="/work-records/all" className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#09090b]">
            <RecordIcon name="file" />
            View all records
          </Link>
        </div>
      </div>

      <h2 className="mt-5 text-base font-medium text-[#09090b]">Earnings sources</h2>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {sources.map((source) => (
          <article key={source.id} className={`rounded-[10px] border bg-white p-4 ${overdue && source.id === "payroll" ? "border-[#c98c31]" : "border-[#e3e7e5]"}`}>
            <Link href={sourceHref[source.id]} className="flex items-center gap-3">
              <span className={`inline-flex size-[33px] items-center justify-center rounded-[8px] ${sourceIcon[source.id]?.tone ?? "bg-[#f4f5ef]"}`}>
                <RecordIcon name={sourceIcon[source.id]?.src ?? "file"} className="size-[18px]" />
              </span>
              <span>
                <span className="block text-base font-medium text-[#09090b]">{source.name}</span>
                <span className="text-xs text-[#646a6b]">{source.audience}</span>
              </span>
            </Link>
            <p className="mt-4 text-xs text-[#646a6b]">Earnings confirmed through</p>
            <p className="text-[17px] font-medium text-[#09090b]">{source.confirmedThrough}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-[#646a6b]">{source.schedule}</p>
              {source.id === "manual" ? (
                <Link href="/work-records/upload" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#e3e7e5] px-3 text-sm font-medium text-[#09090b]">
                  <RecordIcon name="upload" />
                  Upload
                </Link>
              ) : (
                <Link href={sourceHref[source.id]} aria-label={`Open ${source.name}`}>
                  <RecordIcon name="next" className="size-3.5" />
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>

      {overdue ? (
        <section className="mt-4 rounded-[10px] border border-[#e3e7e5] bg-white p-4">
          <h2 className="text-base font-medium text-[#09090b]">Payroll delivery overdue</h2>
          <p className="mt-3 flex items-start gap-2 rounded-[7px] bg-[#fff4e5] px-3 py-2.5 text-sm text-[#855211]">
            <RecordIcon name="info" className="mt-0.5 size-4 shrink-0" />
            <span>14 Nov · The 08:00 WAT delivery is late. Approved earnings remain confirmed through 12 Nov.</span>
          </p>
          <div className="mt-4 flex justify-end">
            <Link href="/work-records/sync/overdue" className="inline-flex h-9 items-center rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white">Check delivery</Link>
          </div>
        </section>
      ) : null}

      <section className={`relative mt-4 overflow-hidden rounded-[10px] border border-[#e3e7e5] bg-white ${attention.length ? "pl-1" : ""}`}>
        {attention.length ? <span className="absolute top-3 left-0 h-[23px] w-[3px] rounded-r bg-[#c98c31]" /> : null}
        <div className="flex items-center gap-2 px-4 py-3">
          <h2 className="text-base font-medium text-[#09090b]">Needs attention</h2>
          {attention.length ? (
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-[4px] bg-[#fff4e5] px-2 text-[12px] font-medium text-[#855211]">
              <span className="size-[5px] rounded-[3px] bg-[#855211]" />
              {attention.length} open
            </span>
          ) : null}
        </div>
        {attention.length === 0 ? (
          <div className="px-4 pb-4">
            <p className="flex items-start gap-2 rounded-[7px] bg-[#e1f4ef] px-3 py-2.5 text-sm text-[#236355]">
              <RecordIcon name="check" className="mt-0.5 size-4 shrink-0" />
              <span>All caught up. There are no records waiting for review.</span>
            </p>
          </div>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead>
                <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                  {["Employee or source", "What needs attention", "Source", "Action"].map((heading) => (
                    <th key={heading} className="px-4 py-2 font-normal">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attention.map((item) => (
                  <tr key={item.id} className="border-t border-dashed border-[#ececed]">
                    <td className="px-4 py-3 font-medium text-[#09090b]">{item.who}</td>
                    <td className="px-4 py-3 text-[#646a6b]">{item.issue}</td>
                    <td className="px-4 py-3 text-[#646a6b]">{item.source}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={attentionHref[item.id] ?? "/work-records/all"} className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] px-3 text-sm font-medium text-[#09090b]">{item.action}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-4 mb-4 overflow-hidden rounded-[10px] border border-[#e3e7e5] bg-white">
        <h2 className="px-4 py-3 text-base font-medium text-[#09090b]">Latest source activity</h2>
        <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead>
              <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Source", "Last update (WAT)", "Result", "Next action"].map((heading) => (
                  <th key={heading} className="px-4 py-2 font-normal">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id} className="border-t border-dashed border-[#ececed]">
                  <td className="px-4 py-3 font-medium text-[#09090b]">{source.name}</td>
                  <td className="px-4 py-3 text-[#646a6b]">{updates[source.id]}</td>
                  <td className="px-4 py-3 text-[#646a6b]">{source.id === "payroll" && attentionEmpty ? "All rows reviewed" : source.summary}</td>
                  <td className="px-4 py-3">
                    <Link href={sourceHref[source.id]} className="inline-flex items-center gap-1 text-[#646a6b]">{source.action} →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

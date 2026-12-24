"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RecordBanner, RecordHeading, RecordIcon } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

const sourceIcon: Record<string, { src: string; tone: string }> = {
  salary: { src: "salary", tone: "bg-[#e7f6ee]" },
  payroll: { src: "sync", tone: "bg-[#eef4ff]" },
  manual: { src: "manual", tone: "bg-[#fff4e8]" },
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
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading work records…</p>}>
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

  useEffect(() => {
    setAttentionEmpty(params.get("attention") === "0" || params.get("saved") === "1" || params.get("sources") === "none");
    setManualEmpty(params.get("manual") === "none" || params.get("sources") === "salary");
    setSourcesEmpty(params.get("sources") === "none");
    setSaved(params.get("saved") === "1");
    setPosted(params.get("posted") === "amount");
  }, [params]);

  const attention = attentionEmpty ? [] : portal.attention;
  const sources = (sourcesEmpty ? [] : portal.sources).map((source) => {
    if (posted && source.id === "manual") return { ...source, confirmedThrough: "12 Nov 2026", summary: "2 confirmed · ₦15,000 posted" };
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
          <Link href="/work-records/sources" className="inline-flex h-9 items-center gap-2 rounded-[7px] border border-[#dfe5dd] px-3 text-sm font-medium text-[#1a6849]">
            <RecordIcon name="settings" />
            Manage sources
          </Link>
          <Link href="/work-records/all" className="inline-flex h-9 items-center gap-2 rounded-[7px] border border-[#dfe5dd] px-3 text-sm font-medium text-[#162e25]">
            <RecordIcon name="file" />
            View all records
          </Link>
        </div>
      </div>

      <h2 className="mt-5 text-base font-semibold text-[#162e25]">Earnings sources</h2>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {sources.map((source) => (
          <article key={source.id} className="rounded-2xl border border-[#e4e4e7] p-4">
            <Link href={sourceHref[source.id]} className="flex items-center gap-3">
              <span className={`inline-flex size-9 items-center justify-center rounded-xl ${sourceIcon[source.id]?.tone ?? "bg-[#f4f5ef]"}`}>
                <RecordIcon name={sourceIcon[source.id]?.src ?? "file"} className="size-[18px]" />
              </span>
              <span>
                <span className="block font-semibold text-[#162e25]">{source.name}</span>
                <span className="text-xs text-[#71717a]">{source.audience}</span>
              </span>
            </Link>
            <p className="mt-4 text-xs text-[#71717a]">Earnings confirmed through</p>
            <p className="text-[17px] font-semibold text-[#162e25]">{source.confirmedThrough}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-[#4e6358]">{source.schedule}</p>
              {source.id === "manual" ? (
                <Link href="/work-records/upload" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium text-[#1a6849]">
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

      <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7] border-l-4 border-l-[#f4a24b]">
        <div className="flex items-center gap-2 px-4 py-3">
          <h2 className="font-semibold text-[#162e25]">Needs attention</h2>
          <span className="rounded-full bg-[#fbf1e0] px-2 py-0.5 text-xs font-medium text-[#b54708]">{attention.length} open</span>
        </div>
        {attention.length === 0 ? (
          <div className="px-4 pb-4">
            <RecordBanner tone="green">All caught up. There are no records waiting for review.</RecordBanner>
          </div>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
                  {["Employee or source", "What needs attention", "Source", "Action"].map((heading) => (
                    <th key={heading} className="px-4 py-2 font-medium">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attention.map((item) => (
                  <tr key={item.id} className="border-t border-dashed border-[#ececed]">
                    <td className="px-4 py-3 font-medium text-[#162e25]">{item.who}</td>
                    <td className="px-4 py-3 text-[#3f3f46]">{item.issue}</td>
                    <td className="px-4 py-3">{item.source}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={attentionHref[item.id] ?? "/work-records/all"} className="inline-flex h-9 items-center rounded-lg border border-[#e4e4e7] px-3 text-sm">{item.action}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-4 mb-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
        <h2 className="px-4 py-3 font-semibold text-[#162e25]">Latest source activity</h2>
        <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
                {["Source", "Last update (WAT)", "Result", "Next action"].map((heading) => (
                  <th key={heading} className="px-4 py-2 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id} className="border-t border-dashed border-[#ececed]">
                  <td className="px-4 py-3 font-medium text-[#162e25]">{source.name}</td>
                  <td className="px-4 py-3">{updates[source.id]}</td>
                  <td className="px-4 py-3">{source.id === "payroll" && attentionEmpty ? "All rows reviewed" : source.summary}</td>
                  <td className="px-4 py-3">
                    <Link href={sourceHref[source.id]} className="inline-flex items-center gap-1 font-medium text-[#1a6849]">{source.action} →</Link>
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

"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePortal } from "@/components/portal/store";

const alerts = [
  { title: "Wageet replied to your support request", body: "WGT-1040 · Funding transfer missing", time: "15 Nov · 10:04 WAT", icon: "/icons/notices/chat.svg", tone: "bg-[#fff1e8]", unread: true, href: "/help" },
  { title: "Wageet resolved your support request", body: "WGT-1039 · Employee invitation email", time: "13 Nov · 15:06 WAT", icon: "/icons/notices/check.svg", tone: "bg-[#e7f6ee]", unread: false, href: "/help" },
  { title: "A withdrawal failed", body: "Review the transaction to see the bank’s response.", time: "", icon: "/icons/notices/wallet.svg", tone: "bg-[#fdecec]", unread: true, href: "/transactions/wgt-009128" },
  { title: "Two work records need review", body: "Resolve the held records before the employee earnings are updated.", time: "", icon: "/icons/notices/records.svg", tone: "bg-[#fbf1e0]", unread: true, href: "/work-records" },
];

export default function NotificationCentrePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading notifications…</p>}>
      <NotificationScreen />
    </Suspense>
  );
}

function NotificationScreen() {
  const params = useSearchParams();
  return <NotificationView key={params.toString()} />;
}

function NotificationView() {
  const portal = usePortal();
  const params = useSearchParams();
  const empty = params.get("empty") === "1";
  const [read, setRead] = useState(params.get("read") === "1");
  const [draft, setDraft] = useState(params.get("draft") === "1");

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold text-[#0f2a1f]">Notification centre</h1>
          <p className="mt-1 text-sm text-[#526459]">Review workplace alerts and updates sent to employees.</p>
        </div>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#f4f5ef] px-3 text-xs font-medium text-[#162e25]">
          <img src="/icons/notices/org.svg" alt="" className="size-3.5" />
          {portal.workspaceName}
        </span>
      </div>

      <section className="mt-5 rounded-2xl border border-[#e7ece6] bg-[#f6f7f4] p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-[#0f2a1f]">Workplace alerts</h2>
          {empty ? null : (
            <button type="button" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#17803d]" onClick={() => { setRead(true); portal.markNoticesRead(); }}>
              <img src="/icons/notices/mark.svg" alt="" className="size-4" />
              Mark all as read
            </button>
          )}
        </div>
        {empty ? (
          <div className="mt-3 rounded-xl bg-white px-4 py-5">
            <p className="text-sm font-medium text-[#0f2a1f]">No workplace alerts yet</p>
            <p className="mt-1 text-sm text-[#526459]">Payroll, funding and employee setup alerts will appear here as your workspace becomes active.</p>
          </div>
        ) : (
          <ul className="mt-3 overflow-hidden rounded-xl bg-white">
            {alerts.map((alert) => (
              <li key={alert.title} className="border-b border-[#f3f3f1] last:border-b-0">
                <Link href={alert.href} className="flex items-center gap-3 px-3 py-3">
                  <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg ${alert.tone}`}>
                    <img src={alert.icon} alt="" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#0f2a1f]">{alert.title}</span>
                    <span className="block text-xs text-[#526459]">{alert.body}</span>
                  </span>
                  {alert.time ? <span className="hidden text-xs text-[#71717a] sm:inline">{alert.time}</span> : null}
                  {!read && alert.unread ? <span className="size-2 rounded-full bg-[#d95125]" /> : null}
                  <img src="/icons/notices/chev.svg" alt="" className="size-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {empty ? null : (
        <section className="mt-4 rounded-2xl border border-[#e7ece6] bg-[#f6f7f4] p-4">
          <h2 className="font-semibold text-[#0f2a1f]">Employee updates</h2>
          <p className="mt-1 text-sm text-[#526459]">Send a workplace message to employees linked to {portal.workspaceName}.</p>
          <div className="mt-3 rounded-xl bg-white px-3 py-3">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#e7f6ee]">
                <img src="/icons/notices/msg.svg" alt="" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#0f2a1f]">October payroll update</p>
                <p className="text-xs text-[#526459]">Published to the employee app · 28 Oct 2026</p>
              </div>
            </div>
            {draft ? (
              <form className="mt-3" onSubmit={(event) => { event.preventDefault(); portal.notify("Update published to the employee app."); setDraft(false); }}>
                <textarea className="h-24 w-full rounded-lg border border-[#dce4de] px-3 py-2 text-sm outline-none" placeholder="Write a message for employees" required />
                <div className="mt-2 flex justify-end">
                  <button type="submit" className="h-9 rounded-lg bg-[#0f2a1f] px-3 text-xs font-bold text-[#fffff4]">Publish update</button>
                </div>
              </form>
            ) : (
              <div className="mt-3 flex justify-end">
                <button type="button" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0f2a1f] px-3 text-xs font-bold text-[#fffff4]" onClick={() => setDraft(true)}>
                  <img src="/icons/notices/write.svg" alt="" className="size-3.5" />
                  Write an update
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

"use client";

import { Suspense, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { DarkButton, InfoBanner, IntChip, IntIcon, LineButton, Panel, Rows, SideFacts, heldReviewCount } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function DeliveryDetailPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading delivery…</p>}>
      <DeliveryDetail />
    </Suspense>
  );
}

function DeliveryDetail() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const portal = usePortal();
  const delivery = portal.deliveries.find((item) => item.id === params.id);
  const heldParam = search.get("held");
  const reviewedParam = search.get("reviewed") === "1";

  useEffect(() => {
    if (params.id !== "d1") return;
    if (reviewedParam) portal.applyUiReview({ heldReview: 0 });
    else if (heldParam === "1") portal.applyUiReview({ heldReview: 1 });
    else if (heldParam === "2") portal.applyUiReview({ heldReview: 2 });
  }, [heldParam, params.id, reviewedParam]);

  if (!delivery) {
    return (
      <div className="px-4 py-5 sm:px-6">
        <h1 className="text-[24px] font-semibold text-[#09090b]">Delivery</h1>
        <p className="mt-1 text-sm text-[#646a6b]">That delivery is not in this workspace.</p>
        <div className="mt-4"><LineButton href="/integrations/deliveries">Delivery history</LineButton></div>
      </div>
    );
  }

  if (delivery.kind === "recovered") {
    return (
      <div className="px-4 py-5 sm:px-6">
        <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Delivery recovered</h1>
        <p className="mt-1 text-sm text-[#646a6b]">The source accepted the new token and returned the missed records.</p>
        <Panel className="mt-5 max-w-3xl">
          <h2 className="text-base font-medium text-[#09090b]">Retry result</h2>
          <div className="mt-2"><IntChip label="Completed" tone="green" /></div>
          <Rows
            rows={[
              ["Delivery", "WG-API-1211"],
              ["Retry result", "9 records received · 9 posted"],
              ["Original attempt", "Failed · 12 Nov at 08:00 WAT"],
            ]}
          />
          <div className="mt-4 flex justify-end gap-2">
            <LineButton href="/work-records">View work records</LineButton>
            <DarkButton href="/integrations">All integrations</DarkButton>
          </div>
        </Panel>
      </div>
    );
  }

  if (delivery.kind === "file") {
    return (
      <Frame
        title="Spreadsheet delivery"
        subtitle="12 November 2026 · 14:20 WAT"
        status="Completed"
        icon="sheet"
        rows={[
          ["File", "work-records-12-nov.xlsx"],
          ["Source", "Spreadsheet upload"],
          ["Received", "18 records"],
          ["Posted to earnings", "18 records"],
          ["Held for review", "0 records"],
        ]}
        side={[
          ["Workspace", portal.workspaceName],
          ["Reference", "WG-UP-1211"],
          ["Delivery method", "On demand"],
        ]}
        primary={{ href: "/work-records", label: "View work records", arrow: true }}
      />
    );
  }

  if (delivery.kind === "failed") {
    return (
      <Frame
        title="Failed payroll delivery"
        subtitle="12 November 2026 · Scheduled for 08:00 WAT"
        status="Failed"
        icon="api"
        alert="The payroll system rejected the access token. Update the credential and retry this delivery."
        alertTone="error"
        heading="Source authentication failed"
        rows={[
          ["Source", "Payroll API"],
          ["Records received", "0 records"],
          ["Confirmed earnings", "Previous records are retained"],
        ]}
        side={[
          ["Workspace", portal.workspaceName],
          ["Reference", "WG-API-1211"],
          ["Work date", "11 November 2026"],
        ]}
        primary={{ href: `/integrations/deliveries/${delivery.id}/retry`, label: "Update token and retry", icon: "sync" }}
      />
    );
  }

  const held = heldReviewCount(portal.attention);
  if (held <= 0) {
    return (
      <Frame
        title="Payroll API delivery"
        subtitle="13 November 2026 · 08:05 WAT"
        status="Completed"
        icon="api"
        rows={[
          ["Source", "Payroll API · Hourly staff"],
          ["Work date", "12 November 2026"],
          ["Received", "10 records"],
          ["Processing result", "All 10 rows reviewed"],
        ]}
        side={[
          ["Workspace", portal.workspaceName],
          ["Reference", "WG-API-1311"],
          ["Expected arrival", "13 Nov · 08:00 WAT"],
        ]}
        primary={{ href: "/work-records", label: "View work records", arrow: true }}
      />
    );
  }

  return (
    <Frame
      title="Payroll API delivery"
      subtitle="13 November 2026 · 08:05 WAT"
      status="Needs review"
      icon="api"
      alert={held === 1 ? "Review the held records before posting the affected earnings." : "Review the held records before posting the affected earnings."}
      heading="Delivery summary"
      rows={[
        ["Source", "Payroll API · Hourly staff"],
        ["Work date", "12 November 2026"],
        ["Received", "10 records"],
        ["Processing result", held === 1 ? "1 of 10 rows still held" : "10 rows received · 8 posted · 2 held"],
      ]}
      side={[
        ["Workspace", portal.workspaceName],
        ["Reference", "WG-API-1311"],
        ["Expected arrival", "13 Nov · 08:00 WAT"],
      ]}
      primary={{ href: "/work-records/held", label: held === 1 ? "Review 1 held row" : "Review 2 held rows", arrow: true }}
    />
  );
}

function Frame({
  title,
  subtitle,
  status,
  heading = "Delivery summary",
  alert,
  alertTone = "warn",
  rows,
  side,
  primary,
  icon,
}: {
  title: string;
  subtitle: string;
  status: string;
  heading?: string;
  alert?: string;
  alertTone?: "warn" | "error";
  rows: [string, string][];
  side: [string, string][];
  primary: { href: string; label: string; icon?: string; arrow?: boolean };
  icon: string;
}) {
  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">{title}</h1>
          <p className="mt-1 text-sm text-[#646a6b]">{subtitle}</p>
        </div>
        <LineButton href="/integrations/deliveries">
          <IntIcon name="back" />
          Delivery history
        </LineButton>
      </div>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">{heading}</h2>
          <div className="mt-2"><IntChip label={status} tone={status === "Failed" ? "red" : status === "Needs review" ? "amber" : "green"} /></div>
          {alert ? <div className="mt-3"><InfoBanner tone={alertTone}>{alert}</InfoBanner></div> : null}
          <Rows rows={rows} />
          <div className="mt-4 flex justify-end gap-2">
            <LineButton href="/integrations">All integrations</LineButton>
            <DarkButton href={primary.href}>
              {primary.icon ? <IntIcon name={primary.icon} /> : null}
              {primary.arrow ? <IntIcon name="arrow-white" /> : null}
              {primary.label}
            </DarkButton>
          </div>
        </Panel>
        <SideFacts icon={icon} title="Delivery details" rows={side} tile={icon === "sheet" ? "bg-[#fff4e5]" : "bg-[#e1f4ef]"} />
      </div>
    </div>
  );
}

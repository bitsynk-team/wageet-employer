"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { IntChip, IntIcon, LineButton, heldReviewCount, historyRows } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function DeliveryHistoryPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading delivery history…</p>}>
      <DeliveryHistory />
    </Suspense>
  );
}

function DeliveryHistory() {
  const portal = usePortal();
  const params = useSearchParams();
  const review = params.get("review");
  useEffect(() => {
    if (review === "partial") portal.applyUiReview({ heldReview: 1 });
    else if (review === "reviewed" || review === "completed") portal.applyUiReview({ heldReview: 0 });
    else if (review === "open") portal.applyUiReview({ heldReview: 2 });
  }, [review]);
  const rows = historyRows(portal.deliveries, params.get("recovered") === "1" || review === "completed", heldReviewCount(portal.attention));
  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Delivery history</h1>
          <p className="mt-1 text-sm text-[#646a6b]">Review source activity across {portal.workspaceName}. All times are in WAT.</p>
        </div>
        <LineButton href="/integrations">
          <IntIcon name="back" />
          All integrations
        </LineButton>
      </div>
      <section className="mt-5 rounded-[10px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-medium text-[#09090b]">Recent deliveries</h2>
        <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Source", "Expected / received", "Records", "Result", "Action"].map((heading) => (
                  <th key={heading} className="px-2.5 py-2 font-normal first:rounded-l-[7px] last:rounded-r-[7px]">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((delivery) => (
                <tr key={delivery.id} className="border-b border-dashed border-[#e3e7e5]">
                  <td className="px-2.5 py-4 text-[13px] font-medium text-[#09090b]">{delivery.source}</td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">{delivery.window}</td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">{delivery.records}</td>
                  <td className="px-2.5 py-4">
                    <IntChip
                      label={delivery.kind === "recovered" ? "Recovered" : delivery.status}
                      tone={delivery.kind === "recovered" || delivery.status === "Completed" ? "green" : delivery.status === "Failed" ? "red" : "amber"}
                    />
                  </td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">
                    <Link href={`/integrations/deliveries/${delivery.id === "d3" && delivery.kind === "recovered" ? "d4" : delivery.id}`} className="hover:text-[#09090b]">
                      {delivery.status === "Failed" ? "View issue →" : "View delivery →"}
                    </Link>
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

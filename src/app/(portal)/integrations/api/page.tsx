"use client";

import { DarkButton, IntChip, IntIcon, LineButton, Panel, Rows, SideFacts, heldReviewCount } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function PayrollApiPage() {
  const portal = usePortal();
  const source = portal.integrations.find((item) => item.id === "api");
  const latest = portal.deliveries.find((item) => item.kind === "review") ?? portal.deliveries.find((item) => item.source === "Payroll API");
  const held = heldReviewCount(portal.attention);
  if (!source || source.state !== "Connected") {
    return (
      <div className="px-4 py-5 sm:px-6">
        <h1 className="text-[24px] font-semibold text-[#09090b]">Payroll API</h1>
        <p className="mt-1 text-sm text-[#646a6b]">This source is not connected.</p>
        <div className="mt-4"><DarkButton href="/integrations/api/configure">Connect</DarkButton></div>
      </div>
    );
  }
  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Payroll API</h1>
          <p className="mt-1 text-sm text-[#646a6b]">Manage access, deliveries and the expected arrival time.</p>
        </div>
        <LineButton href="/integrations">
          <IntIcon name="back" />
          All integrations
        </LineButton>
      </div>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">Connection overview</h2>
          <div className="mt-2"><IntChip label="Connected" tone="green" /></div>
          <Rows
            rows={[
              ["Source", source.name],
              ["Employee group", source.group],
              ["Method", source.method],
              ["Location", source.location],
              ["Expected delivery", source.schedule],
            ]}
          />
          <h2 className="mt-4 text-base font-medium text-[#09090b]">Delivery activity</h2>
          <Rows
            rows={
              latest
                ? [
                    ["Latest delivery", "13 Nov 2026 · 08:05 WAT"],
                    ["Result", held <= 0 ? "All 10 rows reviewed" : held === 1 ? "1 of 10 rows still held" : "10 rows received · 8 posted · 2 held"],
                  ]
                : [["Latest delivery", "Waiting for the first delivery."]]
            }
          />
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <LineButton href="/integrations/api/disconnect">Disconnect</LineButton>
            <LineButton href="/integrations/api/configure">
              <IntIcon name="sliders" />
              Edit connection
            </LineButton>
            <LineButton href="/integrations/api/keys">
              <IntIcon name="key" />
              API keys & webhooks
            </LineButton>
            <DarkButton href={latest ? `/integrations/deliveries/${latest.id}` : "/integrations/deliveries"}>
              <IntIcon name="history" />
              View latest delivery
            </DarkButton>
          </div>
        </Panel>
        <SideFacts
          icon="api"
          title="Record handling"
          rows={[
            ["Workspace", portal.workspaceName],
            ["Timezone", "Africa/Lagos · WAT"],
            ["Duplicates", "Previously received records are checked before posting"],
          ]}
        />
      </div>
    </div>
  );
}

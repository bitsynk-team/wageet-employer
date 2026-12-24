"use client";

import { DarkButton, InfoBanner, IntChip, IntIcon, LineButton, Panel, Rows, SideFacts } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function SecureTransferPage() {
  const portal = usePortal();
  const source = portal.integrations.find((item) => item.id === "sftp");
  if (!source || source.state !== "Connected") {
    return (
      <div className="px-4 py-5 sm:px-6">
        <h1 className="text-[24px] font-semibold text-[#09090b]">Secure file transfer</h1>
        <p className="mt-1 text-sm text-[#646a6b]">This source is not connected.</p>
        <div className="mt-4"><DarkButton href="/integrations/sftp/configure">Connect</DarkButton></div>
      </div>
    );
  }
  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Secure file transfer</h1>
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
              ["Location", source.location.replace(" /", " /")],
              ["Expected delivery", source.schedule],
            ]}
          />
          <h2 className="mt-4 text-base font-medium text-[#09090b]">Delivery activity</h2>
          <div className="mt-3">
            <InfoBanner>Waiting for the first scheduled file. Its result will appear in delivery history.</InfoBanner>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <LineButton href="/integrations/sftp/disconnect">Disconnect</LineButton>
            <LineButton href="/integrations/sftp/configure">
              <IntIcon name="sliders" />
              Edit connection
            </LineButton>
            <DarkButton href="/integrations/deliveries">
              <IntIcon name="history" />
              Delivery history
            </DarkButton>
          </div>
        </Panel>
        <SideFacts
          icon="sftp"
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

"use client";

import { useRouter } from "next/navigation";
import { DarkButton, InfoBanner, LineButton, Panel, Rows } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function DisconnectApiPage() {
  const portal = usePortal();
  const router = useRouter();
  const source = portal.integrations.find((item) => item.id === "api");
  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Disconnect payroll API?</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Review what will change for this workspace.</p>
      <Panel className="mt-5 max-w-3xl">
        <h2 className="text-base font-medium text-[#09090b]">Stop scheduled deliveries</h2>
        <div className="mt-3">
          <InfoBanner tone="warn">Future deliveries from this source will stop. Previously confirmed earnings and delivery history are kept.</InfoBanner>
        </div>
        <Rows rows={[["Source", "Payroll API"], ["Affected employees", source?.group ?? "Hourly staff"]]} />
        <div className="mt-4 flex justify-end gap-2">
          <LineButton href="/integrations/api">Keep connected</LineButton>
          <DarkButton
            onClick={() => {
              portal.disconnectSource("api");
              router.push("/integrations");
            }}
          >
            Disconnect source
          </DarkButton>
        </div>
      </Panel>
    </div>
  );
}

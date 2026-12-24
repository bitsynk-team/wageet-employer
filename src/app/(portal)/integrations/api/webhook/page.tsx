"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DarkButton, IntField, IntIcon, LineButton, Panel, intInputClass } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

const events = [
  { key: "snapshot" as const, title: "Snapshot frozen", body: "When a payroll snapshot becomes final." },
  { key: "export" as const, title: "Export completed", body: "When a payroll export is recorded." },
];

export default function WebhookPage() {
  const portal = usePortal();
  const router = useRouter();
  const [endpoint, setEndpoint] = useState(portal.webhookEndpoint);
  const [snapshot, setSnapshot] = useState(portal.webhookEvents.snapshot);
  const [exported, setExported] = useState(portal.webhookEvents.export);
  const [error, setError] = useState("");
  const flags = { snapshot, export: exported };

  function save() {
    const result = portal.saveWebhook({ endpoint, snapshot, export: exported });
    if (result) {
      setError(result);
      return;
    }
    router.push("/integrations/api/keys");
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Configure webhook</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Choose the HTTPS endpoint and payroll events your integration receives.</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">Delivery settings</h2>
          <div className="mt-4">
            <IntField label="HTTPS endpoint">
              <input className={intInputClass} value={endpoint} onChange={(event) => setEndpoint(event.target.value)} />
            </IntField>
            {error ? <p className="mt-1 text-xs text-[#b42318]">{error}</p> : null}
          </div>
          <p className="mt-4 text-sm font-medium text-[#09090b]">Subscribed events</p>
          <div className="mt-2 space-y-3">
            {events.map((event) => (
              <label key={event.key} className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={flags[event.key]}
                  className={`mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded ${flags[event.key] ? "bg-[#0f2a1f]" : "border border-[#e3e7e5] bg-white"}`}
                  onClick={() => (event.key === "snapshot" ? setSnapshot((current) => !current) : setExported((current) => !current))}
                >
                  {flags[event.key] ? <IntIcon name="check-white" className="size-3" /> : null}
                </button>
                <span>
                  <span className="block text-sm font-medium text-[#09090b]">{event.title}</span>
                  <span className="block text-sm text-[#646a6b]">{event.body}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <LineButton href="/integrations/api/keys">Cancel</LineButton>
            <DarkButton onClick={save}>
              <IntIcon name="check-white" />
              Save webhook
            </DarkButton>
          </div>
        </Panel>
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">Request signing</h2>
          <span className="mt-3 inline-flex size-[34px] items-center justify-center rounded-[10px] bg-[#e1f4ef]">
            <IntIcon name="shield" className="size-[18px]" />
          </span>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <p className="text-[#646a6b]">Signing secret</p>
            <p className="font-mono text-[#09090b]">••••••••h93V</p>
          </div>
          <p className="mt-3 text-sm text-[#646a6b]">Use the signing secret at your endpoint to verify Wageet’s delivery signature.</p>
        </Panel>
      </div>
    </div>
  );
}

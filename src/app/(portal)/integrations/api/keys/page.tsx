"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DarkButton, IntChip, IntDialog, IntIcon, LineButton, Panel, Rows } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function ApiKeysPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading API keys…</p>}>
      <ApiKeys />
    </Suspense>
  );
}

function ApiKeys() {
  const portal = usePortal();
  const params = useSearchParams();
  const [rotateOpen, setRotateOpen] = useState(false);
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const events = [portal.webhookEvents.snapshot ? "Snapshot frozen" : "", portal.webhookEvents.export ? "Export completed" : ""].filter(Boolean).join(" · ");

  useEffect(() => {
    setRotateOpen(params.get("rotate") === "1");
  }, [params]);

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">API keys & webhooks</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Manage the credentials and payroll events for the {portal.workspaceName} integration.</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <Panel>
            <h2 className="text-base font-medium text-[#09090b]">Payroll API key</h2>
            <p className="mt-1 text-sm text-[#646a6b]">Use this credential to authenticate your payroll connector.</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-center gap-2 rounded-lg bg-[#f6f7f7] px-3 py-2 font-mono text-sm text-[#09090b]">
                <IntIcon name="key" />
                {portal.apiKey}
              </p>
              <LineButton onClick={() => setRotateOpen(true)}>
                <IntIcon name="key" />
                Rotate key
              </LineButton>
            </div>
            {freshKey ? (
              <div className="mt-3 rounded-lg border border-[#e3e7e5] bg-[#f8f8f8] px-3 py-3">
                <p className="text-xs text-[#646a6b]">New key · shown once</p>
                <p className="mt-1 font-mono text-sm text-[#0f2a1f]">{hidden ? "••••••••••••••••" : freshKey}</p>
                <p className="mt-2 text-xs text-[#646a6b]">Save this key in your connector before closing this message.</p>
                <div className="mt-3 flex gap-2">
                  <LineButton onClick={() => { void navigator.clipboard?.writeText(freshKey); portal.notify("Key copied."); }}>Copy key</LineButton>
                  <LineButton onClick={() => setHidden((current) => !current)}>{hidden ? "Show key" : "Hide key"}</LineButton>
                </div>
              </div>
            ) : null}
          </Panel>
          <Panel>
            <h2 className="text-base font-medium text-[#09090b]">Webhook endpoint</h2>
            <Rows rows={[["HTTPS endpoint", portal.webhookEndpoint], ["Subscribed events", events || "None"]]} />
            <div className="mt-4 flex justify-end">
              <DarkButton href="/integrations/api/webhook">
                <IntIcon name="sliders" />
                Configure webhook
              </DarkButton>
            </div>
          </Panel>
        </div>
        <aside className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
          <h2 className="text-base font-medium text-[#09090b]">Connection scope</h2>
          <span className="mt-4 inline-flex size-[34px] items-center justify-center rounded-[10px] bg-[#e1f4ef]">
            <IntIcon name="shield" className="size-[18px]" />
          </span>
          <p className="mt-3 text-sm text-[#646a6b]">These credentials apply to {portal.workspaceName}. Rotating the key stops the previous key from authenticating.</p>
          <div className="mt-4">
            <IntChip label="Signed webhook" tone="green" />
          </div>
          <p className="mt-2 text-sm text-[#646a6b]">Webhook deliveries are signed so the receiving system can confirm they came from Wageet.</p>
        </aside>
      </div>
      <IntDialog open={rotateOpen} title="Rotate the payroll API key?" description="The current key will stop working immediately. Update your payroll connector with the replacement to keep it connected." onClose={() => setRotateOpen(false)} icon="key" width={494}>
        <Rows rows={[["Workspace", portal.workspaceName], ["Affected integration", "Payroll connector"]]} />
        <div className="mt-4 flex justify-end gap-2">
          <LineButton onClick={() => setRotateOpen(false)}>Cancel</LineButton>
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#a44035] px-[15px] text-sm font-medium text-white"
            onClick={() => {
              setFreshKey(portal.rotateApiKey());
              setHidden(false);
              setRotateOpen(false);
            }}
          >
            <IntIcon name="key" className="size-4 brightness-0 invert" />
            Rotate key
          </button>
        </div>
      </IntDialog>
    </div>
  );
}

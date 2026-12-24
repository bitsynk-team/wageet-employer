"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CredentialField, DarkButton, InfoBanner, IntDialog, IntField, IntIcon, LineButton, Panel, Rows, intInputClass } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function RetryDeliveryPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading retry…</p>}>
      <RetryDelivery />
    </Suspense>
  );
}

function RetryDelivery() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const portal = usePortal();
  const [token, setToken] = useState("•••• •••• •••• 6842");
  const [draft, setDraft] = useState("•••• •••• •••• 6842");
  const [tokenOpen, setTokenOpen] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setTokenOpen(search.get("token") === "1");
    setRejected(search.get("error") === "1");
  }, [search]);

  function retry() {
    const result = portal.retryDelivery(token);
    if (result === "rejected") {
      setRejected(true);
      return;
    }
    if (result) {
      setError(result);
      return;
    }
    router.push("/integrations/deliveries/d4");
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Retry payroll delivery</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Use a current payroll token to retry the missed delivery.</p>
      <Panel className="mt-5 max-w-3xl">
        <h2 className="text-base font-medium text-[#09090b]">Payroll API credentials</h2>
        <div className="mt-4">
          <CredentialField label="New access token" value={token} onChange={setToken} onOpen={() => setTokenOpen(true)} />
          {error ? <p className="mt-1 text-xs text-[#b42318]">{error}</p> : null}
        </div>
        <Rows
          rows={[
            ["Retry delivery", "12 Nov 2026 · 08:00 WAT"],
            ["Endpoint", "https://payroll.example/approved"],
          ]}
        />
        <div className="mt-3">
          <InfoBanner>Wageet checks employee IDs and work dates to prevent duplicate earnings.</InfoBanner>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <LineButton href={`/integrations/deliveries/${params.id}`}>Cancel</LineButton>
          <DarkButton onClick={retry}>
            <IntIcon name="sync" />
            Test and retry
          </DarkButton>
        </div>
      </Panel>
      <IntDialog open={tokenOpen} title="Update access token" description="Use a read-only token from your payroll system." onClose={() => setTokenOpen(false)}>
        <IntField label="New access token"><input className={intInputClass} value={draft} onChange={(event) => setDraft(event.target.value)} /></IntField>
        <div className="mt-3"><InfoBanner>The credential will be tested before the connection is saved.</InfoBanner></div>
        <button type="button" className="mt-3 text-sm font-medium text-[#1a6849]" onClick={() => setDraft("•••• •••• •••• 3271")}>Use previously saved token · ending 3271</button>
        <div className="mt-4 flex justify-end gap-2">
          <LineButton onClick={() => setTokenOpen(false)}>Cancel</LineButton>
          <DarkButton onClick={() => { setToken(draft); setTokenOpen(false); }}>Use credential</DarkButton>
        </div>
      </IntDialog>
      <IntDialog open={rejected} title="Connection test failed" description="The payroll system rejected this token. Replace it with a current read-only token, then test again." onClose={() => setRejected(false)} icon="alert">
        <div className="flex justify-end"><DarkButton onClick={() => setRejected(false)}>Back to retry</DarkButton></div>
      </IntDialog>
    </div>
  );
}

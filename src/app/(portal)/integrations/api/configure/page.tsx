"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CredentialField, DarkButton, InfoBanner, IntDialog, IntField, IntIcon, LineButton, Panel, ScheduleField, SideFacts, apiSchedules, intInputClass } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function ConfigureApiPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading payroll API…</p>}>
      <ConfigureApi />
    </Suspense>
  );
}

function ConfigureApi() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const source = portal.integrations.find((item) => item.id === "api");
  const [group, setGroup] = useState(source?.group ?? "Hourly staff");
  const [endpoint, setEndpoint] = useState(source?.location ?? "https://payroll.example/approved");
  const [token, setToken] = useState(source?.credential ?? "•••• •••• •••• 7924");
  const [schedule, setSchedule] = useState(source?.schedule ?? apiSchedules[0].value);
  const [error, setError] = useState("");
  const [tokenOpen, setTokenOpen] = useState(false);
  const [draft, setDraft] = useState("•••• •••• •••• 6842");
  const [rejected, setRejected] = useState(false);
  const scheduleOpen = params.get("schedule") === "1";

  useEffect(() => {
    setTokenOpen(params.get("token") === "1");
    setRejected(params.get("error") === "1");
    if (params.get("expired") === "1") setToken("•••• •••• •••• 3271");
  }, [params]);

  function save() {
    const result = portal.saveApiConnection({ group, endpoint, token, schedule });
    if (result === "rejected") {
      setRejected(true);
      return;
    }
    if (result) {
      setError(result);
      return;
    }
    router.push("/integrations/api");
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Configure payroll API</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Choose the records and delivery schedule for {portal.workspaceName}.</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">Connection details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <IntField label="Source name"><input className={intInputClass} value="Payroll API" readOnly /></IntField>
            <IntField label="Employee group"><input className={intInputClass} value={group} onChange={(event) => setGroup(event.target.value)} /></IntField>
          </div>
          <div className="mt-3">
            <IntField label="Endpoint"><input className={intInputClass} value={endpoint} onChange={(event) => setEndpoint(event.target.value)} /></IntField>
          </div>
          <div className="mt-3">
            <CredentialField label="Access token" value={token} onChange={setToken} onOpen={() => setTokenOpen(true)} />
          </div>
          <h2 className="mt-6 text-base font-medium text-[#09090b]">Delivery schedule</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Times follow the organisation’s timezone, Africa/Lagos.</p>
          <div className="mt-3">
            <ScheduleField label="Expected delivery" value={schedule} options={apiSchedules} onChange={setSchedule} openOnMount={scheduleOpen} />
          </div>
          {error ? <p className="mt-3 text-sm text-[#b42318]">{error}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <LineButton href={source?.state === "Connected" ? "/integrations/api" : "/integrations"}>Cancel</LineButton>
            <DarkButton onClick={save}>
              <IntIcon name="save" />
              Test and save
            </DarkButton>
          </div>
        </Panel>
        <SideFacts
          icon="api"
          title="What Wageet will receive"
          rows={[
            ["Data", "Approved earnings and work records"],
            ["Matching field", "Wageet employee ID"],
            ["Used by", "Work records → Payroll sync"],
          ]}
        />
      </div>
      <IntDialog open={tokenOpen} title="Update access token" description="Use a read-only token from your payroll system." onClose={() => setTokenOpen(false)}>
        <IntField label="New access token">
          <input className={intInputClass} value={draft} onChange={(event) => setDraft(event.target.value)} />
        </IntField>
        <div className="mt-3"><InfoBanner>The credential will be tested before the connection is saved.</InfoBanner></div>
        <button type="button" className="mt-3 text-sm font-medium text-[#1a6849]" onClick={() => setDraft("•••• •••• •••• 3271")}>
          Use previously saved token · ending 3271
        </button>
        <div className="mt-4 flex justify-end gap-2">
          <LineButton onClick={() => setTokenOpen(false)}>Cancel</LineButton>
          <DarkButton
            onClick={() => {
              setToken(draft);
              setTokenOpen(false);
            }}
          >
            Use credential
          </DarkButton>
        </div>
      </IntDialog>
      <IntDialog open={rejected} title="Connection test failed" description="The payroll system rejected this token. Replace it with a current read-only token, then test again." onClose={() => setRejected(false)} icon="alert">
        <div className="flex justify-end">
          <DarkButton onClick={() => setRejected(false)}>Back to setup</DarkButton>
        </div>
      </IntDialog>
    </div>
  );
}

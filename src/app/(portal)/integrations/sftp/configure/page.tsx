"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CredentialField, DarkButton, InfoBanner, IntDialog, IntField, IntIcon, LineButton, Panel, ScheduleField, SideFacts, intInputClass, sftpSchedules } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

function splitLocation(location: string) {
  const [host, ...rest] = location.split(" ");
  return { host: host || "sftp.example.com", folder: rest.join(" ") || "/approved-payroll/" };
}

export default function ConfigureSftpPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading secure file transfer…</p>}>
      <ConfigureSftp />
    </Suspense>
  );
}

function ConfigureSftp() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const source = portal.integrations.find((item) => item.id === "sftp");
  const parts = splitLocation(source?.location ?? "");
  const [group, setGroup] = useState(source?.group ?? "Contract staff");
  const [host, setHost] = useState(parts.host);
  const [folder, setFolder] = useState(parts.folder);
  const [credential, setCredential] = useState(source?.credential ?? "payroll_reader · key ending 83B1");
  const [schedule, setSchedule] = useState(source?.schedule ?? sftpSchedules[0].value);
  const [error, setError] = useState("");
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [username, setUsername] = useState("payroll_reader");
  const [identity, setIdentity] = useState("Payroll reader key · ending 6D42");
  const [rejected, setRejected] = useState(false);
  const scheduleOpen = params.get("schedule") === "1";

  useEffect(() => {
    setCredentialOpen(params.get("token") === "1");
    setRejected(params.get("error") === "1");
    if (params.get("rejected") === "1") setCredential("payroll_reader · key ending 2A19");
  }, [params]);

  function save() {
    const result = portal.saveSftpConnection({ group, host, folder, credential, schedule });
    if (result === "rejected") {
      setRejected(true);
      return;
    }
    if (result) {
      setError(result);
      return;
    }
    router.push("/integrations/sftp");
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Configure secure file transfer</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Choose the records and delivery schedule for {portal.workspaceName}.</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <h2 className="text-base font-medium text-[#09090b]">Connection details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <IntField label="Source name"><input className={intInputClass} value="Secure file transfer" readOnly /></IntField>
            <IntField label="Employee group"><input className={intInputClass} value={group} onChange={(event) => setGroup(event.target.value)} /></IntField>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <IntField label="Host"><input className={intInputClass} value={host} onChange={(event) => setHost(event.target.value)} /></IntField>
            <IntField label="Remote folder"><input className={intInputClass} value={folder} onChange={(event) => setFolder(event.target.value)} /></IntField>
          </div>
          <div className="mt-3">
            <CredentialField label="SSH credential" value={credential} onChange={setCredential} onOpen={() => setCredentialOpen(true)} />
          </div>
          <h2 className="mt-6 text-base font-medium text-[#09090b]">Delivery schedule</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Times follow the organisation’s timezone, Africa/Lagos.</p>
          <div className="mt-3">
            <ScheduleField label="Expected delivery" value={schedule} options={sftpSchedules} onChange={setSchedule} openOnMount={scheduleOpen} />
          </div>
          {error ? <p className="mt-3 text-sm text-[#b42318]">{error}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <LineButton href={source?.state === "Connected" ? "/integrations/sftp" : "/integrations"}>Cancel</LineButton>
            <DarkButton onClick={save}>
              <IntIcon name="save" />
              Test and save
            </DarkButton>
          </div>
        </Panel>
        <SideFacts
          icon="sftp"
          title="What Wageet will receive"
          rows={[
            ["Data", "Approved earnings and work records"],
            ["Matching field", "Wageet employee ID"],
            ["Used by", "Work records → Payroll sync"],
          ]}
        />
      </div>
      <IntDialog open={credentialOpen} title="Update SSH credential" description="Use the read-only SFTP account assigned to this payroll folder." onClose={() => setCredentialOpen(false)}>
        <div className="space-y-3">
          <IntField label="SFTP username"><input className={intInputClass} value={username} onChange={(event) => setUsername(event.target.value)} /></IntField>
          <IntField label="SSH identity"><input className={intInputClass} value={identity} onChange={(event) => setIdentity(event.target.value)} /></IntField>
        </div>
        <div className="mt-3"><InfoBanner>The credential will be tested before the connection is saved.</InfoBanner></div>
        <button type="button" className="mt-3 text-sm font-medium text-[#1a6849]" onClick={() => setIdentity("Payroll reader key · ending 2A19")}>
          Use previously saved key · ending 2A19
        </button>
        <div className="mt-4 flex justify-end gap-2">
          <LineButton onClick={() => setCredentialOpen(false)}>Cancel</LineButton>
          <DarkButton
            onClick={() => {
              setCredential(`${username || "payroll_reader"} · key ending ${identity.split(" ").pop()}`);
              setCredentialOpen(false);
            }}
          >
            Use credential
          </DarkButton>
        </div>
      </IntDialog>
      <IntDialog open={rejected} title="Connection test failed" description="The server rejected this SSH key. Check the payroll reader’s authorised key, then test again." onClose={() => setRejected(false)} icon="alert">
        <div className="flex justify-end">
          <DarkButton onClick={() => setRejected(false)}>Back to setup</DarkButton>
        </div>
      </IntDialog>
    </div>
  );
}

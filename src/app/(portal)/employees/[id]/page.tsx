"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { DateField } from "@/components/portal/date-field";
import {
  EmpBanner,
  EmpChip,
  EmpCycleSelect,
  EmpDialog,
  EmpFieldSelect,
  EmpIcon,
  cycleFromQuery,
  employeeBanks,
  employeeDepartments,
  formatStartDate,
  payCycles,
  statusTone,
  type PayCycleId,
} from "@/components/portal/employees-ui";
import { usePortal } from "@/components/portal/store";
import { naira } from "@/lib/mock-data";
import type { Employee } from "@/lib/types";
import { cn } from "cn";

export default function EmployeeDetailPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading employee…</p>}>
      <EmployeeDetail />
    </Suspense>
  );
}

function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const portal = usePortal();
  const person = portal.employees.find((item) => item.id === id);
  const [tab, setTab] = useState<"overview" | "transactions">("overview");
  const [invitation, setInvitation] = useState(false);
  const [editor, setEditor] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [linkedOpen, setLinkedOpen] = useState(false);
  const [receipt, setReceipt] = useState<Withdrawal | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [cycle, setCycle] = useState<PayCycleId>("november");
  const [bankStep, setBankStep] = useState<"edit" | "confirm" | "failed">("edit");

  useEffect(() => {
    setTab(params.get("view") === "transactions" ? "transactions" : "overview");
    setInvitation(params.get("view") === "invitation");
    setEditor(params.get("edit") === "1");
    setCycle(cycleFromQuery(params.get("cycle")));
    const dialog = params.get("dialog");
    setEndOpen(dialog === "end");
    setRestoreOpen(dialog === "restore");
    setLinkedOpen(dialog === "linked");
    setEmailOpen(dialog === "email");
    setBankOpen(dialog === "bank" || dialog === "verify" || dialog === "unverified");
    setBankStep(dialog === "verify" ? "confirm" : dialog === "unverified" ? "failed" : "edit");
    const receiptId = params.get("receipt");
    if (receiptId === "failed") setReceipt(adaOctober[1]);
    else if (receiptId === "1" || receiptId === "success") setReceipt(cycleFromQuery(params.get("cycle")) === "october" ? adaOctober[0] : adaNovember[0]);
    else setReceipt(null);
  }, [params]);

  if (!person) {
    return (
      <div className="p-6">
        <p className="text-sm text-[#526459]">That employee is not in this workspace.</p>
        <Link href="/employees" className="mt-3 inline-block text-sm font-medium text-[#0f2a1f]">All employees</Link>
      </div>
    );
  }

  if (invitation || person.status === "Invited") {
    return (
      <InvitationDetails
        person={person}
        emailOpen={emailOpen}
        onEmail={() => setEmailOpen(true)}
        onCloseEmail={() => setEmailOpen(false)}
      />
    );
  }

  const money = figures(person, cycle);
  const initials = person.name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  const withdrawals = person.id === "ada" ? cycleWithdrawals(cycle) : [];
  const cycleMeta = payCycles.find((item) => item.id === cycle) ?? payCycles[0];
  const currentCycle = cycle === "november";

  return (
    <div className="px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#e1f4ef] text-[17px] font-medium text-[#236355]">{initials}</span>
          <div>
            <h1 className="text-[22px] font-medium text-[#09090b]">{person.name}</h1>
            <p className="text-[13px] text-[#646a6b]">{person.code} · {person.email}</p>
          </div>
        </div>
        <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e3e7e5] bg-white px-[15px] text-sm font-medium text-[#09090b]" onClick={() => setEditor(true)}>
          <EmpIcon name="sliders" />
          Edit employment
        </button>
      </div>
      <div className="mt-4 flex gap-6 border-b border-[#e3e7e5] text-xs font-medium tracking-[0.08em]">
        <button type="button" className={cn("pb-2", tab === "overview" ? "border-b-2 border-[#29896e] text-[#09090b]" : "text-[#646a6b]")} onClick={() => setTab("overview")}>OVERVIEW</button>
        <button type="button" className={cn("pb-2", tab === "transactions" ? "border-b-2 border-[#29896e] text-[#09090b]" : "text-[#646a6b]")} onClick={() => setTab("transactions")}>TRANSACTIONS</button>
      </div>

      {tab === "overview" ? (
        <div className="mt-4 space-y-4">
          <section className="rounded-[10px] border border-[#dbe6df] bg-[#f8faf9] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-medium text-[#09090b]">{currentCycle ? "Withdrawal eligibility" : "Withdrawal summary"}</h2>
              <EmpCycleSelect value={cycle} onChange={setCycle} />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <Metric label={currentCycle ? "Available now" : "Unused allowance"} value={money.available === 0 && !currentCycle ? "₦0" : naira(money.available)} mint />
              <Metric label="Confirmed earnings" value={money.confirmed === 0 ? "₦0" : naira(money.confirmed)} />
              <Metric label="Already accessed" value={money.accessed === 0 ? "₦0" : naira(money.accessed)} />
              <Metric label="Pending withdrawals" value={money.pending === 0 ? "₦0" : naira(money.pending)} />
            </div>
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-[10px] border border-[#e7ebe4] p-4">
              <h2 className="font-medium text-[#09090b]">{currentCycle ? "Available amount breakdown" : "Allowance breakdown"}</h2>
              <dl className="mt-3 divide-y divide-[#f0f2f0] text-sm">
                <Row label="Employer allowance · 60%" value={money.allowance === 0 ? "₦0" : naira(money.allowance)} />
                <Row label="Personal withdrawal limit" value={money.limit} />
                <Row label="After withdrawals and pending amounts" value={money.after === 0 ? "₦0" : naira(money.after)} />
                <Row label={currentCycle ? "Available to withdraw" : "Unused at close"} value={money.withdraw === 0 ? "₦0" : naira(money.withdraw)} />
                <Row label="Minimum tenure" value={money.tenure} />
              </dl>
              <div className="mt-3">
                {person.status === "Inactive" ? (
                  <EmpBanner tone="amber" action={<button type="button" className="h-8 rounded-lg bg-[#0f2a1f] px-3 text-xs font-medium text-white" onClick={() => setRestoreOpen(true)}>Restore access</button>}>Employment inactive</EmpBanner>
                ) : person.account === "Missing" ? (
                  <EmpBanner tone="amber" action={<button type="button" className="h-8 rounded-lg bg-[#0f2a1f] px-3 text-xs font-medium text-white" onClick={() => { setBankStep("edit"); setBankOpen(true); }}>Add bank details</button>}>Bank details missing</EmpBanner>
                ) : (
                  <EmpBanner tone={money.eligible ? "mint" : "blue"}>{money.eligible ? "Eligible to withdraw" : money.note}</EmpBanner>
                )}
              </div>
            </section>
            <section className="rounded-[10px] border border-[#e7ebe4] p-4">
              <h2 className="font-medium text-[#09090b]">Workplace details</h2>
              <dl className="mt-3 divide-y divide-[#f0f2f0] text-sm">
                <Row label="Employer" value={portal.workspaceName} />
                <Row label="Employment status" value={person.status} />
                <Row label="Department" value={person.department} />
                <Row label="Start date" value={formatStartDate(person.joined)} />
                <Row label="Workspace invitation" value="Linked" />
                <Row label="Identity verification" value="Verified" />
              </dl>
              <div className="mt-3 flex justify-end">
                <button type="button" className="h-9 rounded-lg border border-[#dce4de] px-3 text-sm" onClick={() => setLinkedOpen(true)}>View invitation</button>
              </div>
            </section>
          </div>
          <section className={cn("flex flex-wrap items-center justify-between gap-3 rounded-[10px] border px-4 py-3", person.account === "Missing" ? "border-[#f0d7a8] bg-[#fffaf0]" : "border-[#e7ebe4]")}>
            <div>
              <p className="text-sm font-medium text-[#09090b]">Receiving bank account</p>
              {person.account === "Verified" ? (
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <EmpChip label="Verified" tone="green" />
                  <span className="font-medium text-[#09090b]">{person.bank.split(" · ")[0]}</span>
                  <span className="text-[#646a6b]">{person.bank.includes("••••") ? `•••• ${person.bank.split("•••• ")[1]}` : ""}</span>
                </p>
              ) : (
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <EmpChip label="Missing" tone="amber" />
                  <span>No bank account</span>
                </p>
              )}
            </div>
            {person.account === "Verified" ? (
              <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e3e7e5] bg-white px-[15px] text-sm font-medium text-[#09090b]" onClick={() => { setBankStep("edit"); setBankOpen(true); }}>
                <EmpIcon name="sliders" />
                Replace bank details
              </button>
            ) : (
              <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0f2a1f] px-[15px] text-sm font-medium text-white" onClick={() => { setBankStep("edit"); setBankOpen(true); }}>
                <EmpIcon name="plus" className="size-4 brightness-0 invert" />
                Add bank details
              </button>
            )}
          </section>
        </div>
      ) : (
        <section className="mt-4 rounded-[10px] border border-[#e7ebe4] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-medium text-[#09090b]">Withdrawal history</h2>
              <p className="text-sm text-[#526459]">{portal.workspaceName}</p>
            </div>
            <EmpCycleSelect value={cycle} onChange={setCycle} />
          </div>
          {withdrawals.length === 0 ? (
            <div className="mt-4">
              <EmpBanner tone="blue">No withdrawals for this employee in this pay cycle.</EmpBanner>
            </div>
          ) : (
            <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
                    {["Reference", cycle === "november" ? "Paid on" : "Requested (WAT)", "Status", "Amount", ""].map((heading) => <th key={heading || "go"} className="px-3 py-2 font-medium">{heading}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map((item) => (
                    <tr key={item.reference} className="border-t border-[#f0f2f0]">
                      <td className="px-3 py-3">{item.reference}</td>
                      <td className="px-3 py-3">{item.requested}</td>
                      <td className="px-3 py-3"><EmpChip label={item.status} tone={statusTone(item.status)} /></td>
                      <td className="px-3 py-3">{naira(item.amount)}</td>
                      <td className="px-3 py-3"><button type="button" className="text-[#17803d]" onClick={() => setReceipt(item)}>View details →</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {editor ? <EmploymentEditor person={person} onClose={() => setEditor(false)} onEnd={() => { setEditor(false); setEndOpen(true); }} onRestore={() => { setEditor(false); setRestoreOpen(true); }} /> : null}
      {endOpen ? (
        <EmpDialog title="End workplace access?" description={`The employee will lose access to ${portal.workspaceName} immediately.`} onClose={() => setEndOpen(false)} footer={
          <>
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => setEndOpen(false)}>Back</button>
            <button type="button" className="h-10 rounded-lg bg-[#a3292d] px-3 text-sm font-medium text-white" onClick={() => { portal.patchEmployee(person.id, { status: "Inactive" }); portal.notify("Workplace access ended."); setEndOpen(false); }}>End access</button>
          </>
        }>
          <dl className="text-sm">
            <Row label="Employee" value={person.name} />
            <Row label="Workspace" value={portal.workspaceName} />
          </dl>
          <div className="mt-3">
            <EmpBanner tone="amber">New withdrawals stop. Previous transactions remain available to payroll. Other workplaces stay accessible.</EmpBanner>
          </div>
        </EmpDialog>
      ) : null}
      {restoreOpen ? (
        <EmpDialog title="Restore workplace access?" description="The employee can open this workplace again. Eligibility will be checked against the current policy." onClose={() => setRestoreOpen(false)} footer={
          <>
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => setRestoreOpen(false)}>Cancel</button>
            <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { portal.patchEmployee(person.id, { status: "Active" }); portal.notify("Workplace access restored."); setRestoreOpen(false); }}>Restore access</button>
          </>
        }>
          <dl className="text-sm">
            <Row label="Employee" value={person.name} />
            <Row label="Workspace" value={portal.workspaceName} />
          </dl>
        </EmpDialog>
      ) : null}
      {linkedOpen ? (
        <EmpDialog title="Linked workplace" description="This invitation has already been accepted." onClose={() => setLinkedOpen(false)} footer={
          <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => setLinkedOpen(false)}>Done</button>
        }>
          <dl className="text-sm">
            <Row label="Employee" value={person.name} />
            <Row label="Workplace email" value={person.email} />
            <Row label="Organisation" value={portal.workspaceName} />
          </dl>
          <div className="mt-3">
            <EmpChip label="Linked" tone="green" />
          </div>
          <div className="mt-3">
            <EmpBanner tone="blue">The workplace email identifies this employment. The employee manages their Wageet login email separately.</EmpBanner>
          </div>
        </EmpDialog>
      ) : null}
      {bankOpen ? <BankDialog person={person} step={bankStep} onStep={setBankStep} onClose={() => setBankOpen(false)} /> : null}
      {receipt ? <Receipt person={person} item={receipt} cycleLabel={cycleMeta.short} onClose={() => setReceipt(null)} /> : null}
    </div>
  );
}

function InvitationDetails({ person, emailOpen, onEmail, onCloseEmail }: { person: Employee; emailOpen: boolean; onEmail: () => void; onCloseEmail: () => void }) {
  const portal = usePortal();
  const failed = person.delivery === "Delivery failed";
  return (
    <div className="px-4 py-4">
      <Link href="/employees?view=invited" className="inline-flex items-center gap-1 text-sm font-medium text-[#162e25]">
        <EmpIcon name="back" />
        Invited
      </Link>
      <h1 className="mt-4 text-[22px] font-medium text-[#09090b]">{person.name}</h1>
      <p className="text-sm text-[#526459]">Invitation to {portal.workspaceName}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="rounded-[10px] border border-[#e7ebe4] p-4">
          <h2 className="font-medium text-[#09090b]">Workspace invitation</h2>
          <div className="mt-3">
            <EmpChip label="Pending acceptance" tone="amber" />
          </div>
          <dl className="mt-3 divide-y divide-[#f0f2f0] text-sm">
            <Row label="Invitation address" value={person.email} />
            <Row label="Delivery" value={failed ? "Delivery failed" : "Email delivered"} />
            <Row label="Invited by" value={person.invitedBy} />
            <Row label="Invitation date" value={formatStartDate(person.joined)} />
          </dl>
          {failed ? (
            <div className="mt-3">
              <EmpBanner tone="amber">The email could not be delivered. Check the invitation address, then reissue it.</EmpBanner>
            </div>
          ) : null}
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-3 text-sm" onClick={onEmail}>Correct email</button>
            <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { portal.patchEmployee(person.id, { delivery: "Pending" }); portal.notify("Invitation resent."); }}>Resend invitation</button>
          </div>
        </section>
        <section className="rounded-[10px] border border-[#e7ebe4] p-4 text-sm text-[#526459]">
          <h2 className="font-medium text-[#09090b]">What the employee does next</h2>
          <p className="mt-2">The employee verifies this invitation email, then links {portal.workspaceName} to their Wageet account.</p>
          <div className="mt-3">
            <EmpBanner tone="blue">The invitation stays valid. An expired verification code can be requested again.</EmpBanner>
          </div>
        </section>
      </div>
      {emailOpen ? <EmailDialog person={person} onClose={onCloseEmail} /> : null}
    </div>
  );
}

function EmploymentEditor({ person, onClose, onEnd, onRestore }: { person: Employee; onClose: () => void; onEnd: () => void; onRestore: () => void }) {
  const portal = usePortal();
  const [department, setDepartment] = useState(person.department);
  const [start, setStart] = useState(formatStartDate(person.joined));
  const changed = department !== person.department || start !== formatStartDate(person.joined);
  return (
    <EmpDialog title="Edit employment" description={`Changes apply to this employment at ${portal.workspaceName}.`} onClose={onClose} footer={
      <>
        <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={onClose}>Cancel</button>
        <button type="button" disabled={!changed} className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white disabled:bg-[#d7ddd8] disabled:text-[#8a9690]" onClick={() => { portal.patchEmployee(person.id, { department, joined: start }); portal.notify("Employment saved."); onClose(); }}>Save changes</button>
      </>
    }>
      <dl className="text-sm">
        <Row label="Employee" value={person.name} />
        <Row label="Workplace ID" value={person.code} />
      </dl>
      <div className="mt-3">
        <span className="mb-1 block text-sm font-medium">Department</span>
        <EmpFieldSelect ariaLabel="Department" value={department} options={employeeDepartments} onChange={setDepartment} />
      </div>
      <div className="mt-3 block text-sm">
        <span className="mb-1 block font-medium">Employment start date</span>
        <DateField format="medium" value={start} onChange={setStart} />
      </div>
      <div className="mt-3">
        <EmpBanner tone="blue">The start date is used to check the policy’s 30-day minimum employment period.</EmpBanner>
      </div>
      <p className="mt-3 text-sm">
        <span className="font-medium">{person.status}</span>
        {" · "}
        {person.status === "Inactive" ? (
          <button type="button" className="font-medium text-[#17803d]" onClick={onRestore}>Restore workplace access</button>
        ) : (
          <button type="button" className="font-medium text-[#b42318]" onClick={onEnd}>End workplace access</button>
        )}
      </p>
    </EmpDialog>
  );
}

function BankDialog({ person, step, onStep, onClose }: { person: Employee; step: "edit" | "confirm" | "failed"; onStep: (step: "edit" | "confirm" | "failed") => void; onClose: () => void }) {
  const portal = usePortal();
  const [bank, setBank] = useState("");
  const [account, setAccount] = useState(step === "confirm" ? "0123456790" : "");
  const ready = Boolean(bank) && /^\d{10}$/.test(account);

  function verify() {
    if (!ready) return;
    if (account !== "1023456789" && account !== "0123456790") {
      onStep("failed");
      return;
    }
    onStep("confirm");
  }

  if (step === "failed") {
    return (
      <EmpDialog title="Account could not be verified" description="The bank could not match this account number." onClose={onClose} footer={
        <>
          <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={onClose}>Cancel</button>
          <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => onStep("edit")}>Check details</button>
        </>
      }>
        <EmpBanner tone="amber">Check the bank and the 10-digit number, then try again. Existing receiving details are retained.</EmpBanner>
      </EmpDialog>
    );
  }

  if (step === "confirm") {
    return (
      <EmpDialog title="Confirm receiving account" description="Check the name returned by the bank before saving." onClose={onClose} footer={
        <>
          <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => onStep("edit")}>Back</button>
          <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { portal.saveBank(person.id, `${bank || "Access Bank"} · •••• ${account.slice(-4)}`); onClose(); }}>Confirm and save</button>
        </>
      }>
        <EmpChip label="Account verified" tone="green" />
        <dl className="mt-3 text-sm">
          <Row label="Account holder" value={person.name} />
          <Row label="Bank" value={bank || "Access Bank"} />
          <Row label="Account number" value={account || "0123456790"} />
        </dl>
        <div className="mt-3">
          <EmpBanner tone="blue">Future withdrawals from {portal.workspaceName} will use this account. Earlier transactions keep their original destination.</EmpBanner>
        </div>
      </EmpDialog>
    );
  }

  return (
    <EmpDialog title="Receiving bank details" description="Enter the employee’s bank and account number, then verify the account holder." onClose={onClose} footer={
      <>
        <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={onClose}>Cancel</button>
        <button type="button" disabled={!ready} className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white disabled:bg-[#d7ddd8] disabled:text-[#8a9690]" onClick={verify}>Verify account</button>
      </>
    }>
      <dl className="text-sm">
        <Row label="Employee" value={person.name} />
      </dl>
      <div className="mt-3">
        <span className="mb-1 block text-sm font-medium">Bank</span>
        <EmpFieldSelect ariaLabel="Bank" value={bank} placeholder="Select bank" options={employeeBanks} onChange={setBank} />
      </div>
      <label className="mt-3 block text-sm">
        <span className="mb-1 block font-medium">Account number</span>
        <input className="h-11 w-full rounded-lg border border-[#dce4de] px-3" placeholder="Enter 10-digit account number" value={account} onChange={(event) => setAccount(event.target.value.replace(/\D/g, "").slice(0, 10))} />
      </label>
      <div className="mt-3">
        <EmpBanner tone="blue">A replacement becomes the withdrawal destination only after verification and confirmation.</EmpBanner>
      </div>
    </EmpDialog>
  );
}

function EmailDialog({ person, onClose }: { person: Employee; onClose: () => void }) {
  const portal = usePortal();
  const [email, setEmail] = useState("");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <EmpDialog title="Correct invitation email" description="Enter the new workplace email to send a replacement invitation." onClose={onClose} footer={
      <>
        <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={onClose}>Cancel</button>
        <button type="button" disabled={!valid} className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white disabled:bg-[#d7ddd8] disabled:text-[#8a9690]" onClick={() => {
          portal.patchEmployee(person.id, { email, delivery: "Pending" });
          portal.notify("Replacement invitation sent.");
          onClose();
        }}>Send invitation</button>
      </>
    }>
      <dl className="text-sm">
        <Row label="Current address" value={person.email} />
      </dl>
      <label className="mt-3 block text-sm">
        <span className="mb-1 block font-medium">New workplace email</span>
        <input className="h-11 w-full rounded-lg border border-[#dce4de] px-3 text-sm" placeholder="Enter corrected workplace email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <div className="mt-3">
        <EmpBanner tone="amber">The previous address will no longer be able to claim this invitation. The employee’s Wageet login stays the same.</EmpBanner>
      </div>
    </EmpDialog>
  );
}

function Receipt({ person, item, cycleLabel, onClose }: { person: Employee; item: Withdrawal; cycleLabel: string; onClose: () => void }) {
  const portal = usePortal();
  const failed = item.status === "Failed";
  return (
    <EmpDialog title="Withdrawal details" description={`${portal.workspaceName} · ${item.cycle || cycleLabel}`} onClose={onClose} footer={
      <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={onClose}>Done</button>
    }>
      <dl className="text-sm">
        <Row label="Employee" value={person.name} />
        <Row label="Transaction reference" value={item.reference} />
        <Row label="Requested" value={item.requestedFull} />
        <Row label="Status" value={item.status} />
        <Row label="Withdrawal amount" value={naira(item.amount)} />
        <Row label="Transfer fee" value="₦0" />
        <Row label="Counted toward payroll" value={failed ? "₦0" : naira(item.amount)} />
        <Row label="Receiving account" value={person.bank} />
      </dl>
      <div className="mt-3">
        <EmpBanner tone={failed ? "amber" : "mint"}>{failed ? "The bank did not complete this transfer. No amount was deducted from this employee’s pay." : "Transferred to the receiving account."}</EmpBanner>
      </div>
    </EmpDialog>
  );
}

function Metric({ label, value, mint }: { label: string; value: string; mint?: boolean }) {
  return (
    <div className={cn("rounded-lg px-3 py-3", mint ? "bg-[#e2f2eb]" : "")}>
      <p className="text-[13px] text-[#646a6b]">{label}</p>
      <p className={cn("mt-1 text-[25px] font-medium", mint ? "text-[#236355]" : "text-[#09090b]")}>{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <dt className="text-[#526459]">{label}</dt>
      <dd className="text-right font-medium text-[#0f2a1f]">{value}</dd>
    </div>
  );
}

type Withdrawal = { reference: string; requested: string; requestedFull: string; status: "Successful" | "Failed"; amount: number; cycle: string };

const adaOctober: Withdrawal[] = [
  { reference: "WGT-ACM-1042", requested: "10 Oct · 10:42 am", requestedFull: "10 Oct 2026 · 10:42 am", status: "Successful", amount: 12000, cycle: "October 2026" },
  { reference: "WGT-ACM-0508", requested: "05 Oct · 2:18 pm", requestedFull: "05 Oct 2026 · 2:18 pm", status: "Failed", amount: 5000, cycle: "October 2026" },
  { reference: "WGT-ACM-0317", requested: "03 Oct · 9:11 am", requestedFull: "03 Oct 2026 · 9:11 am", status: "Successful", amount: 12400, cycle: "October 2026" },
];

const adaNovember: Withdrawal[] = [
  { reference: "WGT-009258", requested: "25 Nov 2026", requestedFull: "25 Nov 2026", status: "Successful", amount: 24000, cycle: "November 2026" },
  { reference: "WGT-009211", requested: "15 Nov 2026", requestedFull: "15 Nov 2026", status: "Successful", amount: 36000, cycle: "November 2026" },
];

function cycleWithdrawals(cycle: PayCycleId) {
  if (cycle === "november") return adaNovember;
  if (cycle === "october") return adaOctober;
  return [];
}

function figures(person: Employee, cycle: PayCycleId) {
  if (person.status === "Inactive") {
    return { available: 0, confirmed: 0, accessed: 0, pending: 0, allowance: 0, limit: "Full employer allowance", after: 0, withdraw: 0, tenure: "30-day requirement met", eligible: false, note: "Employment inactive" };
  }
  if (person.account === "Missing") {
    return { available: 0, confirmed: 80000, accessed: 0, pending: 0, allowance: 48000, limit: "50% of ₦48,000 = ₦24,000", after: 24000, withdraw: 0, tenure: "30-day requirement met", eligible: false, note: "Bank details missing" };
  }
  if (cycle === "september") {
    return { available: 0, confirmed: 0, accessed: 0, pending: 0, allowance: 0, limit: "Not applicable", after: 0, withdraw: 0, tenure: "30-day requirement met", eligible: false, note: "No earnings were recorded for early access this cycle." };
  }
  if (cycle === "october") {
    if (person.id === "ada") return { available: 35600, confirmed: 100000, accessed: 24400, pending: 0, allowance: 60000, limit: "Full employer allowance", after: 35600, withdraw: 35600, tenure: "30-day requirement met", eligible: false, note: "This pay cycle is closed." };
    return { available: 18000, confirmed: 50000, accessed: 12000, pending: 0, allowance: 30000, limit: "Full employer allowance", after: 18000, withdraw: 18000, tenure: "30-day requirement met", eligible: false, note: "This pay cycle is closed." };
  }
  if (person.id === "ada") {
    return { available: 12000, confirmed: 120000, accessed: 60000, pending: 0, allowance: 72000, limit: "Full employer allowance", after: 12000, withdraw: 12000, tenure: "30-day requirement met", eligible: true, note: "" };
  }
  return { available: 18000, confirmed: 50000, accessed: 12000, pending: 0, allowance: 30000, limit: "Full employer allowance", after: 18000, withdraw: 18000, tenure: "30-day requirement met", eligible: true, note: "" };
}

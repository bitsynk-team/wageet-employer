"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePortal } from "@/components/portal/store";
import { naira } from "@/lib/mock-data";
import { cn } from "cn";

const presets = [10000, 15000, 20000, 50000];

export default function AddFundsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading add funds…</p>}>
      <AddFundsScreen />
    </Suspense>
  );
}

function AddFundsScreen() {
  const params = useSearchParams();
  return <AddFundsView key={params.toString()} />;
}

function AddFundsView() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const step = params.get("step");
  const phase = step === "expired" ? "expired" : step === "pending" ? "confirming" : step === "transfer" ? "transfer" : "idle";
  const [amount, setAmount] = useState(portal.fundingAmount ? String(portal.fundingAmount) : "");
  const [error, setError] = useState("");
  const shown = amount ? naira(Number(amount) || 0) : "₦0";
  const transferAmount = portal.fundingAmount || 50000;

  function continueTransfer() {
    const value = Number(amount);
    const result = portal.startFunding(value);
    if (result) {
      setError(result);
      return;
    }
    router.push("/dashboard/add-funds?step=transfer");
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      {phase === "transfer" ? (
        <>
          <h1 className="text-[26px] font-semibold text-[#142e24]">Transfer details</h1>
          <p className="mt-1 text-sm text-[#526459]">Complete this transfer from your banking app.</p>
        </>
      ) : phase === "expired" ? (
        <>
          <h1 className="text-[26px] font-semibold text-[#142e24]">Account expired</h1>
          <p className="mt-1 text-sm text-[#526459]">The transfer window for this one-time account has ended.</p>
        </>
      ) : phase === "confirming" ? (
        <>
          <h1 className="text-[26px] font-semibold text-[#142e24]">Transfer pending</h1>
          <p className="mt-1 text-sm text-[#526459]">Your balance updates when the bank confirms the deposit.</p>
        </>
      ) : (
        <>
          <h1 className="text-[26px] font-semibold text-[#142e24]">Add funds</h1>
          <p className="mt-1 text-sm text-[#526459]">Generate a temporary account to fund your Wageet balance by bank transfer.</p>
        </>
      )}

      <section className="mt-4 w-full max-w-[1120px] rounded-2xl bg-[#0f2a1f] px-5 py-4 text-white">
        <p className="text-sm text-white/80">Available Wageet balance</p>
        <p className="mt-1 text-4xl font-semibold">{naira(portal.balance)}</p>
        <p className="mt-1 text-sm text-white/70">{portal.workspaceName} · NGN</p>
      </section>

      {phase === "transfer" ? (
        <div className="mt-4 w-full max-w-[1120px]">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="rounded-2xl border border-[#e4e7e4] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#0f2a1f]">One-time account</h2>
                <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#e7f6ee] px-2 text-[11px] font-medium text-[#17803d]"><span className="size-1.5 rounded-full bg-[#17803d]" />Active</span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-[#71717a]">Account number</p>
                  <p className="text-3xl font-semibold tracking-wide text-[#162e25]">0004106101</p>
                </div>
                <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e4e4e7] px-3 text-sm" onClick={() => { void navigator.clipboard?.writeText("0004106101").catch(() => undefined); portal.notify("Account number copied."); }}>
                  <img src="/icons/dash/copy.svg" alt="" className="size-3.5" />
                  Copy number
                </button>
              </div>
              <dl className="mt-4 space-y-3 border-t border-[#f0f2f0] pt-4 text-sm">
                <Row label="Bank" value="Titan Trust Bank" />
                <Row label="Account name" value={`Wageet / ${portal.workspaceName}`} />
                <Row label="Amount to transfer" value={naira(transferAmount)} />
              </dl>
            </section>
            <section className="rounded-2xl border border-[#e4e7e4] bg-white p-5">
              <h2 className="text-lg font-semibold text-[#0f2a1f]">Transfer window</h2>
              <p className="mt-1 text-sm text-[#526459]">Send the exact amount before this account expires.</p>
              <dl className="mt-4 space-y-3 text-sm">
                <Row label="Generated at" value="11:00 WAT" />
                <Row label="Expires at" value="11:10 WAT" />
              </dl>
              <p className="mt-4 rounded-lg bg-[#fff6e8] px-3 py-2 text-sm text-[#9a6700]">Valid for 10 minutes. Use this account for this transfer only.</p>
            </section>
          </div>
          <button
            type="button"
            className="mt-4 inline-flex h-11 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white"
            onClick={() => {
              portal.confirmFunding();
              router.push("/dashboard/add-funds?step=pending");
            }}
          >
            I’ve Made The Transfer
          </button>
        </div>
      ) : null}

      {phase === "expired" ? (
        <div className="mt-4 w-full max-w-[1120px]">
          <section className="rounded-2xl border border-[#e4e7e4] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0f2a1f]">One-time account</h2>
              <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#fff4d9] px-2 text-[11px] font-medium text-[#80570c]"><span className="size-1.5 rounded-full bg-[#80570c]" />Expired</span>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Account number" value="0004106101" />
              <Row label="Expired at" value="11:10 WAT" />
              <Row label="Transfer amount" value={naira(transferAmount)} />
            </dl>
            <p className="mt-4 rounded-lg bg-[#fff6e8] px-3 py-2 text-sm text-[#9a6700]">Use a new account for your next transfer. If you already sent the money, check its status before sending again.</p>
          </section>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="h-11 rounded-lg bg-[#0f2a1f] px-4 text-sm text-white"
              onClick={() => {
                portal.startFunding(transferAmount);
                router.push("/dashboard/add-funds?step=transfer");
              }}
            >
              Generate New Account
            </button>
            <button
              type="button"
              className="h-11 rounded-lg border border-[#e4e4e7] bg-white px-4 text-sm"
              onClick={() => {
                portal.confirmFunding();
                router.push("/dashboard/add-funds?step=pending");
              }}
            >
              I Already Transferred
            </button>
          </div>
        </div>
      ) : null}

      {phase === "confirming" ? (
        <div className="mt-4 w-full max-w-[1120px]">
          <section className="rounded-2xl border border-[#e4e7e4] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0f2a1f]">Awaiting bank confirmation</h2>
              <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#fff4d9] px-2 text-[11px] font-medium text-[#80570c]"><span className="size-1.5 rounded-full bg-[#80570c]" />Pending</span>
            </div>
            <p className="mt-4 text-sm text-[#71717a]">Expected transfer</p>
            <p className="text-3xl font-semibold text-[#162e25]">{naira(transferAmount)}</p>
            <dl className="mt-4 space-y-3 border-t border-[#f0f2f0] pt-4 text-sm">
              <Row label="Receiving bank" value="Titan Trust Bank" />
              <Row label="Account number" value="0004106101" />
              <Row label="Beneficiary" value={`Wageet / ${portal.workspaceName}`} />
            </dl>
            <p className="mt-4 rounded-lg bg-[#eef6ef] px-3 py-2 text-sm text-[#1a6849]">Already sent the transfer? You can leave this page. The credit will appear in Funding activity once it is confirmed.</p>
          </section>
          <Link href="/transactions?type=Top-up" className="mt-4 inline-flex h-11 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm text-white">View Funding Activity</Link>
        </div>
      ) : null}

      {phase === "idle" ? (
        <>
          <section className="mt-4 w-full max-w-[720px] rounded-2xl border border-[#e4e7e4] bg-white p-5">
            <h2 className="text-lg font-semibold text-[#0f2a1f]">One-time transfer</h2>
            <p className="mt-1 text-sm text-[#526459]">Choose an amount to generate a bank account for this transfer.</p>
            <p className="mt-4 text-sm font-medium text-[#0f2a1f]">Transfer amount</p>
            <input className="mt-2 h-14 w-full rounded-xl border border-[#dce4de] px-4 text-2xl font-semibold outline-none focus:border-[#0f2a1f]" inputMode="numeric" value={shown} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} />
            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button key={preset} type="button" onClick={() => setAmount(String(preset))} className={cn("h-8 rounded-lg border px-3 text-xs", amount === String(preset) ? "border-[#0f2a1f] bg-[#f4f5ef]" : "border-[#dce4de]")}>
                  {naira(preset)}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#526459]">Enter an amount or choose a preset.</p>
            {error ? <p className="mt-2 text-sm text-[#b42318]">{error}</p> : null}
            <p className="mt-4 rounded-lg bg-[#fff4e8] px-4 py-3 text-sm text-[#9a6700]">The account expires 10 minutes after you continue.</p>
            <button type="button" className="mt-4 h-11 rounded-lg bg-[#0f2a1f] px-4 text-xs font-bold text-[#fffff4]" onClick={continueTransfer}>Continue To Transfer</button>
          </section>
          <Link href="/transactions?type=Top-up" className="mt-4 inline-flex h-11 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-xs font-medium text-[#0f2a1f]">View Funding Activity</Link>
        </>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-[#71717a]">{label}</dt>
      <dd className="font-medium text-[#162e25]">{value}</dd>
    </div>
  );
}

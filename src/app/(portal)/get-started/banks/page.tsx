"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Modal } from "@/components/portal/ui";
import { SetupPage, SupportLine, fieldClass } from "@/components/portal/setup-ui";
import { usePortal } from "@/components/portal/store";
import { cn } from "cn";

const banks = ["Access Bank", "Guaranty Trust Bank", "Zenith Bank", "United Bank for Africa"];

export default function SetupBanksPage() {
  return (
    <Suspense>
      <SetupBanksScreen />
    </Suspense>
  );
}

function SetupBanksScreen() {
  const params = useSearchParams();
  return <SetupBanksView key={params.toString()} />;
}

function SetupBanksView() {
  const portal = usePortal();
  const params = useSearchParams();
  const review = params.get("review") === "1";
  const initialEmail = params.get("modal") === "1" || params.get("menu") === "1" || params.get("entered") === "1" || params.get("invalid") === "1"
    ? portal.setupBanks[0]?.email ?? "ada@acmefoods.com"
    : review
      ? portal.setupBanks[1]?.email ?? "sam@acmefoods.com"
      : "";
  const [email, setEmail] = useState(initialEmail);
  const [bank, setBank] = useState(params.get("entered") === "1" ? "United Bank for Africa" : review ? "Access Bank" : "");
  const [account, setAccount] = useState(params.get("entered") === "1" ? "0123456791" : review ? "•••• 6791" : "");
  const [menuOpen, setMenuOpen] = useState(params.get("menu") === "1");
  const [error, setError] = useState(params.get("invalid") === "1" ? "Select a bank and enter an account number." : "");
  const [correcting, setCorrecting] = useState(review);
  const ready = Boolean(bank && account.replace(/\D/g, "").length >= 10);
  const helper = error
    ? error
    : correcting
      ? "Check the bank and re-enter the account number."
      : ready
        ? "Ready to submit for bank verification."
        : "Enter bank details to request verification.";

  function save() {
    if (!bank || account.replace(/\D/g, "").length < 10) {
      setError("Select a bank and enter an account number.");
      return;
    }
    const last = account.trim().slice(-4);
    portal.saveSetupBank(email, `${bank} · •••• ${last}`);
    setEmail("");
    setError("");
  }

  return (
    <SetupPage title="Complete Bank Details" subtitle="Add or correct bank details for employees who still need them.">
      <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap rounded-2xl border border-[#e7ebe4] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="bg-[#f6f7f4] text-xs text-[#71717a]">
              {["Invitation email", "Invitation status", "Bank details", "Bank status", "Action"].map((heading) => (
                <th key={heading} className="px-4 py-3 text-center font-medium first:text-left">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {portal.setupBanks.map((row) => (
              <tr key={row.email} className="border-t border-dashed border-[#e7ebe4]">
                <td className="px-4 py-4 text-[#0f2a1f]">{row.email}</td>
                <td className="px-4 py-4 text-center"><Tone value={row.invitation} tone="gold" /></td>
                <td className={cn("px-4 py-4 text-center", row.details === "Not provided" ? "text-[#b58105]" : "text-[#0f2a1f]")}>{row.details}</td>
                <td className="px-4 py-4 text-center"><Tone value={row.bankStatus} tone={row.bankStatus === "Verification failed" ? "red" : row.bankStatus === "Verified" ? "green" : "gold"} /></td>
                <td className="px-4 py-4 text-center">
                  {row.bankStatus === "Verified" ? <span className="text-xs text-[#17803d]">Saved</span> : (
                    <button type="button" className="inline-flex h-9 items-center rounded-lg border border-[#dce4de] bg-white px-3 text-xs font-medium text-[#0f2a1f]" onClick={() => { const failed = row.bankStatus === "Verification failed"; setEmail(row.email); setError(""); setCorrecting(failed); setBank(failed ? "Access Bank" : ""); setAccount(failed ? "•••• 6791" : ""); }}>
                      {row.bankStatus === "Verification failed" ? "Review Details" : "Add Bank Details"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 pb-4">
          <SupportLine align="left" />
        </div>
      </div>
      <Modal open={Boolean(email)} title="Bank Details" description={email} onClose={() => { setEmail(""); setCorrecting(false); }} sheet>
        <div className="space-y-3">
          <div className="relative">
            <span className="mb-1 block text-sm font-medium text-[#162e25]">Bank Name</span>
            <button type="button" className={`${fieldClass} flex items-center justify-between text-left`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              <span>{bank || "Select a Bank"}</span>
              <img src="/icons/setup/caret.svg" alt="" className="size-4" />
            </button>
            {menuOpen ? (
              <ul className="absolute z-20 mt-1 w-full rounded-lg border border-[#dce4de] bg-white p-1 shadow-lg">
                {banks.map((item) => (
                  <li key={item}>
                    <button type="button" className="w-full rounded-md px-2.5 py-2 text-left text-sm hover:bg-[#f4f5ef]" onClick={() => { setBank(item); setMenuOpen(false); }}>
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-[#162e25]">Account Number</span>
            <input className={fieldClass} placeholder="Enter account number" value={account} onChange={(event) => setAccount(event.target.value)} />
          </label>
        </div>
        <p className={cn("mt-2 text-sm", error ? "text-[#b42318]" : "text-[#4e6358]")}>{helper}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="h-10 rounded-lg border border-[#e4e4e7] px-3 text-sm" onClick={() => setEmail("")}>Cancel</button>
          <button type="button" className="h-10 rounded-lg bg-[#153a2b] px-3 text-sm text-white" onClick={save}>Confirm & Save</button>
        </div>
      </Modal>
    </SetupPage>
  );
}

function Tone({ value, tone }: { value: string; tone: "gold" | "red" | "green" }) {
  const styles = {
    gold: "bg-[#fbf1e0] text-[#b54708]",
    red: "bg-[#fdecec] text-[#d92d20]",
    green: "bg-[#e7f6ee] text-[#17803d]",
  };
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium", styles[tone])}><span className="size-1.5 rounded-full bg-current" />{value}</span>;
}

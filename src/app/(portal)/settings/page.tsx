"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Field, Modal, inputClass } from "@/components/portal/ui";
import { SettingsFrame, SettingsPanel } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";

const emailSteps = ["email", "password", "code", "current", "next", "done", "recovery", "recovered"] as const;
type EmailStep = (typeof emailSteps)[number];

export default function SettingsPage() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const modal = params.get("modal");
  const noticeParam = params.get("notice");
  const [editOpen, setEditOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [name, setName] = useState(portal.profile.name);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<"saved" | "pending" | "updated" | null>(null);
  const initials = portal.profile.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => {
    setEditOpen(modal === "edit");
    setEmailOpen(emailSteps.includes(modal as EmailStep));
    setResetOpen(modal === "reset" || modal === "reset-sent");
    if (noticeParam === "pending" || noticeParam === "updated") setNotice(noticeParam);
    if ((modal === "done" || noticeParam === "updated") && portal.profile.email.toLowerCase() !== "shai@acmefoods.com") {
      portal.changeEmail("shai@acmefoods.com");
    }
  }, [modal, noticeParam]);

  function closeDialog() {
    setEditOpen(false);
    setEmailOpen(false);
    setResetOpen(false);
    if (modal) router.replace(notice ? `/settings?notice=${notice}` : "/settings");
  }

  return (
    <SettingsFrame description="Manage your administrator profile and sign-in details." aside={
      <aside className="rounded-[12px] border border-[#dce4dd] bg-white px-4 py-6 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-[#e6f2e6] text-2xl font-semibold tracking-[-0.4px] text-[#226b49]">{initials}</span>
        <p className="mt-2 text-lg font-semibold text-[#142e24]">{portal.profile.name}</p>
        <p className="text-sm text-[#52665b]">{portal.profile.email}</p>
        <p className="mt-2 inline-flex h-6 items-center gap-1 rounded-full bg-[#e7f2e4] px-2 text-[11px] font-medium text-[#206a49]">
          <img src="/icons/settings/check.svg" alt="" className="size-3" />
          Active administrator
        </p>
      </aside>
    }>
      <SettingsPanel title="Personal information" description="Your name appears beside changes you make in the employer portal." icon="/icons/settings/user-lg.svg" tile="bg-[#e6f2e6]">
        <label className="mt-3 block text-sm">
          <span className="font-medium text-[#142e24]">Display name</span>
          <input readOnly value={portal.profile.name} className="mt-1.5 h-11 w-full rounded-lg border border-[#dce4dd] bg-white px-3 text-sm text-[#142e24]" />
        </label>
        <div className="mt-3">
          <span className="text-sm font-medium text-[#142e24]">Sign-in email</span>
          <div className="mt-1.5 flex h-11 items-center justify-between gap-2 rounded-lg border border-[#dce4dd] px-3">
            <span className="min-w-0 truncate text-sm text-[#142e24]">{portal.profile.email}</span>
            <button type="button" className="inline-flex h-[30px] shrink-0 items-center rounded-md border border-[#dfe5dd] bg-white px-2.5 text-[13px] font-medium text-[#142e24]" onClick={() => setEmailOpen(true)}>Change email</button>
          </div>
        </div>
        <div className="mt-3 flex h-14 items-center justify-end">
          <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-[#113829] px-3 text-[13px] font-medium text-white" onClick={() => { setName(portal.profile.name); setError(""); setEditOpen(true); }}>
            <img src="/icons/settings/edit.svg" alt="" className="size-[15px]" />
            Edit profile
          </button>
        </div>
        {notice === "saved" ? <p className="mb-3 flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/check.svg" alt="" className="size-3.5" />Your profile has been saved.</p> : null}
        {notice === "pending" ? <p className="mb-3 flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/check.svg" alt="" className="size-3.5" />Awaiting verification · <Link href="/help/new" className="font-medium underline">Review request</Link></p> : null}
        {notice === "updated" ? <p className="mb-3 flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/check.svg" alt="" className="size-3.5" />Sign-in email updated · <Link href="/settings/audit" className="font-medium underline">View audit log</Link></p> : null}
      </SettingsPanel>
      <section className="mt-4 rounded-[12px] border border-[#dce4dd] bg-white px-1.5 pt-4 pb-2.5">
        <h2 className="px-[13px] text-lg font-semibold text-[#142e24]">Password & sign-in</h2>
        <div className="mx-[13px] mt-2.5 h-px bg-[#e9ede8]" />
        <button type="button" className="flex h-[60px] w-full items-center justify-between px-[13px] text-left" onClick={() => setResetOpen(true)}>
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#f1ecf6]">
              <img src="/icons/settings/key.svg" alt="" className="size-[15.6px]" />
            </span>
            <span>
              <span className="block text-[15px] font-medium text-[#142e24]">Reset password</span>
              <span className="block text-sm text-[#52665b]">Send a reset link to your administrator sign-in email.</span>
            </span>
          </span>
          <img src="/icons/settings/chev.svg" alt="" className="size-[15px]" />
        </button>
      </section>
      <Modal open={editOpen} closeButton title="Edit profile" description="Update the name shown on your administrator account." onClose={closeDialog}>
        <form onSubmit={(event) => { event.preventDefault(); if (name.trim().length < 2) { setError("Enter a display name."); return; } portal.saveProfile({ ...portal.profile, name: name.trim() }); setNotice("saved"); closeDialog(); }} className="space-y-3">
          <Field label="Display name" error={error}><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={closeDialog}>Cancel</button>
            <button type="submit" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">Save changes</button>
          </div>
        </form>
      </Modal>
      <EmailChange key={modal ?? "email"} open={emailOpen} initialStep={emailSteps.includes(modal as EmailStep) ? modal as EmailStep : "email"} onClose={closeDialog} onUpdated={() => setNotice("updated")} onPending={() => setNotice("pending")} />
      <ResetPassword key={modal ?? "reset"} open={resetOpen} initialSent={modal === "reset-sent"} onClose={closeDialog} />
    </SettingsFrame>
  );
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function EmailChange({ open, initialStep, onClose, onUpdated, onPending }: { open: boolean; initialStep: EmailStep; onClose: () => void; onUpdated: () => void; onPending: () => void }) {
  const portal = usePortal();
  const [step, setStep] = useState<EmailStep>(initialStep);
  const [email, setEmail] = useState(initialStep === "email" ? "" : "shai@acmefoods.com");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const [error, setError] = useState("");

  function close() {
    setStep("email");
    setEmail("");
    setPassword("");
    setCode("");
    setRecovery("");
    setError("");
    onClose();
  }

  if (step === "done") {
    return (
      <Modal open={open} closeButton title="Your sign-in email has changed" description="Use this address the next time you sign in. Your workspace access carries over." onClose={close}>
        <p className="text-sm text-[#52665b]">Verified sign-in email</p>
        <p className="mt-1.5 rounded-lg border border-[#dce4dd] bg-[#f7f8f6] px-3 py-2.5 text-sm text-[#142e24]">{portal.profile.email}</p>
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/check.svg" alt="" className="size-3.5" />A security notice was sent to your previous address.</p>
        <button type="button" className="mt-3 text-sm font-medium text-[#142e24]" onClick={() => portal.notify("Security notice sent to your previous sign-in email.")}>View security email</button>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Link href="/settings/audit" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={close}>View audit log</Link>
          <button type="button" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={close}>Back to settings</button>
        </div>
      </Modal>
    );
  }

  if (step === "current" || step === "next") {
    const current = step === "current";
    return (
      <Modal
        open={open}
        closeButton
        title={current ? "Approve from your current email" : "Verify your new email"}
        description={current ? "We sent an approval link to your current inbox. Your sign-in email stays active while the change is pending." : "Open the verification link in your new inbox. You can keep using your current address until verification is complete."}
        onClose={close}
      >
        <p className="text-sm text-[#52665b]">{current ? "Approval link sent to" : "Verification link sent to"}</p>
        <p className="mt-1.5 rounded-lg border border-[#dce4dd] bg-[#f7f8f6] px-3 py-2.5 text-sm text-[#142e24]">{current ? portal.profile.email : email}</p>
        {current ? (
          <>
            <p className="mt-3 text-sm text-[#52665b]">Requested address</p>
            <p className="mt-1.5 rounded-lg border border-[#dce4dd] bg-[#f7f8f6] px-3 py-2.5 text-sm text-[#142e24]">{email}</p>
          </>
        ) : null}
        <div className="mt-3 space-y-2">
          <button type="button" className="block text-sm font-medium text-[#142e24]" onClick={() => portal.notify(current ? "Approval link resent." : "Verification link resent.")}>{current ? "Resend approval link" : "Resend verification link"}</button>
          {current ? <button type="button" className="block text-sm font-medium text-[#142e24]" onClick={() => { setError(""); setStep("recovery"); }}>I can’t access this inbox</button> : null}
          <button type="button" className="block text-sm font-medium text-[#142e24]" onClick={close}>Cancel email change</button>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={close}>Back to settings</button>
          <button type="button" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={() => {
            if (current) { setStep("next"); return; }
            const message = portal.changeEmail(email);
            if (message) { setError(message); return; }
            onUpdated();
            setStep("done");
          }}>{current ? "Open current inbox" : "Open new inbox"}</button>
        </div>
      </Modal>
    );
  }

  if (step === "recovery" || step === "recovered") {
    return (
      <Modal
        open={open}
        closeButton
        title={step === "recovered" ? "Recovery request received" : "Recover account access"}
        description={step === "recovered" ? "Wageet Support will review your request and verify ownership before any account details are changed." : "Give Wageet Support an email where we can reach you. We’ll verify your identity and organisation ownership through a contact already on file."}
        onClose={close}
      >
        {step === "recovery" ? <p className="-mt-2 mb-3 text-xs text-[#52665b]"><span className="font-semibold text-[#142e24]">wageet</span> Account security</p> : null}
        {step === "recovered" ? (
          <div className="space-y-3">
            <p className="text-sm text-[#52665b]">Reply address</p>
            <p className="font-medium text-[#142e24]">{recovery}</p>
            <p className="text-sm text-[#52665b]">Your request is awaiting review.</p>
            <div className="flex justify-end"><button type="button" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={close}>Back to settings</button></div>
          </div>
        ) : (
          <form className="space-y-3" onSubmit={(event) => {
            event.preventDefault();
            if (!validEmail(recovery)) { setError("Enter a complete email address."); return; }
            setError("");
            onPending();
            setStep("recovered");
          }}>
            <Field label="Reachable email" error={error}><input className={inputClass} placeholder="name@company.com" value={recovery} onChange={(event) => setRecovery(event.target.value)} /></Field>
            <p className="flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/check.svg" alt="" className="size-3.5" />This address is for follow-up. Your sign-in email stays active.</p>
            <div className="flex justify-end gap-2">
              <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => { setError(""); setStep("password"); }}>Cancel</button>
              <button type="submit" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">Request recovery</button>
            </div>
          </form>
        )}
      </Modal>
    );
  }

  const checking = step === "email" && error;
  return (
    <Modal
      open={open}
      closeButton
      title={checking ? "Check the new email" : step === "password" ? "Confirm your password" : step === "code" ? "Verify your identity" : "Change sign-in email"}
      description={checking ? "Use a different, valid email address for this account." : step === "password" ? "Verify your identity before we send a link to your current inbox." : step === "code" ? "Enter the six-digit code from your enrolled authenticator." : "Enter the email you want to use to sign in to Wageet."}
      onClose={close}
    >
      {step === "email" ? (
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          if (!validEmail(email) || email.trim().toLowerCase() === portal.profile.email.toLowerCase()) {
            setError("Enter a complete email address that differs from your current one.");
            return;
          }
          setError("");
          setStep("password");
        }}>
          <Field label="Current sign-in email"><input className={inputClass} value={portal.profile.email} readOnly /></Field>
          <Field label="New sign-in email" error={error}><input className={inputClass} placeholder="name@company.com" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={close}>Cancel</button>
            <button type="submit" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">Continue</button>
          </div>
        </form>
      ) : null}
      {step === "password" ? (
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          if (password.trim().length < 8) { setError("That password didn’t match. Try again."); return; }
          setError("");
          setStep("code");
        }}>
          <Field label="New sign-in email"><input className={inputClass} value={email} readOnly /></Field>
          <Field label="Current password" error={error}><input className={inputClass} type="password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>
          <button type="button" className="text-sm font-medium text-[#142e24]" onClick={() => { setError(""); setStep("recovery"); }}>Can’t access your password or inbox?</button>
          <div className="flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => { setError(""); setStep("email"); }}>Back</button>
            <button type="submit" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">Verify password</button>
          </div>
        </form>
      ) : null}
      {step === "code" ? (
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          if (!/^\d{6}$/.test(code.trim()) || code.trim() === "000000") { setError("That code didn’t match. Enter the current code."); return; }
          setError("");
          setStep("current");
        }}>
          <Field label="New sign-in email"><input className={inputClass} value={email} readOnly /></Field>
          <Field label="Authenticator code" error={error}><input className={inputClass} inputMode="numeric" placeholder="6-digit code" value={code} onChange={(event) => setCode(event.target.value)} /></Field>
          <button type="button" className="text-sm font-medium text-[#142e24]" onClick={() => { setError(""); setStep("recovery"); }}>Can’t use your authenticator?</button>
          <div className="flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => { setError(""); setStep("password"); }}>Back</button>
            <button type="submit" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">Verify identity</button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}

function ResetPassword({ open, initialSent, onClose }: { open: boolean; initialSent: boolean; onClose: () => void }) {
  const portal = usePortal();
  const [sent, setSent] = useState(initialSent);
  function close() {
    setSent(false);
    onClose();
  }
  return (
    <Modal open={open} closeButton title="Reset password" description="Use your verified sign-in address to recover access." onClose={close}>
      <p className="text-sm font-medium text-[#142e24]">Send reset link to</p>
      <p className="mt-1.5 rounded-lg border border-[#dce4dd] bg-[#f7f8f6] px-3 py-2.5 text-sm text-[#142e24]">{portal.profile.email}</p>
      {sent ? <p className="mt-3 flex items-center gap-2 rounded-lg bg-[#e7f2e4] px-3 py-2 text-sm text-[#206a49]"><img src="/icons/settings/mail.svg" alt="" className="size-3.5" />Reset link requested. Check your sign-in email.</p> : null}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={close}>Close</button>
        <button type="button" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={() => setSent(true)}>
          <img src="/icons/settings/mail.svg" alt="" className="size-3.5 brightness-0 invert" />
          Send reset link
        </button>
      </div>
    </Modal>
  );
}

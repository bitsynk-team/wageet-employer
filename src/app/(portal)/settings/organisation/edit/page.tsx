"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/components/portal/store";

export default function EditOrganisationPage() {
  const portal = usePortal();
  const router = useRouter();
  const org = portal.organisation;
  const [legal, setLegal] = useState(org.name);
  const [display, setDisplay] = useState(org.displayName ?? "Acme Foods");
  const [country, setCountry] = useState(org.location);
  const [email, setEmail] = useState(org.contactEmail);
  const [logoName, setLogoName] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const initials = (display || legal || "AF").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "AF";

  function onFile(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Use a PNG or JPG up to 5 MB.");
      return;
    }
    setError("");
    setLogoName(file.name);
  }

  function save() {
    if (!legal.trim() || !display.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Fields marked * are required.");
      return;
    }
    portal.saveOrganisation({ ...org, name: legal.trim(), displayName: display.trim(), location: country.trim() || "Nigeria", contactEmail: email.trim(), contactName: display.trim() });
    router.push("/settings/organisation");
  }

  return (
    <div className="px-4 py-6 sm:px-7">
      <h1 className="text-[29px] font-semibold tracking-[-0.4px] text-[#142e24]">Edit organisation</h1>
      <p className="mt-1 text-[15px] text-[#52665b]">Update the company details your employees see in Wageet.</p>
      <section className="mt-5 max-w-3xl rounded-[12px] border border-[#dce4dd] bg-[#f7f8f6] p-5">
        <p className="text-xs text-[#fa4d01]">Fields marked * are required.</p>
        <p className="mt-4 text-sm font-medium text-[#142e24]">Company logo</p>
        <div className="mt-3 flex gap-4">
          <span className="inline-flex size-16 items-center justify-center rounded-xl border border-[#dce4dd] bg-white text-lg text-[#52655b]">{initials}</span>
          <div>
            <p className="text-sm text-[#142e24]">Help employees recognize your organization in Wageet.</p>
            <p className="mt-1 text-xs text-[#52665b]">PNG or JPG · Up to 5 MB · Square image recommended</p>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(event) => onFile(event.target.files?.[0])} />
            <div className="mt-2 flex gap-2">
              <button type="button" className="h-9 rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm" onClick={() => fileRef.current?.click()}>{logoName ? "Replace logo" : "Upload logo"}</button>
              {logoName ? <button type="button" className="h-9 px-3 text-sm text-[#b42318]" onClick={() => setLogoName("")}>Remove</button> : null}
            </div>
            {logoName ? <p className="mt-1 text-xs text-[#17803d]">{logoName}</p> : null}
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Legal organization name *" value={legal} onChange={setLegal} />
          <Field label="Display name *" value={display} onChange={setDisplay} />
          <Field label="Registered country" value={country} onChange={setCountry} />
          <Field label="Workspace time zone" value="Africa/Lagos · WAT" readOnly />
          <div className="sm:col-span-2">
            <Field label="Employee contact email *" value={email} onChange={setEmail} />
          </div>
        </div>
        {error ? <p className="mt-3 text-sm text-[#b42318]">{error}</p> : null}
        <button type="button" onClick={save} className="mt-5 h-11 w-full rounded-lg bg-[#113829] text-sm font-medium text-white">Save changes</button>
      </section>
    </div>
  );
}

function Field({ label, value, onChange, readOnly }: { label: string; value: string; onChange?: (value: string) => void; readOnly?: boolean }) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-[#142e24]">{label}</span>
      <input value={value} readOnly={readOnly} onChange={(event) => onChange?.(event.target.value)} className={`mt-1.5 h-11 w-full rounded-lg border border-[#dce4dd] px-3 ${readOnly ? "bg-[#f4f6f3]" : "bg-white"}`} />
    </label>
  );
}

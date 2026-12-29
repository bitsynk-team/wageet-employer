"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { actionsFromAccess, blankAccess, roleAreas, type RoleAccess } from "@/lib/role-areas";
import { AccessMatrix } from "@/components/portal/access-matrix";
import { RoleError, RoleIcon, roleFieldClass, rolePrimaryButton, roleQuietButton } from "@/components/portal/roles-ui";
import { usePortal } from "@/components/portal/store";

export default function PermissionSetPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#53675e]">Loading permission set…</p>}>
      <PermissionSetContent />
    </Suspense>
  );
}

function PermissionSetContent() {
  const params = useParams<{ setId: string }>();
  const search = useSearchParams();
  const creating = params.setId === "new";
  const portal = usePortal();
  const router = useRouter();
  const existing = creating ? undefined : portal.permissionSets.find((item) => item.id === params.setId);
  const fundingDemo = search.get("demo") === "funding";
  const [name, setName] = useState(fundingDemo ? "Funding operations" : existing?.name ?? "");
  const [access, setAccess] = useState<RoleAccess>(fundingDemo ? fundingAccess() : existing ? accessFromLabels(existing.actions) : blankAccess());
  const [error, setError] = useState("");
  const count = actionsFromAccess(access).length;

  useEffect(() => {
    if (search.get("demo") === "funding") {
      setName("Funding operations");
      setAccess(fundingAccess());
    }
    if (search.get("error") === "1") setError("Enter a permission set name and select at least one action.");
  }, [search]);

  function save() {
    const actions = actionsFromAccess(access);
    if (!name.trim() || actions.length === 0) {
      setError("Enter a permission set name and select at least one action.");
      return;
    }
    if (creating) {
      const message = portal.createPermissionSet({ name, actions });
      if (message) {
        setError(message);
        return;
      }
    } else if (existing) {
      portal.savePermissionSet(existing.id, actions, name);
    }
    router.push("/roles?tab=permissions");
  }

  if (!creating && !existing) {
    return <div className="px-4 py-6 text-sm">That permission set is not in this workspace. <Link href="/roles?tab=permissions" className="font-medium">Permissions</Link></div>;
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">{creating && !fundingDemo ? "Create permission set" : "Edit permission set"}</h1>
      <p className="mt-1 text-sm text-[#53675e]">Name this set and select the Wageet actions it grants.</p>
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="rounded-[12px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#112c23]">Set details</h2>
            <label className="mt-4 block text-sm">
              <span className="font-medium text-[#112c23]">Permission set name</span>
              <input value={name} placeholder="e.g. Funding operations" onChange={(event) => setName(event.target.value)} className={`mt-1.5 ${roleFieldClass}`} />
            </label>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-[#53675e]">Selected</span>
              <span className="font-medium text-[#112c23]">{count} action{count === 1 ? "" : "s"}</span>
            </div>
          </section>
          <aside className="rounded-[12px] bg-[#f4f6f3] p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#112c23]"><RoleIcon name="info" />Role access</h2>
            <p className="mt-2 text-sm text-[#53675e]">Assign the set to a role to grant access. Editing a saved set updates access for every role using it.</p>
          </aside>
        </div>
        <section className="rounded-[12px] border border-[#dfe5df] p-4">
          <h2 className="font-semibold text-[#112c23]">Wageet actions</h2>
          <p className="mt-1 text-sm text-[#53675e]">Additional actions include view access. Permission sets cannot grant payroll approval.</p>
          <div className="mt-3"><AccessMatrix access={access} onChange={setAccess} extraHeading="Additional action" /></div>
        </section>
      </div>
      {error ? <RoleError>{error}</RoleError> : null}
      <div className="mt-6 flex justify-end gap-2 border-t border-[#dfe5df] pt-4">
        <Link href="/roles?tab=permissions" className={roleQuietButton}>Cancel</Link>
        <button type="button" onClick={save} className={rolePrimaryButton}>Save permission set</button>
      </div>
    </div>
  );
}

function accessFromLabels(actions: string[]): RoleAccess {
  const access = blankAccess();
  for (const area of roleAreas) {
    if (actions.includes(area.view)) access[area.id].view = true;
    if (actions.includes(area.extra)) {
      access[area.id].extra = true;
      access[area.id].view = true;
    }
  }
  return access;
}

function fundingAccess(): RoleAccess {
  const access = blankAccess();
  access.funding = { view: true, extra: true };
  return access;
}

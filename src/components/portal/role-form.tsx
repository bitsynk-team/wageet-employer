"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { accessFromActions, blankAccess, hasAnyAccess, roleAreas, type RoleAccess } from "@/lib/role-areas";
import { AccessMatrix } from "@/components/portal/access-matrix";
import { RoleError, RoleIcon, RoleSetPicker, rolePrimaryButton, roleQuietButton, roleFieldClass } from "@/components/portal/roles-ui";
import { usePortal } from "@/components/portal/store";

export function RoleForm({ roleId }: { roleId?: string }) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#53675e]">Loading role…</p>}>
      <RoleFormContent roleId={roleId} />
    </Suspense>
  );
}

function RoleFormContent({ roleId }: { roleId?: string }) {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const existing = portal.roles.find((item) => item.id === roleId);
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [setIds, setSetIds] = useState<string[]>(existing?.setIds ?? []);
  const [manual, setManual] = useState<RoleAccess>(stripSets(existing?.access ?? blankAccess(), actionsFor(portal.permissionSets, existing?.setIds ?? [])));
  const [error, setError] = useState("");
  const [setsOpen, setSetsOpen] = useState(false);
  const selectedActions = actionsFor(portal.permissionSets, setIds);
  const access = useMemo(() => accessFromActions(selectedActions, manual), [manual, selectedActions]);
  const locked = lockKeys(selectedActions);

  useEffect(() => {
    if (params.get("duplicate") === "1") setName("People operations");
    if (params.get("error") === "1") setError("Add a unique role name and select at least one permission to save.");
    setSetsOpen(params.get("sets") === "1");
    if (params.get("sets") === "1" && portal.permissionSets[0]) setSetIds([portal.permissionSets[0].id]);
  }, [params, portal.permissionSets]);

  function toggleSet(id: string) {
    setSetIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function save() {
    if (!hasAnyAccess(access) && setIds.length === 0) {
      setError("Add a unique role name and select at least one permission to save.");
      return;
    }
    const input = { name, description, access, setIds };
    const message = existing ? portal.updateRole(existing.id, input) : portal.createRole(input);
    if (message) {
      setError(message);
      return;
    }
    const id = existing?.id ?? name.trim().toLowerCase().replace(/\s+/g, "-");
    router.push(`/roles/${id}`);
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">{existing ? "Edit permissions" : "Create role"}</h1>
      <p className="mt-1 text-sm text-[#53675e]">{existing ? `Choose the actions ${existing.name} can take in ${portal.workspaceName}.` : `Name the role and choose the actions its members can take in ${portal.workspaceName}.`}</p>
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="rounded-[12px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#112c23]">Role details</h2>
            <label className="mt-4 block text-sm">
              <span className="font-medium text-[#112c23]">Role name</span>
              <input value={name} placeholder="e.g. Accountant" onChange={(event) => setName(event.target.value)} className={`mt-1.5 ${roleFieldClass}`} />
            </label>
            <label className="mt-4 block text-sm">
              <span className="font-medium text-[#112c23]">Description (optional)</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1.5 h-24 w-full rounded-[7px] border border-[#dfe5df] px-3 py-2 text-sm text-[#112c23] outline-none focus:border-[#216746]" />
            </label>
            <p className="mt-2 text-xs text-[#53675e]">Give the role a name your team will recognise.</p>
          </section>
          <section className="rounded-[12px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#112c23]">Permission sets</h2>
            <p className="mt-1 text-sm text-[#53675e]">Apply saved actions to this role.</p>
            <div className="mt-3">
              <RoleSetPicker sets={portal.permissionSets} selectedIds={setIds} onToggle={toggleSet} defaultOpen={setsOpen} />
            </div>
            <Link href="/roles/permissions/new" className={`mt-3 ${roleQuietButton} w-full`}>
              <RoleIcon name="plus-dark" />
              Create permission set
            </Link>
          </section>
        </div>
        <section className="rounded-[12px] border border-[#dfe5df] p-4">
          <h2 className="font-semibold text-[#112c23]">Workspace permissions</h2>
          <p className="mt-1 text-sm text-[#53675e]">Locks show inherited actions. Only the named payroll approver can approve salary payments.</p>
          <div className="mt-3"><AccessMatrix access={access} locked={locked} onChange={setManual} /></div>
        </section>
      </div>
      {error ? <RoleError>{error}</RoleError> : null}
      <div className="mt-6 flex justify-end gap-2 border-t border-[#dfe5df] pt-4">
        <Link href={existing ? `/roles/${existing.id}` : "/roles"} className={roleQuietButton}>Cancel</Link>
        <button type="button" onClick={save} className={rolePrimaryButton}>Save role</button>
      </div>
    </div>
  );
}

function actionsFor(sets: { id: string; actions: string[] }[], ids: string[]) {
  return sets.filter((set) => ids.includes(set.id)).flatMap((set) => set.actions);
}

function lockKeys(actions: string[]) {
  const keys = new Set<string>();
  for (const area of roleAreas) {
    if (actions.includes(area.view)) keys.add(`${area.id}:view`);
    if (actions.includes(area.extra)) {
      keys.add(`${area.id}:view`);
      keys.add(`${area.id}:extra`);
    }
  }
  return keys;
}

function stripSets(access: RoleAccess, actions: string[]): RoleAccess {
  const next = accessFromActions([], access);
  for (const area of roleAreas) {
    if (actions.includes(area.view)) next[area.id].view = next[area.id].extra;
    if (actions.includes(area.extra)) next[area.id].extra = false;
    if (!next[area.id].extra && actions.includes(area.view)) next[area.id].view = false;
  }
  return next;
}

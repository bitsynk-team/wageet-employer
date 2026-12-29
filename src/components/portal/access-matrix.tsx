"use client";

import { roleAreas, type RoleAccess } from "@/lib/role-areas";
import { RoleIcon } from "@/components/portal/roles-ui";

export function AccessMatrix({
  access,
  locked = new Set<string>(),
  onChange,
  extraHeading = "Additional access",
}: {
  access: RoleAccess;
  locked?: Set<string>;
  onChange?: (next: RoleAccess) => void;
  extraHeading?: string;
}) {
  function toggle(id: string, key: "view" | "extra") {
    if (!onChange || locked.has(`${id}:${key}`)) return;
    const current = access[id] ?? { view: false, extra: false };
    const next = { ...current, [key]: !current[key] };
    if (key === "extra" && next.extra) next.view = true;
    if (key === "view" && !next.view) next.extra = false;
    onChange({ ...access, [id]: next });
  }

  return (
    <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="bg-[#f4f6f3] text-xs text-[#53675e]">
            {["Area", "View access", extraHeading].map((heading) => (
              <th key={heading} className="px-3 py-2.5 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {roleAreas.map((area) => {
            const grant = access[area.id] ?? { view: false, extra: false };
            return (
              <tr key={area.id} className="border-t border-[#dfe5df]">
                <td className="px-3 py-3 font-medium text-[#112c23]">{area.label}</td>
                <td className="px-3 py-3">
                  <Check label={area.view} checked={grant.view} locked={locked.has(`${area.id}:view`)} disabled={!onChange} onClick={() => toggle(area.id, "view")} />
                </td>
                <td className="px-3 py-3">
                  <Check label={area.extra} checked={grant.extra} locked={locked.has(`${area.id}:extra`)} disabled={!onChange} onClick={() => toggle(area.id, "extra")} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Check({ label, checked, locked, disabled, onClick }: { label: string; checked: boolean; locked?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="inline-flex items-center gap-2 text-left text-[#112c23] disabled:cursor-default">
      {locked ? (
        <RoleIcon name="lock" className="size-[15px]" />
      ) : (
        <span className={`inline-flex size-4 items-center justify-center rounded-[3px] border ${checked ? "border-[#216746] bg-[#216746]" : "border-[#dfe5df] bg-white"}`}>
          {checked ? <RoleIcon name="check-white" className="size-3" /> : null}
        </span>
      )}
      {label}
    </button>
  );
}

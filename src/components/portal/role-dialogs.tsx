import { RoleIcon, roleDangerButton, rolePrimaryButton, roleQuietButton } from "@/components/portal/roles-ui";

export const quietButton = roleQuietButton;
export const primaryButton = rolePrimaryButton;
export const dangerButton = roleDangerButton;

export function DialogActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 flex justify-end gap-2.5 border-t border-[#dfe5df] pt-5">{children}</div>;
}

export function MemberRow({ name }: { name: string }) {
  return (
    <div className="flex h-[61px] items-center gap-3 rounded-lg bg-[#f4f6f3] px-3.5">
      <RoleIcon name="user" className="size-[21px]" />
      <span className="text-base font-medium text-[#112c23]">{name}</span>
    </div>
  );
}

export function TrashIcon() {
  return <RoleIcon name="trash" />;
}

export function MailIcon() {
  return <RoleIcon name="mail" />;
}

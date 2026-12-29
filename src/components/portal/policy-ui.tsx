"use client";

import { useEffect } from "react";

export function PolicyIcon({ name, className = "size-4 shrink-0" }: { name: string; className?: string }) {
  return <img src={`/icons/policy/${name}.svg`} alt="" className={className} />;
}

export const policyPrimaryButton = "inline-flex h-[38px] items-center justify-center rounded-[7px] bg-[#112c23] px-4 text-sm font-medium text-white";
export const policyQuietButton = "inline-flex h-[38px] items-center justify-center rounded-[7px] border border-[#dfe5df] bg-white px-4 text-sm font-medium text-[#112c23]";
export const policyDangerButton = "inline-flex h-[38px] items-center justify-center rounded-[7px] bg-[#a3292d] px-4 text-sm font-medium text-white";

export function PolicyDialog({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#0f2a1f]/45" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="policy-dialog-title" className="relative z-10 w-full max-w-[466px] rounded-2xl border border-[#dfe5df] bg-white px-6 pt-5 pb-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#fcf3dd]">
            <PolicyIcon name="warn" className="size-5" />
          </span>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex size-8 items-center justify-center">
            <PolicyIcon name="close" />
          </button>
        </div>
        <h2 id="policy-dialog-title" className="mt-3 text-[20px] leading-7 font-semibold text-[#112c23]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-5 text-[#53675e]">{description}</p>
        <div className="mt-5 flex justify-end gap-2 border-t border-[#dfe5df] pt-4">{children}</div>
      </div>
    </div>
  );
}

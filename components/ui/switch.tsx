"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

type SwitchProps = React.ComponentProps<typeof BaseSwitch.Root> & {
  /** The statement that is true when on: "NEXORA responde en WhatsApp". */
  label: string;
};

/** A preference that applies immediately, with no Save button. */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-3 text-label text-ink", className)}>
      <BaseSwitch.Root
        className="relative h-5 w-9 shrink-0 rounded-full border border-line-control bg-surface-sunken transition-colors duration-200 ease-out data-[checked]:border-brand data-[checked]:bg-brand"
        {...props}
      >
        <BaseSwitch.Thumb className="block size-3.5 translate-x-[2px] rounded-full bg-ink-muted transition-[transform,background-color] duration-200 ease-out data-[checked]:translate-x-[18px] data-[checked]:bg-on-brand" />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}

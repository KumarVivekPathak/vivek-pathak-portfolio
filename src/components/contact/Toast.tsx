import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ToastState } from "./useOpenMail";

/** Light pill, bottom-centre of the stage. The live region is always mounted so it announces reliably. */
const Toast = ({ toast, visible }: { toast: ToastState | null; visible: boolean }) => (
  <div
    role="status"
    aria-live="polite"
    className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center px-4"
  >
    {toast && (
      <div
        key={toast.id}
        className={cn(
          "flex items-center gap-2.5 rounded-full bg-fg py-2 pr-4 pl-2 text-sm text-ink shadow-[0_10px_40px_-10px_rgb(0_0_0/0.6)]",
          "transition-[opacity,translate] duration-400 ease-expo-out motion-reduce:transition-none",
          visible ? "translate-y-0 opacity-100 starting:translate-y-6 starting:opacity-0" : "translate-y-6 opacity-0",
        )}
      >
        <span aria-hidden className="grid size-6 place-items-center rounded-full bg-aqua">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
        <span>Opening your mail app…</span>
      </div>
    )}
  </div>
);

export default Toast;

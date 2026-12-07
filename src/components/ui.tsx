"use client";
import clsx from "clsx";
import { Loader2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { FOCUS_MODE } from "@/lib/focus";

export const cx = clsx;

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "dark"; size?: "sm" | "md" | "lg"; loading?: boolean; icon?: ReactNode };
export function Button({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        size === "sm" && "h-8 px-3.5 text-xs",
        size === "md" && "h-10 px-5 text-sm",
        size === "lg" && "h-12 px-7 text-[15px]",
        variant === "primary" && "btn-blue hover:-translate-y-px",
        variant === "secondary" && "bg-white/80 text-ink border border-white shadow-[0_6px_18px_-12px_rgba(56,72,130,.45)] hover:bg-white dark:bg-white/10 dark:border-white/10",
        variant === "ghost" && "text-ink hover:bg-white/70 dark:hover:bg-white/10",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        variant === "dark" && "bg-[#151a26] text-white hover:bg-black shadow-[0_10px_24px_-12px_rgba(0,0,0,.6)] dark:bg-white dark:text-[#151a26] dark:hover:bg-white/90",
        className,
      )}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx("glass rounded-[28px]", className)}>{children}</div>;
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  );
}

const inputCls = "w-full rounded-2xl border border-white bg-white/80 px-4 py-2 text-sm text-ink outline-none transition placeholder:text-muted/70 shadow-[inset_0_1px_2px_rgba(30,40,80,.04)] hover:border-[#d7defb] focus:border-brand/60 focus:ring-4 focus:ring-brand/10 dark:border-white/10 dark:bg-white/5";
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(inputCls, "h-11", className)} />;
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx(inputCls, "min-h-[88px] resize-y", className)} />;
export const Select = ({ className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(inputCls, "h-11", className)}>{children}</select>;

export function Badge({ children, tone = "gray", className }: { children: ReactNode; tone?: "gray" | "pink" | "green" | "amber" | "red" | "blue" | "violet"; className?: string }) {
  const tones = {
    gray: "bg-[#eef1f8] text-muted border-transparent dark:bg-white/10", pink: "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/30",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30",
    amber: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30",
    red: "bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:border-red-500/30",
    blue: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/30",
    violet: "bg-violet-50 text-violet-700 border-transparent dark:bg-violet-500/15 dark:text-violet-300",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full border border-transparent px-2.5 py-0.5 text-[11px] font-medium", tones[tone], className)}>{children}</span>;
}

export const STATUS_TONE: Record<string, "gray" | "pink" | "green" | "amber" | "red" | "blue" | "violet"> = {
  draft: "gray", confirmed: "blue", in_production: "violet", review: "amber", approved: "green", delivered: "green", rejected: "red",
  queued: "gray", running: "violet", succeeded: "green", failed: "red", scheduled: "blue", published: "green", archived: "gray",
};
export const StatusBadge = ({ status }: { status: string }) => <Badge tone={STATUS_TONE[status] || "gray"}>{status.replace(/_/g, " ")}</Badge>;

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cx("size-5 animate-spin text-muted", className)} />;
}

export function PageHeader({ title, subtitle, actions, icon }: { title: string; subtitle?: string; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="page-in mb-7 mt-1 flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="hidden">{icon}</div>}
        {/* Mitra (the one AI agent) lives here on pages without a hero banner. */}
        {!FOCUS_MODE && <div data-agent-home aria-hidden className="-my-2 size-[76px] shrink-0" />}
        <div className="min-w-0">
          <h1 className="font-light-display text-[34px] leading-tight md:text-[40px]">{title}</h1>
          {subtitle && <p className="mt-1 text-[14px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-[#cfd7f3] bg-white/50 px-6 py-14 text-center dark:border-white/15 dark:bg-white/5">
      {icon && <div className="mb-3 text-muted">{icon}</div>}
      <p className="font-medium">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#c9d0e3]/40 p-4 backdrop-blur-md dark:bg-black/50" onMouseDown={onClose}>
      <div className={cx("page-in max-h-[90vh] w-full overflow-y-auto rounded-[32px] border border-[#e4e7f1] bg-white p-8 shadow-[0_40px_90px_-30px_rgba(40,55,110,.45)] backdrop-blur-2xl scrollbar-thin dark:border-white/10 dark:bg-[#1c2132]/95", wide ? "max-w-4xl" : "max-w-lg")} onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-light-display text-[26px]">{title}</h2>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full text-muted hover:bg-panel-2 hover:text-ink" aria-label="Close"><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={cx("inline-flex flex-wrap gap-2", className)}>
      {items.map((i) => (
        <button key={i.value} onClick={() => onChange(i.value)} className={cx("rounded-2xl px-4 py-2 text-sm transition", value === i.value ? "btn-blue" : "border border-white bg-white/75 text-ink/80 shadow-[0_6px_18px_-14px_rgba(56,72,130,.5)] hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white/75")}>
          {i.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Toasts ---------------- */
type Toast = { id: number; text: string; tone: "ok" | "error" | "info" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    window.dispatchEvent(new CustomEvent("app:toast", { detail: { text, tone } }));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed left-1/2 top-5 z-[80] flex -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={cx("page-in pointer-events-auto max-w-sm rounded-2xl px-4 py-3 text-sm shadow-xl", t.tone === "error" ? "bg-red-600 text-white" : t.tone === "info" ? "border border-[#e4e7f1] bg-white text-[#1c2230]" : "bg-[#151a26] text-white")}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function ColorDot({ color, className }: { color: string; className?: string }) {
  return <span className={cx("inline-block size-4 rounded-full border border-black/10", className)} style={{ background: color }} />;
}

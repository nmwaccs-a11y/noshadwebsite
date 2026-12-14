"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";

type Common = { label: string; error?: string; hint?: string };

const base =
  "peer w-full border-b border-line bg-transparent pt-7 pb-3 text-lg text-ash outline-none transition-colors duration-300 placeholder:text-transparent focus:border-copper aria-[invalid=true]:border-red-400/80";
const labelCls =
  "pointer-events-none absolute top-7 left-0 origin-left text-lg text-ash-dim transition-all duration-300 ease-metal peer-focus:top-0 peer-focus:scale-75 peer-focus:text-copper peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:scale-75";

function Message({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  return (
    <AnimatePresence initial={false} mode="wait">
      {error ? (
        <motion.p
          key="e"
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 text-sm text-red-300"
        >
          {error}
        </motion.p>
      ) : hint ? (
        <p key="h" id={id} className="mt-2 text-sm text-ash-dim">
          {hint}
        </p>
      ) : null}
    </AnimatePresence>
  );
}

/** Text input with a floating label and a copper focus line. */
export const Field = forwardRef<HTMLInputElement, Common & InputHTMLAttributes<HTMLInputElement>>(
  function Field({ label, error, hint, ...rest }, ref) {
    const id = useId();
    return (
      <div className="relative">
        <input
          ref={ref}
          id={id}
          placeholder={label}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-m` : undefined}
          className={base}
          {...rest}
        />
        <label htmlFor={id} className={labelCls}>
          {label}
          {rest.required && (
            <span aria-hidden className="text-copper">
              {" "}
              *
            </span>
          )}
        </label>
        <Message id={`${id}-m`} error={error} hint={hint} />
      </div>
    );
  },
);

export const Area = forwardRef<
  HTMLTextAreaElement,
  Common & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Area({ label, error, hint, ...rest }, ref) {
  const id = useId();
  return (
    <div className="relative">
      <textarea
        ref={ref}
        id={id}
        rows={5}
        placeholder={label}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-m` : undefined}
        className={`${base} resize-none`}
        {...rest}
      />
      <label htmlFor={id} className={labelCls}>
        {label}
        {rest.required && (
          <span aria-hidden className="text-copper">
            {" "}
            *
          </span>
        )}
      </label>
      <Message id={`${id}-m`} error={error} hint={hint} />
    </div>
  );
});

/**
 * Hidden spam traps; see src/lib/spam.ts. The start time is stamped when the
 * form mounts in the browser (never at build time, or the page would carry a
 * stale timestamp from prerendering).
 */
export function SpamTraps() {
  const started = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input ref={started} type="hidden" name="startedAt" defaultValue="" />
    </>
  );
}

type Status = "idle" | "sending" | "sent";

/** Submit button that morphs: idle → sending (spinner) → sent (check). */
export function SubmitButton({ status, children }: { status: Status; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={status === "sending"}
      className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-copper px-8 font-medium text-ink transition-[background-color,transform] duration-300 hover:bg-copper-hot active:scale-[0.97] disabled:opacity-70"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3"
        >
          {status === "sending" ? (
            <>
              Sending <Loader2 size={18} className="animate-spin" aria-hidden />
            </>
          ) : status === "sent" ? (
            <>
              Sent <Check size={18} aria-hidden />
            </>
          ) : (
            <>
              {children}{" "}
              <ArrowUpRight
                size={18}
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

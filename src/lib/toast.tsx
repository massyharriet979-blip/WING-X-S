import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertIcon, CheckCircleIcon, InfoIcon, CloseIcon } from "../components/icons";

export type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<ToastTone, string> = {
  success: "border-emerald-200 bg-white text-emerald-900 dark:border-emerald-500/40 dark:bg-slate-900 dark:text-emerald-100",
  error: "border-rose-200 bg-white text-rose-900 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-100",
  info: "border-indigo-200 bg-white text-indigo-900 dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-100",
};

const TONE_ICON_STYLES: Record<ToastTone, string> = {
  success: "text-emerald-500",
  error: "text-rose-500",
  info: "text-indigo-500",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = nextId.current++;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      const timer = window.setTimeout(() => dismiss(id), 4000);
      timers.current.push(timer);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur animate-toast-in ${TONE_STYLES[toast.tone]}`}
          >
            <span className={`mt-0.5 shrink-0 ${TONE_ICON_STYLES[toast.tone]}`} aria-hidden="true">
              {toast.tone === "success" ? (
                <CheckCircleIcon className="h-5 w-5" />
              ) : toast.tone === "error" ? (
                <AlertIcon className="h-5 w-5" />
              ) : (
                <InfoIcon className="h-5 w-5" />
              )}
            </span>
            <p className="flex-1 text-sm font-medium leading-5">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-lg p-1 opacity-60 transition hover:bg-slate-900/5 hover:opacity-100 dark:hover:bg-white/10"
              aria-label="Dismiss notification"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}

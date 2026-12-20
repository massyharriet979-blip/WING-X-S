import { ArrowRightIcon, LinkIcon } from "../components/icons";
import { Link } from "../lib/router";
import { btnPrimary } from "../lib/ui";

export function NotFoundPage() {
  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-96 bg-linear-to-b from-indigo-50/90 via-white to-white dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="absolute left-1/2 top-6 h-72 w-72 -translate-x-1/2 animate-float rounded-full bg-violet-400/25 blur-3xl dark:bg-violet-600/20" />
      </div>

      <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center sm:px-6">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 via-violet-500 to-blue-500 text-white shadow-lg shadow-indigo-500/25">
          <LinkIcon className="h-6 w-6" />
        </span>
        <p className="text-gradient mt-5 text-5xl font-extrabold">404</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          This page took a wrong turn
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
          The page you were looking for doesn&apos;t exist. Head back home or build your own QuickLink page.
        </p>
        <Link to="/" className={`${btnPrimary} mt-6`}>
          Back to home <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

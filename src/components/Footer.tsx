import { Link } from "../lib/router";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/70 bg-white/70 transition-colors duration-300 dark:border-slate-800/70 dark:bg-slate-950/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} QuickLink. Your links live in your browser.
        </p>
        <nav aria-label="Footer" className="flex items-center gap-1">
          <Link
            to="/about"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-200"
          >
            About
          </Link>
          <Link
            to="/privacy"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-200"
          >
            Privacy
          </Link>
          <Link
            to="/contact"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-200"
          >
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ProfileCard } from "../components/ProfileCard";
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  LinkIcon,
  SparklesIcon,
} from "../components/icons";
import { copyText } from "../lib/clipboard";
import { Link, useLocation } from "../lib/router";
import { decodeProfile } from "../lib/share";
import { getPage, savePage } from "../lib/storage";
import { useToast } from "../lib/toast";
import { btnPrimary, btnSecondary } from "../lib/ui";

export function PersonalPage() {
  const { pathname, query } = useLocation();
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);

  const pageId = useMemo(
    () => decodeURIComponent(pathname.replace(/^\/p\/?/, "").replace(/\/$/, "")),
    [pathname],
  );
  const token = query.get("d") ?? "";

  const sharedProfile = useMemo(() => (token ? decodeProfile(token) : null), [token]);
  const storedProfile = useMemo(
    () => (pageId ? getPage(pageId)?.profile ?? null : null),
    [pageId],
  );
  const profile = sharedProfile ?? storedProfile;

  // Remember shared pages on this device too, so the page survives reloads without the query string.
  useEffect(() => {
    if (sharedProfile && pageId) savePage(pageId, sharedProfile);
  }, [sharedProfile, pageId]);

  useEffect(() => {
    if (!profile) return;
    const previous = document.title;
    document.title = `${profile.name} · QuickLink`;
    return () => {
      document.title = previous;
    };
  }, [profile]);

  async function handleCopyPageLink() {
    const ok = await copyText(window.location.href);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      notify("Page link copied to clipboard.", "success");
    } else {
      notify("Couldn't copy the link. Please copy it from the address bar.", "error");
    }
  }

  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-linear-to-b from-indigo-50 via-white to-white dark:from-indigo-950/50 dark:via-slate-950 dark:to-slate-950" />
        <div className="absolute -left-20 top-0 h-80 w-80 animate-float rounded-full bg-violet-400/30 blur-3xl dark:bg-violet-600/20" />
        <div className="absolute -right-24 top-24 h-96 w-96 animate-float rounded-full bg-blue-400/25 blur-3xl [animation-delay:-5s] dark:bg-blue-600/20" />
        <div className="absolute inset-x-0 top-0 h-96 grid-bg opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <div className="mx-auto w-full max-w-lg px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        {profile ? (
          <div className="animate-fade-up">
            <ProfileCard profile={profile} interactive />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleCopyPageLink}
                data-testid="copy-page-link"
                className={`${btnSecondary} w-full sm:w-auto`}
              >
                {copied ? <CheckIcon className="h-4 w-4 text-emerald-500" /> : <CopyIcon className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy page link"}
              </button>
              <Link to="/builder" className={`${btnSecondary} w-full sm:w-auto`}>
                Make your own page <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400 dark:text-slate-500">
              Stored in your browser and encoded in this link — no account, no tracking.
            </p>
          </div>
        ) : (
          <div className="animate-fade-up rounded-3xl border border-slate-200/80 bg-white/90 p-8 text-center shadow-xl shadow-indigo-500/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 via-violet-500 to-blue-500 text-white shadow-lg shadow-indigo-500/25">
              <LinkIcon className="h-6 w-6" />
            </span>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              This QuickLink page isn&apos;t available here
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
              QuickLink pages live in the browser that created them. Ask the owner for their full share link,
              or build your own page in under a minute.
            </p>
            <Link to="/builder" className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
              <SparklesIcon className="h-4 w-4" /> Create your own page
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

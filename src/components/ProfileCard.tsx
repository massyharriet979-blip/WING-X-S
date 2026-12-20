import type { LinkItem, Profile } from "../lib/types";
import { copyText } from "../lib/clipboard";
import { useToast } from "../lib/toast";
import { CopyIcon, ExternalLinkIcon, LinkIcon } from "./icons";

interface ProfileCardProps {
  profile: Profile;
  interactive?: boolean;
  className?: string;
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "QL";
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "QL";
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ProfileCard({ profile, interactive = false, className = "" }: ProfileCardProps) {
  const { notify } = useToast();
  const name = profile.name.trim();
  const bio = profile.bio.trim();
  const displayName = name || "Your Name";
  const isPlaceholder = !name;

  async function handleCopy(link: LinkItem) {
    const ok = await copyText(link.url);
    if (ok) {
      notify(`Copied “${link.title}” link to clipboard.`, "success");
    } else {
      notify("Couldn't copy the link. Please copy it manually.", "error");
    }
  }

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-indigo-500/10 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <div className="relative h-24 bg-linear-to-r from-indigo-500 via-violet-500 to-blue-500">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute -right-6 -top-10 h-32 w-32 rounded-full bg-white/25 blur-2xl" />
      </div>

      <div className="px-5 pb-6 sm:px-7">
        <div className="-mt-10 flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-linear-to-br from-indigo-500 via-violet-500 to-blue-500 text-xl font-bold text-white shadow-lg dark:border-slate-900">
            {isPlaceholder ? <LinkIcon className="h-8 w-8" /> : initialsFor(name)}
          </div>
          <h2 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {displayName}
          </h2>
          {bio ? (
            <p className="mt-2 max-w-sm break-words text-sm leading-6 text-slate-600 dark:text-slate-300">
              {bio}
            </p>
          ) : (
            <p className="mt-2 text-sm italic text-slate-400 dark:text-slate-500">
              {interactive ? "No bio yet." : "Your short bio will appear here."}
            </p>
          )}
        </div>

        <div className="mt-6 space-y-3">
          {profile.links.length === 0 ? (
            <div className="space-y-3">
              {[0, 1].map((index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3.5 text-sm text-slate-400 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-500"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-200/70 text-slate-400 dark:bg-slate-700/60">
                    <LinkIcon className="h-4 w-4" />
                  </span>
                  <span>{interactive ? "No links on this page yet." : "Your link title"}</span>
                </div>
              ))}
            </div>
          ) : (
            profile.links.map((link) => {
              const title = link.title.trim() || "Untitled link";
              return (
                <div key={link.id} className="flex items-center gap-2">
                  <a
                    href={interactive ? link.url : "#preview"}
                    target={interactive ? "_blank" : undefined}
                    rel={interactive ? "noopener noreferrer" : undefined}
                    tabIndex={interactive ? 0 : -1}
                    onClick={interactive ? undefined : (event) => event.preventDefault()}
                    className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950/50 dark:hover:border-indigo-500/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500/10 to-blue-500/10 text-base font-bold text-indigo-600 dark:from-indigo-400/20 dark:to-blue-400/20 dark:text-indigo-300">
                      {title.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {title}
                      </span>
                      <span className="block truncate text-xs text-slate-400 dark:text-slate-500">
                        {hostLabel(link.url)}
                      </span>
                    </span>
                    <ExternalLinkIcon className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-indigo-500 dark:text-slate-600 dark:group-hover:text-indigo-300" />
                  </a>
                  {interactive && (
                    <button
                      type="button"
                      onClick={() => handleCopy(link)}
                      aria-label={`Copy link for ${title}`}
                      title="Copy link"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-400 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300"
                    >
                      <CopyIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </article>
  );
}

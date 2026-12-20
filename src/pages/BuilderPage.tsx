import { useEffect, useMemo, useRef, useState } from "react";
import { ProfileCard } from "../components/ProfileCard";
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  DeviceIcon,
  ExternalLinkIcon,
  LinkIcon,
  PlusIcon,
  ShareIcon,
  TrashIcon,
} from "../components/icons";
import { canNativeShare, copyText, shareLink } from "../lib/clipboard";
import { buildPagePath, buildPageUrl } from "../lib/share";
import {
  createPageId,
  emptyProfile,
  loadDraft,
  newLink,
  saveDraft,
  savePage,
} from "../lib/storage";
import { useToast } from "../lib/toast";
import { LIMITS, type Profile } from "../lib/types";
import {
  btnIcon,
  btnPrimary,
  btnSecondary,
  cardClass,
  inputClass,
  inputErrorClass,
  labelClass,
} from "../lib/ui";
import {
  cleanProfile,
  hasErrors,
  normalizeUrl,
  validateProfile,
  type ProfileErrors,
} from "../lib/validation";

const NO_ERRORS: ProfileErrors = { links: {} };

function initialProfile(): Profile {
  const draft = loadDraft();
  if (draft) return draft;
  return { ...emptyProfile(), links: [newLink()] };
}

export function BuilderPage() {
  const { notify } = useToast();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [errors, setErrors] = useState<ProfileErrors>(NO_ERRORS);
  const [pageId, setPageId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveDraft(profile);
  }, [profile]);

  const validation = useMemo(() => validateProfile(profile), [profile]);

  // Keep the stored page in sync while editing an already published page.
  useEffect(() => {
    if (!pageId) return;
    if (hasErrors(validation)) return;
    savePage(pageId, cleanProfile(profile));
  }, [pageId, profile, validation]);

  const shareUrl = useMemo(() => {
    if (!pageId || hasErrors(validation)) return null;
    return buildPageUrl(window.location.origin, pageId, cleanProfile(profile));
  }, [pageId, profile, validation]);

  const shareAvailable = useMemo(() => canNativeShare(), []);

  function updateField(field: "name" | "bio", value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function updateLink(id: string, field: "title" | "url", value: string) {
    setProfile((current) => ({
      ...current,
      links: current.links.map((link) => (link.id === id ? { ...link, [field]: value } : link)),
    }));
    setErrors((current) => {
      const linkErrors = current.links[id];
      if (!linkErrors) return current;
      const nextLinks = { ...current.links };
      const nextLinkErrors = { ...linkErrors, [field]: undefined };
      if (!nextLinkErrors.title && !nextLinkErrors.url) delete nextLinks[id];
      else nextLinks[id] = nextLinkErrors;
      return { ...current, links: nextLinks };
    });
  }

  function addLink() {
    if (profile.links.length >= LIMITS.links) {
      notify(`You can add up to ${LIMITS.links} links.`, "error");
      return;
    }
    setProfile((current) => ({ ...current, links: [...current.links, newLink()] }));
  }

  function removeLink(id: string) {
    setProfile((current) => ({ ...current, links: current.links.filter((link) => link.id !== id) }));
    setErrors((current) => {
      if (!current.links[id]) return current;
      const nextLinks = { ...current.links };
      delete nextLinks[id];
      return { ...current, links: nextLinks };
    });
  }

  function startOver() {
    setProfile({ ...emptyProfile(), links: [newLink()] });
    setErrors(NO_ERRORS);
    setPageId(null);
    setCopied(false);
    notify("Started a fresh page.", "info");
  }

  function focusFirstError(result: ProfileErrors) {
    let targetId: string | null = null;
    if (result.name) targetId = "name-field";
    else if (result.bio) targetId = "bio-field";
    else {
      const firstLinkId = Object.keys(result.links)[0];
      if (firstLinkId) {
        targetId = result.links[firstLinkId]?.title
          ? `link-title-${firstLinkId}`
          : `link-url-${firstLinkId}`;
      }
    }
    if (!targetId) return;
    window.setTimeout(() => {
      const element = document.getElementById(targetId);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus({ preventScroll: true });
    }, 30);
  }

  function handlePublish() {
    const result = validateProfile(profile);
    if (hasErrors(result)) {
      setErrors(result);
      notify("Please fix the highlighted fields before publishing.", "error");
      focusFirstError(result);
      return;
    }

    const clean = cleanProfile(profile);
    const id = pageId ?? createPageId(clean.name);
    savePage(id, clean);
    setPageId(id);
    setProfile(clean);
    setErrors(NO_ERRORS);
    setCopied(false);
    notify(pageId ? "Page updated with your latest changes." : "Your QuickLink page is ready to share!", "success");
  }

  async function handleCopyLink() {
    if (!shareUrl) return;
    const ok = await copyText(shareUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      notify("Page link copied to clipboard.", "success");
    } else {
      notify("Couldn't copy the link. Select it and copy manually.", "error");
    }
  }

  async function handleShare() {
    if (!shareUrl) return;
    const name = profile.name.trim() || "My links";
    const outcome = await shareLink({
      title: `${name} on QuickLink`,
      text: `Check out ${name}'s links on QuickLink.`,
      url: shareUrl,
    });
    if (outcome === "shared") {
      notify("Shared successfully.", "success");
    } else if (outcome === "cancelled") {
      // user dismissed the native sheet — nothing to report
    } else if (outcome === "unavailable") {
      const ok = await copyText(shareUrl);
      if (ok) notify("Native sharing isn't available here — link copied instead.", "info");
      else notify("Native sharing isn't available in this browser. Use Copy Link instead.", "error");
    } else {
      notify("Couldn't open the share sheet. Try Copy Link instead.", "error");
    }
  }

  const nameError = errors.name;
  const bioError = errors.bio;
  const bioCount = profile.bio.trim().length;

  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[30rem] bg-linear-to-b from-indigo-50/90 via-white to-white dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="absolute -left-24 top-10 h-80 w-80 animate-float rounded-full bg-violet-400/25 blur-3xl dark:bg-violet-600/20" />
        <div className="absolute -right-20 top-40 h-80 w-80 animate-float rounded-full bg-blue-400/20 blur-3xl [animation-delay:-5s] dark:bg-blue-600/20" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
              <LinkIcon className="h-3.5 w-3.5" /> Link builder
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Build your <span className="text-gradient">QuickLink page</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
              Add your details and links. Your draft is saved in this browser as you type.
            </p>
          </div>
          <button type="button" onClick={startOver} className={`${btnSecondary} self-start sm:self-auto`}>
            Start over
          </button>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <div ref={formRef} className={`${cardClass} animate-fade-up p-5 sm:p-7`}>
            <fieldset className="space-y-5">
              <legend className="sr-only">Your profile</legend>

              <div>
                <label htmlFor="name-field" className={labelClass}>
                  Display name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="name-field"
                  type="text"
                  value={profile.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Alex Rivera"
                  maxLength={LIMITS.name * 2}
                  autoComplete="name"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "name-error" : undefined}
                  className={`${inputClass} ${nameError ? inputErrorClass : ""}`}
                />
                {nameError && (
                  <p id="name-error" role="alert" className="mt-1.5 text-sm font-medium text-rose-600 dark:text-rose-400">
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="bio-field" className={labelClass}>
                    Short biography
                  </label>
                  <span
                    className={`mb-1.5 text-xs font-medium ${
                      bioCount > LIMITS.bio
                        ? "text-rose-500"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {bioCount}/{LIMITS.bio}
                  </span>
                </div>
                <textarea
                  id="bio-field"
                  value={profile.bio}
                  onChange={(event) => updateField("bio", event.target.value)}
                  placeholder="A sentence or two about you and what you do."
                  rows={3}
                  maxLength={LIMITS.bio * 2}
                  aria-invalid={Boolean(bioError)}
                  aria-describedby={bioError ? "bio-error" : undefined}
                  className={`${inputClass} resize-none ${bioError ? inputErrorClass : ""}`}
                />
                {bioError && (
                  <p id="bio-error" role="alert" className="mt-1.5 text-sm font-medium text-rose-600 dark:text-rose-400">
                    {bioError}
                  </p>
                )}
              </div>
            </fieldset>

            <div className="mt-7 border-t border-slate-100 pt-6 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Your links</h2>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  {profile.links.length} of {LIMITS.links}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {profile.links.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
                    No links yet. Add your first one below.
                  </p>
                )}

                {profile.links.map((link, index) => {
                  const linkErrors = errors.links[link.id];
                  return (
                    <div
                      key={link.id}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                          Link {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeLink(link.id)}
                          aria-label={`Remove link ${index + 1}`}
                          title="Remove link"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`link-title-${link.id}`} className="sr-only">
                            Link {index + 1} title
                          </label>
                          <input
                            id={`link-title-${link.id}`}
                            type="text"
                            value={link.title}
                            onChange={(event) => updateLink(link.id, "title", event.target.value)}
                            placeholder="Title (e.g. Portfolio)"
                            maxLength={LIMITS.title * 2}
                            aria-invalid={Boolean(linkErrors?.title)}
                            aria-describedby={linkErrors?.title ? `link-title-error-${link.id}` : undefined}
                            className={`${inputClass} ${linkErrors?.title ? inputErrorClass : ""}`}
                          />
                          {linkErrors?.title && (
                            <p
                              id={`link-title-error-${link.id}`}
                              role="alert"
                              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                            >
                              {linkErrors.title}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor={`link-url-${link.id}`} className="sr-only">
                            Link {index + 1} URL
                          </label>
                          <input
                            id={`link-url-${link.id}`}
                            type="url"
                            inputMode="url"
                            value={link.url}
                            onChange={(event) => updateLink(link.id, "url", event.target.value)}
                            placeholder="URL (e.g. example.com)"
                            maxLength={LIMITS.url}
                            aria-invalid={Boolean(linkErrors?.url)}
                            aria-describedby={linkErrors?.url ? `link-url-error-${link.id}` : undefined}
                            className={`${inputClass} ${linkErrors?.url ? inputErrorClass : ""}`}
                          />
                          {linkErrors?.url && (
                            <p
                              id={`link-url-error-${link.id}`}
                              role="alert"
                              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                            >
                              {linkErrors.url}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addLink}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-200 dark:hover:bg-indigo-500/20"
              >
                <PlusIcon className="h-4 w-4" /> Add link
              </button>
            </div>

            <div className="mt-7">
              <button type="button" onClick={handlePublish} className={`${btnPrimary} w-full py-3.5 text-base`}>
                {pageId ? "Update page" : "Publish page"}
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              {pageId && shareUrl && (
                <div
                  data-testid="publish-panel"
                  className="mt-4 animate-fade-up rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-500/40 dark:bg-emerald-500/10"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                    <CheckIcon className="h-4 w-4" /> Your page is live
                  </p>
                  <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-200/80">
                    Saved in this browser. Share the link below — it also carries your page data, so it works on any device.
                  </p>

                  <input
                    readOnly
                    aria-label="Shareable page link"
                    data-testid="share-url"
                    value={shareUrl}
                    onFocus={(event) => event.currentTarget.select()}
                    className="mt-3 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-500/40 dark:bg-slate-950/70 dark:text-slate-200"
                  />

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      data-testid="copy-link"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
                    >
                      {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                      {copied ? "Copied!" : "Copy Link"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      data-testid="share-button"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:-translate-y-0.5 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-500/40 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-emerald-500/10"
                    >
                      <ShareIcon className="h-4 w-4" /> Share
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-emerald-700/80 dark:text-emerald-200/70">
                    {shareAvailable
                      ? "Uses your device's native share sheet when available."
                      : "Native sharing isn't available in this browser — Share will copy the link instead."}
                  </p>

                  <a
                    href={buildPagePath(pageId, cleanProfile(profile))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline dark:text-emerald-200"
                  >
                    Open my page <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-24">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <DeviceIcon className="h-5 w-5 text-indigo-500" /> Live preview
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Updates as you type
              </span>
            </div>

            <div className="mx-auto w-full max-w-md rounded-[2.25rem] border border-slate-200/80 bg-linear-to-b from-slate-50 to-slate-100/70 p-3 shadow-2xl shadow-indigo-500/10 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900/60">
              <div className="flex items-center justify-center gap-1.5 pb-2.5 pt-1">
                <span className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <ProfileCard profile={profile} />
            </div>
            <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
              This is exactly what visitors will see on your published page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Keep normalizeUrl referenced for future inline hints without unused export lint noise.
void normalizeUrl;
void btnIcon;

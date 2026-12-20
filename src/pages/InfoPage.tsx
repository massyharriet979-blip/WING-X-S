import { useEffect } from "react";
import { ArrowLeftIcon, InfoIcon, LinkIcon, ShieldIcon } from "../components/icons";
import { Link } from "../lib/router";
import { btnPrimary, btnSecondary, cardClass } from "../lib/ui";

interface Section {
  heading: string;
  paragraphs: string[];
}

interface InfoContent {
  title: string;
  intro: string;
  icon: typeof InfoIcon;
  sections: Section[];
  footer?: { label: string; href: string; note: string };
}

const CONTENT: Record<string, InfoContent> = {
  about: {
    title: "About QuickLink",
    intro:
      "QuickLink is a tiny, privacy-friendly way to bring all your important links together on one simple, shareable page.",
    icon: InfoIcon,
    sections: [
      {
        heading: "Why QuickLink exists",
        paragraphs: [
          "We wanted a link page that takes less than a minute to build. No accounts, no subscription walls, no clutter — just your name, a short bio and the links you actually want people to open.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "Everything runs in your browser. The builder saves your draft to local storage as you type. When you publish, QuickLink saves your page in your browser and encodes your details into the link itself as a URL parameter, so the same link opens anywhere.",
          "Your links always open in a new tab, and each one can be copied individually from your published page.",
        ],
      },
      {
        heading: "Built to stay simple",
        paragraphs: [
          "QuickLink is a single lightweight React + TypeScript + Tailwind CSS app with no database, no auth and no paid services. It works on mobile, tablet and desktop, in light and dark mode.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy",
    intro:
      "QuickLink has no accounts, no servers storing your details and no analytics. Here is exactly what happens to your data.",
    icon: ShieldIcon,
    sections: [
      {
        heading: "What stays on your device",
        paragraphs: [
          "Your draft, your published pages and your theme preference are stored in this browser's local storage (keys starting with quicklink.). They are never sent to a server.",
          "Clearing your browser's site data removes locally saved drafts and pages.",
        ],
      },
      {
        heading: "What is inside a shared link",
        paragraphs: [
          "A published QuickLink page link contains your page data (name, bio and links) encoded as a URL parameter. Anyone who has the full link can read that data, so only share what you're comfortable making public.",
          "A link without that parameter only resolves on a device where the page was previously saved.",
        ],
      },
      {
        heading: "No tracking",
        paragraphs: [
          "QuickLink doesn't use cookies, analytics, advertising or third-party tracking scripts. Copying and sharing use your browser's own clipboard and Web Share APIs.",
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    intro: "Questions, feedback or a bug to report? We'd love to hear from you.",
    icon: LinkIcon,
    sections: [
      {
        heading: "Email us",
        paragraphs: [
          "Send a note to hello@quicklink.app and we'll usually get back to you within a couple of days. Telling us which browser and device you used helps us fix issues faster.",
        ],
      },
      {
        heading: "Feature requests",
        paragraphs: [
          "QuickLink is intentionally small. If something would make your page easier to build or share, we'd still like to hear about it — simple ideas often win.",
        ],
      },
    ],
    footer: {
      label: "Email hello@quicklink.app",
      href: "mailto:hello@quicklink.app",
      note: "Opens your default email app.",
    },
  },
};

const TITLES: Record<string, string> = {
  about: "About · QuickLink",
  privacy: "Privacy · QuickLink",
  contact: "Contact · QuickLink",
};

export function InfoPage({ slug }: { slug: "about" | "privacy" | "contact" }) {
  const content = CONTENT[slug];

  useEffect(() => {
    const previous = document.title;
    document.title = TITLES[slug];
    return () => {
      document.title = previous;
    };
  }, [slug]);

  const Icon = content.icon;

  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-96 bg-linear-to-b from-indigo-50/90 via-white to-white dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="absolute -right-20 top-0 h-72 w-72 animate-float rounded-full bg-violet-400/25 blur-3xl dark:bg-violet-600/20" />
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl text-sm font-semibold text-slate-500 transition hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-indigo-300"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Back to home
        </Link>

        <div className={`${cardClass} mt-6 animate-fade-up p-6 sm:p-10`}>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 via-violet-500 to-blue-500 text-white shadow-lg shadow-indigo-500/20">
            <Icon className="h-5 w-5" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {content.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">{content.intro}</p>

          <div className="mt-8 space-y-7">
            {content.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {content.footer && (
            <div className="mt-8 rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <a href={content.footer.href} className={btnPrimary}>
                {content.footer.label}
              </a>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{content.footer.note}</p>
            </div>
          )}

          <div className="mt-9 border-t border-slate-100 pt-6 dark:border-slate-800">
            <Link to="/builder" className={btnSecondary}>
              Start building your page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

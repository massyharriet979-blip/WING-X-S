import { ProfileCard } from "../components/ProfileCard";
import {
  ArrowRightIcon,
  DeviceIcon,
  LinkIcon,
  PaletteIcon,
  ShareIcon,
  SparklesIcon,
} from "../components/icons";
import { Link } from "../lib/router";
import { buildPagePath } from "../lib/share";
import { EXAMPLE_PROFILE } from "../lib/types";
import { btnPrimary, btnSecondary } from "../lib/ui";

const FEATURES = [
  {
    icon: SparklesIcon,
    title: "Build it in under a minute",
    text: "Type your name, add a short bio and drop in your links. The live preview updates with every keystroke.",
    tint: "from-indigo-500 to-violet-500",
  },
  {
    icon: ShareIcon,
    title: "Share one link anywhere",
    text: "Publish your page and copy a single link. Your details travel inside it, so it opens on any device with no account needed.",
    tint: "from-violet-500 to-fuchsia-500",
  },
  {
    icon: PaletteIcon,
    title: "Looks great in light and dark",
    text: "Clean white surfaces, purple-blue gradients, smooth motion and crisp typography on mobile, tablet and desktop.",
    tint: "from-blue-500 to-cyan-500",
  },
];

const STEPS = [
  { step: "01", title: "Add your details", text: "Your display name, a short bio and as many links as you like — with titles and URLs." },
  { step: "02", title: "Publish your page", text: "QuickLink saves your page in this browser and encodes it into a shareable link." },
  { step: "03", title: "Copy, share, done", text: "Hit Copy Link or use your device's native share sheet. Every link opens in a new tab." },
];

export function LandingPage() {
  const examplePath = buildPagePath("alex-rivera", EXAMPLE_PROFILE);

  return (
    <div className="overflow-hidden">
      <section className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-linear-to-b from-indigo-50 via-white to-white dark:from-indigo-950/50 dark:via-slate-950 dark:to-slate-950" />
          <div className="absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-violet-400/35 blur-3xl dark:bg-violet-600/25" />
          <div className="absolute -right-24 top-8 h-[26rem] w-[26rem] animate-float rounded-full bg-blue-400/30 blur-3xl [animation-delay:-4s] dark:bg-blue-600/20" />
          <div className="absolute left-1/3 top-72 h-72 w-72 animate-float rounded-full bg-indigo-400/20 blur-3xl [animation-delay:-7s] dark:bg-indigo-600/20" />
          <div className="absolute inset-x-0 top-0 h-[34rem] grid-bg opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>

        <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
              <SparklesIcon className="h-4 w-4" />
              Your personal link page, in seconds
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] dark:text-white">
              All Your Important Links.{" "}
              <span className="text-gradient">One Simple Page.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300 lg:mx-0">
              QuickLink turns your name, bio and favourite links into one polished, shareable page.
              No sign-up, no database — just a clean link you can send anywhere.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link to="/builder" className={`${btnPrimary} w-full px-7 py-3.5 text-base sm:w-auto`}>
                Get Started
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link to={examplePath} className={`${btnSecondary} w-full px-6 py-3.5 sm:w-auto`}>
                See a live example
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500 lg:justify-start dark:text-slate-400">
              <li className="flex items-center gap-2">
                <DeviceIcon className="h-4 w-4 text-indigo-500" /> Works on every device
              </li>
              <li className="flex items-center gap-2">
                <LinkIcon className="h-4 w-4 text-violet-500" /> Free, no account
              </li>
              <li className="flex items-center gap-2">
                <ShareIcon className="h-4 w-4 text-blue-500" /> Copy &amp; share in one tap
              </li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:150ms] lg:max-w-md">
            <div
              aria-hidden="true"
              className="absolute -inset-5 -z-10 rounded-[2.75rem] bg-linear-to-br from-indigo-500/30 via-violet-500/25 to-blue-500/30 blur-2xl"
            />
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/70 p-3 shadow-2xl shadow-indigo-500/15 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/60">
              <ProfileCard profile={EXAMPLE_PROFILE} />
            </div>
            <div className="pointer-events-none absolute -left-8 top-12 hidden -rotate-[8deg] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg sm:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <SparklesIcon className="h-4 w-4 text-violet-500" /> Live preview
            </div>
            <div className="pointer-events-none absolute -right-6 bottom-16 hidden rotate-[6deg] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg sm:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <LinkIcon className="h-4 w-4 text-blue-500" /> One shareable link
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Everything you need. <span className="text-gradient">Nothing you don&apos;t.</span>
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
            QuickLink keeps link-in-bio simple: your details, your links and a link you can share with anyone.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className="group animate-fade-up rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-indigo-500/5 transition duration-300 hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/50"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br ${feature.tint} text-white shadow-lg shadow-indigo-500/20 transition-transform duration-300 group-hover:scale-105`}
              >
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="rounded-3xl border border-slate-200/80 bg-linear-to-br from-indigo-50 via-white to-blue-50 p-6 sm:p-10 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
          <div className="grid gap-8 lg:grid-cols-3">
            {STEPS.map((item) => (
              <div key={item.step} className="relative">
                <span className="text-gradient text-4xl font-extrabold">{item.step}</span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 via-violet-600 to-blue-600 px-6 py-12 text-center shadow-2xl shadow-indigo-500/25 sm:px-12">
          <div aria-hidden="true" className="absolute inset-0 grid-bg opacity-20" />
          <div aria-hidden="true" className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-blue-300/30 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to share your links?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-indigo-100">
              Create your page, publish it in one click and send one link to the whole world.
            </p>
            <Link
              to="/builder"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-base font-semibold text-indigo-700 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
            >
              Get Started
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

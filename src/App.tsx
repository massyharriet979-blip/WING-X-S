import type { ReactNode } from "react";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { useLocation } from "./lib/router";
import { BuilderPage } from "./pages/BuilderPage";
import { InfoPage } from "./pages/InfoPage";
import { LandingPage } from "./pages/LandingPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PersonalPage } from "./pages/PersonalPage";

const INFO_SLUGS = new Set(["about", "privacy", "contact"]);

export default function App() {
  const { pathname } = useLocation();

  let page: ReactNode;
  if (pathname === "/" || pathname === "") {
    page = <LandingPage />;
  } else if (pathname === "/builder") {
    page = <BuilderPage />;
  } else if (pathname.startsWith("/p/")) {
    page = <PersonalPage />;
  } else if (INFO_SLUGS.has(pathname.slice(1))) {
    page = <InfoPage slug={pathname.slice(1) as "about" | "privacy" | "contact"} />;
  } else {
    page = <NotFoundPage />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />
    </div>
  );
}

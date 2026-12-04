import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { Loader } from "./components/layout/Loader";
import { Hero } from "./components/sections/Hero";
import { Intro } from "./components/sections/Intro";
import { LetGo } from "./components/sections/LetGo";
import { HowItWorks } from "./components/sections/HowItWorks";
import { Chooser } from "./components/sections/Chooser";
import { Stats } from "./components/sections/Stats";
import { Screens } from "./components/sections/Screens";
import { Principles } from "./components/sections/Principles";
import { Start } from "./components/sections/Start";
import { Faq } from "./components/sections/Faq";
import { useLenis } from "./lib/lenis";
import { useGlobalGlow } from "./lib/hooks";

export default function App() {
  useLenis();
  useGlobalGlow();
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:text-ink">
        Pular para o conteúdo
      </a>
      <Loader />
      <Header />
      <main id="main-content">
        <Hero />
        <Intro />
        <LetGo />
        <HowItWorks />
        <Chooser />
        <Stats />
        <div className="relative z-10 -mt-10">
          <div className="rounded-[2rem] bg-paper text-ink m:rounded-[2.75rem]">
            <Screens />
            <Principles />
            <Start />
            <Faq />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

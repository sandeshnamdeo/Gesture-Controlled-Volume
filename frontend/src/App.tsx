import { useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { BentoFeatures } from "./components/BentoFeatures";
import { EclipseSphereSection } from "./components/EclipseSphereSection";
import { EditorialExplainer } from "./components/EditorialExplainer";
import { FaqAccordion } from "./components/FaqAccordion";
import { Footer } from "./components/Footer";
import { FutureScopeCards } from "./components/FutureScopeCards";
import { HeroSection } from "./components/HeroSection";
import { HorizonCtaBanner } from "./components/HorizonCtaBanner";
import { InteractivePlayground } from "./components/InteractivePlayground";
import { Navbar } from "./components/Navbar";
import { PlatformBenchmarks } from "./components/PlatformBenchmarks";
import { Preloader } from "./components/Preloader";
import { UseCasesGrid } from "./components/UseCasesGrid";

export default function App() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.motion = reduceMotion ? "reduce" : "full";
  }, [reduceMotion]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Preloader />
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <EditorialExplainer />
        <BentoFeatures />
        <EclipseSphereSection />
        <InteractivePlayground />
        <UseCasesGrid />
        <PlatformBenchmarks />
        <FaqAccordion />
        <HorizonCtaBanner />
        <FutureScopeCards />
      </main>
      <Footer />
    </>
  );
}

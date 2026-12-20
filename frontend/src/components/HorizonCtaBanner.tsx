import { ArrowRight, Github } from "lucide-react";
import { projectUrl, releasesUrl } from "../data/projectData";

export function HorizonCtaBanner() {
  return (
    <section className="horizon-section">
      <div className="horizon-glow" aria-hidden="true" />
      <div className="horizon-content">
        <span className="horizon-eyebrow">YOUR NEXT INTERACTION IS ALREADY IN FRAME</span>
        <h2>Bring touch-free control to your desktop.</h2>
        <p>Explore the ready-to-run Windows release or dive into the open-source gesture controller.</p>
        <div className="horizon-actions">
          <a href={releasesUrl} target="_blank" rel="noreferrer" className="button horizon-button-light">
            Explore Windows releases <ArrowRight size={16} />
          </a>
          <a href={projectUrl} target="_blank" rel="noreferrer" className="button horizon-button-dark">
            <Github size={16} /> Star on GitHub
          </a>
        </div>
      </div>
      <div className="horizon-rule" />
    </section>
  );
}

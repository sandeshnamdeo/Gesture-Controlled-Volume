import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, AudioLines, Cpu, Presentation, X } from "lucide-react";
import { useEffect, useState } from "react";
import { futureCards } from "../data/projectData";

const icons = { AudioLines, Cpu, Presentation };

export function FutureScopeCards() {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [active]);

  return (
    <section className="future-section section-dark" id="future">
      <div className="section-container">
        <div className="section-intro section-intro-dark">
          <p className="eyebrow eyebrow-light">Beyond volume</p>
          <h2>Explore the next gesture.</h2>
          <p className="section-lead">A research roadmap for richer, still-intentional hands-free interaction.</p>
        </div>
        <div className="future-grid">
          {futureCards.map((card, index) => {
            const Icon = icons[card.icon as keyof typeof icons];
            return (
              <article className="future-card" key={card.title}>
                <span className="future-icon"><Icon size={19} /></span>
                <span className="future-index">0{index + 1} / ROADMAP</span>
                <h3>{card.title}</h3>
                <p>{card.copy}</p>
                <button type="button" onClick={() => setActive(index)}>
                  Explore direction <ArrowRight size={14} />
                </button>
              </article>
            );
          })}
        </div>
      </div>
      <AnimatePresence>
        {active !== null && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActive(null);
            }}
          >
            <motion.section
              className="modal-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="future-modal-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setActive(null);
              }}
            >
              <header className="modal-heading">
                <h2 id="future-modal-title">{futureCards[active].title}</h2>
                <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => setActive(null)}>
                  <X size={18} />
                </button>
              </header>
              <p>{futureCards[active].detail}</p>
              <span className="roadmap-disclaimer">Exploratory direction · not available in the current release</span>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

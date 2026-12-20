import {
  Accessibility,
  CookingPot,
  Gamepad2,
  Microscope,
  PanelsTopLeft,
  Presentation,
} from "lucide-react";
import { useCases } from "../data/projectData";
import { SectionIntro } from "./ui";

const icons = {
  Accessibility,
  CookingPot,
  Gamepad2,
  Microscope,
  PanelsTopLeft,
  Presentation,
};

const illustrations = [
  "kitchen",
  "accessibility",
  "workshop",
  "classroom",
  "gaming",
  "connected",
];

export function UseCasesGrid() {
  return (
    <section className="use-cases-section section-light" id="use-cases">
      <div className="section-container">
        <SectionIntro
          eyebrow="Designed for everyday friction"
          title="A natural interface for more than one desk."
          copy="Hands-free control is most useful when reaching for a button gets in the way."
        />
        <div className="use-case-grid">
          {useCases.map((item, index) => {
            const Icon = icons[item.icon as keyof typeof icons];
            return (
              <article className="use-case-card" key={item.title}>
                <div className={`use-case-art art-${illustrations[index]}`}>
                  <div className="art-sun" />
                  <div className="art-ring ring-a" />
                  <div className="art-ring ring-b" />
                  <Icon size={34} strokeWidth={1.3} />
                  <span className="art-index">0{index + 1}</span>
                  <span className="art-wave">⌁</span>
                </div>
                <div className="use-case-tags">
                  {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
                <ul>
                  {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

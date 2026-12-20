import {
  Activity,
  Code2,
  Copy,
  Hand,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Waves,
} from "lucide-react";
import { useState } from "react";
import { featureCards } from "../data/projectData";
import { SectionIntro, SpotlightCard } from "./ui";

const icons = {
  Activity,
  Code2,
  Hand,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Waves,
};

const codeSnippet = `# Landmark 4 (thumb) & 8 (index)
x1, y1 = lm[4].x * w, lm[4].y * h
x2, y2 = lm[8].x * w, lm[8].y * h
dist = math.hypot(x2 - x1, y2 - y1)
raw = np.interp(dist, [30, 220], [0, 100])
smooth = 0.8 * prev_vol + 0.2 * raw`;

function FeatureVisual({ name }: { name: string }) {
  if (name === "latency") {
    return (
      <div className="visual-latency">
        <div className="latency-globe" />
        <div className="latency-stats">
          <span><b>~45</b><small>ms reported</small></span>
          <span><b>CPU</b><small>native inference</small></span>
          <span><b>21</b><small>hand points</small></span>
        </div>
      </div>
    );
  }
  if (name === "gestures") {
    return (
      <div className="visual-gestures">
        <span className="gesture-orbit" />
        <span className="gesture-fingers"><Hand size={46} strokeWidth={1.2} /></span>
        <span className="gesture-play"><span>Ⅱ</span></span>
        <span className="gesture-label">PINCH <i>→</i> FIST</span>
      </div>
    );
  }
  if (name === "privacy") {
    return (
      <div className="visual-privacy">
        <span /><span /><span /><ShieldCheck size={34} />
        <small>LOCAL · PRIVATE · ON DEVICE</small>
      </div>
    );
  }
  if (name === "chart") {
    return (
      <div className="visual-chart">
        <svg viewBox="0 0 240 86" role="img" aria-label="Raw and smoothed volume curves">
          <path d="M4 61 24 20 44 58 64 35 84 54 104 18 124 48 144 32 164 61 184 24 204 47 236 28" className="chart-raw" />
          <path d="M4 66 C35 55 39 48 63 45 S94 42 110 40 S145 35 163 37 S195 35 236 24" className="chart-smooth" />
          <path d="M4 75H236" className="chart-axis" />
        </svg>
        <div><span>RAW SIGNAL</span><strong>EMA · 0.8 / 0.2</strong></div>
      </div>
    );
  }
  if (name === "landmarks") {
    return (
      <div className="visual-landmarks">
        {Array.from({ length: 21 }, (_, index) => (
          <i key={index} className={index === 4 || index === 8 ? "landmark-hot" : ""} />
        ))}
        <span>4 <i>↔</i> 8</span>
      </div>
    );
  }
  if (name === "range") {
    return (
      <div className="visual-range">
        <div className="range-track"><i /><i /><span /></div>
        <div><small>PINCH</small><small>COMFORT RANGE</small><small>SPREAD</small></div>
      </div>
    );
  }
  return null;
}

function CodeCard() {
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      setCopyStatus("Python example copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyStatus("Clipboard unavailable. Select the code to copy it.");
    }
  }

  return (
    <div className="code-window">
      <div className="code-window-bar">
        <span><i /><i /><i /></span>
        <small>Gesturesensing.py</small>
        <button type="button" onClick={copySnippet} aria-label="Copy Python example">
          <Copy size={13} /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre><code>{codeSnippet}</code></pre>
      <span className="code-copy-status" role="status">{copyStatus}</span>
    </div>
  );
}

export function BentoFeatures() {
  return (
    <section className="bento-section section-dark" id="architecture">
      <div className="section-container">
        <SectionIntro
          eyebrow="System architecture"
          title="A small gesture. A thoughtful pipeline."
          copy="Real-time vision, calibrated movement, and platform-specific audio control work together in a compact desktop application."
          dark
        />
        <div className="bento-grid">
          {featureCards.map((card) => {
            const Icon = icons[card.icon as keyof typeof icons];
            return (
              <SpotlightCard
                key={card.title}
                className={`feature-card ${card.className}`}
              >
                <div className="feature-heading">
                  <span className="feature-icon"><Icon size={17} /></span>
                  <span className="feature-index">0{featureCards.indexOf(card) + 1}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.copy}</p>
                {card.visual === "code" ? (
                  <CodeCard />
                ) : (
                  <FeatureVisual name={card.visual} />
                )}
              </SpotlightCard>
            );
          })}
        </div>
        <p className="benchmark-note">
          Performance figures are project-reported and depend on device, lighting,
          webcam, and testing conditions.
        </p>
      </div>
    </section>
  );
}

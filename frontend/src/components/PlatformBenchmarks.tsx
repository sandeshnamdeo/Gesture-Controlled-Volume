import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  Code2,
  ExternalLink,
  Github,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import {
  benchmarkTests,
  literatureRows,
  projectUrl,
  releasesUrl,
} from "../data/projectData";
import { SectionIntro } from "./ui";

type BenchmarkTab = "tests" | "literature";

const platforms = [
  {
    label: "Interactive browser demo",
    metric: "Web",
    suffix: "/ instant",
    details: ["No desktop installation", "21-landmark hand simulator", "Web Audio playback", "Live EMA response graph"],
    action: "Open playground",
    href: "#playground",
    icon: ShieldCheck,
  },
  {
    label: "Windows desktop bundle",
    metric: "v1.0",
    suffix: "/ release",
    details: ["Native PyCaw master volume", "Fist media-key toggle", "Project-reported benchmarks", "Packaged desktop build"],
    action: "View release ZIP",
    href: releasesUrl,
    icon: ArrowDownToLine,
    featured: true,
  },
  {
    label: "Open-source Python stack",
    metric: "MIT",
    suffix: "/ source",
    details: ["Python 3.11 + MediaPipe", "Windows, macOS & Linux bridges", "Readable gesture logic", "Extend the gesture map"],
    action: "View on GitHub",
    href: projectUrl,
    icon: Code2,
  },
];

export function PlatformBenchmarks() {
  const [tab, setTab] = useState<BenchmarkTab>("tests");

  return (
    <section className="platform-section section-dark" id="benchmarks">
      <div className="section-container">
        <SectionIntro
          eyebrow="Choose your way in"
          title="Deploy locally or explore in your browser."
          copy="The browser playground is a self-contained simulation. Only the desktop application can change system-wide volume."
          dark
        />
        <div className="platform-grid" id="tech-stack">
          {platforms.map((platform) => {
            const Icon = platform.icon;
            return (
              <article
                className={`platform-card${platform.featured ? " platform-featured" : ""}`}
                key={platform.label}
                id={platform.featured ? "download" : undefined}
              >
                {platform.featured && <span className="platform-recommended">DESKTOP RELEASE</span>}
                <span className="platform-label">{platform.label}</span>
                <div className="platform-metric">{platform.metric}<small>{platform.suffix}</small></div>
                <ul>
                  {platform.details.map((detail) => (
                    <li key={detail}><Check size={14} /> {detail}</li>
                  ))}
                </ul>
                <a
                  className={platform.featured ? "button button-orange platform-button" : "button button-glass platform-button"}
                  href={platform.href}
                  target={platform.href.startsWith("http") ? "_blank" : undefined}
                  rel={platform.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  <Icon size={15} /> {platform.action}
                  {platform.href.startsWith("http") && <ExternalLink size={13} />}
                </a>
              </article>
            );
          })}
        </div>

        <div className="benchmark-panel">
          <div className="benchmark-header">
            <div>
              <span className="console-kicker">MEASURED & COMPARED</span>
              <h3>Project performance notes</h3>
            </div>
            <div className="benchmark-tabs" role="tablist" aria-label="Benchmark views">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "tests"}
                onClick={() => setTab("tests")}
              >
                Tests T1–T5
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "literature"}
                onClick={() => setTab("literature")}
              >
                Approach comparison
              </button>
            </div>
          </div>

          <div className="metrics-strip">
            <Metric label="Good-light accuracy" value={95} suffix="%" />
            <Metric label="Low-light accuracy" value={78} suffix="%" />
            <Metric label="Avg. response latency" value={45} suffix=" ms" inverse />
          </div>

          <AnimatePresence mode="wait">
            {tab === "tests" ? (
              <motion.div
                className="table-scroll"
                key="tests"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <table className="data-table">
                  <thead><tr><th>Test</th><th>Condition</th><th>Expected result</th><th>Status</th></tr></thead>
                  <tbody>
                    {benchmarkTests.map((test) => (
                      <tr key={test.id}>
                        <td className="mono">{test.id}</td>
                        <td>{test.condition}</td>
                        <td>{test.result}</td>
                        <td><span className={`test-status${test.status === "Partial" ? " status-partial" : ""}`}><i />{test.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            ) : (
              <motion.div
                className="table-scroll"
                key="literature"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <table className="data-table literature-table">
                  <thead><tr><th>Approach</th><th>Touch-free</th><th>Relative cost</th><th>Noise</th><th>Trade-off</th></tr></thead>
                  <tbody>
                    {literatureRows.map((row) => (
                      <tr className={row.highlight ? "highlight-row" : ""} key={row.approach}>
                        <td>{row.approach}</td><td>{row.touchFree}</td><td>{row.cost}</td><td>{row.noise}</td><td>{row.limitation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="benchmark-note">
            Figures and test outcomes are project-reported, not independently certified benchmarks. Accuracy varies with lighting, camera, distance, and hardware.
          </p>
        </div>
        <div className="platform-bottom-link">
          <span><Github size={15} /> Open source · MIT license</span>
          <a href={projectUrl} target="_blank" rel="noreferrer">Explore the repository <ArrowRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  suffix,
  inverse = false,
}: {
  label: string;
  value: number;
  suffix: string;
  inverse?: boolean;
}) {
  return (
    <div className="metric-item">
      <div className="metric-value">{value}<small>{suffix}</small></div>
      <div className="metric-label">{label}</div>
      <div className="metric-bar"><motion.span
        initial={{ width: 0 }}
        whileInView={{ width: `${inverse ? 100 - value : value}%` }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      /></div>
    </div>
  );
}

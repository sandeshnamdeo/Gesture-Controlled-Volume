import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Camera,
  Fingerprint,
  Hand,
  Play,
  Volume2,
} from "lucide-react";
import { type CSSProperties, useState } from "react";
import { projectUrl, releasesUrl } from "../data/projectData";

const stages = [
  {
    title: "RGB webcam input",
    detail: "30 FPS camera frames stay on the device.",
    icon: Camera,
    spec: "01 / CAPTURE · OpenCV frame stream",
  },
  {
    title: "21-point hand tracking",
    detail: "MediaPipe estimates a primary hand on CPU.",
    icon: Hand,
    spec: "02 / DETECT · 21 hand landmarks",
  },
  {
    title: "Pinch distance map",
    detail: "Thumb tip 4 ↔ index tip 8 maps to 0–100%.",
    icon: Activity,
    spec: "03 / MAP · math.hypot(x₂ − x₁, y₂ − y₁)",
  },
  {
    title: "Volume & media control",
    detail: "Native audio bridge plus a debounced fist toggle.",
    icon: Volume2,
    spec: "04 / CONTROL · PyCaw · AppleScript · pactl",
  },
];

export function HeroSection() {
  const [activeStage, setActiveStage] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section className="hero-section" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-beam" aria-hidden="true" />
      <div className="hero-dust" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <i key={index} style={{ "--i": index } as CSSProperties} />
        ))}
      </div>
      <motion.div
        className="hero-copy"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: {
            transition: {
              staggerChildren: reduceMotion ? 0 : 0.1,
              delayChildren: reduceMotion ? 0 : 0.12,
            },
          },
        }}
      >
        <motion.div
          className="hero-badge"
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
          }}
        >
          <span className="spark-dot" />
          Computer vision & human-computer interaction
        </motion.div>
        <motion.h1
          variants={{
            hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
            show: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
            },
          }}
        >
          Touch-free audio
          <br />
          <span>control at the edge.</span>
        </motion.h1>
        <motion.p
          className="hero-subtitle"
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
          }}
        >
          Pinch to set volume. Close your hand to pause. Real-time hand tracking
          turns a standard webcam into a natural, on-device audio controller.
        </motion.p>
        <motion.div
          className="hero-actions"
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
          }}
        >
          <a className="button button-orange" href={releasesUrl} target="_blank" rel="noreferrer">
            Explore Windows release <ArrowRight size={16} />
          </a>
          <a className="button button-glass" href="#playground">
            Try the live playground <ArrowDown size={15} />
          </a>
        </motion.div>
        <motion.div
          className="hero-proof"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { duration: 0.4 } },
          }}
        >
          <span><Fingerprint size={14} /> On-device desktop processing</span>
          <span>·</span>
          <a href={projectUrl} target="_blank" rel="noreferrer">Open source on GitHub ↗</a>
        </motion.div>
      </motion.div>

      <div className="circuit-wrap">
        <div className="circuit-lines" aria-hidden="true">
          <svg viewBox="0 0 1000 260" preserveAspectRatio="none">
            <path className={activeStage === 0 ? "trace trace-active" : "trace"} d="M250 70 C360 70 385 124 455 124" />
            <path className={activeStage === 1 ? "trace trace-active" : "trace"} d="M250 190 C360 190 385 136 455 136" />
            <path className={activeStage === 2 ? "trace trace-active" : "trace"} d="M545 124 C615 124 640 70 750 70" />
            <path className={activeStage === 3 ? "trace trace-active" : "trace"} d="M545 136 C615 136 640 190 750 190" />
          </svg>
        </div>

        <div className="circuit-column circuit-left">
          {[0, 1].map((stageIndex) => {
            const stage = stages[stageIndex];
            const Icon = stage.icon;
            return (
              <button
                className={`circuit-node${activeStage === stageIndex ? " node-active" : ""}`}
                key={stage.title}
                type="button"
                onMouseEnter={() => setActiveStage(stageIndex)}
                onFocus={() => setActiveStage(stageIndex)}
                onClick={() => setActiveStage(stageIndex)}
              >
                <span className="node-icon"><Icon size={20} /></span>
                <span className="node-title">{stage.title}</span>
                <span className="node-detail">{stage.detail}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          className="processor-chip"
          animate={reduceMotion ? undefined : { boxShadow: ["0 0 22px #ff4d1a26", "0 0 44px #ff4d1a55", "0 0 22px #ff4d1a26"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="chip-pins" aria-hidden="true" />
          <span className="chip-mark">CV</span>
          <span className="chip-caption"><i /> 21-PT ENGINE</span>
          <span className="chip-rivet rivet-one" />
          <span className="chip-rivet rivet-two" />
          <span className="chip-rivet rivet-three" />
          <span className="chip-rivet rivet-four" />
        </motion.div>

        <div className="circuit-column circuit-right">
          {[2, 3].map((stageIndex) => {
            const stage = stages[stageIndex];
            const Icon = stage.icon;
            return (
              <button
                className={`circuit-node${activeStage === stageIndex ? " node-active" : ""}`}
                key={stage.title}
                type="button"
                onMouseEnter={() => setActiveStage(stageIndex)}
                onFocus={() => setActiveStage(stageIndex)}
                onClick={() => setActiveStage(stageIndex)}
              >
                <span className="node-icon"><Icon size={20} /></span>
                <span className="node-title">{stage.title}</span>
                <span className="node-detail">{stage.detail}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          className="circuit-tooltip"
          key={activeStage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          aria-live="polite"
        >
          <span>{stages[activeStage].spec}</span>
          <a href="#architecture" aria-label="Explore the architecture">
            <Play size={11} fill="currentColor" />
          </a>
        </motion.div>
      </div>
      <div className="hero-bottom-line">
        <span>01 — A CAMERA. A HAND. A NATURAL INTERFACE.</span>
        <a href="#explainer">Scroll to explore ↓</a>
      </div>
    </section>
  );
}

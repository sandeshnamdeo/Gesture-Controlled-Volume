import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Activity, ArrowRight, Gauge, Info, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { marqueeRows } from "../data/projectData";
import { Eyebrow } from "./ui";

type Topic = "what" | "how";

const copy = {
  what: {
    headline: "Audio control that moves at the speed of a gesture.",
    lead:
      "Gesture-Controlled Volume turns a webcam into a responsive audio controller. Your fingers become the dial; your open hand stays in the room.",
    body:
      "Physical buttons ask you to stop what you are doing. Voice assistants depend on microphones and can struggle in noisy spaces. A small vision pipeline offers another way: local hand geometry, simple intent, and no extra hardware.",
  },
  how: {
    headline: "From webcam frames to a smoother volume signal.",
    lead:
      "A hand model finds the thumb and index fingertips, measures their distance, then maps the pinch to audio volume without sending the frame to a server.",
    body:
      "The desktop controller calibrates a comfortable range, smooths each reading with an exponential moving average, and routes the value through the native audio bridge. A held fist triggers a separately debounced play/pause action.",
  },
};

function RevealWord({
  word,
  index,
  total,
  progress,
  reduceMotion,
}: {
  word: string;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduceMotion: boolean | null;
}) {
  const start = index / total;
  const end = Math.min(start + 0.18, 1);
  const color = useTransform(
    progress,
    [start, end],
    reduceMotion ? ["#0b0d12", "#0b0d12"] : ["#cbd2dc", "#0b0d12"],
  );
  return <motion.span style={{ color }}>{word} </motion.span>;
}

function WordReveal({ text }: { text: string }) {
  const target = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start 0.86", "end 0.5"],
  });
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");
  return (
    <p ref={target} className="editorial-lead">
      {words.map((word, index) => {
        return (
          <RevealWord
            key={`${index}-${word}`}
            word={word}
            index={index}
            total={words.length}
            progress={scrollYProgress}
            reduceMotion={reduceMotion}
          />
        );
      })}
    </p>
  );
}

function PipelineArt() {
  const steps = [
    ["01", "Capture frame", "RGB webcam"],
    ["02", "Find landmarks", "21 points"],
    ["03", "Measure & smooth", "LM 4 ↔ LM 8"],
    ["04", "Set volume", "Native audio"],
  ];
  return (
    <div className="pipeline-art">
      <div className="pipeline-art-heading"><Activity size={16} /> LOCAL PROCESSING</div>
      {steps.map(([index, title, caption], order) => (
        <motion.div
          className="pipeline-step"
          key={index}
          initial={{ opacity: 0.4, x: -5 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: order * 0.12 }}
        >
          <span className="pipeline-number">{index}</span>
          <span><strong>{title}</strong><small>{caption}</small></span>
          <span className="pipeline-indicator" />
        </motion.div>
      ))}
      <span className="pipeline-watermark">21</span>
    </div>
  );
}

function PinchArt() {
  return (
    <div className="pinch-art">
      <div className="pinch-orbit orbit-one" />
      <div className="pinch-orbit orbit-two" />
      <div className="pinch-hand">
        <span className="pinch-thumb" />
        <span className="pinch-index" />
        <span className="pinch-line" />
      </div>
      <span className="pinch-readout">LM 4 <i>↔</i> LM 8</span>
      <div className="pinch-art-copy">
        <span>THE HUMAN INTERFACE</span>
        <strong>Hands, not hardware.</strong>
      </div>
    </div>
  );
}

export function EditorialExplainer() {
  const [topic, setTopic] = useState<Topic>("what");
  const active = copy[topic];
  const reduceMotion = useReducedMotion();

  return (
    <section className="editorial-section section-light" id="explainer">
      <div className="section-container">
        <div className="editorial-tabs" role="tablist" aria-label="How the project works">
          <button
            type="button"
            role="tab"
            aria-selected={topic === "what"}
            onClick={() => setTopic("what")}
          >
            {topic === "what" && (
              <motion.span layoutId="editorial-tab" className="tab-active-bg" />
            )}
            <Info size={15} />
            <span>What is it?</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={topic === "how"}
            onClick={() => setTopic("how")}
          >
            {topic === "how" && (
              <motion.span layoutId="editorial-tab" className="tab-active-bg" />
            )}
            <Gauge size={15} />
            <span>How it works</span>
          </button>
        </div>

        <motion.h2
          className="editorial-title"
          key={active.headline}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
        >
          {active.headline}
        </motion.h2>

        <div className="editorial-grid">
          <motion.div
            className="editorial-visual"
            key={topic}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.32 }}
          >
            {topic === "what" ? <PinchArt /> : <PipelineArt />}
          </motion.div>
          <div className="editorial-content">
            <WordReveal text={active.lead} />
            <p className="editorial-body">{active.body}</p>
            <a href="#architecture" className="text-link">
              Explore the system architecture <ArrowRight size={15} />
            </a>
            <div className="marquee-stack" aria-label="Project capabilities">
              {marqueeRows.map((row, rowIndex) => (
                <div
                  className={`marquee-row${rowIndex === 1 ? " marquee-reverse" : ""}`}
                  key={rowIndex}
                >
                  <div className="marquee-track">
                    {[...row, ...row].map((item, index) => (
                      <span className="marquee-pill" key={`${rowIndex}-${index}`}>
                        <Sparkles size={12} /> {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <Eyebrow>Each frame is processed locally by the desktop application.</Eyebrow>
      </div>
    </section>
  );
}

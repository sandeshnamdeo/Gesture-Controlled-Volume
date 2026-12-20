import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  cloneCommand,
  projectUrl,
  references,
  releasesUrl,
} from "../data/projectData";
import { Modal } from "./ui";

const readmeUrl = `${projectUrl}/blob/main/README.md`;

export function Footer() {
  const [referencesOpen, setReferencesOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  async function copyCloneCommand() {
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <footer className="site-footer">
      <div className="section-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand-lockup" href="#top">
              <span className="brand-emblem" aria-hidden="true">
                <svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" /><path d="M7.5 17h4l3-6 3.2 11 2.4-6h4.4" /></svg>
              </span>
              <span className="brand-wordmark">GESTUREVOL</span>
            </a>
            <p>Touch-Free Audio Control Using Computer Vision. An open-source human-computer interaction project.</p>
            <div className="footer-socials">
              <a href={projectUrl} target="_blank" rel="noreferrer" aria-label="GestureVol on GitHub"><Github size={16} /></a>
              <a href="mailto:sandeshrnamdeo@gmail.com" aria-label="Email Sandesh Namdeo"><Mail size={16} /></a>
            </div>
            <div className="academic-credit">
              <span>CREATOR</span><strong>Sandesh Namdeo</strong>
              <span>GUIDE</span><strong>Prof. Ms. Rajshri Singh Jat</strong>
              <span>ACADEMIC SESSION</span><strong>2025–2026 · TIT Excellence, Bhopal</strong>
            </div>
          </div>

          <FooterColumn title="Project" links={[
            ["Overview", "#top"],
            ["How it works", "#explainer"],
            ["Playground", "#playground"],
            ["Use cases", "#use-cases"],
            ["Benchmarks", "#benchmarks"],
          ]} />
          <FooterColumn title="Technology" links={[
            ["Python 3.11", "#architecture"],
            ["OpenCV", "#architecture"],
            ["MediaPipe Hands", "#architecture"],
            ["NumPy", "#architecture"],
            ["Native audio bridges", "#architecture"],
          ]} />
          <FooterColumn title="Resources" links={[
            ["Repository", projectUrl],
            ["Windows releases", releasesUrl],
            ["Setup guide", readmeUrl],
          ]} />
          <div className="footer-column">
            <h3>References</h3>
            <button type="button" className="footer-link" onClick={() => setReferencesOpen(true)}>
              IEEE & project sources <ArrowUpRight size={13} />
            </button>
            <div className="footer-privacy">
              <ShieldCheck size={15} />
              <span>Camera frames stay local.<br />No video upload or recording.</span>
            </div>
          </div>
        </div>

        <div className="footer-utility">
          <div className="footer-badges">
            <span><Sparkles size={12} /> Open source</span>
            <span>Windows 10 / 11</span>
            <span>CPU real-time</span>
            <span>Privacy first</span>
          </div>
          <div className="clone-wrap">
            <label htmlFor="clone-command">QUICK CLONE & RUN</label>
            <div className="clone-command">
              <code id="clone-command">{cloneCommand}</code>
              <button type="button" onClick={() => void copyCloneCommand()} aria-label="Copy git clone command">
                {copyState === "copied" ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
            <span className={`copy-feedback copy-${copyState}`} role="status">
              {copyState === "copied" ? "Copied to clipboard" : copyState === "error" ? "Clipboard unavailable — select the command to copy" : ""}
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2025–2026 Gesture-Controlled Volume · Built by Sandesh Namdeo</span>
          <span>Computer vision & human-computer interaction showcase</span>
        </div>
      </div>

      <Modal open={referencesOpen} onClose={() => setReferencesOpen(false)} title="References & further reading">
        <ol className="reference-list">
          {references.map((reference) => (
            <li key={reference.url}>
              <span>{reference.title}</span>
              <a href={reference.url} target="_blank" rel="noreferrer" aria-label={`Open reference: ${reference.title}`}>
                <ArrowUpRight size={14} />
              </a>
            </li>
          ))}
        </ol>
        <p className="reference-note">References provide background for the project’s computer-vision and signal-processing stack.</p>
      </Modal>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: [string, string][];
}) {
  return (
    <div className="footer-column">
      <h3>{title}</h3>
      {links.map(([label, href]) => (
        <a
          className="footer-link"
          key={label}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

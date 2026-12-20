import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Github, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navItems, projectUrl, releasesUrl } from "../data/projectData";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY >= 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className={`announcement${scrolled ? " announcement-hidden" : ""}`}>
        <a href={releasesUrl} target="_blank" rel="noreferrer">
          <span className="announcement-dot" />
          <span>Windows desktop bundle · open-source gesture controls</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <div className="announcement-right">
          <a href="#faq">Documentation</a>
          <a href={projectUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span>v1.0</span>
        </div>
      </div>

      <motion.header
        layout
        className={`nav-header${scrolled ? " nav-scrolled" : ""}`}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 260, damping: 28 }
        }
      >
        <a className="brand-lockup" href="#top" onClick={closeMenu}>
          <span className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="14" />
              <path d="M7.5 17h4l3-6 3.2 11 2.4-6h4.4" />
            </svg>
          </span>
          <span className="brand-wordmark">GESTUREVOL</span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => item.label === "Architecture" ? (
            <details className="nav-dropdown" key={item.href}>
              <summary aria-haspopup="menu">
                {item.label} <ChevronDown size={12} />
              </summary>
              <div className="nav-dropdown-menu" role="menu">
                <a role="menuitem" href="#architecture" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}>21-point pipeline</a>
                <a role="menuitem" href="#tech-stack" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}>Technology stack</a>
                <a role="menuitem" href="#architecture" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}>Core Python code</a>
              </div>
            </details>
          ) : (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </nav>

        <div className="nav-actions">
          {!scrolled && (
            <a className="nav-github" href={projectUrl} target="_blank" rel="noreferrer">
              <Github size={16} />
              <span>GitHub</span>
            </a>
          )}
          <a className="nav-cta" href={scrolled ? "#playground" : "#download"}>
            {scrolled ? "Try live demo" : "Download app"}
            <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            className="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {navItems.map((item, index) => (
              <motion.a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: reduceMotion ? 0 : index * 0.035 }}
              >
                {item.label}
                <ArrowUpRight size={14} />
              </motion.a>
            ))}
            <div className="drawer-actions">
              <a href={projectUrl} target="_blank" rel="noreferrer">
                <Github size={15} /> GitHub
              </a>
              <a className="drawer-download" href="#download" onClick={closeMenu}>
                Download
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

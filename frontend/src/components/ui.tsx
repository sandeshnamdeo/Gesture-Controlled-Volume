import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
} from "react";

export function Eyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return <p className={`eyebrow${light ? " eyebrow-light" : ""}`}>{children}</p>;
}

export function SectionIntro({
  eyebrow,
  title,
  copy,
  dark = false,
  id,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  dark?: boolean;
  id?: string;
}) {
  return (
    <div className={`section-intro${dark ? " section-intro-dark" : ""}`} id={id}>
      <Eyebrow light={dark}>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {copy && <p className="section-lead">{copy}</p>}
    </div>
  );
}
export function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function trackPointer(event: MouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    ref.current?.style.setProperty("--mouse-x", `${event.clientX - bounds.left}px`);
    ref.current?.style.setProperty("--mouse-y", `${event.clientY - bounds.top}px`);
  }

  return (
    <motion.div
      ref={ref}
      className={`spotlight-card ${className}`}
      onMouseMove={trackPointer}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown, true);
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
            className="modal-panel"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                onClose();
              }
            }}
          >
            <header className="modal-heading">
              <h2 id="modal-title">{title}</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Close dialog"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            </header>
            <div className="modal-content">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

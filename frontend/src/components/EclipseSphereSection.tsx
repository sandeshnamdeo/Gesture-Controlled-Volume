import { useEffect, useRef } from "react";
import { SectionIntro } from "./ui";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SPHERE_POINTS = Array.from({ length: 1400 }, (_, index) => {
  const y = 1 - (index / 1399) * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = GOLDEN_ANGLE * index;
  return {
    x: Math.cos(angle) * radius,
    y,
    z: Math.sin(angle) * radius,
  };
});

export function EclipseSphereSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !context) return;
    const targetSection = section;

    let frameId = 0;
    let isVisible = false;
    let width = 0;
    let height = 0;
    let rotation = 0;
    let lastTimestamp = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const bounds = targetSection.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const render = (timestamp: number) => {
      frameId = 0;
      if (!isVisible) return;
      const elapsed = lastTimestamp ? Math.min(timestamp - lastTimestamp, 40) : 16;
      lastTimestamp = timestamp;
      pointer.current.x += (pointer.current.targetX - pointer.current.x) * 0.025;
      pointer.current.y += (pointer.current.targetY - pointer.current.y) * 0.025;
      if (!reducedMotion.matches) rotation += elapsed * 0.00012;

      context.clearRect(0, 0, width, height);
      const radius = Math.min(width * 0.34, height * 0.47, 430);
      const centerX = width * 0.5;
      const centerY = height * 0.77;

      const corona = context.createRadialGradient(
        centerX,
        centerY - radius * 0.25,
        radius * 0.52,
        centerX,
        centerY - radius * 0.1,
        radius * 1.28,
      );
      corona.addColorStop(0, "rgba(255, 91, 28, 0)");
      corona.addColorStop(0.55, "rgba(255, 82, 25, 0.015)");
      corona.addColorStop(0.78, "rgba(255, 99, 34, 0.15)");
      corona.addColorStop(0.9, "rgba(255, 61, 17, 0.05)");
      corona.addColorStop(1, "rgba(255, 61, 17, 0)");
      context.fillStyle = corona;
      context.fillRect(centerX - radius * 1.4, centerY - radius * 1.55, radius * 2.8, radius * 2.8);

      const rotationY = rotation + pointer.current.x * 0.25;
      const rotationX = pointer.current.y * 0.2;
      const cosY = Math.cos(rotationY);
      const sinY = Math.sin(rotationY);
      const cosX = Math.cos(rotationX);
      const sinX = Math.sin(rotationX);

      for (const point of SPHERE_POINTS) {
        const x1 = point.x * cosY - point.z * sinY;
        const z1 = point.x * sinY + point.z * cosY;
        const y2 = point.y * cosX - z1 * sinX;
        const z2 = point.y * sinX + z1 * cosX;
        if (z2 < -0.15) continue;

        const px = centerX + x1 * radius;
        const py = centerY + y2 * radius;
        const depth = Math.max(0, (z2 + 0.15) / 1.15);
        const rim = Math.sqrt(x1 * x1 + y2 * y2) > 0.82;
        const alpha = 0.2 + depth * 0.72;
        const dotRadius = 0.65 + depth * 1.35;
        context.beginPath();
        context.fillStyle = rim
          ? `rgba(255, ${Math.round(104 + depth * 36)}, 48, ${alpha})`
          : `rgba(239, 243, 250, ${alpha * 0.9})`;
        context.arc(px, py, dotRadius, 0, Math.PI * 2);
        context.fill();
      }

      frameId = window.requestAnimationFrame(render);
    };

    const start = () => {
      if (frameId || !isVisible) return;
      lastTimestamp = 0;
      frameId = window.requestAnimationFrame(render);
    };
    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) start();
      else stop();
    });
    observer.observe(targetSection);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(targetSection);
    resize();

    function onPointerMove(event: PointerEvent) {
      const bounds = targetSection.getBoundingClientRect();
      pointer.current.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.current.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    }
    function resetPointer() {
      pointer.current.targetX = 0;
      pointer.current.targetY = 0;
    }
    targetSection.addEventListener("pointermove", onPointerMove, { passive: true });
    targetSection.addEventListener("pointerleave", resetPointer);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      targetSection.removeEventListener("pointermove", onPointerMove);
      targetSection.removeEventListener("pointerleave", resetPointer);
      stop();
    };
  }, []);

  return (
    <section className="eclipse-section" ref={sectionRef} aria-labelledby="eclipse-title">
      <div className="eclipse-stars" aria-hidden="true" />
      <canvas className="eclipse-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="eclipse-content">
        <SectionIntro
          eyebrow="Computer vision core"
          title="A truly touch-free engine"
          copy="Real-time hand landmarks turn a familiar movement into a precise, responsive audio signal."
          dark
          id="eclipse-title"
        />
        <div className="eclipse-subtitle">for lightning-fast audio control</div>
        <div className="eclipse-stats">
          <span><b>21</b><small>hand landmarks</small></span>
          <span><b>CPU</b><small>on-device inference</small></span>
          <span><b>0 dB</b><small>noise interference</small></span>
        </div>
      </div>
      <div className="eclipse-caption">A SPATIAL SIGNAL. MEASURED IN REAL TIME.</div>
    </section>
  );
}

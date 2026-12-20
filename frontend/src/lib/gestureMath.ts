export interface HandPoint {
  id: number;
  x: number;
  y: number;
  label?: string;
}

export interface TelemetryState {
  distancePx: number;
  rawVolume: number;
  smoothedVolume: number;
  isFistClosed: boolean;
  isPlaying: boolean;
  emaEnabled: boolean;
  jitterEnabled: boolean;
}

export function computeEuclideanDistance(
  first: Pick<HandPoint, "x" | "y">,
  second: Pick<HandPoint, "x" | "y">,
): number {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

export function mapDistanceToVolume(
  distPx: number,
  minDist = 30,
  maxDist = 220,
): number {
  if (maxDist <= minDist) {
    throw new RangeError("maxDist must be greater than minDist.");
  }
  const clamped = Math.max(minDist, Math.min(maxDist, distPx));
  return ((clamped - minDist) / (maxDist - minDist)) * 100;
}

export function applyEmaSmoothing(
  prevVol: number,
  rawVol: number,
  alpha = 0.2,
): number {
  const boundedAlpha = Math.max(0, Math.min(1, alpha));
  return (1 - boundedAlpha) * prevVol + boundedAlpha * rawVol;
}

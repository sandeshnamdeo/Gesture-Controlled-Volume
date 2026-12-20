import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";
import {
  Activity,
  AudioLines,
  Camera,
  CameraOff,
  CircleHelp,
  Hand,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  type FormEvent,
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  applyEmaSmoothing,
  computeEuclideanDistance,
  mapDistanceToVolume,
} from "../lib/gestureMath";
import { WebAudioEngine } from "../lib/webAudioEngine";
import { SectionIntro } from "./ui";

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
] as const;

function getHandPoints(distance: number, fistClosed: boolean) {
  const t = Math.max(0, Math.min(1, (distance - 30) / 190));
  const points = [
    [160, 235],
    [139, 205],
    [116 - t * 9, 183 - t * 7],
    [102 - t * 28, 151 - t * 17],
    [128 - t * 70, 112 - t * 10],
    [139, 176],
    [133 + t * 7, 148],
    [121 + t * 42, 116 - t * 19],
    [116 + t * 90, 86 - t * 18],
    [164, 170],
    [164, 133],
    [164, 96],
    [164, 61],
    [189, 176],
    [199, 144],
    [209, 113],
    [220, 86],
    [212, 188],
    [227, 163],
    [240, 139],
    [252, 117],
  ];

  if (fistClosed) {
    const curled = new Map<number, [number, number]>([
      [3, [125, 176]], [4, [153, 191]],
      [6, [137, 171]], [7, [151, 190]], [8, [173, 195]],
      [10, [165, 174]], [11, [164, 197]], [12, [148, 204]],
      [14, [187, 178]], [15, [176, 199]], [16, [158, 205]],
      [18, [207, 185]], [19, [189, 202]], [20, [171, 207]],
    ]);
    curled.forEach((point, index) => {
      points[index] = point;
    });
  }
  return points;
}

function isClosedFist(
  landmarks: { x: number; y: number }[],
): boolean {
  const wrist = landmarks[0];
  return [[8, 6], [12, 10], [16, 14], [20, 18]].every(
    ([tipIndex, jointIndex]) => {
      const tip = landmarks[tipIndex];
      const joint = landmarks[jointIndex];
      return (
        computeEuclideanDistance(wrist, tip) <
        computeEuclideanDistance(wrist, joint) * 0.92
      );
    },
  );
}

function HandVisualizer({
  distance,
  fistClosed,
}: {
  distance: number;
  fistClosed: boolean;
}) {
  const points = getHandPoints(distance, fistClosed);
  const thumb = points[4];
  const index = points[8];
  return (
    <svg
      className={`hand-visualizer${fistClosed ? " fist-active" : ""}`}
      viewBox="0 0 320 260"
      role="img"
      aria-label={`Animated 21-point hand, ${Math.round(distance)} pixel pinch distance`}
    >
      <defs>
        <linearGradient id="hand-stroke" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
        <filter id="hand-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path className="hand-grid-line" d="M25 214H295M39 184H281M53 154H267" />
      <g className="hand-bones">
        {BONES.map(([from, to]) => (
          <motion.line
            key={`${from}-${to}`}
            initial={false}
            x1={points[from][0]}
            y1={points[from][1]}
            x2={points[to][0]}
            y2={points[to][1]}
            animate={{
              x1: points[from][0],
              y1: points[from][1],
              x2: points[to][0],
              y2: points[to][1],
            }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          />
        ))}
      </g>
      <motion.line
        className="pinch-measure"
        initial={false}
        x1={thumb[0]}
        y1={thumb[1]}
        x2={index[0]}
        y2={index[1]}
        animate={{
          x1: thumb[0],
          y1: thumb[1],
          x2: index[0],
          y2: index[1],
        }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
      />
      {points.map(([x, y], id) => (
        <g key={id} className={id === 4 || id === 8 ? "landmark-highlight" : "landmark-point"}>
          {(id === 4 || id === 8) && (
            <motion.circle
              className="landmark-halo"
              initial={false}
              cx={x}
              cy={y}
              animate={{ cx: x, cy: y }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              r="11"
            />
          )}
          <motion.circle
            initial={false}
            cx={x}
            cy={y}
            animate={{ cx: x, cy: y }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            r={id === 4 || id === 8 ? 4.5 : 2.5}
          >
            <title>Landmark {id}</title>
          </motion.circle>
          {(id === 4 || id === 8) && (
            <motion.text
              initial={false}
              x={x + 8}
              y={y - 7}
              animate={{ x: x + 8, y: y - 7 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              {id}
            </motion.text>
          )}
        </g>
      ))}
      <g transform={`translate(${(thumb[0] + index[0]) / 2}, ${(thumb[1] + index[1]) / 2 - 12})`}>
        <rect className="pinch-label-bg" x="-35" y="-13" width="70" height="22" rx="11" />
        <text className="pinch-label" textAnchor="middle" y="2">{Math.round(distance)} px</text>
      </g>
      {fistClosed && (
        <g className="fist-ring">
          <circle cx="160" cy="170" r="96" />
          <text x="160" y="48" textAnchor="middle">FIST · PLAY / PAUSE</text>
        </g>
      )}
    </svg>
  );
}

export function InteractivePlayground() {
  const [distance, setDistance] = useState(125);
  const [rawVolume, setRawVolume] = useState(mapDistanceToVolume(125));
  const [smoothedVolume, setSmoothedVolume] = useState(mapDistanceToVolume(125));
  const [history, setHistory] = useState<number[]>([]);
  const [rawHistory, setRawHistory] = useState<number[]>([]);
  const [emaEnabled, setEmaEnabled] = useState(true);
  const [jitterEnabled, setJitterEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fistClosed, setFistClosed] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraMessage, setCameraMessage] = useState("Camera is off.");
  const [cameraError, setCameraError] = useState("");
  const [command, setCommand] = useState("");
  const [commandMessage, setCommandMessage] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const animationRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const fistLatchedRef = useRef(false);
  const fistStartedAtRef = useRef(0);
  const fistTimerRef = useRef<number | null>(null);
  const audioRef = useRef<WebAudioEngine | null>(null);
  const isPlayingRef = useRef(false);
  const hasStartedAudioRef = useRef(false);
  const emaRef = useRef(emaEnabled);
  const smoothedRef = useRef(mapDistanceToVolume(125));
  const latestFistHandlerRef = useRef<() => void>(() => {});

  emaRef.current = emaEnabled;

  const updateReading = useCallback((value: number) => {
    const boundedDistance = Math.max(30, Math.min(220, value));
    const raw = mapDistanceToVolume(boundedDistance);
    setRawVolume(raw);
    setRawHistory((items) => [...items.slice(-35), raw]);
    const next = emaRef.current
      ? applyEmaSmoothing(smoothedRef.current, raw)
      : raw;
    smoothedRef.current = next;
    audioRef.current?.setVolume(next);
    setSmoothedVolume(next);
    setHistory((items) => [...items.slice(-35), next]);
  }, []);

  const stopCamera = useCallback(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = 0;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const context = canvasRef.current?.getContext("2d");
    if (context && canvasRef.current) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    fistLatchedRef.current = false;
    fistStartedAtRef.current = 0;
    setCameraOn(false);
    setCameraLoading(false);
    setCameraMessage("Camera is off.");
  }, []);

  const setPlayback = useCallback(
    async (next: boolean, fromUser: boolean) => {
      try {
        isPlayingRef.current = next;
        if (next) {
          if (!audioRef.current) {
            if (!fromUser) {
              isPlayingRef.current = false;
              setCameraMessage("Tap Play once to enable gesture playback.");
              return;
            }
            audioRef.current = new WebAudioEngine();
          }
          await audioRef.current.play(smoothedVolume);
          hasStartedAudioRef.current = true;
        } else {
          audioRef.current?.pause();
        }
        isPlayingRef.current = next;
        setIsPlaying(next);
      } catch (error) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        const message =
          error instanceof Error ? error.message : "The audio engine could not start.";
        setCommandMessage(message);
      }
    },
    [smoothedVolume],
  );

  const togglePlayback = useCallback(
    (fromUser: boolean) => {
      void setPlayback(!isPlayingRef.current, fromUser);
    },
    [setPlayback],
  );

  latestFistHandlerRef.current = () => {
    if (fistLatchedRef.current) return;
    fistLatchedRef.current = true;
    setFistClosed(true);
    if (fistTimerRef.current !== null) window.clearTimeout(fistTimerRef.current);
    fistTimerRef.current = window.setTimeout(() => setFistClosed(false), 850);
    if (!hasStartedAudioRef.current) {
      setCameraMessage("Fist detected. Tap Play once to enable audio playback.");
      return;
    }
    togglePlayback(false);
    setCameraMessage("Fist detected · playback toggled");
  };

  useEffect(() => {
    if (cameraOn) return;
    let requestId = 0;
    let lastUpdate = 0;
    const tick = (timestamp: number) => {
      if (timestamp - lastUpdate > 100) {
        const noise = jitterEnabled
          ? Math.sin(timestamp * 0.023) * 13 + Math.cos(timestamp * 0.041) * 6
          : 0;
        updateReading(distance + noise);
        lastUpdate = timestamp;
      }
      requestId = requestAnimationFrame(tick);
    };
    requestId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(requestId);
  }, [cameraOn, distance, jitterEnabled, updateReading]);

  useEffect(() => {
    if (audioRef.current && isPlayingRef.current) {
      audioRef.current.setVolume(smoothedVolume);
    }
  }, [smoothedVolume]);

  useEffect(
    () => () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      landmarkerRef.current?.close();
      if (fistTimerRef.current !== null) window.clearTimeout(fistTimerRef.current);
      void audioRef.current?.close();
    },
    [],
  );

  const startCamera = async () => {
    setCameraError("");
    setCameraLoading(true);
    setCameraMessage("Requesting camera access…");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires HTTPS or localhost in a supported browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error("The camera preview could not be initialized.");
      video.srcObject = stream;
      await video.play();
      if (video.videoWidth === 0) {
        await new Promise<void>((resolve) => {
          video.addEventListener("loadedmetadata", () => resolve(), { once: true });
        });
      }

      setCameraMessage("Loading the hand-tracking model…");
      const vision = await FilesetResolver.forVisionTasks(WASM_URL);
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });
      landmarkerRef.current = landmarker;
      const canvas = canvasRef.current;
      if (!canvas) throw new Error("The hand-tracking overlay could not be initialized.");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      setCameraOn(true);
      setCameraLoading(false);
      setCameraMessage("Show one hand to the camera.");

      const processFrame = () => {
        const tracker = landmarkerRef.current;
        const videoFrame = videoRef.current;
        const overlay = canvasRef.current;
        if (!tracker || !videoFrame || !overlay) return;
        if (
          videoFrame.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          videoFrame.currentTime !== lastVideoTimeRef.current
        ) {
          lastVideoTimeRef.current = videoFrame.currentTime;
          const result = tracker.detectForVideo(videoFrame, performance.now());
          const landmarks = result.landmarks[0];
          const context = overlay.getContext("2d");
          if (context) {
            context.clearRect(0, 0, overlay.width, overlay.height);
            if (landmarks) {
              context.lineWidth = Math.max(2, overlay.width / 280);
              context.strokeStyle = "#ff6a2b";
              context.fillStyle = "#f8fafc";
              context.shadowColor = "#ff6a2b";
              context.shadowBlur = 7;
              for (const [from, to] of BONES) {
                context.beginPath();
                context.moveTo(landmarks[from].x * overlay.width, landmarks[from].y * overlay.height);
                context.lineTo(landmarks[to].x * overlay.width, landmarks[to].y * overlay.height);
                context.stroke();
              }
              landmarks.forEach((point, index) => {
                context.beginPath();
                context.fillStyle = index === 4 || index === 8 ? "#ff6a2b" : "#f8fafc";
                context.arc(
                  point.x * overlay.width,
                  point.y * overlay.height,
                  index === 4 || index === 8 ? 6 : 3,
                  0,
                  Math.PI * 2,
                );
                context.fill();
              });
              context.shadowBlur = 0;
              const thumb = landmarks[4];
              const index = landmarks[8];
              const gap = computeEuclideanDistance(
                { x: thumb.x * videoFrame.videoWidth, y: thumb.y * videoFrame.videoHeight },
                { x: index.x * videoFrame.videoWidth, y: index.y * videoFrame.videoHeight },
              );
              setDistance(Math.round(Math.max(30, Math.min(220, gap))));
              updateReading(gap);
              const fist = isClosedFist(landmarks);
              if (fist) {
                if (!fistStartedAtRef.current) fistStartedAtRef.current = performance.now();
                if (performance.now() - fistStartedAtRef.current >= 450) {
                  latestFistHandlerRef.current();
                  setCameraMessage("Fist detected · open your hand to reset");
                } else {
                  setCameraMessage("Hold fist to toggle playback…");
                }
              } else {
                fistStartedAtRef.current = 0;
                fistLatchedRef.current = false;
                setCameraMessage("Hand tracked · pinch to adjust page audio");
              }
            } else {
              fistStartedAtRef.current = 0;
              fistLatchedRef.current = false;
              setCameraMessage("No hand detected · show one hand to the camera");
            }
          }
        }
        animationRef.current = requestAnimationFrame(processFrame);
      };
      animationRef.current = requestAnimationFrame(processFrame);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The camera or hand tracker could not start.";
      setCameraError(message);
      stopCamera();
      setCameraMessage("Camera is off.");
    }
  };

  function applyPreset(kind: "mute" | "mid" | "max" | "fist") {
    if (kind === "fist") {
      setFistClosed(true);
      if (fistTimerRef.current !== null) window.clearTimeout(fistTimerRef.current);
      fistTimerRef.current = window.setTimeout(() => setFistClosed(false), 850);
      togglePlayback(true);
      return;
    }
    const presets = { mute: 30, mid: 135, max: 220 };
    setDistance(presets[kind]);
    setFistClosed(false);
  }

  function submitCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = command.trim().toLowerCase();
    if (normalized === "pause") {
      togglePlayback(true);
      setCommandMessage("Playback toggled.");
    } else if (normalized === "mute") {
      setDistance(30);
      setCommandMessage("Pinch set to mute.");
    } else if (normalized === "max") {
      setDistance(220);
      setCommandMessage("Pinch set to maximum.");
    } else {
      const value = Number(normalized.replace("%", ""));
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        setCommandMessage("Enter a volume from 0–100, or use mute, max, or pause.");
        return;
      }
      setDistance(Math.round(30 + (value / 100) * 190));
      setCommandMessage(`Volume target set to ${Math.round(value)}%.`);
    }
    setCommand("");
  }

  const volume = Math.round(smoothedVolume);
  const sparkline = history.length > 1
    ? history.map((value, index) => `${(index / (history.length - 1)) * 100},${45 - value * 0.35}`).join(" ")
    : "0,45 100,45";

  return (
    <section className="playground-section section-light" id="playground">
      <div className="section-container">
        <SectionIntro
          eyebrow="A private, in-browser simulation"
          title="Experience it now"
          copy="Move the slider, start a gentle Web Audio synth, or optionally try live hand tracking. The website controls only its own audio."
        />
        <div className="playground-tech-strip" aria-label="Project technologies">
          <span>Python</span><span>OpenCV</span><span>MediaPipe</span><span>NumPy</span>
          <span>PyCaw</span><span>Web Audio</span><span>React</span>
        </div>

        <div className="playground-console">
          <div className="console-header">
            <span className="console-mark"><Hand size={21} /></span>
            <div>
              <span className="console-kicker">INTERACTIVE PLAYGROUND</span>
              <h3>Discover touch-free control</h3>
            </div>
            <span className="console-live"><i /> LOCAL SIMULATION</span>
          </div>

          <div className="playground-columns">
            <div className="simulator-column">
              <div className="simulator-stage">
                <video
                  ref={videoRef}
                  className={`camera-video${cameraOn ? " camera-video-active" : ""}`}
                  playsInline
                  muted
                  aria-label="Mirrored local webcam preview"
                />
                <canvas
                  ref={canvasRef}
                  className={`camera-overlay${cameraOn ? " camera-overlay-active" : ""}`}
                  aria-hidden="true"
                />
                {cameraOn ? (
                  <div className="camera-hud">
                    <span><i /> LIVE · ON DEVICE</span>
                    <button type="button" onClick={stopCamera} aria-label="Stop camera">
                      <CameraOff size={15} /> Stop
                    </button>
                    <p className="camera-status" role="status">{cameraMessage}</p>
                  </div>
                ) : (
                  <>
                    <div className="stage-topline"><span>21 LANDMARKS</span><span>{cameraLoading ? "STARTING CAMERA…" : "SIMULATED HAND"}</span></div>
                    <HandVisualizer distance={distance} fistClosed={fistClosed} />
                    <div className="stage-corner">LM 04 <i>↔</i> LM 08</div>
                    {fistClosed && (
                      <div className="fist-toast" role="status">
                        <Sparkles size={14} /> FIST DETECTED · MEDIA TOGGLED
                      </div>
                    )}
                  </>
                )}
              </div>
              {!cameraOn && (
                <div className="distance-control">
                  <div className="control-label-row">
                    <label htmlFor="distance-slider">Pinch distance</label>
                    <span className="mono-readout">{distance}<small>px</small></span>
                  </div>
                  <input
                    id="distance-slider"
                    type="range"
                    min="30"
                    max="220"
                    step="1"
                    value={distance}
                    onChange={(event) => setDistance(Number(event.target.value))}
                    aria-label="Pinch distance from 30 to 220 pixels"
                  />
                  <div className="range-labels"><span>Pinch · 30 px</span><span>Spread · 220 px</span></div>
                </div>
              )}
              <div className="simulator-actions">
                {!cameraOn && (
                  <button
                    type="button"
                    className="control-button"
                    onClick={() => {
                      setFistClosed(true);
                      if (fistTimerRef.current !== null) window.clearTimeout(fistTimerRef.current);
                      fistTimerRef.current = window.setTimeout(() => setFistClosed(false), 850);
                      togglePlayback(true);
                    }}
                  >
                    <Hand size={15} /> Simulate closed fist
                  </button>
                )}
                {!cameraOn && (
                  <button
                    type="button"
                    className="control-button control-button-light"
                    onClick={() => void startCamera()}
                    disabled={cameraLoading}
                  >
                    {cameraLoading ? <Activity size={15} className="spin-icon" /> : <Camera size={15} />}
                    {cameraLoading ? "Starting…" : "Enable camera"}
                  </button>
                )}
                {cameraError && <p className="camera-error" role="alert">{cameraError}</p>}
              </div>
              <p className="camera-privacy">
                <CircleHelp size={13} /> Camera access is optional. Frames are processed in this browser and never uploaded.
              </p>
            </div>

            <div className="audio-column">
              <div className={`audio-dashboard${isPlaying ? " audio-active" : ""}`}>
                <div className="audio-dashboard-top">
                  <div><span className="console-kicker">WEB AUDIO ENGINE</span><h4>Ambient signal</h4></div>
                  <span className={`play-state${isPlaying ? " is-playing" : ""}`}>
                    <i /> {isPlaying ? "Playing" : "Paused"}
                  </span>
                </div>
                <div className="audio-wave" aria-label={isPlaying ? "Audio is playing" : "Audio is paused"}>
                  {Array.from({ length: 32 }, (_, index) => (
                    <i
                      key={index}
                      style={{
                        "--bar-height": `${isPlaying ? 12 + ((index * 19) % 35) : 3}px`,
                        "--bar-delay": `${index * 0.035}s`,
                      } as CSSProperties}
                    />
                  ))}
                </div>
                <div className="volume-meter-row">
                  <div className="volume-meter"><span style={{ width: `${volume}%` }} /></div>
                  <strong>{volume}<small>%</small></strong>
                </div>
                <div className="audio-controls">
                  <button
                    type="button"
                    className="audio-play"
                    onClick={() => togglePlayback(true)}
                    aria-label={isPlaying ? "Pause ambient audio" : "Play ambient audio"}
                  >
                    {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                  </button>
                  <span>{isPlaying ? "Fist to pause" : "Start sound"}</span>
                  <span className="audio-controls-note"><AudioLines size={14} /> page audio only</span>
                </div>
              </div>

              <div className="telemetry-options">
                <button
                  type="button"
                  className={`toggle-row${emaEnabled ? " toggle-on" : ""}`}
                  role="switch"
                  aria-checked={emaEnabled}
                  onClick={() => setEmaEnabled((value) => !value)}
                >
                  <span><Activity size={15} /> EMA smoothing <small>0.8 / 0.2</small></span>
                  <i className="switch-track"><b /></i>
                </button>
                <button
                  type="button"
                  className={`toggle-row${jitterEnabled ? " toggle-on" : ""}`}
                  role="switch"
                  aria-checked={jitterEnabled}
                  onClick={() => setJitterEnabled((value) => !value)}
                >
                  <span><Zap size={15} /> Inject hand jitter</span>
                  <i className="switch-track"><b /></i>
                </button>
              </div>

              <div className="telemetry-chart">
                <div className="chart-heading"><span>VOLUME RESPONSE</span><span>RAW <i /> EMA <b /></span></div>
                <svg viewBox="0 0 100 48" preserveAspectRatio="none" role="img" aria-label="Live EMA smoothing graph">
                  <path className="chart-grid" d="M0 12H100M0 24H100M0 36H100" />
                  <polyline className="chart-ema-line" points={sparkline} />
                  <polyline
                    className="chart-raw-line"
                    points={rawHistory.map((value, index) => `${(index / Math.max(1, rawHistory.length - 1)) * 100},${45 - value * 0.35}`).join(" ") || "0,45 100,45"}
                  />
                </svg>
              </div>

              <div className="math-readout">
                <div><SlidersHorizontal size={13} /><span>LIVE MATH</span></div>
                <code>
                  LM4 ↔ LM8&nbsp; | &nbsp;dist={distance}px&nbsp; | &nbsp;raw={Math.round(rawVolume)}%&nbsp; | &nbsp;smooth={volume}%&nbsp; | &nbsp;{isPlaying ? "PLAYING" : "PAUSED"}
                </code>
              </div>
            </div>
          </div>

          <div className="preset-row">
            <button type="button" onClick={() => applyPreset("mute")}><span>01</span><b>Pinch to mute</b><small>0%</small></button>
            <button type="button" onClick={() => applyPreset("mid")}><span>02</span><b>Comfortable mid</b><small>55%</small></button>
            <button type="button" onClick={() => applyPreset("max")}><span>03</span><b>Full spread</b><small>100%</small></button>
            <button type="button" onClick={() => applyPreset("fist")}><span>04</span><b>Closed fist</b><small>Play / pause</small></button>
          </div>

          <form className="command-bar" onSubmit={submitCommand}>
            <label htmlFor="volume-command">TRY A COMMAND</label>
            <input
              id="volume-command"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              placeholder="Type 70, mute, max, or pause"
            />
            <button type="submit" aria-label="Apply volume command"><RotateCcw size={16} /></button>
          </form>
          <p className="command-feedback" role="status">{commandMessage || "Try a command or adjust the pinch slider to update the signal."}</p>
        </div>
        <p className="playground-footnote">
          <Volume2 size={13} /> The browser playground controls only its own synthesized audio. Use the Windows desktop release for system-volume control.
        </p>
      </div>
    </section>
  );
}

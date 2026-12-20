export const projectUrl =
  "https://github.com/sandeshnamdeo/Gesture-Controlled-Volume";
export const releasesUrl = `${projectUrl}/releases`;
export const cloneCommand = `git clone ${projectUrl}.git`;

export const navItems = [
  { label: "How it works", href: "#explainer" },
  { label: "Architecture", href: "#architecture" },
  { label: "Playground", href: "#playground" },
  { label: "Use cases", href: "#use-cases" },
  { label: "Benchmarks", href: "#benchmarks" },
  { label: "FAQ", href: "#faq" },
];

export const marqueeRows = [
  [
    "Pinch volume 0–100%",
    "Closed-fist play / pause",
    "21 hand landmarks",
    "45 ms reported latency",
    "95% reported good-light accuracy",
  ],
  [
    "EMA tremor smoothing",
    "Zero extra hardware",
    "Noise-proof vision",
    "Built-in webcam",
    "Up to 1.5 m reported range",
  ],
  [
    "Python 3.11 + OpenCV",
    "MediaPipe CPU tracking",
    "NumPy linear mapping",
    "PyCaw on Windows",
    "macOS & Linux bridges",
  ],
];

export const featureCards = [
  {
    title: "Real-time CPU tracking",
    copy: "MediaPipe follows one hand on-device; the reported average response is about 45 ms on the project test machine.",
    icon: "Activity",
    className: "feature-wide",
    visual: "latency",
  },
  {
    title: "Two gestures, one flow",
    copy: "Pinch and spread for continuous volume. Hold a fist to toggle the active media session.",
    icon: "Hand",
    className: "feature-tall",
    visual: "gestures",
  },
  {
    title: "Private by design",
    copy: "Camera frames are processed locally by the desktop app. The browser demo never uploads video.",
    icon: "ShieldCheck",
    className: "",
    visual: "privacy",
  },
  {
    title: "Steadier volume",
    copy: "An exponential moving average blends new readings with the previous value to reduce tremor-driven jumps.",
    icon: "Waves",
    className: "",
    visual: "chart",
  },
  {
    title: "21-point hand model",
    copy: "Landmarks 4 and 8 give the pinch distance; the primary hand is used for the volume map.",
    icon: "ScanLine",
    className: "",
    visual: "landmarks",
  },
  {
    title: "Comfort-first mapping",
    copy: "Calibrate a comfortable pinch and spread range, then map that movement across the full volume scale.",
    icon: "SlidersHorizontal",
    className: "feature-half",
    visual: "range",
  },
  {
    title: "A small, open core",
    copy: "OpenCV, MediaPipe, NumPy, and native OS bridges keep the desktop application understandable and extensible.",
    icon: "Code2",
    className: "feature-half feature-code",
    visual: "code",
  },
];

export const useCases = [
  {
    title: "Kitchen & cooking",
    copy: "Change a recipe video without touching a screen with wet or flour-covered hands.",
    details: [
      "Adjust recipe video audio hands-free",
      "Pause playback with a closed fist",
      "Keep shared screens cleaner",
    ],
    icon: "CookingPot",
    tags: ["Hands-free", "Media"],
  },
  {
    title: "Accessibility",
    copy: "Offer a camera-based alternative to small buttons and sliders for people with limited fine-motor control.",
    details: [
      "Alternative to small physical controls",
      "Use a familiar pinch gesture",
      "Tune the movement to personal comfort",
    ],
    icon: "Accessibility",
    tags: ["Inclusive", "Adjustable"],
  },
  {
    title: "Workshops & labs",
    copy: "Adjust playback while wearing gloves or keeping a shared workstation clean.",
    details: [
      "Operate media while wearing gloves",
      "Reduce contact with shared devices",
      "Keep focus on the active task",
    ],
    icon: "Microscope",
    tags: ["Hygienic", "Gloves"],
  },
  {
    title: "Classrooms",
    copy: "Control embedded audio from the presentation area without returning to the laptop.",
    details: [
      "Adjust presentation audio from a distance",
      "Pause lecture clips hands-free",
      "Use a standard laptop webcam",
    ],
    icon: "Presentation",
    tags: ["Teaching", "Lectures"],
  },
  {
    title: "Gaming & desks",
    copy: "Make small background-audio changes without reaching for a keyboard or leaving an app.",
    details: [
      "Adjust background audio quickly",
      "Keep hands near your current task",
      "Use vision rather than a microphone",
    ],
    icon: "Gamepad2",
    tags: ["Desktop", "Focus"],
  },
  {
    title: "Connected devices",
    copy: "A research direction for hands-free media controls on smart displays and edge devices.",
    details: [
      "Explore smart-display interaction",
      "Investigate in-vehicle audio control",
      "Prototype lightweight edge vision",
    ],
    icon: "PanelsTopLeft",
    tags: ["Future scope", "Edge"],
  },
];

export const benchmarkTests = [
  {
    id: "T1",
    condition: "Good lighting",
    result: "Smooth 0–100% pinch control",
    status: "Pass",
  },
  {
    id: "T2",
    condition: "Low lighting",
    result: "Hand tracking remains usable",
    status: "Partial",
  },
  {
    id: "T3",
    condition: "Single hand",
    result: "Accurate pinch tracking",
    status: "Pass",
  },
  {
    id: "T4",
    condition: "Two hands",
    result: "Locks onto the primary hand",
    status: "Pass",
  },
  {
    id: "T5",
    condition: "Camera distance",
    result: "Consistent mapping up to 1.5 m",
    status: "Pass",
  },
];

export const literatureRows = [
  {
    approach: "Physical buttons",
    touchFree: "No",
    cost: "Low",
    noise: "Unaffected",
    limitation: "Requires reach and contact",
  },
  {
    approach: "Touchscreen sliders",
    touchFree: "No",
    cost: "Medium",
    noise: "Unaffected",
    limitation: "Needs direct screen interaction",
  },
  {
    approach: "Voice assistants",
    touchFree: "Yes",
    cost: "Medium",
    noise: "Can degrade",
    limitation: "Relies on microphone and speech",
  },
  {
    approach: "Wearable / IR",
    touchFree: "Usually",
    cost: "Higher",
    noise: "Unaffected",
    limitation: "Additional hardware may be needed",
  },
  {
    approach: "GestureVol vision",
    touchFree: "Yes",
    cost: "Low",
    noise: "Unaffected",
    limitation: "Needs a camera and adequate light",
    highlight: true,
  },
];

export const faqs = [
  {
    question: "How does the system work without a dedicated GPU?",
    answer:
      "The desktop app uses MediaPipe hand tracking with CPU inference alongside OpenCV camera capture. The project reports an average response near 45 ms on its test machine; results depend on camera and hardware.",
  },
  {
    question: "Why are landmarks 4 and 8 used?",
    answer:
      "In MediaPipe's 21-point hand topology, landmark 4 is the thumb tip and landmark 8 is the index-finger tip. Their Euclidean distance provides a simple continuous pinch signal.",
  },
  {
    question: "How is fist playback protected from accidental triggers?",
    answer:
      "The desktop controller requires a held fist and uses a cooldown/debounce period. Open the hand before making another fist so the next toggle is intentional.",
  },
  {
    question: "What keeps volume from jittering?",
    answer:
      "An exponential moving average blends 80% of the previous smoothed value with 20% of the latest reading. The interactive demo lets you switch smoothing and inject simulated jitter.",
  },
  {
    question: "Can the website change my device's system volume?",
    answer:
      "No. Browsers isolate websites from system-wide audio controls. This page's playground controls its own Web Audio synth; the desktop app uses native OS audio APIs.",
  },
  {
    question: "Does camera video leave my device?",
    answer:
      "No video is sent to a backend. Optional webcam tracking runs in the browser, and the MediaPipe model and WebAssembly runtime are fetched from their published hosting locations.",
  },
  {
    question: "How do I run the Windows desktop bundle?",
    answer:
      "Download the release ZIP, extract the complete folder, and keep the executable beside its _internal folder. The browser demo is separate and cannot control system-wide volume.",
  },
];

export const futureCards = [
  {
    title: "Display & slide control",
    copy: "Explore gestures for monitor brightness and hands-free presentation navigation.",
    icon: "Presentation",
    detail:
      "A future version could map deliberate horizontal swipes to slide navigation and calibrated pinch to brightness controls, subject to each operating system's supported APIs.",
  },
  {
    title: "A broader media suite",
    copy: "Extend the gesture vocabulary to track skipping, scrubbing, and audio output selection.",
    icon: "AudioLines",
    detail:
      "Additional gestures would need clear intent thresholds, visible feedback, and cooldowns to avoid conflicting with the existing volume pinch.",
  },
  {
    title: "Smart devices & edge",
    copy: "Investigate low-power deployment for smart displays and other camera-enabled devices.",
    icon: "Cpu",
    detail:
      "Any embedded port would require platform-specific privacy controls, performance testing, and explicit camera indicators before release.",
  },
];

export const references = [
  {
    title:
      "F. Zhang et al., “MediaPipe Hands: On-device Real-time Hand Tracking,” 2020.",
    url: "https://arxiv.org/abs/2006.10214",
  },
  {
    title:
      "C. Lugaresi et al., “MediaPipe: A Framework for Building Perception Pipelines,” 2019.",
    url: "https://arxiv.org/abs/1906.08172",
  },
  {
    title: "G. Bradski, “The OpenCV Library,” Dr. Dobb’s Journal, 2000.",
    url: "https://opencv.org/",
  },
  {
    title:
      "C. R. Harris et al., “Array programming with NumPy,” Nature, vol. 585, pp. 357–362, 2020.",
    url: "https://doi.org/10.1038/s41586-020-2649-2",
  },
  {
    title:
      "M. Mitra and T. Acharya, “Gesture Recognition: A Survey,” IEEE Transactions on Systems, Man, and Cybernetics, Part C, vol. 37, no. 3, pp. 311–324, 2007.",
    url: "https://doi.org/10.1109/TSMCC.2007.893280",
  },
  {
    title: "PyCAW, Python Core Audio Windows Library, project documentation.",
    url: "https://github.com/AndreMiras/pycaw",
  },
];

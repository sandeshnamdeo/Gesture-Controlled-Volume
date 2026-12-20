# Gesture-Controlled Volume

Control desktop system volume with a webcam. Bring your thumb and index finger
together to lower the volume and spread them apart to raise it.

## Requirements

- Windows, macOS, or Linux
- Python 3.10 or 3.11
- A webcam

## Setup

### Windows

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### macOS or Linux

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Linux also needs `pactl` for volume control and `playerctl` for media
play/pause. These are commonly provided by PulseAudio utilities and playerctl;
PipeWire systems need the PulseAudio compatibility service.

## Run

Windows:

```powershell
python Gesturesensing.py
```

macOS or Linux:

```bash
python Gesturesensing.py
```

Allow camera access if prompted. At startup, hold your thumb and index finger
together for two seconds, then spread them to your comfortable maximum for two
seconds. The app measures these poses relative to your palm width, so you do
not need to spread as far as another person. Volume updates are smoothed to
reduce jitter.

After calibration, hold a fist for about half a second to toggle media
play/pause. Windows sends the global media key; Linux uses the active MPRIS
player through `playerctl`; macOS controls the Music app. Media control varies
by OS and player, so it may not work with every browser tab. Open your hand
before making the next fist. Press **Q** in the camera window to quit. If no
hand is detected, the current system volume is left unchanged.

## Packaging

Build a separate package on each target operating system; PyInstaller does not
cross-compile between Windows, macOS, and Linux. Install PyInstaller in the
same virtual environment, then run:

```bash
python -m pip install pyinstaller
python -m PyInstaller --noconfirm --clean --onedir --name GestureControlledVolume --collect-all mediapipe Gesturesensing.py
```

Share the complete folder created under `dist`, not just the executable.

## Troubleshooting

- If the webcam does not open, check camera permissions and close other apps
  using it.
- If tracking is unstable, improve lighting and keep your hand fully visible.
- On Linux, confirm `pactl` can see your default output; install `playerctl`
  for media controls.
- On macOS, allow camera access. The media gesture controls Music, not every
  browser or player.

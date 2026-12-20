from __future__ import annotations

import ctypes
import math
import subprocess
import sys
import time

import cv2
import mediapipe as mp
import numpy as np


CALIBRATION_SECONDS = 2.0
MIN_CALIBRATION_SAMPLES = 12
SMOOTHING_ALPHA = 0.25
FIST_HOLD_SECONDS = 0.45
FIST_RELEASE_SECONDS = 0.3


def normalized_pinch_gap(landmarks, width: int, height: int) -> float:
    """Measure pinch width relative to the user's palm width."""
    thumb = landmarks[4]
    index = landmarks[8]
    thumb_x, thumb_y = thumb.x * width, thumb.y * height
    index_x, index_y = index.x * width, index.y * height
    palm_width = math.hypot(
        (landmarks[5].x - landmarks[17].x) * width,
        (landmarks[5].y - landmarks[17].y) * height,
    )
    if palm_width == 0:
        return 0.0
    return math.hypot(index_x - thumb_x, index_y - thumb_y) / palm_width


def volume_from_distance(
    distance: float, minimum: float, maximum: float
) -> float:
    """Map a calibrated palm-relative pinch gap to normalized volume."""
    return float(
        np.interp(
            distance,
            [minimum, maximum],
            [0.0, 1.0],
        )
    )


def is_fist(landmarks) -> bool:
    wrist = landmarks[0]
    for tip_index, joint_index in ((8, 6), (12, 10), (16, 14), (20, 18)):
        tip = landmarks[tip_index]
        joint = landmarks[joint_index]
        tip_distance = math.hypot(tip.x - wrist.x, tip.y - wrist.y)
        joint_distance = math.hypot(joint.x - wrist.x, joint.y - wrist.y)
        if tip_distance >= joint_distance * 0.9:
            return False
    return True


def toggle_media_play_pause() -> None:
    if sys.platform == "win32":
        user32 = ctypes.WinDLL("user32", use_last_error=True)
        user32.keybd_event.argtypes = (
            ctypes.c_ubyte,
            ctypes.c_ubyte,
            ctypes.c_ulong,
            ctypes.c_size_t,
        )
        user32.keybd_event.restype = None
        user32.keybd_event(0xB3, 0, 0, 0)
        user32.keybd_event(0xB3, 0, 0x0002, 0)
    elif sys.platform == "darwin":
        subprocess.run(
            ["osascript", "-e", "tell application \"Music\" to playpause"],
            check=True,
            capture_output=True,
            text=True,
            timeout=5,
        )
    elif sys.platform.startswith("linux"):
        subprocess.run(
            ["playerctl", "play-pause"],
            check=True,
            capture_output=True,
            text=True,
            timeout=5,
        )
    else:
        raise RuntimeError(f"Media controls are not supported on {sys.platform}.")


def get_volume_controller():
    from pycaw.pycaw import AudioUtilities

    speakers = AudioUtilities.GetSpeakers()
    return speakers.EndpointVolume


def set_system_volume(value: float, windows_volume=None) -> None:
    if sys.platform == "win32":
        if windows_volume is None:
            raise RuntimeError("The Windows audio controller was not initialized.")
        windows_volume.SetMasterVolumeLevelScalar(value, None)
    elif sys.platform == "darwin":
        subprocess.run(
            ["osascript", "-e", f"set volume output volume {round(value * 100)}"],
            check=True,
            capture_output=True,
            text=True,
            timeout=5,
        )
    elif sys.platform.startswith("linux"):
        subprocess.run(
            [
                "pactl",
                "set-sink-volume",
                "@DEFAULT_SINK@",
                f"{round(value * 100)}%",
            ],
            check=True,
            capture_output=True,
            text=True,
            timeout=5,
        )
    else:
        raise RuntimeError(f"Volume control is not supported on {sys.platform}.")


def run() -> int:
    if sys.platform not in ("win32", "darwin") and not sys.platform.startswith("linux"):
        print(f"This app does not support desktop platform {sys.platform}.")
        return 1

    co_uninitialize = None
    if sys.platform == "win32":
        from comtypes import CoInitialize, CoUninitialize

        CoInitialize()
        co_uninitialize = CoUninitialize

    camera = cv2.VideoCapture(0)
    try:
        if not camera.isOpened():
            print("Could not open webcam. Check that it is connected and not in use.")
            return 1

        volume = get_volume_controller() if sys.platform == "win32" else None
        hands_module = mp.solutions.hands
        drawing = mp.solutions.drawing_utils
        smoothed_volume: float | None = None
        last_system_volume_update: float | None = None
        calibration_stage = 0
        calibration_started_at: float | None = None
        calibration_samples: list[float] = []
        spread_more = False
        minimum_gap: float | None = None
        maximum_gap: float | None = None
        fist_started_at: float | None = None
        fist_released_at: float | None = None
        fist_latched = False
        media_action_status = "Media play/pause sent"

        with hands_module.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.7,
            min_tracking_confidence=0.7,
        ) as hands:
            while camera.isOpened():
                ok, frame = camera.read()
                if not ok:
                    print("Could not read a frame from the webcam.")
                    return 1

                frame = cv2.flip(frame, 1)
                height, width = frame.shape[:2]
                result = hands.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                now = time.monotonic()

                if result.multi_hand_landmarks:
                    hand = result.multi_hand_landmarks[0]
                    landmarks = hand.landmark
                    thumb = landmarks[4]
                    index = landmarks[8]
                    thumb_point = (int(thumb.x * width), int(thumb.y * height))
                    index_point = (int(index.x * width), int(index.y * height))
                    pinch_gap = normalized_pinch_gap(landmarks, width, height)

                    if calibration_stage < 2:
                        if calibration_started_at is None:
                            calibration_started_at = now
                        calibration_samples.append(pinch_gap)
                        if (
                            now - calibration_started_at >= CALIBRATION_SECONDS
                            and len(calibration_samples) >= MIN_CALIBRATION_SAMPLES
                        ):
                            if calibration_stage == 0:
                                minimum_gap = float(
                                    np.percentile(calibration_samples, 20)
                                )
                                calibration_stage = 1
                                calibration_started_at = None
                                calibration_samples.clear()
                            else:
                                candidate_maximum = float(
                                    np.percentile(calibration_samples, 90)
                                )
                                if (
                                    minimum_gap is not None
                                    and candidate_maximum - minimum_gap >= 0.2
                                ):
                                    maximum_gap = candidate_maximum
                                    calibration_stage = 2
                                    calibration_samples.clear()
                                    spread_more = False
                                else:
                                    calibration_started_at = now
                                    calibration_samples.clear()
                                    spread_more = True

                        if calibration_stage == 0:
                            status = "Pinch together and hold (1/2)"
                        elif calibration_stage == 1:
                            if spread_more:
                                status = "Spread farther, then hold"
                            else:
                                status = "Spread to comfortable limit (2/2)"
                        else:
                            smoothed_volume = None
                            status = "Calibrated - move fingers"
                    else:
                        if is_fist(landmarks):
                            fist_released_at = None
                            if fist_started_at is None:
                                fist_started_at = now
                            if (
                                not fist_latched
                                and now - fist_started_at >= FIST_HOLD_SECONDS
                            ):
                                try:
                                    toggle_media_play_pause()
                                    media_action_status = "Media play/pause sent"
                                except (OSError, subprocess.CalledProcessError) as error:
                                    detail = (
                                        error.stderr.strip()
                                        if isinstance(error, subprocess.CalledProcessError)
                                        and error.stderr
                                        else str(error)
                                    )
                                    print(
                                        f"Media control failed: {detail}",
                                        file=sys.stderr,
                                    )
                                    media_action_status = "Media control unavailable"
                                fist_latched = True
                            status = (
                                media_action_status
                                if fist_latched
                                else "Hold fist to toggle media"
                            )
                        else:
                            fist_started_at = None
                            if fist_latched:
                                if fist_released_at is None:
                                    fist_released_at = now
                                elif now - fist_released_at >= FIST_RELEASE_SECONDS:
                                    fist_latched = False

                            if fist_latched:
                                status = "Open hand to resume volume"
                            else:
                                fist_released_at = None
                                if minimum_gap is None or maximum_gap is None:
                                    raise RuntimeError(
                                        "Pinch calibration has no valid volume range."
                                    )
                                target_volume = volume_from_distance(
                                    pinch_gap, minimum_gap, maximum_gap
                                )
                                if smoothed_volume is None:
                                    smoothed_volume = target_volume
                                else:
                                    smoothed_volume = (
                                        SMOOTHING_ALPHA * target_volume
                                        + (1 - SMOOTHING_ALPHA) * smoothed_volume
                                    )
                                if (
                                    sys.platform == "win32"
                                    or last_system_volume_update is None
                                    or now - last_system_volume_update >= 0.15
                                ):
                                    set_system_volume(smoothed_volume, volume)
                                    last_system_volume_update = now
                                status = f"Volume: {smoothed_volume * 100:.0f}%"

                    drawing.draw_landmarks(
                        frame, hand, hands_module.HAND_CONNECTIONS
                    )
                    cv2.line(frame, thumb_point, index_point, (0, 255, 0), 3)
                    cv2.circle(frame, thumb_point, 8, (255, 0, 255), cv2.FILLED)
                    cv2.circle(frame, index_point, 8, (255, 0, 255), cv2.FILLED)
                else:
                    if calibration_stage < 2:
                        status = "Show one hand to start calibration"
                    else:
                        status = "Show one hand to the camera"

                cv2.putText(
                    frame,
                    status,
                    (20, 45),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.75,
                    (0, 220, 0),
                    2,
                )
                cv2.putText(
                    frame,
                    "Pinch/spread: volume | Fist: play/pause | Q: quit",
                    (20, height - 20),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.55,
                    (255, 255, 255),
                    2,
                )
                cv2.imshow("Gesture-Controlled Volume", frame)

                if cv2.waitKey(1) & 0xFF == ord("q"):
                    break
    except Exception as error:
        print(f"Gesture volume control failed: {error}", file=sys.stderr)
        return 1
    finally:
        camera.release()
        cv2.destroyAllWindows()
        if co_uninitialize is not None:
            co_uninitialize()

    return 0


if __name__ == "__main__":
    raise SystemExit(run())

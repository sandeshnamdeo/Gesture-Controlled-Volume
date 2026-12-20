package com.sandesh.gesturevol;

import android.Manifest;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.PointF;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.SeekBar;
import android.widget.TextView;

import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageProxy;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.mediapipe.framework.image.BitmapImageBuilder;
import com.google.mediapipe.framework.image.MPImage;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.vision.core.ImageProcessingOptions;
import com.google.mediapipe.tasks.vision.core.RunningMode;
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarker;
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarkerResult;
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends ComponentActivity {
    private static final float MIN_DISTANCE_PX = 30f;
    private static final float MAX_DISTANCE_PX = 220f;

    private final ExecutorService cameraExecutor = Executors.newSingleThreadExecutor();
    private AudioManager audioManager;
    private PreviewView cameraPreview;
    private HandOverlayView handOverlay;
    private TextView trackingStatus;
    private TextView volumeValue;
    private TextView distanceValue;
    private SeekBar volumeSeekBar;
    private Button cameraToggle;
    private ActivityResultLauncher<String> cameraPermissionLauncher;
    private ProcessCameraProvider cameraProvider;
    private ImageAnalysis imageAnalysis;
    private HandLandmarker handLandmarker;
    private int maxVolume;
    private volatile int frameWidth = 640;
    private volatile int frameHeight = 480;
    private volatile float smoothedVolumePercent;
    private boolean cameraRunning;
    private boolean startingCamera;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        View root = findViewById(R.id.root);
        int initialLeft = root.getPaddingLeft();
        int initialTop = root.getPaddingTop();
        int initialRight = root.getPaddingRight();
        int initialBottom = root.getPaddingBottom();
        ViewCompat.setOnApplyWindowInsetsListener(root, (view, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            view.setPadding(
                    initialLeft + systemBars.left,
                    initialTop + systemBars.top,
                    initialRight + systemBars.right,
                    initialBottom + systemBars.bottom
            );
            return insets;
        });
        ViewCompat.requestApplyInsets(root);

        audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
        cameraPreview = findViewById(R.id.cameraPreview);
        handOverlay = findViewById(R.id.handOverlay);
        trackingStatus = findViewById(R.id.trackingStatus);
        volumeValue = findViewById(R.id.volumeValue);
        distanceValue = findViewById(R.id.distanceValue);
        volumeSeekBar = findViewById(R.id.volumeSeekBar);
        cameraToggle = findViewById(R.id.cameraToggle);
        cameraPreview.setScaleType(PreviewView.ScaleType.FILL_CENTER);

        maxVolume = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        smoothedVolumePercent = getCurrentVolumePercent();
        volumeSeekBar.setMax(maxVolume);
        volumeSeekBar.setProgress(audioManager.getStreamVolume(AudioManager.STREAM_MUSIC));
        updateVolumeLabel();
        volumeSeekBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (fromUser) {
                    audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, progress, 0);
                    smoothedVolumePercent = progress * 100f / maxVolume;
                    updateVolumeLabel();
                }
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {
            }

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {
            }
        });

        cameraPermissionLauncher = registerForActivityResult(
                new ActivityResultContracts.RequestPermission(),
                granted -> {
                    if (granted) {
                        startCamera();
                    } else {
                        trackingStatus.setText(R.string.camera_permission_denied);
                    }
                }
        );
        cameraToggle.setOnClickListener(view -> {
            if (cameraRunning) {
                stopCamera();
            } else if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                    == PackageManager.PERMISSION_GRANTED) {
                startCamera();
            } else {
                cameraPermissionLauncher.launch(Manifest.permission.CAMERA);
            }
        });
    }

    private void startCamera() {
        if (startingCamera || cameraRunning) {
            return;
        }
        startingCamera = true;
        cameraToggle.setEnabled(false);
        trackingStatus.setText(R.string.camera_loading);

        cameraExecutor.execute(() -> {
            try {
                if (handLandmarker == null) {
                    BaseOptions baseOptions = BaseOptions.builder()
                            .setModelAssetPath("hand_landmarker.task")
                            .build();
                    HandLandmarker.HandLandmarkerOptions options =
                            HandLandmarker.HandLandmarkerOptions.builder()
                                    .setBaseOptions(baseOptions)
                                    .setRunningMode(RunningMode.LIVE_STREAM)
                                    .setNumHands(1)
                                    .setMinHandDetectionConfidence(0.55f)
                                    .setMinHandPresenceConfidence(0.5f)
                                    .setMinTrackingConfidence(0.5f)
                                    .setResultListener(this::onLandmarkResult)
                                    .setErrorListener(error -> showTrackingError(error.getMessage()))
                                    .build();
                    handLandmarker = HandLandmarker.createFromOptions(this, options);
                }

                ProcessCameraProvider futureResult = ProcessCameraProvider.getInstance(this).get();
                runOnUiThread(() -> bindCamera(futureResult));
            } catch (Exception error) {
                showTrackingError(error.getMessage());
                runOnUiThread(() -> {
                    startingCamera = false;
                    cameraToggle.setEnabled(true);
                });
            }
        });
    }

    private void bindCamera(ProcessCameraProvider provider) {
        try {
            cameraProvider = provider;
            Preview preview = new Preview.Builder().build();
            preview.setSurfaceProvider(cameraPreview.getSurfaceProvider());

            imageAnalysis = new ImageAnalysis.Builder()
                    .setTargetResolution(new android.util.Size(640, 480))
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build();
            imageAnalysis.setAnalyzer(cameraExecutor, this::processFrame);

            provider.unbindAll();
            CameraSelector cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA;
            if (!provider.hasCamera(cameraSelector)) {
                cameraSelector = CameraSelector.DEFAULT_BACK_CAMERA;
            }
            if (!provider.hasCamera(cameraSelector)) {
                throw new IllegalStateException(getString(R.string.camera_no_device));
            }
            provider.bindToLifecycle(
                    this,
                    cameraSelector,
                    preview,
                    imageAnalysis
            );
            cameraRunning = true;
            startingCamera = false;
            cameraToggle.setEnabled(true);
            cameraToggle.setText(R.string.stop_camera);
            trackingStatus.setText(R.string.camera_ready_to_track);
        } catch (Exception error) {
            startingCamera = false;
            cameraToggle.setEnabled(true);
            trackingStatus.setText(getString(
                    R.string.camera_start_failed,
                    errorMessage(error.getMessage())
            ));
        }
    }

    private void processFrame(ImageProxy imageProxy) {
        try {
            if (handLandmarker == null) {
                return;
            }
            int rotation = imageProxy.getImageInfo().getRotationDegrees();
            frameWidth = imageProxy.getWidth();
            frameHeight = imageProxy.getHeight();
            if (rotation == 90 || rotation == 270) {
                int oldWidth = frameWidth;
                frameWidth = frameHeight;
                frameHeight = oldWidth;
            }

            Bitmap bitmap = imageProxy.toBitmap();
            MPImage image = new BitmapImageBuilder(bitmap).build();
            ImageProcessingOptions processingOptions = ImageProcessingOptions.builder()
                    .setRotationDegrees(rotation)
                    .build();
            long timestampMs = imageProxy.getImageInfo().getTimestamp() / 1_000_000L;
            handLandmarker.detectAsync(image, processingOptions, timestampMs);
        } catch (RuntimeException error) {
            showTrackingError(error.getMessage());
        } finally {
            imageProxy.close();
        }
    }

    private void onLandmarkResult(HandLandmarkerResult result, MPImage input) {
        if (result.landmarks().isEmpty()) {
            runOnUiThread(() -> {
                handOverlay.clearHand();
                distanceValue.setText(R.string.distance_label);
                trackingStatus.setText(R.string.no_hand_detected);
            });
            return;
        }

        List<NormalizedLandmark> detected = result.landmarks().get(0);
        List<PointF> points = new ArrayList<>(detected.size());
        for (NormalizedLandmark landmark : detected) {
            points.add(new PointF(landmark.x(), landmark.y()));
        }

        PointF thumb = points.get(4);
        PointF index = points.get(8);
        float dx = (thumb.x - index.x) * frameWidth;
        float dy = (thumb.y - index.y) * frameHeight;
        float distance = (float) Math.hypot(dx, dy);
        applyGestureVolume(distance);

        int width = frameWidth;
        int height = frameHeight;
        runOnUiThread(() -> {
            handOverlay.setHandData(points, width, height, distance);
            distanceValue.setText(getString(R.string.distance_format, Math.round(distance)));
            trackingStatus.setText(R.string.hand_detected);
        });
    }

    private void applyGestureVolume(float distancePx) {
        float clampedDistance = Math.max(MIN_DISTANCE_PX, Math.min(MAX_DISTANCE_PX, distancePx));
        float rawPercent = (clampedDistance - MIN_DISTANCE_PX)
                / (MAX_DISTANCE_PX - MIN_DISTANCE_PX) * 100f;
        smoothedVolumePercent = 0.8f * smoothedVolumePercent + 0.2f * rawPercent;
        int targetVolume = Math.round(smoothedVolumePercent * maxVolume / 100f);
        int currentVolume = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC);
        if (targetVolume != currentVolume) {
            audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, targetVolume, 0);
            runOnUiThread(this::updateVolumeLabel);
        }
    }

    private float getCurrentVolumePercent() {
        return audioManager.getStreamVolume(AudioManager.STREAM_MUSIC) * 100f / maxVolume;
    }

    private void updateVolumeLabel() {
        int volume = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC);
        int percent = Math.round(volume * 100f / maxVolume);
        volumeSeekBar.setProgress(volume);
        volumeValue.setText(getString(R.string.volume_percent, percent));
    }

    private void stopCamera() {
        if (cameraProvider != null) {
            cameraProvider.unbindAll();
        }
        cameraRunning = false;
        startingCamera = false;
        handOverlay.clearHand();
        distanceValue.setText(R.string.distance_label);
        trackingStatus.setText(R.string.camera_stopped);
        cameraToggle.setText(R.string.start_camera);
    }

    private void showTrackingError(String message) {
        String detail = errorMessage(message);
        runOnUiThread(() -> trackingStatus.setText(getString(R.string.tracking_error_format, detail)));
    }

    private String errorMessage(String message) {
        return message == null || message.trim().isEmpty()
                ? getString(R.string.tracking_error_unknown)
                : message;
    }

    @Override
    protected void onDestroy() {
        if (cameraProvider != null) {
            cameraProvider.unbindAll();
        }
        cameraExecutor.execute(() -> {
            if (handLandmarker != null) {
                handLandmarker.close();
                handLandmarker = null;
            }
        });
        cameraExecutor.shutdown();
        super.onDestroy();
    }
}

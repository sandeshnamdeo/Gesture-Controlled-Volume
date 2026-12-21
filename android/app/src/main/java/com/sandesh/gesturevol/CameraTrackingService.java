package com.sandesh.gesturevol;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.PointF;
import android.media.AudioManager;
import android.os.Build;
import android.os.SystemClock;
import android.util.Size;

import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageProxy;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.LifecycleService;

import com.google.mediapipe.framework.image.BitmapImageBuilder;
import com.google.mediapipe.framework.image.MPImage;
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.vision.core.ImageProcessingOptions;
import com.google.mediapipe.tasks.vision.core.RunningMode;
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarker;
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarkerResult;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class CameraTrackingService extends LifecycleService {
    static final String ACTION_STOP = "com.sandesh.gesturevol.action.STOP_TRACKING";
    static final String ACTION_STATUS = "com.sandesh.gesturevol.action.TRACKING_STATUS";
    static final String EXTRA_RUNNING = "running";
    static final String EXTRA_STATUS = "status";
    static final String EXTRA_DISTANCE = "distance";
    static final String EXTRA_VOLUME = "volume";

    private static final String CHANNEL_ID = "gesturevol_camera_tracking";
    private static final int NOTIFICATION_ID = 101;
    private static final float MIN_DISTANCE_PX = 30f;
    private static final float MAX_DISTANCE_PX = 220f;

    private static volatile boolean running;

    private final ExecutorService cameraExecutor = Executors.newSingleThreadExecutor();
    private AudioManager audioManager;
    private ProcessCameraProvider cameraProvider;
    private ImageAnalysis imageAnalysis;
    private HandLandmarker handLandmarker;
    private int maxVolume;
    private volatile int frameWidth = 640;
    private volatile int frameHeight = 480;
    private volatile float smoothedVolumePercent;
    private boolean startRequested;
    private volatile boolean stopRequested;
    private boolean foregroundStarted;
    private volatile boolean failed;
    private long lastBroadcastTime;
    private int lastBroadcastVolume = -1;
    private String lastBroadcastStatus;

    static boolean isRunning() {
        return running;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
        maxVolume = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        smoothedVolumePercent = getCurrentVolumePercent();
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        super.onStartCommand(intent, flags, startId);
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopRequested = true;
            stopSelf(startId);
            return START_NOT_STICKY;
        }
        if (startRequested) {
            return START_NOT_STICKY;
        }

        startRequested = true;
        try {
            Notification notification = createNotification();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                startForeground(
                        NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA
                );
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
            foregroundStarted = true;
            running = true;
            publishStatus(true, getString(R.string.background_starting), -1);
            cameraExecutor.execute(this::initializeCamera);
        } catch (RuntimeException error) {
            fail(error);
        }
        return START_NOT_STICKY;
    }

    private void initializeCamera() {
        try {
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
                            .setErrorListener(this::fail)
                            .build();
            handLandmarker = HandLandmarker.createFromOptions(this, options);

            ProcessCameraProvider provider = ProcessCameraProvider.getInstance(this).get();
            ContextCompat.getMainExecutor(this).execute(() -> bindCamera(provider));
        } catch (Exception error) {
            fail(error);
        }
    }

    private void bindCamera(ProcessCameraProvider provider) {
        if (failed || stopRequested) {
            return;
        }
        try {
            CameraSelector cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA;
            if (!provider.hasCamera(cameraSelector)) {
                cameraSelector = CameraSelector.DEFAULT_BACK_CAMERA;
            }
            if (!provider.hasCamera(cameraSelector)) {
                throw new IllegalStateException(getString(R.string.camera_no_device));
            }

            imageAnalysis = new ImageAnalysis.Builder()
                    .setTargetResolution(new Size(640, 480))
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build();
            imageAnalysis.setAnalyzer(cameraExecutor, this::processFrame);
            cameraProvider = provider;
            provider.bindToLifecycle(this, cameraSelector, imageAnalysis);
            publishStatus(true, getString(R.string.background_tracking_active), -1);
        } catch (Exception error) {
            fail(error);
        }
    }

    private void processFrame(ImageProxy imageProxy) {
        try {
            if (!running || stopRequested || failed || handLandmarker == null) {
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

            MPImage image = new BitmapImageBuilder(imageProxy.toBitmap()).build();
            ImageProcessingOptions processingOptions = ImageProcessingOptions.builder()
                    .setRotationDegrees(rotation)
                    .build();
            long timestampMs = imageProxy.getImageInfo().getTimestamp() / 1_000_000L;
            handLandmarker.detectAsync(image, processingOptions, timestampMs);
        } catch (RuntimeException error) {
            fail(error);
        } finally {
            imageProxy.close();
        }
    }

    private void onLandmarkResult(HandLandmarkerResult result, MPImage input) {
        if (!running || stopRequested || failed) {
            return;
        }
        if (result.landmarks().isEmpty()) {
            publishStatus(true, getString(R.string.no_hand_detected), -1);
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
        publishStatus(true, getString(R.string.hand_detected), Math.round(distance));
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
        }
    }

    private float getCurrentVolumePercent() {
        return audioManager.getStreamVolume(AudioManager.STREAM_MUSIC) * 100f / maxVolume;
    }

    private void publishStatus(boolean isRunning, String status, int distance) {
        int volume = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC);
        long now = SystemClock.elapsedRealtime();
        boolean unchanged = status.equals(lastBroadcastStatus)
                && volume == lastBroadcastVolume;
        if (isRunning && unchanged && now - lastBroadcastTime < 250) {
            return;
        }

        lastBroadcastTime = now;
        lastBroadcastStatus = status;
        lastBroadcastVolume = volume;
        Intent update = new Intent(ACTION_STATUS)
                .setPackage(getPackageName())
                .putExtra(EXTRA_RUNNING, isRunning)
                .putExtra(EXTRA_STATUS, status)
                .putExtra(EXTRA_DISTANCE, distance)
                .putExtra(EXTRA_VOLUME, volume);
        sendBroadcast(update);
    }

    private void fail(Throwable error) {
        if (failed || stopRequested) {
            return;
        }
        failed = true;
        running = false;
        String message = error.getMessage();
        if (message == null || message.trim().isEmpty()) {
            message = getString(R.string.tracking_error_unknown);
        }
        publishStatus(
                false,
                getString(R.string.camera_start_failed, message),
                -1
        );
        stopSelf();
    }

    private Notification createNotification() {
        Intent activityIntent = new Intent(this, MainActivity.class);
        PendingIntent contentIntent = PendingIntent.getActivity(
                this,
                0,
                activityIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        Intent stopIntent = new Intent(this, CameraTrackingService.class)
                .setAction(ACTION_STOP);
        PendingIntent stopPendingIntent = PendingIntent.getService(
                this,
                1,
                stopIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_menu_camera)
                .setContentTitle(getString(R.string.background_notification_title))
                .setContentText(getString(R.string.background_notification_text))
                .setContentIntent(contentIntent)
                .setCategory(NotificationCompat.CATEGORY_SERVICE)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .addAction(
                        android.R.drawable.ic_media_pause,
                        getString(R.string.stop_background_tracking),
                        stopPendingIntent
                )
                .build();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                getString(R.string.background_notification_channel),
                NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription(getString(R.string.background_notification_channel_description));
        NotificationManager manager = getSystemService(NotificationManager.class);
        manager.createNotificationChannel(channel);
    }

    @Override
    public void onDestroy() {
        running = false;
        if (cameraProvider != null) {
            cameraProvider.unbindAll();
            cameraProvider = null;
        }
        if (handLandmarker != null) {
            HandLandmarker toClose = handLandmarker;
            handLandmarker = null;
            cameraExecutor.execute(toClose::close);
        }
        cameraExecutor.shutdown();
        if (foregroundStarted) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        }
        if (stopRequested && !failed) {
            publishStatus(false, getString(R.string.camera_stopped), -1);
        }
        super.onDestroy();
    }
}

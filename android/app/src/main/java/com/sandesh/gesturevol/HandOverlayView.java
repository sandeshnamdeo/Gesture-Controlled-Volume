package com.sandesh.gesturevol;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PathEffect;
import android.graphics.PointF;
import android.graphics.RectF;
import android.graphics.DashPathEffect;
import android.util.AttributeSet;
import android.view.View;

import java.util.ArrayList;
import java.util.List;

public final class HandOverlayView extends View {
    private static final int[][] CONNECTIONS = {
            {0, 1}, {1, 2}, {2, 3}, {3, 4},
            {0, 5}, {5, 6}, {6, 7}, {7, 8},
            {5, 9}, {9, 10}, {10, 11}, {11, 12},
            {9, 13}, {13, 14}, {14, 15}, {15, 16},
            {13, 17}, {17, 18}, {18, 19}, {19, 20},
            {0, 17}
    };

    private final Paint skeletonPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pointPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pinchPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint labelPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint labelBackgroundPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float[] mappedX = new float[21];
    private final float[] mappedY = new float[21];
    private final RectF labelBackgroundRect = new RectF();
    private List<PointF> landmarks = new ArrayList<>();
    private int frameWidth = 640;
    private int frameHeight = 480;
    private float distancePx;
    private final float density;

    public HandOverlayView(Context context, AttributeSet attrs) {
        super(context, attrs);
        density = getResources().getDisplayMetrics().density;
        skeletonPaint.setColor(Color.argb(220, 248, 250, 252));
        skeletonPaint.setStrokeWidth(2.2f * density);
        skeletonPaint.setStrokeCap(Paint.Cap.ROUND);
        skeletonPaint.setStyle(Paint.Style.STROKE);
        pointPaint.setStyle(Paint.Style.FILL);
        pinchPaint.setColor(Color.rgb(255, 106, 43));
        pinchPaint.setStrokeWidth(3f * density);
        pinchPaint.setStrokeCap(Paint.Cap.ROUND);
        PathEffect dash = new DashPathEffect(new float[]{8f * density, 6f * density}, 0);
        pinchPaint.setPathEffect(dash);
        labelPaint.setColor(Color.WHITE);
        labelPaint.setTextSize(13f * density);
        labelPaint.setTextAlign(Paint.Align.CENTER);
        labelPaint.setFakeBoldText(true);
        labelBackgroundPaint.setColor(Color.rgb(140, 35, 6));
    }

    public void setHandData(List<PointF> points, int imageWidth, int imageHeight, float distance) {
        landmarks = new ArrayList<>(points);
        frameWidth = imageWidth;
        frameHeight = imageHeight;
        distancePx = distance;
        invalidate();
    }

    public void clearHand() {
        landmarks.clear();
        distancePx = 0f;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (landmarks.size() != 21 || frameWidth <= 0 || frameHeight <= 0) {
            return;
        }

        float scale = Math.max(getWidth() / (float) frameWidth, getHeight() / (float) frameHeight);
        float offsetX = (getWidth() - frameWidth * scale) / 2f;
        float offsetY = (getHeight() - frameHeight * scale) / 2f;
        for (int i = 0; i < landmarks.size(); i++) {
            PointF point = landmarks.get(i);
            mappedX[i] = offsetX + (1f - point.x) * frameWidth * scale;
            mappedY[i] = offsetY + point.y * frameHeight * scale;
        }

        for (int[] connection : CONNECTIONS) {
            int start = connection[0];
            int end = connection[1];
            canvas.drawLine(mappedX[start], mappedY[start], mappedX[end], mappedY[end], skeletonPaint);
        }

        for (int i = 0; i < landmarks.size(); i++) {
            pointPaint.setColor(i == 4 || i == 8 ? Color.rgb(255, 106, 43) : Color.WHITE);
            float radius = (i == 4 || i == 8 ? 4.5f : 3f) * density;
            canvas.drawCircle(mappedX[i], mappedY[i], radius, pointPaint);
        }

        canvas.drawLine(mappedX[4], mappedY[4], mappedX[8], mappedY[8], pinchPaint);
        float midpointX = (mappedX[4] + mappedX[8]) / 2f;
        float midpointY = (mappedY[4] + mappedY[8]) / 2f - 18f * density;
        String label = getContext().getString(R.string.overlay_distance_format, Math.round(distancePx));
        float halfWidth = labelPaint.measureText(label) / 2f + 10f * density;
        labelBackgroundRect.set(
                midpointX - halfWidth,
                midpointY - 17f * density,
                midpointX + halfWidth,
                midpointY + 5f * density
        );
        canvas.drawRoundRect(labelBackgroundRect, 10f * density, 10f * density, labelBackgroundPaint);
        canvas.drawText(label, midpointX, midpointY, labelPaint);
    }
}

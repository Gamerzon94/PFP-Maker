import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { CanvasPreview } from "./CanvasPreview";

describe("CanvasPreview interactive gestures", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("zooms toward cursor on mouse wheel, centers on double-click, and supports keyboard shortcuts", () => {
    const canvasRef = createRef<HTMLCanvasElement>();
    const onPanDelta = vi.fn();
    const onZoomAtPoint = vi.fn();
    const onZoomBy = vi.fn();
    const onRotateBy = vi.fn();
    const onAutoCenter = vi.fn();

    render(
      <CanvasPreview
        canvasRef={canvasRef}
        hasImage={true}
        exportSize={400}
        exportFormat="png"
        zoom={1}
        canUndo={true}
        canRedo={false}
        renderVersion={1}
        copiedFeedback={false}
        errorMessage={null}
        onDismissError={vi.fn()}
        onPanDelta={onPanDelta}
        onZoomAtPoint={onZoomAtPoint}
        onZoomBy={onZoomBy}
        onRotateBy={onRotateBy}
        onAutoCenter={onAutoCenter}
        onUndo={vi.fn()}
        onRedo={vi.fn()}
        onCopy={vi.fn()}
        onDownload={vi.fn()}
      />
    );

    const canvas = screen.getByRole("img", { name: /Profile picture preview/i });

    // Wheel up -> zoom in (> 1)
    const wheelEvent = new WheelEvent("wheel", {
      deltaY: -120,
      clientX: 200,
      clientY: 200,
      cancelable: true,
    });
    canvas.dispatchEvent(wheelEvent);
    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(onZoomAtPoint).toHaveBeenCalledTimes(1);
    expect(onZoomAtPoint.mock.calls[0][0]).toBeGreaterThan(1);

    // Double-click -> auto center
    fireEvent.doubleClick(canvas);
    expect(onAutoCenter).toHaveBeenCalledTimes(1);

    // Keyboard shortcuts on focused canvas
    fireEvent.keyDown(canvas, { key: "ArrowRight" });
    expect(onPanDelta).toHaveBeenCalledWith(5, 0);

    fireEvent.keyDown(canvas, { key: "ArrowUp", shiftKey: true });
    expect(onPanDelta).toHaveBeenCalledWith(0, -20);

    fireEvent.keyDown(canvas, { key: "+" });
    expect(onZoomBy).toHaveBeenCalledWith(0.1);

    fireEvent.keyDown(canvas, { key: "0" });
    expect(onAutoCenter).toHaveBeenCalledTimes(2);

    // Quick toolbar rotate button
    fireEvent.click(screen.getByRole("button", { name: /Rotate \+90°/i }));
    expect(onRotateBy).toHaveBeenCalledWith(90);

    // Social preview strip is rendered when image is present
    expect(screen.getByText(/Social Size Preview/i)).toBeInTheDocument();
  });

  it("drags a border badge along the shape perimeter without panning the main photo", () => {
    const canvasRef = createRef<HTMLCanvasElement>();
    const onPanDelta = vi.fn();
    const onSelectBadge = vi.fn();
    const onMoveBadge = vi.fn();

    render(
      <CanvasPreview
        canvasRef={canvasRef}
        hasImage={true}
        shape="circle"
        borderWidth={20}
        badges={[
          {
            id: "badge-1",
            kind: "image",
            imageId: "img-1",
            name: "icon",
            progress: 0.375, // bottom-right (~334, 334 on 400x400)
            radialOffset: 0,
            size: 24,
            rotation: 0,
            followBorderAngle: false,
            opacity: 1,
            shadow: true,
            frameStyle: "none",
            frameColor: "#ffffff",
            frameBgColor: "#0f172a",
            frameWidth: 3,
          },
        ]}
        selectedBadgeId="badge-1"
        exportSize={400}
        exportFormat="png"
        zoom={1}
        canUndo={false}
        canRedo={false}
        renderVersion={1}
        copiedFeedback={false}
        errorMessage={null}
        onDismissError={vi.fn()}
        onPanDelta={onPanDelta}
        onZoomAtPoint={vi.fn()}
        onZoomBy={vi.fn()}
        onRotateBy={vi.fn()}
        onAutoCenter={vi.fn()}
        onSelectBadge={onSelectBadge}
        onMoveBadge={onMoveBadge}
        onUndo={vi.fn()}
        onRedo={vi.fn()}
        onCopy={vi.fn()}
        onDownload={vi.fn()}
      />
    );

    const canvas = screen.getByRole("img", { name: /Profile picture preview/i });
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 400,
      right: 400,
      bottom: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Pointer down on the bottom-right badge -> selects badge and drags along perimeter
    fireEvent.pointerDown(canvas, {
      pointerId: 1,
      pointerType: "mouse",
      clientX: 334,
      clientY: 334,
    });
    expect(onSelectBadge).toHaveBeenCalledWith("badge-1");

    // Drag to right side (3 o'clock -> progress ~ 0.25)
    fireEvent.pointerMove(canvas, {
      pointerId: 1,
      pointerType: "mouse",
      clientX: 390,
      clientY: 200,
    });
    expect(onMoveBadge).toHaveBeenCalledTimes(1);
    expect(onMoveBadge.mock.calls[0][0]).toBe("badge-1");
    expect(onMoveBadge.mock.calls[0][1]).toBeCloseTo(0.25, 1);
    expect(onPanDelta).not.toHaveBeenCalled();

    fireEvent.pointerUp(canvas, { pointerId: 1 });

    // Dragging on the center (away from badge) pans the main photo normally
    fireEvent.pointerDown(canvas, {
      pointerId: 2,
      pointerType: "mouse",
      clientX: 200,
      clientY: 200,
    });
    fireEvent.pointerMove(canvas, {
      pointerId: 2,
      pointerType: "mouse",
      clientX: 220,
      clientY: 215,
    });
    expect(onPanDelta).toHaveBeenCalledWith(20, 15);
  });
});

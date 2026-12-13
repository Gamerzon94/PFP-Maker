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
});

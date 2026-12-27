import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { ImageEditor } from "@/components/ImageEditor";

describe("ImageEditor", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("disables download and copy buttons until an image is loaded", () => {
    render(<ImageEditor />);
    expect(screen.getByRole("button", { name: /DOWNLOAD/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /COPY IMAGE/i })).toBeDisabled();
  });

  it("shows an accessible alert (not window.alert) when rejecting an SVG upload", () => {
    const alertMock = vi.fn();
    vi.stubGlobal("alert", alertMock);
    render(<ImageEditor />);

    const fileInput = screen.getByLabelText(/UPLOAD IMAGE/i);
    const svgFile = new File(["<svg></svg>"], "avatar.svg", {
      type: "image/svg+xml",
    });

    fireEvent.change(fileInput, { target: { files: [svgFile] } });

    expect(alertMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/SVG/i);

    fireEvent.click(screen.getByRole("button", { name: /Dismiss error/i }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    vi.unstubAllGlobals();
  });

  it("lets users pick shapes visually and undo/redo via toolbar buttons", () => {
    render(<ImageEditor />);

    const undoBtn = screen.getByRole("button", { name: /Undo/i });
    const redoBtn = screen.getByRole("button", { name: /Redo/i });
    expect(undoBtn).toBeDisabled();
    expect(redoBtn).toBeDisabled();

    const heartOption = screen.getByRole("radio", { name: "Heart" });
    fireEvent.click(heartOption);
    expect(heartOption).toHaveAttribute("aria-checked", "true");
    expect(undoBtn).not.toBeDisabled();

    fireEvent.click(undoBtn);
    expect(heartOption).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("radio", { name: "Circle" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    expect(redoBtn).not.toBeDisabled();

    fireEvent.click(redoBtn);
    expect(heartOption).toHaveAttribute("aria-checked", "true");

    const facetedDiamondOption = screen.getByRole("radio", {
      name: "Faceted Diamond",
    });
    fireEvent.click(facetedDiamondOption);
    expect(facetedDiamondOption).toHaveAttribute("aria-checked", "true");

    fireEvent.click(undoBtn);
    expect(facetedDiamondOption).toHaveAttribute("aria-checked", "false");
    expect(heartOption).toHaveAttribute("aria-checked", "true");
  });

  it("updates export format label on the download button and resets controls on TOTAL RESET", () => {
    render(<ImageEditor />);

    const formatSelect = screen.getByLabelText(/Format/i);
    fireEvent.change(formatSelect, { target: { value: "webp" } });
    expect(
      screen.getByRole("button", { name: /DOWNLOAD \(WEBP\)/i })
    ).toBeInTheDocument();

    const topInput = screen.getByPlaceholderText("Top text...");
    fireEvent.change(topInput, { target: { value: "HELLO" } });
    expect(topInput).toHaveValue("HELLO");

    fireEvent.click(screen.getByRole("button", { name: /TOTAL RESET/i }));
    expect(topInput).toHaveValue("");
    expect(
      screen.getByRole("button", { name: /DOWNLOAD \(PNG\)/i })
    ).toBeInTheDocument();
  });

  it("keeps border badges section collapsed by default and validates uploaded badge files", () => {
    render(<ImageEditor />);

    const toggleBtn = screen.getByRole("button", {
      name: /Border Decorations \/ Badges/i,
    });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText(/Add Badge Image/i)).not.toBeInTheDocument();

    // Expand optional section
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    const badgeInput = screen.getByLabelText(/Add Badge Image/i);
    const svgFile = new File(["<svg></svg>"], "bad.svg", {
      type: "image/svg+xml",
    });
    fireEvent.change(badgeInput, { target: { files: [svgFile] } });
    expect(screen.getByRole("alert")).toHaveTextContent(/SVG/i);

    // Switch to Emoji tab and add quick & custom emoji badges
    fireEvent.click(screen.getByRole("button", { name: /Emoji/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add 👑/i }));
    expect(
      screen.getByRole("button", { name: /Select badge 1: 👑/i })
    ).toHaveAttribute("aria-pressed", "true");

    const customInput = screen.getByPlaceholderText(/Type or paste any emoji/i);
    fireEvent.change(customInput, { target: { value: "🚀" } });
    fireEvent.submit(customInput.closest("form")!);
    expect(
      screen.getByRole("button", { name: /Select badge 2: 🚀/i })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("switches between Solid, Soft Glow, and Fade Edge border styles", () => {
    render(<ImageEditor />);

    const solidBtn = screen.getByRole("button", { name: /^Solid$/i });
    const softBtn = screen.getByRole("button", { name: /Soft Glow/i });
    const fadeBtn = screen.getByRole("button", { name: /Fade Edge/i });

    expect(solidBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Border Colors/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Center Intensity/i)).not.toBeInTheDocument();

    fireEvent.click(softBtn);
    expect(softBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Border Colors/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Center Intensity/i)).toBeInTheDocument();

    fireEvent.click(fadeBtn);
    expect(fadeBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText(/Border Colors/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Center Intensity/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Fade Width/i)).toBeInTheDocument();

    // New border styles (Pixel, Dashed, Double) + Color Pattern modes & repeats
    fireEvent.click(screen.getByRole("button", { name: /^Pixel$/i }));
    expect(screen.getByRole("button", { name: /^Pixel$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.queryByLabelText(/Pattern Repeats/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Segments$/i }));
    expect(screen.getByRole("button", { name: /^Segments$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByLabelText(/Pattern Repeats/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Stripes$/i }));
    expect(screen.getByLabelText(/Pattern Repeats/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Dashed$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Double$/i }));
    expect(screen.getByRole("button", { name: /^Double$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});

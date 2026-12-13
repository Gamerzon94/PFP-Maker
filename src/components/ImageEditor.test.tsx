import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { ImageEditor } from "@/components/ImageEditor";

describe("ImageEditor", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("disables download button until an image is loaded", () => {
    render(<ImageEditor />);
    const downloadBtn = screen.getByRole("button", {
      name: /DOWNLOAD RESULT/i,
    });
    expect(downloadBtn).toBeDisabled();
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

  it("resets controls when TOTAL RESET is clicked", () => {
    render(<ImageEditor />);
    const topInput = screen.getByPlaceholderText("Top text...");
    fireEvent.change(topInput, { target: { value: "HELLO" } });
    expect(topInput).toHaveValue("HELLO");

    fireEvent.click(screen.getByRole("button", { name: /TOTAL RESET/i }));
    expect(topInput).toHaveValue("");
  });
});

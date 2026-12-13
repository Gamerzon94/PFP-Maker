import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { LanguageSelector } from "@/components/LanguageSelector";

describe("LanguageSelector", () => {
  it("switches language and updates aria-pressed state", async () => {
    await i18n.changeLanguage("en");
    render(<LanguageSelector />);

    const enBtn = screen.getByRole("button", { name: /EN/i });
    const esBtn = screen.getByRole("button", { name: /ES/i });

    expect(enBtn).toHaveAttribute("aria-pressed", "true");
    expect(esBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(esBtn);

    expect(esBtn).toHaveAttribute("aria-pressed", "true");
    expect(enBtn).toHaveAttribute("aria-pressed", "false");
  });
});

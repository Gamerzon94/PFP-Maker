import "@/i18n";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import i18n from "@/i18n";
import EditorPage from "./EditorPage";

describe("EditorPage footer", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("es");
  });

  it("renders GitHub repository and issue reporting links securely", () => {
    render(<EditorPage />);

    const repoLink = screen.getByRole("link", {
      name: /Repositorio en GitHub/i,
    });
    const bugLink = screen.getByRole("link", { name: /Reportar un Bug/i });
    const featureLink = screen.getByRole("link", {
      name: /Proponer una Mejora/i,
    });
    const issuesLink = screen.getByRole("link", { name: /Ver Issues/i });

    expect(repoLink).toHaveAttribute(
      "href",
      "https://github.com/Gamerzon94/PFP-Maker"
    );
    expect(bugLink).toHaveAttribute(
      "href",
      "https://github.com/Gamerzon94/PFP-Maker/issues/new?labels=bug"
    );
    expect(featureLink).toHaveAttribute(
      "href",
      "https://github.com/Gamerzon94/PFP-Maker/issues/new?labels=enhancement"
    );
    expect(issuesLink).toHaveAttribute(
      "href",
      "https://github.com/Gamerzon94/PFP-Maker/issues"
    );

    for (const link of [repoLink, bugLink, featureLink, issuesLink]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});

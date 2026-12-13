import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { ShapePicker } from "@/components/editor/ShapePicker";
import { SHAPE_LIST } from "@/utils/shapes";

describe("ShapePicker", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("renders all 18 shapes with translated labels and notifies selection changes", () => {
    const onChange = vi.fn();
    render(<ShapePicker value="circle" onChange={onChange} />);

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(SHAPE_LIST.length);
    expect(radios).toHaveLength(18);

    expect(screen.getByRole("radio", { name: "Rhombus" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Diamond" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Arch" })).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Chamfered Frame" })
    ).toBeInTheDocument();

    const facetedBtn = screen.getByRole("radio", { name: "Faceted Diamond" });
    fireEvent.click(facetedBtn);
    expect(onChange).toHaveBeenCalledWith("gemFaceted");
  });

  it("renders an SVG cutout mask for shapes with interior lines (gemFaceted)", () => {
    render(<ShapePicker value="gemFaceted" onChange={vi.fn()} />);

    const facetedBtn = screen.getByRole("radio", { name: "Faceted Diamond" });
    const plainGemBtn = screen.getByRole("radio", { name: "Diamond" });

    expect(facetedBtn).toHaveAttribute("aria-checked", "true");
    const mask = facetedBtn.querySelector("mask");
    expect(mask).not.toBeNull();
    expect(mask?.getAttribute("id")).toContain("gemFaceted");
    expect(
      facetedBtn.querySelector(`path[mask="url(#${mask?.getAttribute("id")})"]`)
    ).not.toBeNull();

    // Plain diamond silhouette does not need an interior mask
    expect(plainGemBtn.querySelector("mask")).toBeNull();
  });

  it("displays Spanish labels for the new shapes when locale is es", async () => {
    await i18n.changeLanguage("es");
    render(<ShapePicker value="gemFaceted" onChange={vi.fn()} />);

    expect(screen.getByRole("radio", { name: "Rombo" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Diamante" })).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Diamante Facetado" })
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Arco" })).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Marco Biselado" })
    ).toBeInTheDocument();
  });
});

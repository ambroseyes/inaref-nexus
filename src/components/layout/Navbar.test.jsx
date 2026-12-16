import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { I18nProvider } from "@/i18n/I18nContext";

vi.mock("@/components/search/GlobalSearchBar", () => ({ default: () => null }));

function renderNavbar(path = "/a-propos") {
  localStorage.setItem("inaref_lang", "fr");
  return render(<I18nProvider><MemoryRouter initialEntries={[path]}><Navbar /></MemoryRouter></I18nProvider>);
}

describe("navigation principale", () => {
  it("n'affiche plus de menu « Accueil » (bureau)", () => {
    renderNavbar();
    expect(screen.queryByRole("link", { name: "Accueil" })).not.toBeInTheDocument();
  });

  it("n'affiche plus de menu « Accueil » dans le menu mobile", async () => {
    renderNavbar();
    await userEvent.setup().click(screen.getAllByRole("button").find((b) => !b.getAttribute("aria-label") && b.querySelector("svg.lucide-menu")));
    expect(screen.queryByRole("link", { name: "Accueil" })).not.toBeInTheDocument();
  });

  it("conserve les autres menus inchangés", () => {
    renderNavbar();
    const nav = screen.getAllByRole("navigation")[0];
    for (const [name, href] of [["L'institution", "/a-propos"], ["Médecins", "/medecins"], ["Actualités", "/actualites"], ["Contact", "/contact"]]) {
      const link = within(nav).queryByRole("link", { name });
      if (link) expect(link).toHaveAttribute("href", href);
    }
    expect(within(nav).getAllByRole("link").length + within(nav).getAllByRole("button").length).toBe(8);
  });

  it("le logo est un lien accessible vers la page Accueil", () => {
    renderNavbar();
    const logo = screen.getByRole("link", { name: "INAREF — Accueil" });
    expect(logo).toHaveAttribute("href", "/");
  });

  it("si l'image du logo ne charge pas, le lien reste visible (texte de repli)", () => {
    renderNavbar();
    fireEvent.error(screen.getByAltText("INAREF"));
    const logo = screen.getByRole("link", { name: "INAREF — Accueil" });
    expect(within(logo).getByText("INAREF")).toBeVisible();
  });
});

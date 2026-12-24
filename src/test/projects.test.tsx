import { render, within } from "@testing-library/react";
import { expect, it } from "vitest";
import ProjectsSection from "@/components/ProjectsSection";

it("apresenta quatro projetos com acesso direto ao GitHub", () => {
  const { container } = render(<ProjectsSection />);
  const cards = [...container.querySelectorAll("article")].filter(card => card.textContent?.includes("STAGE_"));
  expect(cards.map(card => card.querySelector("h3")?.textContent)).toEqual([
    "Plataforma de E-commerce Web", "Celular Periférico",
    "Museu Histórico de São José", "TEKOHÁ — Produtos Artesanais",
  ]);
  const app = within(cards[1]);
  expect(app.getByRole("link", { name: "EXEC ./github" })).toHaveAttribute("href", "https://github.com/iagomonteiro13579/celular-periferico");
  expect(app.getByRole("link")).toHaveAttribute("target", "_blank");
  expect(within(cards[2]).getByRole("link", { name: "Visitar o museu" })).toHaveAttribute("href", "/museu/");
  expect(within(cards[2]).getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/iagomonteiro13579/Museu-S-o-Jose");
});

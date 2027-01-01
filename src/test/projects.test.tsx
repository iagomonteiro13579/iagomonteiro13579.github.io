import { render, within } from "@testing-library/react";
import { expect, it } from "vitest";
import ProjectsSection from "@/components/ProjectsSection";

it("apresenta o Museu como colaboração e mantém a visita independente do GitHub", () => {
  const { container } = render(<ProjectsSection />);
  const cards = [...container.querySelectorAll("article")].filter(card => card.textContent?.includes("STAGE_"));
  expect(cards.map(card => card.querySelector("h3")?.textContent)).toEqual([
    "LastTicket — Reservas e conciliação", "Celular Periférico",
    "Museu Histórico de São José", "TEKOHÁ — Produtos Artesanais",
  ]);
  const lastTicket = within(cards[0]);
  expect(lastTicket.getByText(/reservas concorrentes/i)).toBeInTheDocument();
  expect(lastTicket.getByText(/PostgreSQL/)).toBeInTheDocument();
  expect(lastTicket.getByText(/Debezium/)).toBeInTheDocument();
  expect(lastTicket.getByText(/Kafka/)).toBeInTheDocument();
  expect(lastTicket.getByText(/Go/)).toBeInTheDocument();
  expect(lastTicket.getByText(/PHP/)).toBeInTheDocument();
  expect(lastTicket.getByRole("link", { name: "EXEC ./github" })).toHaveAttribute("href", "https://github.com/iagomonteiro13579/LastTicket");
  const app = within(cards[1]);
  expect(app.getByRole("link", { name: "EXEC ./github" })).toHaveAttribute("href", "https://github.com/iagomonteiro13579/celular-periferico");
  expect(app.getByRole("link")).toHaveAttribute("target", "_blank");
  expect(within(cards[2]).getByRole("link", { name: "Visitar o museu" })).toHaveAttribute("href", "/museu/");
  expect(within(cards[2]).getAllByRole("link")).toHaveLength(1);
  expect(cards[2]).toHaveTextContent(/participei da equipe/i);
});
